<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    // GET /api/orders
    public function index(Request $request)
    {
        $orders = Order::with('orderItems.product')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->paginate(10);

        return response()->json($orders);
    }

    // GET /api/orders/{id}
    public function show(Request $request, Order $order)
    {
        if ($order->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        return response()->json($order->load('orderItems.product'));
    }

    // POST /api/orders — Place order from cart
    public function store(Request $request)
    {
        $validated = $request->validate([
            'shipping_name'    => 'required|string|max:255',
            'shipping_phone'   => 'required|string|max:30',
            'shipping_address' => 'required|string|max:500',
            'shipping_city'    => 'required|string|max:100',
            'payment_method'   => 'required|in:cod,card,bank_transfer',
            'notes'            => 'nullable|string|max:1000',
        ]);

        $userId    = $request->user()->id;
        $cartItems = Cart::with('product')->where('user_id', $userId)->get();

        if ($cartItems->isEmpty()) {
            return response()->json(['message' => 'Your cart is empty'], 422);
        }

        // Check stock for each item
        foreach ($cartItems as $item) {
            if ($item->product->stock < $item->quantity) {
                return response()->json([
                    'message' => 'Insufficient stock for: ' . $item->product->name
                ], 422);
            }
        }

        $total = $cartItems->sum(function ($item) {
            return ($item->product->sale_price ?? $item->product->price) * $item->quantity;
        });

        // Wrap in DB transaction for safety
        $order = DB::transaction(function () use ($validated, $userId, $cartItems, $total) {
            $order = Order::create(array_merge($validated, [
                'user_id'      => $userId,
                'order_number' => 'ORD-' . strtoupper(uniqid()),
                'total_amount' => round($total, 2),
            ]));

            foreach ($cartItems as $item) {
                $price = $item->product->sale_price ?? $item->product->price;
                $order->orderItems()->create([
                    'product_id'   => $item->product_id,
                    'product_name' => $item->product->name,
                    'price'        => $price,
                    'quantity'     => $item->quantity,
                    'subtotal'     => round($price * $item->quantity, 2),
                ]);
                // Reduce product stock
                $item->product->decrement('stock', $item->quantity);
            }

            // Clear cart after order
            Cart::where('user_id', $userId)->delete();

            return $order;
        });

        return response()->json($order->load('orderItems.product'), 201);
    }
}