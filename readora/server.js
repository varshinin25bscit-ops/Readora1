const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const ROOT_DIR = __dirname;

function loadDotEnv() {
  const envPath = path.join(ROOT_DIR, ".env");
  if (!fs.existsSync(envPath)) return;
  try {
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) process.env[key] = val;
    }
  } catch {
    // Ignore malformed .env
  }
}

loadDotEnv();

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || "0.0.0.0";
const DB_PATH = process.env.READORA_DB_PATH || path.join(ROOT_DIR, "readora.db");
const SCHEMA_PATH = path.join(ROOT_DIR, "schema.sql");
const SESSION_COOKIE = "readora_sid";
const MAX_BODY_BYTES = 1024 * 1024; // 1 MB limit

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

function initDatabase(dbPath = DB_PATH) {
  const db = new DatabaseSync(dbPath);
  const schema = fs.readFileSync(SCHEMA_PATH, "utf8");
  db.exec(schema);
  return db;
}

function hashPasswordScrypt(password, salt = crypto.randomBytes(16).toString("hex")) {
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash: derived };
}

function verifyPasswordScrypt(password, salt, expectedHash) {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const out = {};
  header.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  });
  return out;
}

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

function cookieFlags(req, maxAgeSec) {
  const isHttps = req.headers["x-forwarded-proto"] === "https" || process.env.COOKIE_SECURE === "true";
  return `HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSec}${isHttps ? "; Secure" : ""}`;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function createServer(dbPath = DB_PATH) {
  const db = initDatabase(dbPath);

  const stmtFindUserByEmail = db.prepare("SELECT * FROM users WHERE email = ?");
  const stmtFindUserById = db.prepare(
    "SELECT id, name, email, daily_goal, theme, bio, created_at FROM users WHERE id = ?"
  );
  const stmtInsertUser = db.prepare(
    "INSERT INTO users (name, email, password_salt, password_hash, daily_goal, theme, bio, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const stmtUpdateProfile = db.prepare(
    "UPDATE users SET name = ?, daily_goal = ?, theme = ?, bio = ?, updated_at = ? WHERE id = ?"
  );
  const stmtUpdatePassword = db.prepare(
    "UPDATE users SET password_salt = ?, password_hash = ?, updated_at = ? WHERE id = ?"
  );
  const stmtDeleteUser = db.prepare("DELETE FROM users WHERE id = ?");

  const stmtInsertSession = db.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)"
  );
  const stmtFindSession = db.prepare(
    "SELECT s.token_hash, s.expires_at, u.id, u.name, u.email, u.daily_goal, u.theme, u.bio FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.token_hash = ?"
  );
  const stmtDeleteSession = db.prepare("DELETE FROM sessions WHERE token_hash = ?");

  const stmtListContent = db.prepare("SELECT * FROM reading_content ORDER BY sort_order ASC");
  const stmtUpsertContent = db.prepare(
    `INSERT INTO reading_content (id, title, subtitle, category, difficulty, read_time, word_count, emoji, gradient, summary, vocab_json, paragraphs_json, quiz_json, sort_order, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       title = excluded.title, subtitle = excluded.subtitle, category = excluded.category,
       difficulty = excluded.difficulty, read_time = excluded.read_time, word_count = excluded.word_count,
       emoji = excluded.emoji, gradient = excluded.gradient, summary = excluded.summary,
       vocab_json = excluded.vocab_json, paragraphs_json = excluded.paragraphs_json,
       quiz_json = excluded.quiz_json, sort_order = excluded.sort_order, updated_at = excluded.updated_at`
  );
  const stmtDeleteContent = db.prepare("DELETE FROM reading_content WHERE id = ?");

  const stmtListBookmarks = db.prepare("SELECT story_id, created_at FROM bookmarks WHERE user_email = ?");
  const stmtAddBookmark = db.prepare(
    "INSERT OR IGNORE INTO bookmarks (user_email, story_id, created_at) VALUES (?, ?, ?)"
  );
  const stmtRemoveBookmark = db.prepare("DELETE FROM bookmarks WHERE user_email = ? AND story_id = ?");
  const stmtClearBookmarks = db.prepare("DELETE FROM bookmarks WHERE user_email = ?");

  const stmtListQuiz = db.prepare(
    "SELECT id, story_id, topic, score, total, pct, answers_json, created_at FROM quiz_responses WHERE user_email = ? ORDER BY id DESC LIMIT 50"
  );
  const stmtInsertQuiz = db.prepare(
    "INSERT INTO quiz_responses (user_email, story_id, topic, score, total, pct, answers_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );

  const stmtListNotes = db.prepare(
    "SELECT id, story_id, title, tag, content, pinned, created_at, updated_at FROM notes WHERE user_email = ? ORDER BY pinned DESC, updated_at DESC"
  );
  const stmtUpsertNote = db.prepare(
    `INSERT INTO notes (id, user_email, story_id, title, tag, content, pinned, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       story_id = excluded.story_id, title = excluded.title, tag = excluded.tag,
       content = excluded.content, pinned = excluded.pinned, updated_at = excluded.updated_at`
  );
  const stmtDeleteNote = db.prepare("DELETE FROM notes WHERE id = ? AND user_email = ?");

  const stmtGetHistory = db.prepare("SELECT * FROM learning_history WHERE user_email = ?");
  const stmtUpsertHistory = db.prepare(
    `INSERT INTO learning_history (user_email, streak, xp, daily_read, best_score, completed_json, scores_json, weekly_json, vocab_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_email) DO UPDATE SET
       streak = excluded.streak, xp = excluded.xp, daily_read = excluded.daily_read,
       best_score = excluded.best_score, completed_json = excluded.completed_json,
       scores_json = excluded.scores_json, weekly_json = excluded.weekly_json,
       vocab_json = excluded.vocab_json, updated_at = excluded.updated_at`
  );

  function getSessionUser(req) {
    const cookies = parseCookies(req);
    const token = cookies[SESSION_COOKIE];
    if (!token) return null;
    const row = stmtFindSession.get(hashToken(token));
    if (!row) return null;
    if (new Date(row.expires_at) < new Date()) {
      stmtDeleteSession.run(row.token_hash);
      return null;
    }
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      dailyGoal: row.daily_goal,
      theme: row.theme,
      bio: row.bio
    };
  }

  function resolveUserEmail(req, body) {
    const authed = getSessionUser(req);
    if (authed) return authed.email;
    const headerEmail = req.headers["x-readora-user"] || body?.userEmail;
    return typeof headerEmail === "string" && headerEmail.trim()
      ? headerEmail.trim().toLowerCase()
      : "guest@readora.local";
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const pathname = url.pathname;

    try {
      if (pathname === "/api/health" && req.method === "GET") {
        const counts = {
          users: db.prepare("SELECT COUNT(*) AS c FROM users").get().c,
          readingContent: db.prepare("SELECT COUNT(*) AS c FROM reading_content").get().c,
          bookmarks: db.prepare("SELECT COUNT(*) AS c FROM bookmarks").get().c,
          quizResponses: db.prepare("SELECT COUNT(*) AS c FROM quiz_responses").get().c,
          notes: db.prepare("SELECT COUNT(*) AS c FROM notes").get().c,
          learningHistory: db.prepare("SELECT COUNT(*) AS c FROM learning_history").get().c
        };
        return sendJson(res, 200, { ok: true, engine: "sqlite", counts });
      }

      /* Auth Routes */
      if (pathname === "/api/auth/register" && req.method === "POST") {
        const body = await readJsonBody(req);
        const name = String(body.name || "").trim();
        const email = String(body.email || "").trim().toLowerCase();
        const password = String(body.password || "");
        if (!name || !email || password.length < 8) {
          return sendJson(res, 400, { error: "Name, valid email, and 8+ char password are required." });
        }
        if (stmtFindUserByEmail.get(email)) {
          return sendJson(res, 409, { error: "An account with this email already exists." });
        }
        const { salt, hash } = hashPasswordScrypt(password);
        const now = new Date().toISOString();
        const info = stmtInsertUser.run(name, email, salt, hash, 2, "light", "", now, now);
        const token = crypto.randomBytes(32).toString("hex");
        const exp = new Date(Date.now() + 7 * 86400000).toISOString();
        stmtInsertSession.run(hashToken(token), Number(info.lastInsertRowid), exp, now);
        const user = stmtFindUserById.get(Number(info.lastInsertRowid));
        return sendJson(
          res,
          201,
          { user },
          {
            "Set-Cookie": `${SESSION_COOKIE}=${token}; ${cookieFlags(req, 7 * 86400)}`
          }
        );
      }

      if (pathname === "/api/auth/login" && req.method === "POST") {
        const body = await readJsonBody(req);
        const email = String(body.email || "").trim().toLowerCase();
        const password = String(body.password || "");
        const userRow = stmtFindUserByEmail.get(email);
        if (!userRow || !verifyPasswordScrypt(password, userRow.password_salt, userRow.password_hash)) {
          return sendJson(res, 401, { error: "Invalid email or password." });
        }
        const token = crypto.randomBytes(32).toString("hex");
        const maxAge = body.remember ? 7 * 86400 : 86400;
        const exp = new Date(Date.now() + maxAge * 1000).toISOString();
        stmtInsertSession.run(hashToken(token), userRow.id, exp, new Date().toISOString());
        return sendJson(
          res,
          200,
          {
            user: {
              id: userRow.id,
              name: userRow.name,
              email: userRow.email,
              dailyGoal: userRow.daily_goal,
              theme: userRow.theme,
              bio: userRow.bio
            }
          },
          {
            "Set-Cookie": `${SESSION_COOKIE}=${token}; ${cookieFlags(req, maxAge)}`
          }
        );
      }

      if (pathname === "/api/auth/logout" && req.method === "POST") {
        const cookies = parseCookies(req);
        if (cookies[SESSION_COOKIE]) {
          stmtDeleteSession.run(hashToken(cookies[SESSION_COOKIE]));
        }
        return sendJson(
          res,
          200,
          { ok: true },
          { "Set-Cookie": `${SESSION_COOKIE}=; ${cookieFlags(req, 0)}` }
        );
      }

      if (pathname === "/api/auth/me" && req.method === "GET") {
        return sendJson(res, 200, { user: getSessionUser(req) });
      }

      if (pathname === "/api/auth/profile" && req.method === "PUT") {
        const authed = getSessionUser(req);
        if (!authed) return sendJson(res, 401, { error: "Authentication required." });
        const body = await readJsonBody(req);
        const name = String(body.name || authed.name).trim() || authed.name;
        const dailyGoal = Math.max(1, Math.min(20, Number(body.dailyGoal) || 2));
        const theme = ["light", "sepia", "dark"].includes(body.theme) ? body.theme : authed.theme;
        const bio = String(body.bio || "").trim();
        stmtUpdateProfile.run(name, dailyGoal, theme, bio, new Date().toISOString(), authed.id);
        return sendJson(res, 200, { user: stmtFindUserById.get(authed.id) });
      }

      if (pathname === "/api/auth/password" && req.method === "PUT") {
        const authed = getSessionUser(req);
        if (!authed) return sendJson(res, 401, { error: "Authentication required." });
        const body = await readJsonBody(req);
        const userRow = stmtFindUserByEmail.get(authed.email);
        if (!verifyPasswordScrypt(String(body.currentPassword || ""), userRow.password_salt, userRow.password_hash)) {
          return sendJson(res, 400, { error: "Current password is incorrect." });
        }
        const nextPw = String(body.newPassword || "");
        if (nextPw.length < 8) return sendJson(res, 400, { error: "New password must be 8+ characters." });
        const { salt, hash } = hashPasswordScrypt(nextPw);
        stmtUpdatePassword.run(salt, hash, new Date().toISOString(), authed.id);
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === "/api/auth/account" && req.method === "DELETE") {
        const authed = getSessionUser(req);
        if (!authed) return sendJson(res, 401, { error: "Authentication required." });
        stmtDeleteUser.run(authed.id);
        return sendJson(
          res,
          200,
          { ok: true },
          { "Set-Cookie": `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0` }
        );
      }

      /* Reading Content */
      if (pathname === "/api/content" && req.method === "GET") {
        const rows = stmtListContent.all().map((r) => ({
          id: r.id,
          title: r.title,
          subtitle: r.subtitle,
          category: r.category,
          difficulty: r.difficulty,
          readTime: r.read_time,
          wordCount: r.word_count,
          emoji: r.emoji,
          gradient: r.gradient,
          summary: r.summary,
          vocab: JSON.parse(r.vocab_json),
          paragraphs: JSON.parse(r.paragraphs_json),
          quiz: JSON.parse(r.quiz_json)
        }));
        return sendJson(res, 200, { stories: rows });
      }

      if (pathname === "/api/content" && req.method === "PUT") {
        const body = await readJsonBody(req);
        const stories = Array.isArray(body.stories) ? body.stories : [];
        const now = new Date().toISOString();
        const existingIds = new Set(stmtListContent.all().map((r) => r.id));
        const incomingIds = new Set(stories.map((s) => s.id));
        for (const oldId of existingIds) {
          if (!incomingIds.has(oldId)) stmtDeleteContent.run(oldId);
        }
        stories.forEach((s, idx) => {
          stmtUpsertContent.run(
            String(s.id),
            String(s.title || ""),
            String(s.subtitle || ""),
            String(s.category || "General"),
            String(s.difficulty || "Beginner"),
            String(s.readTime || "2 min read"),
            Number(s.wordCount) || 0,
            String(s.emoji || "📘"),
            String(s.gradient || ""),
            String(s.summary || ""),
            JSON.stringify(s.vocab || {}),
            JSON.stringify(s.paragraphs || []),
            JSON.stringify(s.quiz || []),
            idx,
            now
          );
        });
        return sendJson(res, 200, { ok: true, count: stories.length });
      }

      /* Bookmarks */
      if (pathname === "/api/bookmarks" && req.method === "GET") {
        const email = resolveUserEmail(req);
        const rows = stmtListBookmarks.all(email);
        return sendJson(res, 200, { storyIds: rows.map((r) => r.story_id) });
      }

      if (pathname === "/api/bookmarks" && req.method === "PUT") {
        const body = await readJsonBody(req);
        const email = resolveUserEmail(req, body);
        const ids = Array.isArray(body.storyIds) ? body.storyIds : [];
        const now = new Date().toISOString();
        stmtClearBookmarks.run(email);
        ids.forEach((id) => stmtAddBookmark.run(email, String(id), now));
        return sendJson(res, 200, { ok: true, storyIds: ids });
      }

      /* Quiz Responses */
      if (pathname === "/api/quiz-responses" && req.method === "GET") {
        const email = resolveUserEmail(req);
        const rows = stmtListQuiz.all(email).map((r) => ({
          id: r.id,
          storyId: r.story_id,
          topic: r.topic,
          score: r.score,
          total: r.total,
          pct: r.pct,
          answers: JSON.parse(r.answers_json),
          createdAt: r.created_at
        }));
        return sendJson(res, 200, { responses: rows });
      }

      if (pathname === "/api/quiz-responses" && req.method === "POST") {
        const body = await readJsonBody(req);
        const email = resolveUserEmail(req, body);
        const now = body.createdAt || new Date().toISOString();
        const info = stmtInsertQuiz.run(
          email,
          String(body.storyId || "all"),
          String(body.topic || "Quiz"),
          Number(body.score) || 0,
          Number(body.total) || 0,
          Number(body.pct) || 0,
          JSON.stringify(body.answers || []),
          now
        );
        return sendJson(res, 201, { ok: true, id: Number(info.lastInsertRowid) });
      }

      /* Notes */
      if (pathname === "/api/notes" && req.method === "GET") {
        const email = resolveUserEmail(req);
        const rows = stmtListNotes.all(email).map((r) => ({
          id: r.id,
          storyId: r.story_id,
          title: r.title,
          tag: r.tag,
          content: r.content,
          pinned: Boolean(r.pinned),
          createdAt: r.created_at,
          updatedAt: r.updated_at
        }));
        return sendJson(res, 200, { notes: rows });
      }

      if (pathname === "/api/notes" && req.method === "PUT") {
        const body = await readJsonBody(req);
        const email = resolveUserEmail(req, body);
        const notes = Array.isArray(body.notes) ? body.notes : [];
        const existing = new Set(stmtListNotes.all(email).map((r) => r.id));
        const incoming = new Set(notes.map((n) => n.id));
        for (const oldId of existing) {
          if (!incoming.has(oldId)) stmtDeleteNote.run(oldId, email);
        }
        notes.forEach((n) => {
          stmtUpsertNote.run(
            String(n.id),
            email,
            String(n.storyId || "general"),
            String(n.title || "Untitled"),
            String(n.tag || "Key Insight"),
            String(n.content || ""),
            n.pinned ? 1 : 0,
            String(n.createdAt || new Date().toISOString()),
            String(n.updatedAt || new Date().toISOString())
          );
        });
        return sendJson(res, 200, { ok: true, count: notes.length });
      }

      /* Learning History */
      if (pathname === "/api/history" && req.method === "GET") {
        const email = resolveUserEmail(req);
        const row = stmtGetHistory.get(email);
        if (!row) return sendJson(res, 200, { history: null });
        return sendJson(res, 200, {
          history: {
            streak: row.streak,
            xp: row.xp,
            dailyRead: row.daily_read,
            bestScore: row.best_score,
            completed: JSON.parse(row.completed_json),
            scoresByStory: JSON.parse(row.scores_json),
            weekly: JSON.parse(row.weekly_json),
            vocab: JSON.parse(row.vocab_json),
            updatedAt: row.updated_at
          }
        });
      }

      if (pathname === "/api/history" && req.method === "PUT") {
        const body = await readJsonBody(req);
        const email = resolveUserEmail(req, body);
        const h = body.history || {};
        stmtUpsertHistory.run(
          email,
          Number(h.streak) || 0,
          Number(h.xp) || 0,
          Number(h.dailyRead) || 0,
          Number(h.bestScore) || 0,
          JSON.stringify(h.completed || []),
          JSON.stringify(h.scoresByStory || {}),
          JSON.stringify(h.weekly || [0, 0, 0, 0, 0, 0, 0]),
          JSON.stringify(h.vocab || []),
          new Date().toISOString()
        );
        return sendJson(res, 200, { ok: true });
      }

      /* Static File Server for readora/ */
      const relPath = pathname === "/" ? "/landing.html" : pathname;
      const safePath = path.normalize(path.join(ROOT_DIR, relPath));
      if (!safePath.startsWith(ROOT_DIR)) {
        return sendJson(res, 403, { error: "Forbidden" });
      }
      const baseName = path.basename(safePath);
      if (
        safePath.endsWith(".db") ||
        safePath.endsWith(".db-wal") ||
        safePath.endsWith(".db-shm") ||
        safePath.endsWith(".sql") ||
        baseName === ".env" ||
        baseName === "server.js" ||
        baseName === "test-db.js" ||
        baseName === "test-all.js"
      ) {
        return sendJson(res, 403, { error: "Protected file" });
      }
      if (fs.existsSync(safePath) && fs.statSync(safePath).isFile()) {
        const ext = path.extname(safePath).toLowerCase();
        const cacheHeader = ext === ".html" ? "no-cache" : "public, max-age=300";
        res.writeHead(200, {
          "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
          "Cache-Control": cacheHeader,
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "SAMEORIGIN",
          "Referrer-Policy": "strict-origin-when-cross-origin"
        });
        return fs.createReadStream(safePath).pipe(res);
      }

      return sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      return sendJson(res, 500, { error: err.message || "Internal server error" });
    }
  });

  server.on("close", () => {
    try {
      db.close();
    } catch {
      // Ignore close errors
    }
  });

  return { server, db };
}

if (require.main === module) {
  const { server } = createServer();
  server.listen(PORT, HOST, () => {
    console.log(`Readora Secure Server running at http://localhost:${PORT}/landing.html`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

module.exports = {
  createServer,
  initDatabase,
  hashPasswordScrypt,
  verifyPasswordScrypt
};
