PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  daily_goal INTEGER NOT NULL DEFAULT 2,
  theme TEXT NOT NULL DEFAULT 'light',
  bio TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reading_content (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  read_time TEXT NOT NULL DEFAULT '3 min read',
  word_count INTEGER NOT NULL DEFAULT 0,
  emoji TEXT NOT NULL DEFAULT '📘',
  gradient TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  vocab_json TEXT NOT NULL DEFAULT '{}',
  paragraphs_json TEXT NOT NULL DEFAULT '[]',
  quiz_json TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_email TEXT NOT NULL,
  story_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(user_email, story_id)
);

CREATE TABLE IF NOT EXISTS quiz_responses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_email TEXT NOT NULL,
  story_id TEXT NOT NULL DEFAULT 'all',
  topic TEXT NOT NULL,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  pct INTEGER NOT NULL,
  answers_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  user_email TEXT NOT NULL,
  story_id TEXT NOT NULL,
  title TEXT NOT NULL,
  tag TEXT NOT NULL DEFAULT 'Key Insight',
  content TEXT NOT NULL,
  pinned INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS learning_history (
  user_email TEXT PRIMARY KEY,
  streak INTEGER NOT NULL DEFAULT 5,
  xp INTEGER NOT NULL DEFAULT 120,
  daily_read INTEGER NOT NULL DEFAULT 1,
  best_score INTEGER NOT NULL DEFAULT 100,
  completed_json TEXT NOT NULL DEFAULT '[]',
  scores_json TEXT NOT NULL DEFAULT '{}',
  weekly_json TEXT NOT NULL DEFAULT '[1,0,2,1,1,2,1]',
  vocab_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_email);
CREATE INDEX IF NOT EXISTS idx_quiz_user ON quiz_responses(user_email);
CREATE INDEX IF NOT EXISTS idx_notes_user ON notes(user_email, story_id);
CREATE INDEX IF NOT EXISTS idx_content_order ON reading_content(sort_order);
