<?php

use App\Models\Product;
use App\Models\Stock;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('it can list all products with stock levels', function () {
    // Arrange: Create warehouses with specific IDs (as expected by controller)
    $warehouseA = Warehouse::factory()->create(['id' => 1, 'name' => 'Warehouse A']);
    $warehouseB = Warehouse::factory()->create(['id' => 2, 'name' => 'Warehouse B']);

    // Create a product with stock in both warehouses
    $product = Product::factory()->create(['name' => 'Widget']);
    Stock::factory()->create([
        'product_id' => $product->id,
        'warehouse_id' => $warehouseA->id,
        'quantity' => 50,
        'reorder_level' => 10,
    ]);
    Stock::factory()->create([
        'product_id' => $product->id,
        'warehouse_id' => $warehouseB->id,
        'quantity' => 100,
        'reorder_level' => 20,
    ]);

    // Act
    $response = $this->getJson('/api/products');

    // Assert
    $response->assertStatus(200)
        ->assertJsonCount(1)
        ->assertJsonFragment([
            'name' => 'Widget',
            'warehouse_a_qty' => 50,
            'warehouse_b_qty' => 100,
            'reorder_level' => 10,
        ]);
});
