<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $query = Product::query();

        // Search
        $query->when(request()->input('search'), function ($q, $search) {
            $q->where('name', 'like', "%{$search}%")
                ->orWhere('sku', 'like', "%{$search}%");
        });

        // Sorting
        $allowedSorts = ['id', 'name', 'sku', 'unit_price', 'stock', 'created_at', 'updated_at'];
        $sort = request()->input('sort', 'created_at');
        $direction = strtolower(request()->input('direction', 'desc')) === 'asc' ? 'asc' : 'desc';
        if (! in_array($sort, $allowedSorts, true)) {
            $sort = 'created_at';
        }
        $query->orderBy($sort, $direction);

        $products = $query->with('category')->paginate(10, ['id', 'name', 'sku', 'category_id', 'unit_price', 'type', 'stock', 'description', 'created_at', 'updated_at'])->withQueryString();

        $categories = Category::all(['id', 'name']);

        return Inertia::render('Products/Index', [
            'products' => $products,
            'categories' => $categories,
            'filters' => request()->only('search', 'sort', 'direction'),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $categories = Category::all();

        return Inertia::render('Products/Create', [
            'categories' => $categories,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'sku' => ['nullable', 'string', 'max:255', Rule::unique('products', 'sku')],
            'name' => ['required', 'string', 'max:255'],
            'unit_price' => ['required', 'numeric', 'min:0'],
            'type' => ['required', Rule::in(['physical', 'digital', 'service'])],
            'stock' => ['required', 'integer', 'min:0'],
        ]);

        try {
            Product::create($validated);

            return redirect()
                ->route('products.index')
                ->with('message', 'Product created successfully.');
        } catch (\Throwable $e) {
            return back()
                ->with('error', 'Failed to create product.')
                ->withInput();
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Product $product)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Product $product)
    {
        $categories = Category::all();

        return Inertia::render('Products/Edit', [
            'product' => $product,
            'categories' => $categories,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'sku' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('products', 'sku')->ignore($product->id),
            ],
            'name' => ['required', 'string', 'max:255'],
            'unit_price' => ['required', 'numeric', 'min:0'],
            'type' => ['required', Rule::in(['physical', 'digital', 'service'])],
            'stock' => ['required', 'integer', 'min:0'],
        ]);

        try {
            $product->update($validated);

            return redirect()
                ->route('products.index')
                ->with('message', 'Product updated successfully.');
        } catch (\Throwable $e) {
            return back()
                ->with('error', 'Failed to update product.')
                ->withInput();
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Product $product)
    {
        try {
            $product->delete();

            return back()->with('message', 'Product deleted successfully.');
        } catch (\Throwable $e) {
            return back()->with('error', 'Failed to delete product.');
        }
    }
}
