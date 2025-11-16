<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CustomerController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $query = Customer::query();

        // Search
        $query->when(request()->input('search'), function ($q, $search) {
            $q->where('customer_name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%");
        });

        // Sorting
        $allowedSorts = ['id', 'customer_name', 'email', 'tax_id', 'created_at', 'updated_at'];
        $sort = request()->input('sort', 'created_at');
        $direction = strtolower(request()->input('direction', 'desc')) === 'asc' ? 'asc' : 'desc';
        if (! in_array($sort, $allowedSorts, true)) {
            $sort = 'created_at';
        }
        $query->orderBy($sort, $direction);

        $customers = $query->paginate(10)->withQueryString();

        return Inertia::render('Customers/Index', [
            'customers' => $customers,
            'filters' => request()->only('search', 'sort', 'direction'),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Customers/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:255'],
            'tax_id' => ['nullable', 'string', 'max:255', Rule::unique('customers', 'tax_id')],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        try {
            Customer::create($validated);

            return redirect()
                ->route('customers.index')
                ->with('message', 'Customer created successfully.');
        } catch (\Throwable $e) {
            return back()
                ->with('error', 'Failed to create customer.')
                ->withInput();
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Customer $customer)
    {
        // Not used for now - could render a details page if needed
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Customer $customer)
    {
        return Inertia::render('Customers/Edit', [
            'customer' => $customer,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Customer $customer)
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:255'],
            'tax_id' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('customers', 'tax_id')->ignore($customer->id),
            ],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        try {
            $customer->update($validated);

            return redirect()
                ->route('customers.index')
                ->with('message', 'Customer updated successfully.');
        } catch (\Throwable $e) {
            return back()
                ->with('error', 'Failed to update customer.')
                ->withInput();
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Customer $customer)
    {
        try {
            $customer->delete();

            return back()->with('message', 'Customer deleted successfully.');
        } catch (\Throwable $e) {
            return back()->with('error', 'Failed to delete customer.');
        }
    }
}
