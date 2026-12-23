<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProductHotmix;
use App\Support\ActivityLogger;
use Illuminate\Http\Request;

class ProductHotmixApiController extends Controller
{
    public function index()
    {
        return response()->json(['data' => ProductHotmix::orderBy('name', 'asc')->get()]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|unique:products_hotmix,name',
            'description' => 'nullable|string',
            'price' => 'nullable|numeric',
        ]);
        $validated['price'] = $validated['price'] ?? 0;
        $product = ProductHotmix::create($validated);

        ActivityLogger::log(
            'ProductHotmix',
            $product->id,
            'Menambahkan data Produk Hotmix: ' . $product->name,
            null,
            ActivityLogger::snapshot($product),
        );

        return response()->json(['message' => 'Produk hotmix berhasil dibuat', 'data' => $product], 201);
    }

    public function show($id)
    {
        return response()->json(['data' => ProductHotmix::findOrFail($id)]);
    }

    public function update(Request $request, $id)
    {
        $product = ProductHotmix::findOrFail($id);
        $oldData = ActivityLogger::snapshot($product);

        $validated = $request->validate([
            'name' => 'required|string|unique:products_hotmix,name,' . $id,
            'description' => 'nullable|string',
            'price' => 'nullable|numeric',
        ]);
        $validated['price'] = $validated['price'] ?? 0;
        $product->update($validated);

        ActivityLogger::log(
            'ProductHotmix',
            $product->id,
            'Update Produk Hotmix: ' . $product->name,
            $oldData,
            ActivityLogger::snapshot($product->fresh()),
        );

        return response()->json(['message' => 'Produk hotmix berhasil diperbarui', 'data' => $product]);
    }

    public function destroy($id)
    {
        $product = ProductHotmix::findOrFail($id);

        ActivityLogger::log(
            'ProductHotmix',
            $product->id,
            'Menghapus data Produk Hotmix: ' . $product->name,
            ActivityLogger::snapshot($product),
            null,
        );

        $product->delete();

        return response()->json(['message' => 'Produk hotmix berhasil dihapus']);
    }
}