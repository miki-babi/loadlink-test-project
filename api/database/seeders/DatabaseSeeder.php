<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\Stock;
use App\Models\Warehouse;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Warehouses ──────────────────────────────────────────────────────
        $warehouseA = Warehouse::create(['name' => 'Warehouse A']);
        $warehouseB = Warehouse::create(['name' => 'Warehouse B']);

        // ── Categories ──────────────────────────────────────────────────────
        $electronics = Category::create(['name' => 'Electronics']);
        $clothing    = Category::create(['name' => 'Clothing']);
        $food        = Category::create(['name' => 'Food']);
        $tools       = Category::create(['name' => 'Tools']);

        // ── Products & Stock ─────────────────────────────────────────────────
        // Format: [name, category, wh_a_qty, wh_b_qty, reorder_level]
        $products = [
            // Electronics — some shortages
            ['Wireless Headphones',   $electronics, 5,  30, 15],   // A shortage
            ['USB-C Hub',             $electronics, 22, 3,  10],   // B shortage
            ['Mechanical Keyboard',   $electronics, 18, 20, 10],   // OK
            ['4K Webcam',             $electronics, 2,  4,  12],   // both shortage

            // Clothing
            ['Winter Jacket (L)',     $clothing,    8,  50, 10],   // A shortage
            ['Running Shoes (42)',    $clothing,    35, 15, 8],    // OK
            ['Denim Jeans (32)',      $clothing,    6,  3,  12],   // both shortage

            // Food
            ['Organic Coffee Beans',  $food,        40, 5,  10],   // B shortage
            ['Extra Virgin Olive Oil',$food,        25, 30, 10],   // OK
            ['Himalayan Pink Salt',   $food,        7,  60, 15],   // A shortage

            // Tools
            ['Cordless Drill',        $tools,       12, 8,  10],   // OK
            ['Torque Wrench Set',     $tools,       3,  2,  10],   // both shortage
        ];

        foreach ($products as [$name, $category, $whAQty, $whBQty, $reorder]) {
            $product = Product::create([
                'name'        => $name,
                'category_id' => $category->id,
            ]);

            Stock::create([
                'product_id'   => $product->id,
                'warehouse_id' => $warehouseA->id,
                'quantity'     => $whAQty,
                'reorder_level'=> $reorder,
            ]);

            Stock::create([
                'product_id'   => $product->id,
                'warehouse_id' => $warehouseB->id,
                'quantity'     => $whBQty,
                'reorder_level'=> $reorder,
            ]);
        }
    }
}
