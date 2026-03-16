<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Product;
use Illuminate\Http\Request;

class CartController extends Controller
{
    // GET /api/cart
    public function index(Request $request)
    {
        $items = Cart::with('product.category')
            ->where('user_id', $request->user()->id)
            ->get();

        $total = $items->sum(function ($item) {
            $price = $item->product->sale_price ?? $item->product->price;
            return $price * $item->quantity;
        });

        return response()->json([
            'items' => $items,
            'total' => round($total, 2),
            'count' => $items->count(),
        ]);
    }

    // POST /api/cart
    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|integer|exists:products,id',
            'quantity'   => 'required|integer|min:1|max:100',
        ]);

        $product = Product::findOrFail($validated['product_id']);

        if ($product->stock < $validated['quantity']) {
            return response()->json(['message' => 'Not enough stock available'], 422);
        }

        $cartItem = Cart::updateOrCreate(
            [
                'user_id'    => $request->user()->id,
                'product_id' => $validated['product_id'],
            ],
            ['quantity' => $validated['quantity']]
        );

        return response()->json($cartItem->load('product'), 201);
    }

    // PUT /api/cart/{cart}
    public function update(Request $request, Cart $cart)
    {
        if ($cart->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'quantity' => 'required|integer|min:1|max:100',
        ]);

        $cart->update($validated);
        return response()->json($cart->load('product'));
    }

    // DELETE /api/cart/{cart}
    public function destroy(Request $request, Cart $cart)
    {
        if ($cart->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $cart->delete();
        return response()->json(['message' => 'Item removed from cart']);
    }
}