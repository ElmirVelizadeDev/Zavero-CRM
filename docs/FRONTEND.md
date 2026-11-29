# Frontend guide

The Vue 3 SPA uses TypeScript, Vite, Vue Router, Pinia, Axios, and Tailwind CSS 4. Its source and dependencies remain in `frontend/`; this guide is maintained in the repository-root `docs/`.

## Source organization

- `frontend/src/app/` contains the root component, browser entry point, layouts, router, and global styles.
- `frontend/src/features/` contains feature areas. The retained home page is under `frontend/src/features/website/home/`; planned CRM pages are scaffolds until their features are implemented.
- `frontend/src/shared/` contains cross-feature code, including the shared HTTP client in `frontend/src/shared/api/`.
- Shared UI foundations currently include `AppButton`, `AppCard`, `AppBreadcrumbs`, `AppIcon`, and the common feature scaffold. Shared responsive drawer behavior lives in `frontend/src/shared/composables/useResponsiveSidebar.ts`.
- Add layouts, shared components, composables, types, utilities, or assets only when real code needs them. Keep feature-specific code with its feature.

The app entry point is `frontend/src/app/main.ts`; it registers Vue Router and Pinia once. `frontend/src/app/App.vue` is the root component, and `frontend/src/app/router/index.ts` contains the lazy-loaded routes. The `@/` alias resolves to `frontend/src/`. Tailwind and global styles are loaded from `frontend/src/app/styles/main.css`; design tokens are in `tokens.css`.

Planned business areas include auth, dashboard, customers, leads, deals, tasks, activities, employees, and reports. Their route page scaffolds exist, but no business behavior or feature stores have been implemented.

See [frontend architecture](FRONTEND_ARCHITECTURE.md) for the route inventory, application areas, layouts, and feature conventions. See [style architecture](STYLE_ARCHITECTURE.md) for global CSS layers, design tokens, responsive rules, and page styling ownership.

All 72 currently registered pages import a dedicated, non-empty stylesheet from their feature's `styles/` directory. The 70 scaffold pages share `FeaturePlaceholder` for common presentation but keep a unique page class and their own stylesheet. The `npm test` check verifies this mapping and route uniqueness.

## API configuration

Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL` for the backend. The shared HTTP client defaults to `http://localhost:8000/api/v1` and sends credentialed requests. Initialize the Sanctum CSRF cookie separately before future state-changing requests; ordinary API requests do not initialize it. See [SPA authentication setup](SPA_AUTHENTICATION_SETUP.md).

## Static brand assets

Brand artwork served directly by Vite lives in `frontend/public/images/icons/`, grouped by purpose in lowercase kebab-case directories (`primary-logos/`, `standalone-symbols/`, `browser-favicons/`, `application-icons/`, `social-media/`, and `brand-presentation/`). Keep the original asset format and descriptive lowercase kebab-case filenames. Reference public assets from Vue templates with root-relative URLs, for example `/images/icons/primary-logos/zavero-logo-primary.svg`. The root `/favicon.svg` remains the app's browser favicon. See the pack's `documentation/BRAND-USAGE-GUIDE.md` for choosing a suitable logo variant.

## Development

From `frontend/`, run:

```sh
npm ci
npm run dev
npm run build
npm test
```

`npm run build` includes strict Vue/TypeScript project validation via `vue-tsc -b`. A separate lint tool is not currently configured.
