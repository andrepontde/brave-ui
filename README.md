# Brave & Abroad

## Requirements

 - Node.js 20.19 or newer
 - npm

## Install

```bash
git clone git@github.com:andrepontde/brave-ui.git
cd brave-ui
npm i
```

## Run locally

```bash
cd brave-ui
npm --version
npm install
npm run dev
```

## For deployment

By default, Vite proxies `/api` requests to `http://127.0.0.1:8000`, where the
`brave-service` API should be running. Set `BACKEND_URL` to use a different
local API host. The admin board is available directly at `/admin`; there is no
admin link in the public navigation.

For a separately hosted API, set `VITE_API_URL` to its API prefix, for example
`https://api.example.com/api/v1`, and allow the deployed UI origin in the
backend's `CORS_ORIGINS` setting.