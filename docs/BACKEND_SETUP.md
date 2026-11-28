# Backend setup

The backend is a standalone Laravel 13 JSON API for the Vue SPA in `../frontend`. The project targets PHP 8.5 and MySQL 8; Composer declares the supported PHP constraint.

## Local setup

From `backend/`, install dependencies and configure `.env` from `.env.example` only if no local `.env` exists. Set the MySQL connection for the intended Zavero database. Keep the existing `APP_KEY`; generate a key only for a new environment whose key is empty.

```sh
composer install
php artisan migrate:status
php artisan migrate
php artisan serve
```

Do not run `composer run setup` against an existing installation: its current script runs `key:generate` and `migrate --force`. Review the environment and migration status before any setup operation that could rotate the key or change a database.

Run backend tests with `php artisan test`. This directory does not build browser assets; use the [frontend guide](FRONTEND.md) for Vue development commands.

See [backend architecture](ARCHITECTURE.md) for request flow and code organization, and [SPA authentication setup](SPA_AUTHENTICATION_SETUP.md) for the cookie flow and endpoint details.
