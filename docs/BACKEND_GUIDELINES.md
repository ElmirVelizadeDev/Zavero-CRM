# Backend contribution guidelines

- Keep `backend/` focused on the Laravel 13 JSON API. The Vue application lives separately in `frontend/`.
- Preserve the Sanctum SPA cookie flow, `statefulApi()` middleware, credentialed CORS settings, and `/api/v1` route prefix.
- Do not put credentials in source control. Keep `.env` and the existing `APP_KEY` private and unchanged.
- Avoid destructive database commands; inspect migration status before applying migrations.
- Keep changes within the requested scope and run `php artisan test` after backend changes.
