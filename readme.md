# Loadlink

Loadlink is a two-part inventory management project:

- `front/`: a React + TypeScript dashboard for viewing stock, shortage reports, and transfer suggestions.
- `api/`: a Laravel API that manages products, warehouses, stock, reports, and transfers.

The app is built around a simple multi-warehouse workflow:

- View products and stock levels in Warehouse A and Warehouse B.
- Detect shortages based on reorder levels.
- Suggest and submit stock transfers between warehouses.

## Project Structure

```text
Loadlink/
├── front/          # React + Vite frontend
├── api/            # Laravel API
└── readme.md       # Project guide
```

## Tech Stack

- Frontend: React 19, TypeScript, Vite, Redux Toolkit, React Router
- Backend: Laravel 13, PHP, Pest, Sanctum
- Database: MySQL by default

## Prerequisites

Install these before starting:

- Node.js 20+ and npm
- PHP 8.4 recommended
- Composer 2+
- MySQL 8+ or compatible MariaDB

Note: `api/composer.json` allows PHP `^8.3`, but the currently installed locked dependencies in `api/vendor` may require PHP `8.4`. If `php artisan` fails with a Composer platform check error, switch to PHP 8.4 before continuing.

## Backend Setup

1. Move into the API project:

```bash
cd api
```

2. Install dependencies:

```bash
composer install
npm install
```

3. Create the environment file:

```bash
cp .env.example .env
```

4. Update database settings in `.env` as needed. The defaults are:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=api
DB_USERNAME=root
DB_PASSWORD=
```

5. Generate the application key and run migrations:

```bash
php artisan key:generate
php artisan migrate
```

6. Start the API server:

```bash
php artisan serve --host=localhost --port=8000
```

The API will be available at `http://localhost:8000`.

## Frontend Setup

1. Open a new terminal and move into the frontend project:

```bash
cd front
```

2. Install dependencies:

```bash
npm install
```

3. Start the Vite dev server:

```bash
npm run dev
```

The frontend will usually be available at `http://localhost:5173`.

Important: the frontend API client is currently hardcoded to `http://localhost:8000/api`, so the Laravel server should be running on that exact base URL during local development.

## Running the App Locally

Use two terminals:

1. Backend

```bash
cd api
php artisan serve --host=localhost --port=8000
```

2. Frontend

```bash
cd front
npm run dev
```

Then open `http://localhost:5173`.

## Main API Endpoints

These are the primary endpoints used by the frontend:

- `GET /api/products`: list products with category and stock levels for both warehouses
- `GET /api/report/shortages`: return shortages and suggested source warehouses
- `POST /api/transfer`: move stock atomically between warehouses

There is also an authenticated `GET /api/user` route protected by Sanctum.

For full backend details, see [api/docs/API.md](api/docs/API.md).

## Running Tests

### Backend Tests

The API uses Pest via Laravel’s test runner.

Before running tests, make sure the test database exists. `api/phpunit.xml` is currently configured to use:

```env
DB_CONNECTION=mysql
DB_DATABASE=loadlink_test
```

Create that database in MySQL, then run:

```bash
cd api
php artisan test
```

To run a specific file:

```bash
php artisan test tests/Feature/TransferTest.php
```

### Frontend Checks

There is no dedicated frontend test runner configured yet. The current verification commands are:

```bash
cd front
npm run lint
npm run build
```

## Useful Development Commands

### API

```bash
composer test
php artisan migrate:fresh
php artisan route:list
```

### Frontend

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

## Troubleshooting

### Frontend cannot reach the API

- Make sure the backend is running on `http://localhost:8000`
- Make sure MySQL is running and migrations have been applied

### `php artisan` fails with a PHP version error

- Check `php -v`
- Use PHP 8.4 if Composer reports a platform requirement failure

### Tests fail because the database does not exist

- Create the `loadlink_test` database
- Re-run `php artisan test`

## What the Frontend Covers

The frontend currently exposes two core pages:

- `/`: product inventory overview with stock status and transfer actions
- `/shortages`: shortage report with suggested transfer sources

Both pages rely on the Laravel API being available locally.
