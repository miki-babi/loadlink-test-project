<?php

use App\Models\Product;
use App\Models\Stock;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('it can report stock shortages and suggest sources', function () {
    // Arrange
    $warehouseA = Warehouse::factory()->create(['id' => 1, 'name' => 'Warehouse A']);
    $warehouseB = Warehouse::factory()->create(['id' => 2, 'name' => 'Warehouse B']);

    // Product 1: Shortage in A, enough in B -> Suggest B as source
    $product1 = Product::factory()->create(['name' => 'Short Product']);
    Stock::factory()->create([
        'product_id' => $product1->id,
        'warehouse_id' => $warehouseA->id,
        'quantity' => 5,
        'reorder_level' => 10,
    ]);
    Stock::factory()->create([
        'product_id' => $product1->id,
        'warehouse_id' => $warehouseB->id,
        'quantity' => 100,
        'reorder_level' => 20,
    ]);

    // Product 2: Shortage in B, but A also low -> No source suggested
    $product2 = Product::factory()->create(['name' => 'Critical Product']);
    Stock::factory()->create([
        'product_id' => $product2->id,
        'warehouse_id' => $warehouseA->id,
        'quantity' => 5,
        'reorder_level' => 10,
    ]);
    Stock::factory()->create([
        'product_id' => $product2->id,
        'warehouse_id' => $warehouseB->id,
        'quantity' => 2,
        'reorder_level' => 15,
    ]);

    // Act
    $response = $this->getJson('/api/report/shortages');

    // Assert
    $response->assertStatus(200)
        ->assertJsonCount(2)
        ->assertJsonFragment([
            'product_name' => 'Short Product',
        ])
        ->assertJsonFragment([
            'product_name' => 'Critical Product',
        ]);

    // Check product 1 suggestion (should suggest Warehouse B)
    $data = $response->json();
    $p1 = collect($data)->firstWhere('product_name', 'Short Product');

    expect($p1['shortages'])->toHaveCount(1);
    expect($p1['shortages'][0]['shortage_warehouse_id'])->toBe(1);
    expect($p1['shortages'][0]['suggested_source_id'])->toBe(2);

    // Check product 2 (both low, so shortages for both, but no suggestion for B from A)
    $p2 = collect($data)->firstWhere('product_name', 'Critical Product');
    expect($p2['shortages'])->toHaveCount(2);

    $shortageB = collect($p2['shortages'])->firstWhere('shortage_warehouse_id', 2);
    expect($shortageB['suggested_source_id'])->toBeNull();
});
