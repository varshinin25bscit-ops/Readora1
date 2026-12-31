const SAVED_CARDS_KEY = "readora_saved_cards_v1";
const ALL_CATEGORIES = [...new Set(STORIES.map((s) => s.category))];

function loadBookmarks() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_CARDS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveBookmarks(arr) {
  localStorage.setItem(SAVED_CARDS_KEY, JSON.stringify(arr));
}

function showToast(msg) {
  const el = document.getElementById("recToast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2300);
}

function renderPreferences(prefs) {
  const chipsEl = document.getElementById("topicChips");
  chipsEl.innerHTML = ALL_CATEGORIES.map((cat) => {
    const active = (prefs.topics || []).includes(cat);
    return `<button type="button" class="chip ${active ? "active" : ""}" data-topic="${cat}">${
      active ? "✓ " : ""
    }${cat}</button>`;
  }).join("");

  chipsEl.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = ReadoraRecommender.loadPreferences();
      const cat = btn.dataset.topic;
      const idx = p.topics.indexOf(cat);
      if (idx >= 0) p.topics.splice(idx, 1);
      else p.topics.push(cat);
      ReadoraRecommender.savePreferences(p);
      renderPage();
    });
  });

  document.querySelectorAll("[data-focus]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.focus === prefs.focusMode);
  });
}

function renderPage() {
  const { profile, items } = ReadoraRecommender.getRecommendations();
  const bookmarks = loadBookmarks();

  renderPreferences(profile.prefs);

  document.getElementById("sigLevel").textContent = profile.recommendedLevel;
  document.getElementById("sigAccuracy").textContent = `${profile.avgScore}%`;
  document.getElementById("sigTopics").textContent = `${profile.prefs.topics.length} topics`;
  document.getElementById("sigUnread").textContent = items.filter((i) => !i.isCompleted).length;
  document.getElementById("recCountLabel").textContent = `${items.length} cards ranked for you`;

  const spotlight = document.getElementById("spotlightWrap");
  if (!items.length) {
    spotlight.innerHTML = "";
    document.getElementById("recGrid").innerHTML = `
      <div class="empty-state">
        <p style="margin-bottom:0.85rem;">All cards were skipped. Reset skipped cards to see recommendations again.</p>
        <button type="button" class="btn btn-primary btn-sm" id="inlineResetBtn">Reset Skipped Cards</button>
      </div>`;
    document.getElementById("inlineResetBtn").addEventListener("click", resetDismissed);
    return;
  }

  /* Spotlight top pick */
  const top = items[0];
  const topSaved = bookmarks.includes(top.story.id);
  spotlight.innerHTML = `
    <article class="spotlight-card">
      <div class="spotlight-cover" style="background:${top.story.gradient}">
        <div>
          <span class="pill pill-glass">★ Best Match • ${top.matchPct}%</span>
        </div>
        <span class="spotlight-emoji" aria-hidden="true">${top.story.emoji}</span>
      </div>
      <div class="spotlight-body">
        <div class="card-badges">
          <span class="pill pill-tag">${top.tag}</span>
          <span class="pill" style="background:var(--surface-alt);">${top.story.category} • ${top.story.difficulty}</span>
          <span class="pill" style="background:var(--surface-alt);">${top.story.readTime}</span>
        </div>
        <h2>${top.story.title}</h2>
        <p class="card-desc">${top.story.subtitle} ${top.story.summary}</p>
        <ul class="reasons-list">
          ${top.reasons.map((r) => `<li>${r}</li>`).join("")}
        </ul>
        <div class="card-actions" style="border:none;padding-top:0.25rem;">
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <a href="index.html?story=${top.story.id}" class="btn btn-primary">Read in App →</a>
            <a href="detail.html?id=${top.story.id}" class="btn btn-ghost">Study Details</a>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-bm="${top.story.id}">${
    topSaved ? "★ Bookmarked" : "☆ Bookmark"
  }</button>
        </div>
      </div>
    </article>
  `;

  /* Remaining cards */
  document.getElementById("recGrid").innerHTML = items
    .map((item) => {
      const s = item.story;
      const isSaved = bookmarks.includes(s.id);
      return `
        <article class="rec-card">
          <div class="card-banner" style="background:${s.gradient}">
            <span class="pill pill-glass">${s.category} • ${s.difficulty}</span>
            <span class="card-emoji" aria-hidden="true">${s.emoji}</span>
          </div>
          <div class="card-body">
            <div class="card-badges">
              <span class="pill pill-match">${item.matchPct}% Match</span>
              <span class="pill pill-tag">${item.tag}</span>
            </div>
            <h3 class="card-title">${s.title}</h3>
            <p class="card-desc">${s.summary}</p>
            <ul class="reasons-list">
              ${item.reasons.map((r) => `<li>${r}</li>`).join("")}
            </ul>
            <div class="card-actions">
              <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                <a href="index.html?story=${s.id}" class="btn btn-primary btn-sm">Read →</a>
                <a href="detail.html?id=${s.id}" class="btn btn-ghost btn-sm">Details</a>
              </div>
              <div style="display:flex;gap:0.35rem;">
                <button type="button" class="btn btn-ghost btn-sm" data-bm="${s.id}" title="Bookmark">${
        isSaved ? "★" : "☆"
      }</button>
                <button type="button" class="btn btn-ghost btn-sm" data-skip="${s.id}" title="Not interested">✕</button>
              </div>
            </div>
          </div>
        </article>`;
    })
    .join("");

  document.querySelectorAll("[data-bm]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.bm;
      const bms = loadBookmarks();
      const pos = bms.indexOf(id);
      if (pos >= 0) {
        bms.splice(pos, 1);
        showToast("Removed from Bookmarks");
      } else {
        bms.push(id);
        showToast("Saved to Bookmarks");
      }
      saveBookmarks(bms);
      renderPage();
    });
  });

  document.querySelectorAll("[data-skip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = ReadoraRecommender.loadPreferences();
      if (!p.dismissedIds.includes(btn.dataset.skip)) {
        p.dismissedIds.push(btn.dataset.skip);
        ReadoraRecommender.savePreferences(p);
        showToast("Card hidden from recommendations");
        renderPage();
      }
    });
  });
}

function resetDismissed() {
  const p = ReadoraRecommender.loadPreferences();
  p.dismissedIds = [];
  ReadoraRecommender.savePreferences(p);
  showToast("Skipped cards restored");
  renderPage();
}

document.querySelectorAll("[data-focus]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = ReadoraRecommender.loadPreferences();
    p.focusMode = btn.dataset.focus;
    ReadoraRecommender.savePreferences(p);
    renderPage();
  });
});

document.getElementById("resetDismissedBtn").addEventListener("click", resetDismissed);

renderPage();
