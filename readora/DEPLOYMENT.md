# Readora Production & Deployment Guide

## 1. Environment Variables (`readora/.env`)

Copy `readora/.env.example` to `readora/.env` and configure:

```env
PORT=8080
HOST=0.0.0.0
NODE_ENV=production
READORA_DB_PATH=./readora.db
COOKIE_SECURE=false
```

> Set `COOKIE_SECURE=true` when serving behind an HTTPS reverse proxy (Nginx, Cloudflare, Render, Railway, etc.).

## 2. Bare-Metal / VPS Deployment (Node.js 22+)

```bash
cd readora
cp .env.example .env
node test-all.js
node server.js
```

Verify health:
```bash
curl http://localhost:8080/api/health
```

## 3. Docker Production Deployment

```bash
cd readora
docker compose up -d --build
```

- Exposes port `8080`
- Persists SQLite data in named volume `readora_data` (`/app/data/readora.db`)
- Built-in Docker `HEALTHCHECK` probes `/api/health` every 30s

## 4. Platform Deployments

- **Render:** Uses `readora/render.yaml` (`node test-db.js` build check + `node server.js` start + `/api/health`).
- **Heroku / Railway:** Uses `readora/Procfile` (`web: node server.js`).
- **Vercel (Static Mode):** Uses `readora/vercel.json`; client persists securely via AES-GCM Encrypted IndexedDB.
- **GitHub Pages:** `.github/workflows/ci-deploy.yml` prepares `readora/www` via `prepare-www.js` and publishes automatically on push to `main`.

## 5. Android APK Build & Verification

Readora includes `capacitor.config.json` (`com.readora.app`) and `prepare-www.js` for Android packaging:

```bash
cd readora
node prepare-www.js
npm install @capacitor/core@7 @capacitor/cli@7 @capacitor/android@7 --no-save
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug testDebugUnitTest
```

Outputs `android/app/build/outputs/apk/debug/app-debug.apk`.
If Android SDK / JDK 21 are not installed locally, run the **Readora Android APK Build & Test** workflow on GitHub Actions (`.github/workflows/android-apk.yml`).
