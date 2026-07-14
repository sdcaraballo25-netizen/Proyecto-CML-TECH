<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    // GET /api/merchant/products
    public function index(Request $request)
    {
        $merchant = $request->user()->merchant;

        if (!$merchant) {
            return response()->json(['message' => 'Perfil de comerciante no encontrado.'], 404);
        }

        $products = Product::where('merchant_id', $merchant->id)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn($p) => $this->format($p));

        return response()->json($products);
    }

    // POST /api/merchant/products
    public function store(Request $request)
    {
        $merchant = $request->user()->merchant;

        if (!$merchant) {
            return response()->json(['message' => 'Perfil de comerciante no encontrado.'], 404);
        }

        $data = $request->validate([
            'name'        => 'required|string|max:255',
            'description' => 'nullable|string',
            'category'    => 'required|string|max:100',
            'unit'        => 'nullable|string|max:20',
            'price'       => 'required|numeric|min:0',
            'margin'      => 'nullable|numeric|min:0|max:100',
            'stock'       => 'nullable|integer|min:0',
            'min_stock'   => 'nullable|integer|min:0',
            'image'       => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('products', 'public');
        }

        $product = Product::create([
            'merchant_id' => $merchant->id,
            'name'        => $data['name'],
            'description' => $data['description'] ?? null,
            'category'    => $data['category'],
            'unit'        => $data['unit'] ?? 'UND',
            'price_usd'   => $data['price'],
            'margin'      => $data['margin'] ?? 0,
            'stock'       => $data['stock'] ?? 0,
            'min_stock'   => $data['min_stock'] ?? 5,
            'image'       => $imagePath,
            'is_active'   => true,
        ]);

        return response()->json($this->format($product), 201);
    }

    // GET /api/merchant/products/{id}
    public function show(Request $request, string $id)
    {
        $merchant = $request->user()->merchant;
        $product  = Product::where('id', $id)->where('merchant_id', $merchant->id)->firstOrFail();
        return response()->json($this->format($product));
    }

    // PUT /api/merchant/products/{id}
    public function update(Request $request, string $id)
    {
        $merchant = $request->user()->merchant;
        $product  = Product::where('id', $id)->where('merchant_id', $merchant->id)->firstOrFail();

        $data = $request->validate([
            'name'        => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'category'    => 'sometimes|string|max:100',
            'unit'        => 'nullable|string|max:20',
            'price'       => 'sometimes|numeric|min:0',
            'margin'      => 'nullable|numeric|min:0|max:100',
            'stock'       => 'nullable|integer|min:0',
            'min_stock'   => 'nullable|integer|min:0',
            'image'       => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        if ($request->hasFile('image')) {
            if ($product->image) {
                Storage::disk('public')->delete($product->image);
            }
            $data['image'] = $request->file('image')->store('products', 'public');
        }

        if (isset($data['price'])) {
            $data['price_usd'] = $data['price'];
            unset($data['price']);
        }

        $product->update($data);

        return response()->json($this->format($product));
    }

    // DELETE /api/merchant/products/{id}
    public function destroy(Request $request, string $id)
    {
        $merchant = $request->user()->merchant;
        $product  = Product::where('id', $id)->where('merchant_id', $merchant->id)->firstOrFail();

        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }

        $product->delete();
        return response()->json(['message' => 'Producto eliminado.']);
    }

    // POST /api/merchant/products/{id}/toggle
    public function toggleActive(Request $request, string $id)
    {
        $merchant = $request->user()->merchant;
        $product  = Product::where('id', $id)->where('merchant_id', $merchant->id)->firstOrFail();
        $product->update(['is_active' => !$product->is_active]);
        return response()->json(['message' => 'Estado actualizado.', 'is_active' => $product->is_active]);
    }

    private function format(Product $p): array
    {
        return [
            'id'             => $p->id,
            'merchant_id'    => $p->merchant_id,
            'name'           => $p->name,
            'description'    => $p->description,
            'category'       => $p->category,
            'unit'           => $p->unit ?? 'UND',
            'price'          => $p->price_usd,
            'price_usd'      => $p->price_usd,
            'margin'         => $p->margin ?? 0,
            'stock'          => $p->stock,
            'stock_quantity' => $p->stock,
            'min_stock'      => $p->min_stock,
            'image'          => $p->image ? asset('storage/' . $p->image) : null,
            'is_active'      => $p->is_active,
            'created_at'     => $p->created_at,
            'updated_at'     => $p->updated_at,
        ];
    }
}