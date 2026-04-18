<?php

namespace App\Http\Controllers;

use App\Models\Stock;
use App\Models\StockMovement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransferController extends Controller
{
    /**
     * POST /api/transfer
     *
     * Body: { product_id, from_warehouse_id, to_warehouse_id, quantity }
     *
     * Atomically transfers stock between warehouses and records two
     * stock_movements rows (out from source, in to destination).
     */
    public function transfer(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id'        => 'required|integer|exists:products,id',
            'from_warehouse_id' => 'required|integer|exists:warehouses,id',
            'to_warehouse_id'   => 'required|integer|exists:warehouses,id|different:from_warehouse_id',
            'quantity'          => 'required|integer|min:1',
        ]);

        $productId   = $validated['product_id'];
        $fromId      = $validated['from_warehouse_id'];
        $toId        = $validated['to_warehouse_id'];
        $qty         = $validated['quantity'];

        DB::transaction(function () use ($productId, $fromId, $toId, $qty) {
            // Lock both stock rows for the duration of the transaction
            $source = Stock::where('product_id', $productId)
                ->where('warehouse_id', $fromId)
                ->lockForUpdate()
                ->first();

            if (! $source || $source->quantity < $qty) {
                throw ValidationException::withMessages([
                    'quantity' => "Insufficient stock in source warehouse. Available: " . ($source?->quantity ?? 0),
                ]);
            }

            $destination = Stock::where('product_id', $productId)
                ->where('warehouse_id', $toId)
                ->lockForUpdate()
                ->firstOrFail();

            // Decrement source
            $source->decrement('quantity', $qty);

            // Increment destination
            $destination->increment('quantity', $qty);

            // Record movement out
            StockMovement::create([
                'product_id'        => $productId,
                'from_warehouse_id' => $fromId,
                'to_warehouse_id'   => null,
                'quantity'          => $qty,
                'type'              => 'out',
            ]);

            // Record movement in
            StockMovement::create([
                'product_id'        => $productId,
                'from_warehouse_id' => null,
                'to_warehouse_id'   => $toId,
                'quantity'          => $qty,
                'type'              => 'in',
            ]);
        });

        return response()->json([
            'message' => 'Transfer completed successfully.',
        ]);
    }
}
