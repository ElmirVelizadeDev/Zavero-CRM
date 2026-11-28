# Backend architecture

The backend is a standalone Laravel JSON API. The Vue application is maintained separately in `frontend/`; do not add frontend assets, Blade pages, or npm build steps to `backend/`. Project documentation lives in the repository-root `docs/` directory.

## Request flow and versioning

1. `backend/bootstrap/app.php` registers `backend/routes/api.php` with Laravel's API middleware group and `/api` prefix. It also enables Sanctum's stateful API middleware and JSON rendering for API exceptions.
2. `backend/routes/api.php` adds the `v1` path and `api.v1.` route-name prefixes. The current-user route resolves to `App\Http\Controllers\Api\V1\UserController::show`.
3. `auth:sanctum` protects `GET /api/v1/user`. First-party SPA requests use the configured session-cookie and CSRF middleware; see [SPA authentication setup](SPA_AUTHENTICATION_SETUP.md).
4. The controller handles the HTTP boundary and returns the authenticated user using the existing model serialization behavior.

Laravel owns the `/api` prefix. Do not repeat it in route definitions. Keep version-specific controllers under `backend/app/Http/Controllers/Api/V1/` and use versioned route names such as `api.v1.user`. Keep routes in `backend/routes/api.php` until their number or complexity justifies splitting them.

## Directory responsibilities

- `backend/app/Http/Controllers/`: HTTP controllers, grouped by API version.
- `backend/app/Models/`: Eloquent models and model-level behavior.
- `backend/app/Providers/`: application service providers.
- `backend/bootstrap/`: application and middleware configuration.
- `backend/config/`: Laravel and package configuration.
- `backend/database/migrations/`, `backend/database/factories/`, and `backend/database/seeders/`: schema history, test data definitions, and explicit seed operations.
- `docs/`: project-wide architecture, setup, and authentication documentation.
- `backend/routes/`: HTTP route definitions.
- `backend/storage/`: ignored runtime files such as logs, sessions, cache, and uploaded files.
- `backend/tests/Feature/Api/V1/`: versioned API behavior tests. Keep cross-cutting SPA authentication tests in `backend/tests/Feature/`.

## Adding responsibilities

Add a Form Request when endpoint validation is substantial or reusable; keep authorization and validation there, not business operations. Add an API Resource when a stable response transformation or field allowlist provides value; preserve established response shapes unless a deliberate change is tested.

Controllers coordinate HTTP input and output. Add a focused action or service only when real business logic is multi-step or reusable. Keep straightforward persistence and relationships in Eloquent models. Do not add repositories, generic response wrappers, or empty directories by default. Configure shared middleware in `backend/bootstrap/app.php`; add application middleware only for a concrete cross-cutting concern.

## Data and tenancy

Keep schema changes in new migrations and test data in factories. Do not rewrite applied migrations. Single-company versus multi-company tenancy has not been decided, so do not add tenant columns, tables, packages, or middleware until that decision is made.

## Testing

Use focused PHPUnit feature tests for route behavior and authentication infrastructure. `actingAs()` verifies guard-level authorization, not the complete browser cookie/session login flow; test that full flow once login endpoints are implemented.
