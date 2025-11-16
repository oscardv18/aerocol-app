<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    /**
     * Show dashboard stats.
     */
    public function index()
    {
        $total_sales = Sale::sum('total');
        $accounts_receivable = Sale::where('status', 'confirmed')->sum('total');
        $aov = Sale::average('total');
        $top_salesperson = Sale::select('user_id', DB::raw('SUM(total) as total_sales'))->with('user:id,name')->groupBy('user_id')->orderBy('total_sales', 'desc')->first();

        $overdue_invoices = Sale::with('customer:id,customer_name')->where('status', 'confirmed')->where('due_date', '<', now())->orderBy('due_date', 'asc')->get();
        $top_customers = Sale::select('customer_id', DB::raw('SUM(total) as total_spent'))->with('customer:id,customer_name')->groupBy('customer_id')->orderBy('total_spent', 'desc')->take(5)->get();
        $recent_sales = Sale::with('customer:id,customer_name')->latest()->take(5)->get(['id', 'customer_id', 'total', 'status']);

        return Inertia::render('dashboard', [
            'kpis' => [
                'total_sales' => $total_sales,
                'accounts_receivable' => $accounts_receivable,
                'aov' => $aov,
                'top_salesperson_name' => $top_salesperson?->user?->name ?? 'N/A',
            ],
            'overdue_invoices' => $overdue_invoices,
            'top_customers' => $top_customers,
            'recent_sales' => $recent_sales,
        ]);
    }
}
