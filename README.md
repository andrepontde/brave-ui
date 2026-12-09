# Brave & Abroad

A React single-page app for discovering and registering for community events,
reading community updates, and an admin board for managing events, registrations
and the info board.

## Run locally

Use Node.js 20.19 or newer. From a WSL terminal, make sure `node` and `npm` are
the Linux/WSL versions, not the Windows executables under `/mnt/c`. If you use
nvm, run `nvm install && nvm use` in this folder to select the version in
`.nvmrc`.

```bash
cd brave-ui
npm --version
npm install
npm run dev
```

By default, Vite proxies `/api` requests to `http://127.0.0.1:8000`, where the
`brave-service` API should be running. Set `BACKEND_URL` to use a different
local API host. The admin board is available directly at `/#admin`; there is no
admin link in the public navigation.

For a separately hosted API, set `VITE_API_URL` to its API prefix, for example
`https://api.example.com/api/v1`, and allow the deployed UI origin in the
backend's `CORS_ORIGINS` setting.

Info board posts are public. Admin users sign in with accounts provisioned
through the backend's private `create-admin` command; there is no public admin
registration.
