# Brave & Bloom web app

A React single-page app for discovering and registering for community events,
with a small admin board for managing events and registrations.

## Run locally

```bash
npm install
npm run dev
```

By default, Vite proxies `/api` requests to `http://127.0.0.1:8000`, where the
`brave-service` API should be running. Set `BACKEND_URL` to use a different
local API host.

For a separately hosted API, set `VITE_API_URL` to its API prefix, for example
`https://api.example.com/api/v1`, and allow the deployed UI origin in the
backend's `CORS_ORIGINS` setting.

Admin users sign in with accounts provisioned through the backend's private
`create-admin` command. There is no public admin registration.
