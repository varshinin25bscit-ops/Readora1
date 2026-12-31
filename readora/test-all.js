const assert = require("node:assert/strict");
const cp = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createServer } = require("./server");

const ROOT = __dirname;

async function runAllTests() {
  const files = fs.readdirSync(ROOT);
  const htmlFiles = files.filter((f) => f.endsWith(".html"));
  const jsFiles = files.filter((f) => f.endsWith(".js"));
  const cssFiles = files.filter((f) => f.endsWith(".css"));

  // 1. JS syntax check
  for (const f of jsFiles) {
    cp.execFileSync(process.execPath, ["--check", path.join(ROOT, f)]);
  }

  // 2. HTML link, viewport, landmark, and polish checks
  for (const f of htmlFiles) {
    const txt = fs.readFileSync(path.join(ROOT, f), "utf8");
    assert.ok(txt.includes('name="viewport"'), `Missing viewport in ${f}`);
    assert.ok(txt.includes("<main"), `Missing <main> in ${f}`);
    assert.ok(txt.includes("polish.css") && txt.includes("polish.js"), `Missing polish in ${f}`);
    for (const m of txt.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const ref = m[1].split("?")[0].split("#")[0];
      if (!ref || ref.startsWith("http") || ref.startsWith("mailto:") || ref.startsWith("data:")) continue;
      assert.ok(files.includes(ref), `Broken asset link in ${f}: ${m[1]}`);
    }
  }

  // 3. Live HTTP server + security header + protected file checks
  const tempDb = path.join(os.tmpdir(), `readora-all-test-${Date.now()}.db`);
  const { server } = createServer(tempDb);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const rootRes = await fetch(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    assert.equal(rootRes.headers.get("x-content-type-options"), "nosniff");

    const appRes = await fetch(`${baseUrl}/index.html`);
    assert.equal(appRes.status, 200);

    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.ok, true);
    assert.equal(healthJson.engine, "sqlite");

    // Protected files must never be downloadable via HTTP
    for (const blocked of ["/server.js", "/schema.sql", "/readora.db", "/.env"]) {
      const r = await fetch(`${baseUrl}${blocked}`);
      assert.equal(r.status, 403, `Expected 403 for protected file ${blocked}`);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
    for (const suffix of ["", "-wal", "-shm"]) {
      if (fs.existsSync(tempDb + suffix)) fs.unlinkSync(tempDb + suffix);
    }
  }

  // 4. SQLite CRUD suite
  cp.execFileSync(process.execPath, [path.join(ROOT, "test-db.js")], { stdio: "inherit" });

  console.log(
    `ALL READORA TESTS PASSED (${htmlFiles.length} HTML, ${cssFiles.length} CSS, ${jsFiles.length} JS, HTTP + Security + SQLite OK)`
  );
}

runAllTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
