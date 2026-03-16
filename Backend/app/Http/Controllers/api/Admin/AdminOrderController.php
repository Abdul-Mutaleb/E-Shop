<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class AdminOrderController extends Controller
{
    // GET /api/admin/orders
    public function index(Request $request)
    {
        $query = Order::with(['user', 'orderItems.product']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return response()->json($query->latest()->paginate(20));
    }

    // GET /api/admin/orders/{id}
    public function show(Order $order)
    {
        return response()->json($order->load(['user', 'orderItems.product']));
    }

    // PATCH /api/admin/orders/{id}/status
    public function updateStatus(Request $request, Order $order)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,processing,shipped,delivered,cancelled',
        ]);

        $order->update(['status' => $validated['status']]);
        return response()->json([
            'message' => 'Order status updated',
            'order'   => $order->load(['user', 'orderItems.product']),
        ]);
    }

    // GET /api/admin/dashboard/stats
    public function stats()
    {
        return response()->json([
            'total_orders'    => Order::count(),
            'pending_orders'  => Order::where('status', 'pending')->count(),
            'total_products'  => \App\Models\Product::count(),
            'total_customers' => \App\Models\User::where('role', 'customer')->count(),
            'total_revenue'   => Order::where('status', 'delivered')->sum('total_amount'),
            'recent_orders'   => Order::with('user')->latest()->take(5)->get(),
        ]);
    }
}