const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const WWW_DIR = path.join(ROOT, "www");

const ALLOWED_EXTS = new Set([".html", ".css", ".js", ".svg", ".webmanifest"]);
const EXCLUDED_FILES = new Set(["server.js", "db.js", "test-db.js", "test-all.js", "prepare-www.js"]);

function prepareWebBundle() {
  fs.rmSync(WWW_DIR, { recursive: true, force: true });
  fs.mkdirSync(WWW_DIR, { recursive: true });

  for (const file of fs.readdirSync(ROOT)) {
    const ext = path.extname(file).toLowerCase();
    if (!ALLOWED_EXTS.has(ext) || EXCLUDED_FILES.has(file)) continue;
    fs.copyFileSync(path.join(ROOT, file), path.join(WWW_DIR, file));
  }

  // Ensure index.html is the app entry, or copy db.js for offline IndexedDB encryption
  fs.copyFileSync(path.join(ROOT, "db.js"), path.join(WWW_DIR, "db.js"));
  console.log(`Prepared Android web bundle in ${WWW_DIR}`);
}

if (require.main === module) {
  prepareWebBundle();
}

module.exports = { prepareWebBundle };
