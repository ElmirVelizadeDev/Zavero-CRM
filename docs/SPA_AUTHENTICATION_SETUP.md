# Sanctum SPA Authentication Setup

## Local URLs and environment

- Laravel API: `http://localhost:8000`
- Vue development server: `http://localhost:5173`
- Protected current-user endpoint: `GET http://localhost:8000/api/v1/user`

Keep the same hostname (`localhost`) in both URLs. Ports may differ. The local backend `.env` should set:

```dotenv
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
SESSION_DRIVER=file
SESSION_DOMAIN=null
SESSION_SECURE_COOKIE=false
SESSION_SAME_SITE=lax
SANCTUM_STATEFUL_DOMAINS=localhost:5173,localhost:8000
```

`SESSION_DOMAIN=null` keeps the session cookie host-only. `secure=false` is for local HTTP only. Use HTTPS, a secure cookie, and production hostnames in deployment. Keep `.env` private.

## SPA authentication flow

Sanctum SPA authentication uses Laravel's session guard and encrypted cookies. It does not require personal access tokens for the first-party Vue SPA. Laravel's stateful API middleware recognizes requests from the configured frontend origin and applies the cookie, session, and CSRF middleware.

Before a state-changing request, initialize the CSRF cookie:

```js
await axios.get('http://localhost:8000/sanctum/csrf-cookie', {
  withCredentials: true,
})
```

Configure Axios to send and accept cookies and to copy the `XSRF-TOKEN` cookie into the `X-XSRF-TOKEN` header:

```js
axios.defaults.baseURL = 'http://localhost:8000'
axios.defaults.withCredentials = true
axios.defaults.withXSRFToken = true
```

The actual login or registration request can then be made to its future API endpoint. No login or registration endpoints are included yet.

## Verify the current-user endpoint

With the backend running, an unauthenticated request should return JSON with HTTP `401`:

```sh
curl -i -H "Accept: application/json" http://localhost:8000/api/v1/user
```

After a future login request succeeds in the browser, an Axios request to `/api/v1/user` with credentials should return the authenticated user's JSON representation. Call `/sanctum/csrf-cookie` again if the CSRF token expires.

## Troubleshooting

- **CORS error:** use `localhost` consistently, verify the Vue origin is exactly `http://localhost:5173`, and check `FRONTEND_URL` and `SANCTUM_STATEFUL_DOMAINS`. Restart Laravel after changing `.env` and clear cached config.
- **Cookies missing:** ensure Axios has `withCredentials` enabled, the browser requests the CSRF endpoint first, and local cookies are not marked secure while using HTTP.
- **419 response:** initialize `/sanctum/csrf-cookie` and allow Axios to send `X-XSRF-TOKEN`; do not disable CSRF middleware.
- **401 after login:** check the browser's session cookie, matching `localhost` hostnames, `SESSION_DOMAIN`, and stateful domain configuration. `127.0.0.1` and `localhost` are different cookie hosts.
