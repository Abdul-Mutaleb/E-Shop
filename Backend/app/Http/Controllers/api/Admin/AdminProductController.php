<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class AdminProductController extends Controller
{
    // GET /api/admin/products
    public function index(Request $request)
    {
        $query = Product::with('category');

        if ($request->filled('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        return response()->json($query->latest()->paginate(15));
    }

    // POST /api/admin/products
    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id'  => 'required|exists:categories,id',
            'name'         => 'required|string|max:255|unique:products,name',
            'description'  => 'nullable|string',
            'price'        => 'required|numeric|min:0',
            'sale_price'   => 'nullable|numeric|min:0|lt:price',
            'stock'        => 'required|integer|min:0',
            'image'        => 'nullable|image|mimes:jpg,jpeg,png,webp|max:3072',
            'is_featured'  => 'nullable|boolean',
            'is_active'    => 'nullable|boolean',
        ]);

        $validated['slug']        = Str::slug($validated['name']);
        $validated['is_featured'] = $request->boolean('is_featured', false);
        $validated['is_active']   = $request->boolean('is_active', true);

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('products', 'public');
        }

        $product = Product::create($validated);
        return response()->json($product->load('category'), 201);
    }

    // GET /api/admin/products/{id}
    public function show(Product $product)
    {
        return response()->json($product->load(['category', 'images']));
    }

    // POST /api/admin/products/{id}?_method=PUT  (multipart form support)
    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'category_id'  => 'sometimes|exists:categories,id',
            'name'         => 'sometimes|string|max:255|unique:products,name,' . $product->id,
            'description'  => 'nullable|string',
            'price'        => 'sometimes|numeric|min:0',
            'sale_price'   => 'nullable|numeric|min:0',
            'stock'        => 'sometimes|integer|min:0',
            'image'        => 'nullable|image|mimes:jpg,jpeg,png,webp|max:3072',
            'is_featured'  => 'nullable|boolean',
            'is_active'    => 'nullable|boolean',
        ]);

        if (isset($validated['name'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        if ($request->hasFile('image')) {
            if ($product->image) {
                Storage::disk('public')->delete($product->image);
            }
            $validated['image'] = $request->file('image')->store('products', 'public');
        }

        $product->update($validated);
        return response()->json($product->load('category'));
    }

    // DELETE /api/admin/products/{id}
    public function destroy(Product $product)
    {
        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }
        $product->delete();
        return response()->json(['message' => 'Product deleted successfully']);
    }
}