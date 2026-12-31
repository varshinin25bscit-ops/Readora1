const SAVED_CARDS_KEY = "readora_saved_cards_v1";

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_CARDS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveSaved(ids) {
  localStorage.setItem(SAVED_CARDS_KEY, JSON.stringify(ids));
  if (typeof ReadoraDB !== "undefined") {
    ReadoraDB.saveBookmarks(ids).catch(() => {});
  }
}

function renderBookmarks() {
  const savedIds = loadSaved();
  const savedStories = STORIES.filter((s) => savedIds.includes(s.id));

  document.getElementById("bmCount").textContent = savedStories.length;
  document.getElementById("bmTotal").textContent = STORIES.length;

  const grid = document.getElementById("bookmarksGrid");
  if (!savedStories.length) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <p style="margin-bottom:0.9rem;">No bookmarked reading cards yet.</p>
        <a href="cards.html" class="btn btn-primary btn-sm">Browse Interactive Cards →</a>
      </div>`;
    return;
  }

  grid.innerHTML = savedStories
    .map((s) => {
      const diffClass = `diff-${s.difficulty.toLowerCase()}`;
      return `
        <article class="comp-card">
          <div class="card-banner" style="background:${s.gradient}">
            <span class="pill pill-glass">${s.category}</span>
            <span class="card-emoji" aria-hidden="true">${s.emoji}</span>
          </div>
          <div class="card-body">
            <div class="card-tags">
              <span class="pill ${diffClass}">${s.difficulty}</span>
              <span class="pill" style="background:var(--surface-alt);color:var(--text-muted);">${s.readTime}</span>
            </div>
            <h3 class="card-title">${s.title}</h3>
            <p class="card-desc">${s.summary}</p>
            <div class="card-meta">
              <button type="button" class="toggle-btn" data-remove="${s.id}" style="color:var(--danger);padding:0;">✕ Remove</button>
              <a href="detail.html?id=${s.id}" class="card-action">Revisit →</a>
            </div>
          </div>
        </article>`;
    })
    .join("");

  grid.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const updated = loadSaved().filter((id) => id !== btn.dataset.remove);
      saveSaved(updated);
      renderBookmarks();
    });
  });
}

document.getElementById("clearAllBtn").addEventListener("click", () => {
  saveSaved([]);
  renderBookmarks();
});

renderBookmarks();
