const STATE_KEY = "readora_state_v1";

function loadCompleted() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return ["power-of-microhabits"];
    const parsed = JSON.parse(raw);
    return parsed.completed || [];
  } catch {
    return [];
  }
}

let activeCategory = "All";
let activeDifficulty = "All";
let searchTerm = "";
let layoutMode = "grid";

const completedIds = loadCompleted();
const categories = ["All", ...new Set(STORIES.map((s) => s.category))];

function renderHeaderStats() {
  document.getElementById("totalCards").textContent = STORIES.length;
  document.getElementById("totalCategories").textContent = categories.length - 1;
  document.getElementById("totalCompleted").textContent = completedIds.length;
}

function renderCategoryChips() {
  const el = document.getElementById("categoryChips");
  el.innerHTML = categories
    .map(
      (cat) =>
        `<button type="button" class="chip ${cat === activeCategory ? "active" : ""}" data-cat="${cat}">${cat}</button>`
    )
    .join("");

  el.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      renderCategoryChips();
      renderLibrary();
    });
  });
}

function getFilteredStories() {
  const q = searchTerm.trim().toLowerCase();
  return STORIES.filter((s) => {
    const matchCat = activeCategory === "All" || s.category === activeCategory;
    const matchDiff = activeDifficulty === "All" || s.difficulty === activeDifficulty;
    const vocabKeys = Object.keys(s.vocab || {}).join(" ").toLowerCase();
    const passageText = (s.paragraphs || []).join(" ").toLowerCase();
    const matchQ =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.difficulty.toLowerCase().includes(q) ||
      s.subtitle.toLowerCase().includes(q) ||
      s.summary.toLowerCase().includes(q) ||
      vocabKeys.includes(q) ||
      passageText.includes(q);
    return matchCat && matchDiff && matchQ;
  });
}

function cardHTML(s) {
  const diffClass = `diff-${s.difficulty.toLowerCase()}`;
  const isDone = completedIds.includes(s.id);
  return `
    <article class="comp-card">
      <div class="card-banner" style="background:${s.gradient}">
        <span class="pill pill-glass">${s.category}</span>
        <span class="card-emoji" aria-hidden="true">${s.emoji}</span>
      </div>
      <div class="card-body">
        <div class="card-tags">
          <span class="pill ${diffClass}">${s.difficulty}</span>
          <span class="pill" style="background:var(--surface-alt);color:var(--text-muted);">${s.quiz.length} questions</span>
          ${isDone ? `<span class="pill diff-beginner">✓ Completed</span>` : ""}
        </div>
        <h3 class="card-title">${s.title}</h3>
        <p class="card-desc">${s.subtitle} ${s.summary}</p>
        <div class="card-meta">
          <span>${s.readTime} • ${s.wordCount} words</span>
          <div style="display:flex;gap:0.75rem;align-items:center;">
            <a href="detail.html?id=${s.id}" style="color:var(--text-muted);font-weight:700;">Details</a>
            <a href="index.html?story=${s.id}" class="card-action">Read →</a>
          </div>
        </div>
      </div>
    </article>`;
}

function renderLibrary() {
  const output = document.getElementById("libraryOutput");
  const filtered = getFilteredStories();

  if (!filtered.length) {
    output.innerHTML = `<div class="empty-state">No comprehension cards match your filters. Try clearing the search or choosing another difficulty.</div>`;
    return;
  }

  if (layoutMode === "grid") {
    output.innerHTML = `<div class="cards-grid">${filtered.map(cardHTML).join("")}</div>`;
    return;
  }

  const grouped = {};
  filtered.forEach((s) => {
    if (!grouped[s.category]) grouped[s.category] = [];
    grouped[s.category].push(s);
  });

  output.innerHTML = Object.entries(grouped)
    .map(
      ([cat, items]) => `
      <div class="group-section">
        <h2 class="group-title">${cat} <span class="pill" style="background:var(--primary-soft);color:var(--primary);">${items.length}</span></h2>
        <div class="cards-grid">${items.map(cardHTML).join("")}</div>
      </div>`
    )
    .join("");
}

document.getElementById("libSearch").addEventListener("input", (e) => {
  searchTerm = e.target.value;
  renderLibrary();
});

document.getElementById("difficultyFilter").addEventListener("change", (e) => {
  activeDifficulty = e.target.value;
  renderLibrary();
});

document.getElementById("viewGridBtn").addEventListener("click", () => {
  layoutMode = "grid";
  document.getElementById("viewGridBtn").classList.add("active");
  document.getElementById("viewGroupedBtn").classList.remove("active");
  renderLibrary();
});

document.getElementById("viewGroupedBtn").addEventListener("click", () => {
  layoutMode = "grouped";
  document.getElementById("viewGroupedBtn").classList.add("active");
  document.getElementById("viewGridBtn").classList.remove("active");
  renderLibrary();
});

renderHeaderStats();
renderCategoryChips();
renderLibrary();
