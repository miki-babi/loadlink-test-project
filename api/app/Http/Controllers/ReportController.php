<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    /**
     * GET /api/report/shortages
     *
     * Returns products where stock falls below reorder_level in either
     * warehouse. Executed in a SINGLE SQL query (self-join) — no per-product
     * PHP loops. The suggestion logic is a simple in-memory map over the
     * already-fetched flat result set.
     */
    public function shortages(): JsonResponse
    {
        // Single query: join stock twice (once per warehouse) then filter
        // rows where at least one warehouse is in shortage.
        $rows = DB::select("
            SELECT
                p.id                        AS product_id,
                p.name                      AS product_name,
                c.name                      AS category,
                s1.quantity                 AS wh_a_qty,
                s1.reorder_level            AS wh_a_reorder,
                s2.quantity                 AS wh_b_qty,
                s2.reorder_level            AS wh_b_reorder,
                w1.name                     AS wh_a_name,
                w2.name                     AS wh_b_name,
                w1.id                       AS wh_a_id,
                w2.id                       AS wh_b_id
            FROM products p
            JOIN categories c  ON c.id = p.category_id
            JOIN stock s1      ON s1.product_id = p.id AND s1.warehouse_id = 1
            JOIN stock s2      ON s2.product_id = p.id AND s2.warehouse_id = 2
            JOIN warehouses w1 ON w1.id = 1
            JOIN warehouses w2 ON w2.id = 2
            WHERE s1.quantity < s1.reorder_level
               OR s2.quantity < s2.reorder_level
            ORDER BY p.name
        ");

        // Transform flat rows — array_map, not a DB loop.
        $result = array_map(function ($row) {
            $shortages = [];

            if ($row->wh_a_qty < $row->wh_a_reorder) {
                $shortages[] = [
                    'shortage_warehouse_id'   => $row->wh_a_id,
                    'shortage_warehouse_name' => $row->wh_a_name,
                    'current_qty'             => $row->wh_a_qty,
                    'reorder_level'           => $row->wh_a_reorder,
                    'deficit'                 => $row->wh_a_reorder - $row->wh_a_qty,
                    'suggested_source_id'     => $row->wh_b_qty > $row->wh_b_reorder ? $row->wh_b_id   : null,
                    'suggested_source_name'   => $row->wh_b_qty > $row->wh_b_reorder ? $row->wh_b_name : null,
                    'source_available_qty'    => $row->wh_b_qty,
                ];
            }

            if ($row->wh_b_qty < $row->wh_b_reorder) {
                $shortages[] = [
                    'shortage_warehouse_id'   => $row->wh_b_id,
                    'shortage_warehouse_name' => $row->wh_b_name,
                    'current_qty'             => $row->wh_b_qty,
                    'reorder_level'           => $row->wh_b_reorder,
                    'deficit'                 => $row->wh_b_reorder - $row->wh_b_qty,
                    'suggested_source_id'     => $row->wh_a_qty > $row->wh_a_reorder ? $row->wh_a_id   : null,
                    'suggested_source_name'   => $row->wh_a_qty > $row->wh_a_reorder ? $row->wh_a_name : null,
                    'source_available_qty'    => $row->wh_a_qty,
                ];
            }

            return [
                'product_id'   => $row->product_id,
                'product_name' => $row->product_name,
                'category'     => $row->category,
                'shortages'    => $shortages,
            ];
        }, $rows);

        return response()->json($result);
    }
}
