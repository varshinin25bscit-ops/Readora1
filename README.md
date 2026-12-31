# Readora — Interactive Reading Comprehension & Learning Studio

Readora is a modern, responsive reading comprehension and active-learning application featuring curated passages, interactive reading cards, vocabulary mastery tools, quizzes, personal notes, gamified achievements, an administrator CMS, and hybrid **SQLite + AES-GCM encrypted IndexedDB** persistence.

---

## Core Modules & Pages

| Page | Purpose |
| --- | --- |
| `readora/landing.html` | Product landing page with hero, overview, key features, and Get Started CTA |
| `readora/index.html` | Main Interactive Reader Studio (Library, Reader with timer/font/themes/vocab popovers, Quizzes, Flashcards, Progress) |
| `readora/dashboard.html` | Personalized dashboard with reading KPIs, daily goal ring, saved cards, recommendations, and achievements |
| `readora/library.html` | Reading Comprehension Card Library with multi-field search, category chips, difficulty filter, and grouped layout |
| `readora/cards.html` | Interactive reading cards with Passage, Key Concepts, Explanations, and Real-World Examples tabs |
| `readora/detail.html` | Detailed reading card page with full passage, learning objectives, key takeaways, vocabulary, and inline notes |
| `readora/levels.html` | Structured Beginner, Intermediate, and Advanced reading comprehension tracks |
| `readora/quiz.html` | Randomized multiple-choice comprehension quiz with instant feedback and score history |
| `readora/truefalse.html` | True-or-False passage comprehension exercises |
| `readora/fillblanks.html` | Fill-in-the-blank vocabulary, grammar, and context exercises with word bank & hints |
| `readora/vocabulary.html` | Vocabulary Learning Studio with definitions, IPA & syllable pronunciation, Web Speech playback, synonyms, antonyms, examples, 3D flashcards, and practice quizzes |
| `readora/challenges.html` | 7-day Daily Reading Challenges with fresh passages, comprehension questions, and achievable goals |
| `readora/recommendations.html` | Personalized reading recommendations engine (`recommender.js`) based on interests, history, and quiz performance |
| `readora/notes.html` | Personal Study Notebook to write, edit, pin, filter, search, and export Markdown notes per reading card |
| `readora/bookmarks.html` | Saved favorite reading comprehension cards collection |
| `readora/history.html` | Learning history log for completed cards, quiz scores, and saved bookmarks |
| `readora/reports.html` | Progress tracking and performance analytics with JSON export |
| `readora/achievements.html` | Trophy room with 10 badges, daily streak check-in, claimable XP rewards, and downloadable PNG/print certificates |
| `readora/admin.html` | Administrator CMS to create, update, clone, reorder, and delete cards, passages, categories, and quiz questions |
| `readora/auth.html` | User registration, login, logout, password change, and profile management |
| `readora/database.html` | Secure database & sync console inspecting IndexedDB AES-GCM ciphertext and SQLite status |

---

## Quick Start (Local Production Server on `localhost:8080`)

**Requirements:** Node.js `>=22.5.0` (uses built-in `node:sqlite` and `node:crypto` with zero external runtime dependencies).

```powershell
cd readora
copy .env.example .env
node server.js
```

Open **http://localhost:8080** (serves `landing.html` at `/` and the interactive app at `http://localhost:8080/index.html`).

---

## Security & Database Architecture

Readora uses a **two-tier persistence architecture** (`readora/schema.sql`, `readora/server.js`, `readora/db.js`):

1. **Server-side SQLite (`node:sqlite`, WAL mode)**
   - Tables: `users`, `sessions`, `reading_content`, `bookmarks`, `quiz_responses`, `notes`, `learning_history`.
   - Passwords hashed with per-user random salt + `crypto.scryptSync` and verified via `crypto.timingSafeEqual`.
   - Sessions use random 256-bit tokens stored as SHA-256 hashes in SQLite and issued as `HttpOnly; SameSite=Lax` cookies.
   - Protected files (`.env`, `.db`, `.sql`, `server.js`, `test-*.js`) return `403` over HTTP.
2. **Client-side Encrypted IndexedDB (`ReadoraSecureDB`)**
   - Uses Web Crypto **AES-GCM (256-bit)** encryption for offline/static operation and automatically syncs with `/api/*` when running on `server.js`.

### API Endpoints
- `GET /api/health` — Database & table health status
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `PUT /api/auth/profile`, `PUT /api/auth/password`, `DELETE /api/auth/account`
- `GET/PUT /api/content` — Reading cards & passages
- `GET/PUT /api/bookmarks` — Saved reading cards
- `GET/POST /api/quiz-responses` — Quiz attempts & selected answers
- `GET/PUT /api/notes` — Personal notes
- `GET/PUT /api/history` — Learning history, streaks, XP, and vocabulary

---

## Testing

```powershell
cd readora
node test-all.js
```

Runs JS syntax checks across all scripts, HTML asset/landmark/accessibility checks across all 21 pages, live HTTP static + security header + protected file assertions, and the full SQLite CRUD integration test suite (`test-db.js`).

---

## Deployment Setup

- **Docker / Docker Compose:**
  ```powershell
  cd readora
  docker compose up -d --build
  ```
- **Render / Railway / Heroku:** Configured via `readora/render.yaml` and `readora/Procfile` (`web: node server.js`, health check `/api/health`).
- **Vercel / GitHub Pages (Static + Encrypted IndexedDB):** Configured via `readora/vercel.json` and `.github/workflows/ci-deploy.yml`.
- Detailed step-by-step instructions are in [`readora/DEPLOYMENT.md`](readora/DEPLOYMENT.md).

---

## GitHub Actions & Android APK Build

- **CI & Deployment (`.github/workflows/ci-deploy.yml`):** Automatically validates all tests and deploys the web bundle on pushes to `main`.
- **Android APK Pipeline (`.github/workflows/android-apk.yml`):** Configures Capacitor 7 (`readora/capacitor.config.json`) with `readora/prepare-www.js`, Java 21, and Android SDK to build and test `app-debug.apk` (`./gradlew assembleDebug testDebugUnitTest`).
- **Local Android Build Prerequisites:** Building and testing an `.apk` locally requires **Java JDK 21**, **Android SDK (`ANDROID_HOME`)**, **Gradle**, and an Android emulator/device (`adb`). On environments without the Android SDK installed, the **Readora Android APK Build & Test** workflow in GitHub Actions builds, tests, and publishes the `readora-android-debug-apk` artifact automatically.
