# Frontend guide

The Vue 3 SPA uses TypeScript, Vite, Vue Router, Pinia, Axios, and Tailwind CSS 4. Its source and dependencies remain in `frontend/`; this guide is maintained in the repository-root `docs/`.

## Source organization

- `frontend/src/app/` contains the root component, browser entry point, router, global styles, and app-level pages such as the not-found page.
- `frontend/src/features/` contains implemented feature areas. The current home page is under `frontend/src/features/home/`; add feature directories only when they have real code.
- `frontend/src/shared/` contains cross-feature code, including the shared HTTP client in `frontend/src/shared/api/`.
- Add layouts, shared components, composables, types, utilities, or assets only when real code needs them. Keep feature-specific code with its feature.

The app entry point is `frontend/src/app/main.ts`; it registers Vue Router and Pinia once. `frontend/src/app/App.vue` is the root component, and `frontend/src/app/router/index.ts` contains the lazy-loaded routes. The `@/` alias resolves to `frontend/src/`. Tailwind and global styles are loaded from `frontend/src/app/styles/main.css`; design tokens are in `variables.css`.

Potential future areas include auth, dashboard, customers, leads, deals, tasks, activities, employees, and reports. Add each only when implementation begins; no CRM feature modules or stores exist yet.

## API configuration

Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL` for the backend. The shared HTTP client defaults to `http://localhost:8000/api/v1` and sends credentialed requests. Initialize the Sanctum CSRF cookie separately before future state-changing requests; ordinary API requests do not initialize it. See [SPA authentication setup](SPA_AUTHENTICATION_SETUP.md).

## Development

From `frontend/`, run:

```sh
npm ci
npm run dev
npm run build
```
