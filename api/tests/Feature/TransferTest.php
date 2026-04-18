<?php

use App\Models\Product;
use App\Models\Stock;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('it can transfer stock between warehouses', function () {
    // Arrange
    $warehouseA = Warehouse::factory()->create(['id' => 1]);
    $warehouseB = Warehouse::factory()->create(['id' => 2]);
    $product = Product::factory()->create();

    Stock::factory()->create([
        'product_id' => $product->id,
        'warehouse_id' => $warehouseA->id,
        'quantity' => 100,
    ]);
    Stock::factory()->create([
        'product_id' => $product->id,
        'warehouse_id' => $warehouseB->id,
        'quantity' => 50,
    ]);

    // Act
    $response = $this->postJson('/api/transfer', [
        'product_id' => $product->id,
        'from_warehouse_id' => $warehouseA->id,
        'to_warehouse_id' => $warehouseB->id,
        'quantity' => 30,
    ]);

    // Assert
    $response->assertStatus(200)
        ->assertJson(['message' => 'Transfer completed successfully.']);

    $this->assertDatabaseHas('stock', [
        'product_id' => $product->id,
        'warehouse_id' => $warehouseA->id,
        'quantity' => 70,
    ]);

    $this->assertDatabaseHas('stock', [
        'product_id' => $product->id,
        'warehouse_id' => $warehouseB->id,
        'quantity' => 80,
    ]);

    // Check stock movements (should be 2: one out, one in)
    $this->assertDatabaseCount('stock_movements', 2);
});

test('it fails if source warehouse has insufficient stock', function () {
    // Arrange
    $warehouseA = Warehouse::factory()->create(['id' => 1]);
    $warehouseB = Warehouse::factory()->create(['id' => 2]);
    $product = Product::factory()->create();

    Stock::factory()->create([
        'product_id' => $product->id,
        'warehouse_id' => $warehouseA->id,
        'quantity' => 10,
    ]);
    Stock::factory()->create([
        'product_id' => $product->id,
        'warehouse_id' => $warehouseB->id,
        'quantity' => 50,
    ]);

    // Act
    $response = $this->postJson('/api/transfer', [
        'product_id' => $product->id,
        'from_warehouse_id' => $warehouseA->id,
        'to_warehouse_id' => $warehouseB->id,
        'quantity' => 30,
    ]);

    // Assert
    $response->assertStatus(422)
        ->assertJsonValidationErrors(['quantity']);
});
