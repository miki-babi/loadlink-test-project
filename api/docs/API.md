# Loadlink API Documentation

Detailed technical documentation for the Loadlink Inventory Management API.

---

## 🔐 Authentication

The API uses **Laravel Sanctum** for authentication.

- **Type**: Bearer Token
- **Header**: `Authorization: Bearer <your_token>`
- **Protected Endpoints**: Currently only `GET /api/user` is explicitly protected by the `auth:sanctum` middleware in `api.php`. Other endpoints are public for internal dashboard use.

---

## 🗄️ Database Schema

### 🧩 Models & Tables

#### 🏷️ Categories (`categories`)
Groups products for reporting and filtering.
- `id`: Auto-incrementing ID.
- `name`: Category name (e.g., "Electronics", "Furniture").
- `timestamps`: `created_at`, `updated_at`.

#### 🏢 Warehouses (`warehouses`)
Storage locations.
- `id`: Auto-incrementing ID.
- `name`: Warehouse name (e.g., "Warehouse A", "Warehouse B").
- `timestamps`: `created_at`, `updated_at`.

#### 📦 Products (`products`)
Core inventory items.
- `id`: Auto-incrementing ID.
- `name`: Product name.
- `category_id`: Foreign key to `categories`.
- `timestamps`: `created_at`, `updated_at`.

#### 📉 Stock (`stock`)
The junction table linking products to warehouses with current quantity levels.
- `id`: Auto-incrementing ID.
- `product_id`: Foreign key to `products`.
- `warehouse_id`: Foreign key to `warehouses`.
- `quantity`: Current stock level (unsigned integer, defaults to `0`).
- `reorder_level`: Threshold for shortage reports (unsigned integer, defaults to `10`).
- `timestamps`: `created_at`, `updated_at`.
- **Constraint**: Unique index on `(product_id, warehouse_id)`.

#### 🔄 Stock Movements (`stock_movements`)
Historical log of inventory changes.
- `id`: Auto-incrementing ID.
- `product_id`: Foreign key to `products`.
- `from_warehouse_id`: Source warehouse (nullable).
- `to_warehouse_id`: Destination warehouse (nullable).
- `quantity`: Amount moved.
- `type`: Enum (`in`, `out`, `transfer`).
- `timestamps`: `created_at`, `updated_at`.

---

## 🚀 API Endpoints

### 👤 User
#### `GET /api/user`
Returns the currently authenticated user.

- **Auth Required**: Yes
- **Response**: `200 OK`
  ```json
  {
    "id": 1,
    "name": "Admin User",
    "email": "admin@loadlink.com",
    "email_verified_at": "...",
    "created_at": "...",
    "updated_at": "..."
  }
  ```

---

### 📦 Products
#### `GET /api/products`
Returns a flat list of all products with their category and current stock levels across both primary warehouses.

- **Auth Required**: No
- **Logic**: Uses Eloquent eager loading (`with(['category', 'stocks.warehouse'])`) to avoid N+1 issues.
- **Response Body**:
  ```json
  [
    {
      "id": 1,
      "name": "Product Name",
      "category": "Category Name",
      "warehouse_a_qty": 50,
      "warehouse_b_qty": 20,
      "reorder_level": 10,
      "warehouse_a_id": 1,
      "warehouse_b_id": 2
    }
  ]
  ```

---

### 📊 Reports
#### `GET /api/report/shortages`
Returns products where stock levels have fallen below the `reorder_level` in **either** warehouse. It also provides automated transfer suggestions if the other warehouse has surplus stock.

- **Auth Required**: No
- **Technical Detail (The Query)**:
  This endpoint executes a optimized self-join SQL query to fetch all relevant data in a single trip to the database:
  ```sql
  SELECT
      p.id AS product_id, p.name AS product_name, c.name AS category,
      s1.quantity AS wh_a_qty, s1.reorder_level AS wh_a_reorder,
      s2.quantity AS wh_b_qty, s2.reorder_level AS wh_b_reorder,
      w1.name AS wh_a_name, w2.name AS wh_b_name,
      w1.id AS wh_a_id, w2.id AS wh_b_id
  FROM products p
  JOIN categories c  ON c.id = p.category_id
  JOIN stock s1      ON s1.product_id = p.id AND s1.warehouse_id = 1
  JOIN stock s2      ON s2.product_id = p.id AND s2.warehouse_id = 2
  JOIN warehouses w1 ON w1.id = 1
  JOIN warehouses w2 ON w2.id = 2
  WHERE s1.quantity < s1.reorder_level
     OR s2.quantity < s2.reorder_level
  ORDER BY p.name
  ```
- **Suggestion Logic**:
  If a warehouse is in shortage, the system checks if the *other* warehouse has quantity greater than its own reorder level. If so, it populates `suggested_source_id`.
- **Response Body**:
  ```json
  [
    {
      "product_id": 1,
      "product_name": "Low Stock Item",
      "category": "Electronics",
      "shortages": [
        {
          "shortage_warehouse_id": 1,
          "shortage_warehouse_name": "Warehouse A",
          "current_qty": 5,
          "reorder_level": 10,
          "deficit": 5,
          "suggested_source_id": 2,
          "suggested_source_name": "Warehouse B",
          "source_available_qty": 45
        }
      ]
    }
  ]
  ```

---

### 🔄 Transfers
#### `POST /api/transfer`
Performs an atomic transfer of stock from one warehouse to another.

- **Auth Required**: No
- **Request Body**:
  ```json
  {
    "product_id": 1,
    "from_warehouse_id": 1,
    "to_warehouse_id": 2,
    "quantity": 10
  }
  ```
- **Validation Rules**:
  - `product_id`: Required, must exist in `products`.
  - `from_warehouse_id`: Required, must exist in `warehouses`.
  - `to_warehouse_id`: Required, must exist and be different from `from_warehouse_id`.
  - `quantity`: Required, minimum `1`.
- **Transaction Logic**:
  1. Starts a database transaction.
  2. Locks the source stock row (`lockForUpdate`).
  3. Validates that source quantity >= requested quantity.
  4. Locks the destination stock row.
  5. Decrements source quantity.
  6. Increments destination quantity.
  7. Creates **two** `stock_movements` records:
     - Type `out` for the source warehouse.
     - Type `in` for the destination warehouse.
  8. Commits the transaction.
- **Success Response**: `200 OK`
  ```json
  {
    "message": "Transfer completed successfully."
  }
  ```
- **Error Response**: `422 Unprocessable Entity` (e.g., Insufficient stock)
  ```json
  {
    "message": "Insufficient stock in source warehouse. Available: 4",
    "errors": {
      "quantity": ["Insufficient stock in source warehouse. Available: 4"]
    }
  }
  ```
