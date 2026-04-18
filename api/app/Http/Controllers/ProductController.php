<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\JsonResponse;

class ProductController extends Controller
{
    /**
     * GET /api/products
     *
     * Returns all products with their category and stock levels for both
     * warehouses. Uses eager loading to avoid N+1 queries.
     */
    public function index(): JsonResponse
    {
        $products = Product::with(['category', 'stocks.warehouse'])->get();

        $data = $products->map(function (Product $product) {
            $warehouseA = $product->stocks->firstWhere('warehouse_id', 1);
            $warehouseB = $product->stocks->firstWhere('warehouse_id', 2);

            return [
                'id'              => $product->id,
                'name'            => $product->name,
                'category'        => $product->category?->name,
                'warehouse_a_qty' => $warehouseA?->quantity ?? 0,
                'warehouse_b_qty' => $warehouseB?->quantity ?? 0,
                'reorder_level'   => $warehouseA?->reorder_level ?? $warehouseB?->reorder_level ?? 0,
                'warehouse_a_id'  => 1,
                'warehouse_b_id'  => 2,
            ];
        });

        return response()->json($data);
    }
}
