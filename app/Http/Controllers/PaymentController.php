<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Sale;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'sale_id' => ['required', 'exists:sales,id'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'payment_method' => ['nullable', 'in:cash,card,bank_transfer,other'],
            'reference_number' => ['nullable', 'string', 'max:255'],
        ]);

        try {
            $sale = \Illuminate\Support\Facades\DB::transaction(function () use ($validated) {
                // Create the payment
                $payment = Payment::create([
                    'sale_id' => $validated['sale_id'],
                    'amount' => $validated['amount'],
                    'payment_method' => $validated['payment_method'] ?? 'cash',
                    'reference_number' => $validated['reference_number'] ?? null,
                ]);

                // Load parent sale and its payments inside the transaction
                $sale = \App\Models\Sale::with('payments')
                    ->lockForUpdate()
                    ->findOrFail($validated['sale_id']);

                // If the sale is fully paid (or overpaid), mark it as paid
                $paid = (float) $sale->payments->sum('amount');
                if ((float) $sale->total <= $paid) {
                    $sale->update(['status' => 'paid']);
                }

                return $sale;
            });

            return redirect()
                ->route('sales.show', $sale)
                ->with('message', 'Payment recorded successfully.');
        } catch (\Throwable $e) {
            return back()
                ->with('error', 'Failed to record payment.')
                ->withInput();
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Payment $payment)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Payment $payment)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Payment $payment)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Payment $payment)
    {
        try {
            $payment->delete();

            return back()->with('message', 'Payment deleted successfully.');
        } catch (\Throwable $e) {
            return back()->with('error', 'Failed to delete payment.');
        }
    }
}
