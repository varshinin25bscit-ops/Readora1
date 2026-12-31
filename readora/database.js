function showToast(msg) {
  const el = document.getElementById("dbToast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2400);
}

async function renderConsole() {
  const status = await ReadoraDB.syncAllStores();

  document.getElementById("idbStatusPill").textContent = status.indexedDbActive
    ? "✓ IndexedDB: Active (ReadoraSecureDB)"
    : "IndexedDB: Unavailable";
  document.getElementById("aesStatusPill").textContent = status.aesEncrypted
    ? "🔐 Web Crypto AES-GCM: Enabled"
    : "Web Crypto: Fallback";
  document.getElementById("sqliteStatusPill").textContent = status.sqliteBackend
    ? "✓ SQLite API (/api): Connected"
    : "SQLite API: Offline (Static Mode)";

  const cards = [
    {
      icon: "👤",
      title: "User Profiles (`users`)",
      desc: "Stores registered user profiles, daily reading goals, theme preferences, and salted password hashes.",
      count: `${status.counts.users} profiles`,
      link: "auth.html",
      linkLabel: "Manage Profiles →"
    },
    {
      icon: "📚",
      title: "Reading Content (`reading_content`)",
      desc: "Stores curated & admin-managed reading cards, passages, categories, difficulty levels, and vocab.",
      count: `${status.counts.readingContent} cards`,
      link: "admin.html",
      linkLabel: "Open Admin CMS →"
    },
    {
      icon: "🔖",
      title: "Bookmarks (`bookmarks`)",
      desc: "Stores each learner's saved reading comprehension cards for quick revisiting.",
      count: `${status.counts.bookmarks} saved`,
      link: "bookmarks.html",
      linkLabel: "View Bookmarks →"
    },
    {
      icon: "📝",
      title: "Quiz Responses (`quiz_responses`)",
      desc: "Records quiz attempts, scores, percentages, timestamps, and selected question answers.",
      count: `${status.counts.quizResponses} attempts`,
      link: "quiz.html",
      linkLabel: "Open Quiz →"
    },
    {
      icon: "🗒️",
      title: "Personal Notes (`notes`)",
      desc: "Stores personal study notes, tags, pin state, and updates linked to reading cards.",
      count: `${status.counts.notes} notes`,
      link: "notes.html",
      linkLabel: "Open Notes →"
    },
    {
      icon: "📈",
      title: "Learning History (`learning_history`)",
      desc: "Tracks completed cards, story scores, reading streaks, XP, weekly chart, and vocabulary mastery.",
      count: `${status.counts.learningHistory} completed`,
      link: "history.html",
      linkLabel: "View History →"
    }
  ];

  document.getElementById("storesGrid").innerHTML = cards
    .map(
      (c) => `
      <article class="store-card">
        <div class="store-top">
          <span class="store-icon" aria-hidden="true">${c.icon}</span>
          <span class="pill">Encrypted Store</span>
        </div>
        <h2>${c.title}</h2>
        <p>${c.desc}</p>
        <div class="store-footer">
          <span>${c.count}</span>
          <a href="${c.link}" style="color:var(--primary)">${c.linkLabel}</a>
        </div>
      </article>`
    )
    .join("");
}

document.getElementById("syncNowBtn").addEventListener("click", async () => {
  await renderConsole();
  showToast("All 6 database stores synchronized");
});

document.getElementById("inspectCipherBtn").addEventListener("click", async () => {
  await ReadoraDB.syncAllStores();
  const rawRec = await ReadoraDB.inspectRawEncryptedRecord("notes");
  document.getElementById("cipherPreview").textContent = JSON.stringify(
    rawRec || { info: "IndexedDB unavailable in this context" },
    null,
    2
  );
  document.getElementById("cipherPanel").classList.remove("hidden");
});

document.getElementById("closeCipherBtn").addEventListener("click", () => {
  document.getElementById("cipherPanel").classList.add("hidden");
});

document.getElementById("exportDbBtn").addEventListener("click", async () => {
  const snapshot = {
    exportedAt: new Date().toISOString(),
    database: ReadoraDB.DB_NAME,
    users: (await ReadoraDB.readStoreFromIDB("users", [])).map(({ password_hash, hash, salt, ...safe }) => safe),
    reading_content: await ReadoraDB.readStoreFromIDB("reading_content", STORIES),
    bookmarks: await ReadoraDB.readStoreFromIDB("bookmarks", []),
    quiz_responses: await ReadoraDB.readStoreFromIDB("quiz_responses", []),
    notes: await ReadoraDB.readStoreFromIDB("notes", []),
    learning_history: await ReadoraDB.readStoreFromIDB("learning_history", {})
  };
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "readora-database-snapshot.json";
  a.click();
  showToast("Exported sanitized database snapshot");
});

renderConsole();
