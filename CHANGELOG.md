# Changelog

## v1.0.0 — Readora Complete Release (2026-12-31)
- **Core Studio (`index.html`)**: Interactive reading workspace with Light/Sepia/Dark themes, font size controls, reading timer, scroll progress bar, paragraph bookmarks, vocabulary popovers, quizzes, 3D flashcards, and progress analytics.
- **Landing & Auth (`landing.html`, `auth.html`)**: Marketing landing page with preview card, plus user registration, login, logout, profile editing, password change, and account deletion.
- **Library, Cards, Levels & Detail (`library.html`, `cards.html`, `levels.html`, `detail.html`)**: Searchable/filterable comprehension cards, Beginner/Intermediate/Advanced tracks, key concepts, real-world examples, learning objectives, and takeaways.
- **Interactive Exercises (`quiz.html`, `truefalse.html`, `fillblanks.html`)**: Randomized multiple-choice quizzes, true-or-false comprehension checks, and fill-in-the-blank vocabulary/grammar/context exercises.
- **Vocabulary Studio (`vocabulary.html`)**: Full word explorer with IPA/syllable pronunciation, Web Speech audio, synonyms, antonyms, example sentences, custom words, 3D flashcards, and practice quizzes.
- **Daily Challenges & Recommendations (`challenges.html`, `recommendations.html`, `recommender.js`)**: 7-day reading challenges with achievable goals and personalized card recommendations.
- **Notes, Bookmarks, History & Reports (`notes.html`, `bookmarks.html`, `history.html`, `reports.html`)**: Personal study notebook with Markdown export, bookmarks manager, session history, and JSON performance reports.
- **Achievements (`achievements.html`)**: 10 badges, learning streaks, claimable XP milestone rewards, and downloadable PNG/print completion certificates.
- **Administrator CMS (`admin.html`)**: Full CRUD and ordering for reading cards, passages, categories, and quiz questions with JSON import/export.
- **Secure Database (`server.js`, `schema.sql`, `db.js`, `database.html`)**: SQLite (`node:sqlite` + scrypt auth + `HttpOnly` sessions) paired with AES-GCM encrypted IndexedDB.
- **Production, CI/CD & Testing (`polish.css`, `polish.js`, `Dockerfile`, `docker-compose.yml`, `.github/workflows/*`, `test-all.js`)**: Accessibility polish, responsive mobile/tablet/desktop navigation, Docker/cloud configs, GitHub Actions CI & Android APK pipeline, and comprehensive verification suite.
