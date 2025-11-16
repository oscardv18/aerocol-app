<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Product;
use App\Models\Sale;
use App\Models\SaleItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class SaleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $query = Sale::query()->with(['customer', 'user']);

        // Sorting support
        $allowedSorts = ['id', 'customer_id', 'user_id', 'status', 'subtotal', 'taxes', 'total', 'created_at', 'updated_at'];
        $sort = request()->input('sort', 'created_at');
        $direction = strtolower(request()->input('direction', 'desc')) === 'asc' ? 'asc' : 'desc';

        if (! in_array($sort, $allowedSorts, true)) {
            $sort = 'created_at';
        }

        $query->orderBy($sort, $direction);

        $sales = $query->paginate(15)->withQueryString();

        return Inertia::render('Sales/Index', [
            'sales' => $sales,
            'filters' => request()->only('search', 'sort', 'direction'),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $customers = Customer::orderBy('customer_name')->get();
        $products = Product::orderBy('name')->get();

        return Inertia::render('Sales/Create', [
            'customers' => $customers,
            'products' => $products,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'due_date' => 'nullable|date',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        try {
            $sale = DB::transaction(function () use ($validated) {
                // create sale with zeroed totals; we'll update after processing items
                $sale = Sale::create([
                    'customer_id' => $validated['customer_id'],
                    'due_date' => $validated['due_date'] ?? null,
                    'user_id' => Auth::id(),
                    'status' => 'confirmed',
                    'subtotal' => 0,
                    'taxes' => 0,
                    'total' => 0,
                ]);

                $subtotal = 0;

                foreach ($validated['items'] as $item) {
                    $product = Product::lockForUpdate()->findOrFail($item['product_id']);
                    $quantity = (int) $item['quantity'];

                    // historical unit price captured from product at time of sale
                    $unitPrice = $product->unit_price;

                    // create sale item
                    SaleItem::create([
                        'sale_id' => $sale->id,
                        'product_id' => $product->id,
                        'quantity' => $quantity,
                        'unit_price' => $unitPrice,
                    ]);

                    // decrement product stock
                    if (is_int($quantity) && $quantity > 0) {
                        $product->decrement('stock', $quantity);
                    }

                    $subtotal += ($unitPrice * $quantity);
                }

                $taxes = 0; // adjust if you have tax rules
                $total = $subtotal + $taxes;

                $sale->update([
                    'subtotal' => $subtotal,
                    'taxes' => $taxes,
                    'total' => $total,
                ]);

                return $sale;
            });

            return redirect()
                ->route('sales.show', $sale)
                ->with('message', 'Sale created successfully.');
        } catch (\Throwable $e) {
            return back()
                ->with('error', 'Failed to create sale.')
                ->withInput();
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Sale $sale)
    {
        $sale->load(['customer', 'items.product', 'payments']);

        return Inertia::render('Sales/Show', [
            'sale' => $sale,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Sale $sale)
    {
        // Load sale relations and provide data sources for editing
        $sale->load(['customer', 'items.product']);

        $customers = Customer::orderBy('customer_name')->get();
        $products = Product::orderBy('name')->get();

        return Inertia::render('Sales/Edit', [
            'sale' => $sale,
            'customers' => $customers,
            'products' => $products,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Sale $sale)
    {
        $validated = $request->validate([
            'customer_id' => ['required', 'exists:customers,id'],
            'due_date' => 'nullable|date',
            'status' => ['required', 'in:pending,confirmed,paid,cancelled'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
        ]);

        try {
            DB::transaction(function () use ($validated, $sale) {
                // Restock previous items before re-applying new ones
                $sale->load('items');
                foreach ($sale->items as $oldItem) {
                    $product = Product::lockForUpdate()->find($oldItem->product_id);
                    if ($product && $oldItem->quantity > 0) {
                        $product->increment('stock', (int) $oldItem->quantity);
                    }
                }

                // Remove old items
                SaleItem::where('sale_id', $sale->id)->delete();

                // Update sale base data
                $sale->update([
                    'customer_id' => $validated['customer_id'],
                    'due_date' => $validated['due_date'] ?? null,
                    'status' => $validated['status'],
                ]);

                // Recreate items and decrement stock accordingly
                $subtotal = 0;

                foreach ($validated['items'] as $item) {
                    $product = Product::lockForUpdate()->findOrFail($item['product_id']);
                    $quantity = (int) $item['quantity'];

                    // Historical price at the moment of updating
                    $unitPrice = $product->unit_price;

                    SaleItem::create([
                        'sale_id' => $sale->id,
                        'product_id' => $product->id,
                        'quantity' => $quantity,
                        'unit_price' => $unitPrice,
                    ]);

                    if ($quantity > 0) {
                        $product->decrement('stock', $quantity);
                    }

                    $subtotal += ($unitPrice * $quantity);
                }

                $taxes = 0; // Adjust if needed
                $total = $subtotal + $taxes;

                $sale->update([
                    'subtotal' => $subtotal,
                    'taxes' => $taxes,
                    'total' => $total,
                ]);
            });

            return redirect()
                ->route('sales.show', $sale)
                ->with('message', 'Sale updated successfully.');
        } catch (\Throwable $e) {
            return back()
                ->with('error', 'Failed to update sale.')
                ->withInput();
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Sale $sale)
    {
        //
    }
}
