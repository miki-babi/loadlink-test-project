# Loadlink API

The backend engine for the Loadlink Inventory Management System, built with Laravel 11.

## 🚀 Overview

This API manages a multi-warehouse inventory system with features for:
- Product and category management.
- Real-time stock tracking across multiple warehouses.
- Atomic stock transfers with movement logging.
- Intelligent shortage reporting with transfer suggestions.

## 🛠️ Tech Stack

- **Framework**: [Laravel 11](https://laravel.com)
- **Database**: PostgreSQL / MySQL (Schema agnostic)
- **Auth**: [Laravel Sanctum](https://laravel.com/docs/sanctum)
- **Tooling**: [Laravel Boost](https://laravel.com/docs/ai) for agentic development.

## 📖 Documentation

For detailed technical specifications, including database schemas, raw SQL queries, and endpoint definitions, please refer to:

👉 **[Detailed API Documentation](docs/API.md)**

## 🚦 Getting Started

### Prerequisites
- PHP 8.2+
- Composer
- Node.js & NPM (for Vite assets, if any)

### Installation

1. **Clone the repository**
2. **Install dependencies**
   ```bash
   composer install
   npm install
   ```
3. **Setup environment**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
4. **Configure Database**
   Edit `.env` and set your database credentials.
5. **Run Migrations & Seeders**
   ```bash
   php artisan migrate --seed
   ```
6. **Start the server**
   ```bash
   php artisan serve
   ```

## 🧠 Core Logic Highlights

- **Atomic Transfers**: Uses database transactions and `SELECT FOR UPDATE` locks to ensure stock integrity during transfers between warehouses.
- **Optimized Reporting**: The shortage report uses a single optimized SQL self-join to find deficits across all warehouses in one query, avoiding the N+1 problem.

---
Built with ❤️ by the Loadlink Team.
