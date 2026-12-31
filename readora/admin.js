const STATE_KEY = "readora_state_v1";

let activeTab = "cards";
let cardSearch = "";
let cardCatFilter = "All";
let cardDiffFilter = "All";
let editingCardId = null;
let selectedQuizStoryId = STORIES[0]?.id || "";
let editingQuizIdx = null;

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(msg) {
  const el = document.getElementById("admToast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2500);
}

function loadTheme() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? JSON.parse(raw).theme || "light" : "light";
  } catch {
    return "light";
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.setTheme === theme);
  });
  try {
    const raw = localStorage.getItem(STATE_KEY);
    const s = raw ? JSON.parse(raw) : {};
    s.theme = theme;
    localStorage.setItem(STATE_KEY, JSON.stringify(s));
  } catch {
    // Ignore storage errors
  }
}

function slugify(title) {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "card"
  );
}

function computeWordCount(paragraphs) {
  return paragraphs
    .join(" ")
    .replace(/\[\[|\]\]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function renderStats() {
  const totalQuestions = STORIES.reduce((sum, s) => sum + (s.quiz?.length || 0), 0);
  const totalWords = STORIES.reduce((sum, s) => sum + (s.wordCount || computeWordCount(s.paragraphs || [])), 0);

  document.getElementById("statCards").textContent = STORIES.length;
  document.getElementById("statCategories").textContent = ADMIN_CATEGORIES.length;
  document.getElementById("statQuestions").textContent = totalQuestions;
  document.getElementById("statWords").textContent = totalWords;
}

function populateCategoryDropdowns() {
  const filterSel = document.getElementById("cardCatFilter");
  const prevFilter = filterSel.value || "All";
  filterSel.innerHTML =
    `<option value="All">All Categories</option>` +
    ADMIN_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  filterSel.value = ADMIN_CATEGORIES.includes(prevFilter) ? prevFilter : "All";
  cardCatFilter = filterSel.value;

  const modalSel = document.getElementById("cfCategory");
  const prevModal = modalSel.value;
  modalSel.innerHTML = ADMIN_CATEGORIES.map(
    (c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`
  ).join("");
  if (ADMIN_CATEGORIES.includes(prevModal)) modalSel.value = prevModal;
}

/* TAB 1: Reading Cards & Passages */
function renderCardsTable() {
  const q = cardSearch.trim().toLowerCase();
  const filtered = STORIES.filter((s) => {
    if (cardCatFilter !== "All" && s.category !== cardCatFilter) return false;
    if (cardDiffFilter !== "All" && s.difficulty !== cardDiffFilter) return false;
    if (!q) return true;
    return (
      s.title.toLowerCase().includes(q) ||
      s.subtitle.toLowerCase().includes(q) ||
      s.summary.toLowerCase().includes(q) ||
      (s.paragraphs || []).join(" ").toLowerCase().includes(q)
    );
  });

  const wrap = document.getElementById("cardsTableWrap");
  if (!filtered.length) {
    wrap.innerHTML = `<div class="empty-state">No reading cards match your filters. Click "+ New Reading Card" to create one.</div>`;
    return;
  }

  wrap.innerHTML = filtered
    .map((s) => {
      const realIdx = STORIES.findIndex((item) => item.id === s.id);
      const qCount = s.quiz?.length || 0;
      const pCount = s.paragraphs?.length || 0;
      return `
        <article class="admin-card-row">
          <div class="row-main">
            <div class="row-emoji" style="background:${s.gradient}" aria-hidden="true">${escapeHtml(s.emoji || "📘")}</div>
            <div>
              <h3 class="row-title">${escapeHtml(s.title)}</h3>
              <div class="row-meta">
                <span class="pill pill-primary">${escapeHtml(s.category)}</span>
                <span class="pill pill-muted">${escapeHtml(s.difficulty)}</span>
                <span class="pill pill-muted">${pCount} paragraphs • ${s.wordCount} words</span>
                <span class="pill pill-success">${qCount} quiz Qs</span>
              </div>
              <p class="row-desc">${escapeHtml(s.summary)}</p>
            </div>
          </div>

          <div class="row-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-move-up="${s.id}" ${realIdx === 0 ? "disabled" : ""} title="Move up">↑</button>
            <button type="button" class="btn btn-ghost btn-sm" data-move-dn="${s.id}" ${realIdx === STORIES.length - 1 ? "disabled" : ""} title="Move down">↓</button>
            <button type="button" class="btn btn-ghost btn-sm" data-manage-q="${s.id}">Quiz (${qCount})</button>
            <button type="button" class="btn btn-ghost btn-sm" data-edit-card="${s.id}">✏️ Edit</button>
            <button type="button" class="btn btn-ghost btn-sm" data-dup-card="${s.id}">⧉ Clone</button>
            <button type="button" class="btn btn-danger btn-sm" data-del-card="${s.id}">🗑️</button>
          </div>
        </article>`;
    })
    .join("");

  wrap.querySelectorAll("[data-move-up]").forEach((btn) => {
    btn.addEventListener("click", () => moveCard(btn.dataset.moveUp, -1));
  });
  wrap.querySelectorAll("[data-move-dn]").forEach((btn) => {
    btn.addEventListener("click", () => moveCard(btn.dataset.moveDn, 1));
  });
  wrap.querySelectorAll("[data-edit-card]").forEach((btn) => {
    btn.addEventListener("click", () => openCardModal(btn.dataset.editCard));
  });
  wrap.querySelectorAll("[data-dup-card]").forEach((btn) => {
    btn.addEventListener("click", () => duplicateCard(btn.dataset.dupCard));
  });
  wrap.querySelectorAll("[data-del-card]").forEach((btn) => {
    btn.addEventListener("click", () => deleteCard(btn.dataset.delCard));
  });
  wrap.querySelectorAll("[data-manage-q]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedQuizStoryId = btn.dataset.manageQ;
      setAdminTab("quizzes");
    });
  });
}

function moveCard(storyId, delta) {
  const idx = STORIES.findIndex((s) => s.id === storyId);
  const target = idx + delta;
  if (idx < 0 || target < 0 || target >= STORIES.length) return;
  const copy = [...STORIES];
  [copy[idx], copy[target]] = [copy[target], copy[idx]];
  saveManagedStories(copy);
  renderAll();
  showToast("Card order updated");
}

function duplicateCard(storyId) {
  const orig = STORIES.find((s) => s.id === storyId);
  if (!orig) return;
  const clone = JSON.parse(JSON.stringify(orig));
  clone.id = `${slugify(orig.title)}-${Date.now().toString(36)}`;
  clone.title = `${orig.title} (Copy)`;
  saveManagedStories([clone, ...STORIES]);
  renderAll();
  showToast(`Duplicated "${orig.title}"`);
}

function deleteCard(storyId) {
  const target = STORIES.find((s) => s.id === storyId);
  if (!target) return;
  const updated = STORIES.filter((s) => s.id !== storyId);
  saveManagedStories(updated);
  if (selectedQuizStoryId === storyId) {
    selectedQuizStoryId = updated[0]?.id || "";
  }
  renderAll();
  showToast(`Deleted "${target.title}"`);
}

/* Card Modal + Passage & Vocab Builder */
function addVocabRow(word = "", pos = "noun", def = "", ex = "") {
  const container = document.getElementById("vocabRowsContainer");
  const row = document.createElement("div");
  row.className = "vocab-row";
  row.innerHTML = `
    <input type="text" class="vr-word" placeholder="Word" value="${escapeHtml(word)}" />
    <select class="vr-pos">
      <option value="noun" ${pos === "noun" ? "selected" : ""}>noun</option>
      <option value="verb" ${pos === "verb" ? "selected" : ""}>verb</option>
      <option value="adjective" ${pos === "adjective" ? "selected" : ""}>adjective</option>
      <option value="adverb" ${pos === "adverb" ? "selected" : ""}>adverb</option>
    </select>
    <input type="text" class="vr-def" placeholder="Definition" value="${escapeHtml(def)}" />
    <input type="text" class="vr-ex" placeholder="Example sentence" value="${escapeHtml(ex)}" />
    <button type="button" class="icon-btn vr-del" title="Remove term">✕</button>
  `;
  row.querySelector(".vr-del").addEventListener("click", () => row.remove());
  container.appendChild(row);
}

function updatePassageWordStats() {
  const raw = document.getElementById("cfParagraphs").value;
  const paras = raw
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const words = computeWordCount(paras);
  const mins = Math.max(1, Math.round(words / 160));
  document.getElementById("cfWordStats").textContent = `${paras.length} paragraphs • ${words} words • ~${mins} min read`;
}

function openCardModal(storyId = null) {
  populateCategoryDropdowns();
  editingCardId = storyId;
  const vocabBox = document.getElementById("vocabRowsContainer");
  vocabBox.innerHTML = "";

  if (storyId) {
    const s = STORIES.find((st) => st.id === storyId);
    if (!s) return;
    document.getElementById("cardModalTitle").textContent = "Edit Reading Card & Passage";
    document.getElementById("saveCardBtn").textContent = "Update Reading Card";
    document.getElementById("cfTitle").value = s.title;
    document.getElementById("cfEmoji").value = s.emoji || "📘";
    document.getElementById("cfSubtitle").value = s.subtitle || "";
    if (!ADMIN_CATEGORIES.includes(s.category)) {
      saveManagedCategories([...ADMIN_CATEGORIES, s.category]);
      populateCategoryDropdowns();
    }
    document.getElementById("cfCategory").value = s.category;
    document.getElementById("cfDifficulty").value = s.difficulty;
    document.getElementById("cfGradient").value = s.gradient;
    document.getElementById("cfSummary").value = s.summary || "";
    document.getElementById("cfParagraphs").value = (s.paragraphs || []).join("\n\n");

    Object.entries(s.vocab || {}).forEach(([w, v]) => {
      addVocabRow(w, v.pos, v.def, v.ex || "");
    });
  } else {
    document.getElementById("cardModalTitle").textContent = "Create Reading Card";
    document.getElementById("saveCardBtn").textContent = "Save Reading Card";
    document.getElementById("cardForm").reset();
    document.getElementById("cfEmoji").value = "📘";
    addVocabRow();
  }

  updatePassageWordStats();
  document.getElementById("cardModal").classList.remove("hidden");
  document.getElementById("cfTitle").focus();
}

function closeCardModal() {
  document.getElementById("cardModal").classList.add("hidden");
  editingCardId = null;
}

/* TAB 2: Quiz Questions Manager */
function renderQuizManager() {
  const select = document.getElementById("qzStorySelect");
  if (!STORIES.length) {
    select.innerHTML = `<option value="">No reading cards available</option>`;
    document.getElementById("quizQuestionsList").innerHTML = `<div class="empty-state">Create a reading card first to add quiz questions.</div>`;
    document.getElementById("qzCountBadge").textContent = "0 Qs";
    return;
  }

  if (!STORIES.some((s) => s.id === selectedQuizStoryId)) {
    selectedQuizStoryId = STORIES[0].id;
  }

  select.innerHTML = STORIES.map(
    (s) => `<option value="${s.id}">${escapeHtml(s.emoji || "📘")} ${escapeHtml(s.title)} (${s.quiz?.length || 0} Qs)</option>`
  ).join("");
  select.value = selectedQuizStoryId;

  const story = STORIES.find((s) => s.id === selectedQuizStoryId);
  const questions = story?.quiz || [];
  document.getElementById("qzListSubtitle").textContent = `${story.title} (${story.category} • ${story.difficulty})`;
  document.getElementById("qzCountBadge").textContent = `${questions.length} Qs`;

  const listEl = document.getElementById("quizQuestionsList");
  if (!questions.length) {
    listEl.innerHTML = `<div class="empty-state">No quiz questions yet for this card. Add one using the form!</div>`;
    return;
  }

  const letters = ["A", "B", "C", "D"];
  listEl.innerHTML = questions
    .map(
      (q, i) => `
      <article class="q-item">
        <div class="q-item-top">
          <span class="pill pill-primary">#${i + 1} • ${escapeHtml(q.skill)}</span>
          <div style="display:flex;gap:0.35rem;">
            <button type="button" class="btn btn-ghost btn-sm" data-edit-q="${i}">✏️ Edit</button>
            <button type="button" class="btn btn-danger btn-sm" data-del-q="${i}">🗑️</button>
          </div>
        </div>
        <h3>${escapeHtml(q.question)}</h3>
        <ul class="q-opts-preview">
          ${q.options
            .map(
              (opt, oi) =>
                `<li class="${oi === q.answer ? "right" : ""}">${letters[oi]}. ${escapeHtml(opt)} ${oi === q.answer ? "✓" : ""}</li>`
            )
            .join("")}
        </ul>
        <p class="muted"><strong>Explanation:</strong> ${escapeHtml(q.explanation)}</p>
      </article>`
    )
    .join("");

  listEl.querySelectorAll("[data-edit-q]").forEach((btn) => {
    btn.addEventListener("click", () => startEditQuestion(Number(btn.dataset.editQ)));
  });

  listEl.querySelectorAll("[data-del-q]").forEach((btn) => {
    btn.addEventListener("click", () => deleteQuestion(Number(btn.dataset.delQ)));
  });
}

function resetQuizForm() {
  editingQuizIdx = null;
  document.getElementById("qzPrompt").value = "";
  document.getElementById("qzOpt0").value = "";
  document.getElementById("qzOpt1").value = "";
  document.getElementById("qzOpt2").value = "";
  document.getElementById("qzOpt3").value = "";
  document.getElementById("qzAnswer").value = "0";
  document.getElementById("qzExplanation").value = "";
  document.getElementById("quizFormHeading").textContent = "Add Quiz Question";
  document.getElementById("qzSaveBtn").textContent = "Add Question";
  document.getElementById("quizEditingBadge").classList.add("hidden");
  document.getElementById("qzCancelBtn").classList.add("hidden");
}

function startEditQuestion(qIdx) {
  const story = STORIES.find((s) => s.id === selectedQuizStoryId);
  const q = story?.quiz?.[qIdx];
  if (!q) return;

  editingQuizIdx = qIdx;
  document.getElementById("qzSkill").value = q.skill || "Main Idea";
  document.getElementById("qzPrompt").value = q.question;
  document.getElementById("qzOpt0").value = q.options[0] || "";
  document.getElementById("qzOpt1").value = q.options[1] || "";
  document.getElementById("qzOpt2").value = q.options[2] || "";
  document.getElementById("qzOpt3").value = q.options[3] || "";
  document.getElementById("qzAnswer").value = String(q.answer ?? 0);
  document.getElementById("qzExplanation").value = q.explanation || "";

  document.getElementById("quizFormHeading").textContent = `Edit Question #${qIdx + 1}`;
  document.getElementById("qzSaveBtn").textContent = "Update Question";
  document.getElementById("quizEditingBadge").classList.remove("hidden");
  document.getElementById("qzCancelBtn").classList.remove("hidden");
}

function deleteQuestion(qIdx) {
  const copy = JSON.parse(JSON.stringify(STORIES));
  const story = copy.find((s) => s.id === selectedQuizStoryId);
  if (!story) return;
  story.quiz.splice(qIdx, 1);
  saveManagedStories(copy);
  if (editingQuizIdx === qIdx) resetQuizForm();
  renderAll();
  showToast("Question deleted");
}

/* TAB 3: Categories Manager */
function renderCategoriesManager() {
  document.getElementById("catCountBadge").textContent = `${ADMIN_CATEGORIES.length} total`;
  const listEl = document.getElementById("categoriesList");

  listEl.innerHTML = ADMIN_CATEGORIES.map((cat) => {
    const cardsInCat = STORIES.filter((s) => s.category === cat);
    const qTotal = cardsInCat.reduce((sum, s) => sum + (s.quiz?.length || 0), 0);
    return `
      <div class="cat-item">
        <div>
          <strong>${escapeHtml(cat)}</strong>
          <div class="muted">${cardsInCat.length} reading cards • ${qTotal} quiz questions</div>
        </div>
        <div style="display:flex;gap:0.4rem;">
          <button type="button" class="btn btn-ghost btn-sm" data-rename-cat="${escapeHtml(cat)}">✏️ Rename</button>
          <button type="button" class="btn btn-danger btn-sm" data-del-cat="${escapeHtml(cat)}">🗑️</button>
        </div>
      </div>`;
  }).join("");

  listEl.querySelectorAll("[data-rename-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const oldName = btn.dataset.renameCat;
      const nextName = typeof prompt === "function" ? prompt(`Rename category "${oldName}" to:`, oldName) : null;
      if (!nextName || !nextName.trim() || nextName.trim() === oldName) return;
      const clean = nextName.trim();

      const updatedStories = STORIES.map((s) => (s.category === oldName ? { ...s, category: clean } : s));
      saveManagedStories(updatedStories);

      const updatedCats = ADMIN_CATEGORIES.map((c) => (c === oldName ? clean : c));
      saveManagedCategories(updatedCats);

      renderAll();
      showToast(`Renamed "${oldName}" to "${clean}"`);
    });
  });

  listEl.querySelectorAll("[data-del-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.delCat;
      const inUse = STORIES.some((s) => s.category === target);
      if (inUse) {
        showToast(`Cannot delete "${target}" while cards still use it`);
        return;
      }
      saveManagedCategories(ADMIN_CATEGORIES.filter((c) => c !== target));
      renderAll();
      showToast(`Removed category "${target}"`);
    });
  });
}

/* TAB 4: Curriculum Organizer */
function renderOrganizer() {
  document.getElementById("organizerGrid").innerHTML = STORIES.map((s) => {
    const words = s.wordCount || computeWordCount(s.paragraphs || []);
    return `
      <article class="org-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:1.45rem;">${escapeHtml(s.emoji || "📘")}</span>
          <span class="pill pill-primary">${escapeHtml(s.difficulty)}</span>
        </div>
        <strong style="font-family:'Newsreader',serif;font-size:1.15rem;">${escapeHtml(s.title)}</strong>
        <span class="muted">${escapeHtml(s.category)} • ${(s.paragraphs || []).length} paragraphs • ${words} words</span>
        <span class="muted">${Object.keys(s.vocab || {}).length} vocab terms • ${(s.quiz || []).length} quiz questions</span>
        <div style="display:flex;gap:0.45rem;margin-top:0.4rem;">
          <a href="detail.html?id=${s.id}" class="btn btn-ghost btn-sm">Preview Detail</a>
          <a href="index.html?story=${s.id}" class="btn btn-primary btn-sm">Open in Reader →</a>
        </div>
      </article>`;
  }).join("");
}

function setAdminTab(tab) {
  activeTab = tab;
  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tab);
  });
  ["cards", "quizzes", "categories", "organizer"].forEach((name) => {
    document.getElementById(`tab-${name}`).classList.toggle("hidden", name !== tab);
  });
  if (tab === "quizzes") renderQuizManager();
  if (tab === "categories") renderCategoriesManager();
  if (tab === "organizer") renderOrganizer();
}

function renderAll() {
  renderStats();
  populateCategoryDropdowns();
  renderCardsTable();
  if (activeTab === "quizzes") renderQuizManager();
  if (activeTab === "categories") renderCategoriesManager();
  if (activeTab === "organizer") renderOrganizer();
}

function bindEvents() {
  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.setTheme));
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => setAdminTab(btn.dataset.tab));
  });

  document.getElementById("cardSearch").addEventListener("input", (e) => {
    cardSearch = e.target.value;
    renderCardsTable();
  });

  document.getElementById("cardCatFilter").addEventListener("change", (e) => {
    cardCatFilter = e.target.value;
    renderCardsTable();
  });

  document.getElementById("cardDiffFilter").addEventListener("change", (e) => {
    cardDiffFilter = e.target.value;
    renderCardsTable();
  });

  document.getElementById("openNewCardBtn").addEventListener("click", () => openCardModal(null));
  document.getElementById("closeCardModalBtn").addEventListener("click", closeCardModal);
  document.getElementById("cancelCardModalBtn").addEventListener("click", closeCardModal);
  document.getElementById("cardModal").addEventListener("click", (e) => {
    if (e.target.id === "cardModal") closeCardModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCardModal();
  });

  document.getElementById("cfParagraphs").addEventListener("input", updatePassageWordStats);
  document.getElementById("addVocabRowBtn").addEventListener("click", () => addVocabRow());

  document.getElementById("cardForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("cfTitle").value.trim();
    const emoji = document.getElementById("cfEmoji").value.trim() || "📘";
    const subtitle = document.getElementById("cfSubtitle").value.trim();
    const category = document.getElementById("cfCategory").value;
    const difficulty = document.getElementById("cfDifficulty").value;
    const gradient = document.getElementById("cfGradient").value;
    const summary = document.getElementById("cfSummary").value.trim();
    const paragraphs = document
      .getElementById("cfParagraphs")
      .value.split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (!title || !subtitle || !summary || !paragraphs.length) return;

    const vocab = {};
    document.querySelectorAll("#vocabRowsContainer .vocab-row").forEach((row) => {
      const w = row.querySelector(".vr-word").value.trim();
      const pos = row.querySelector(".vr-pos").value;
      const def = row.querySelector(".vr-def").value.trim();
      const ex = row.querySelector(".vr-ex").value.trim();
      if (w && def) {
        vocab[w] = {
          pos,
          def,
          ex: ex || `${w} is used effectively in context.`,
          examples: ex ? [ex] : []
        };
      }
    });

    const wordCount = computeWordCount(paragraphs);
    const readTime = `${Math.max(1, Math.round(wordCount / 160))} min read`;
    const list = JSON.parse(JSON.stringify(STORIES));

    if (editingCardId) {
      const idx = list.findIndex((s) => s.id === editingCardId);
      if (idx >= 0) {
        const prev = list[idx];
        list[idx] = {
          ...prev,
          title,
          emoji,
          subtitle,
          category,
          difficulty,
          gradient,
          summary,
          paragraphs,
          wordCount,
          readTime,
          vocab: { ...(prev.vocab || {}), ...vocab }
        };
        showToast(`Updated "${title}"`);
      }
    } else {
      const newId = `${slugify(title)}-${Date.now().toString(36)}`;
      list.unshift({
        id: newId,
        title,
        subtitle,
        category,
        difficulty,
        readTime,
        wordCount,
        emoji,
        gradient,
        summary,
        vocab,
        paragraphs,
        quiz: []
      });
      selectedQuizStoryId = newId;
      showToast(`Created "${title}"`);
    }

    saveManagedStories(list);
    closeCardModal();
    renderAll();
  });

  document.getElementById("qzStorySelect").addEventListener("change", (e) => {
    selectedQuizStoryId = e.target.value;
    resetQuizForm();
    renderQuizManager();
  });

  document.getElementById("qzCancelBtn").addEventListener("click", resetQuizForm);

  document.getElementById("quizForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const storyId = document.getElementById("qzStorySelect").value;
    if (!storyId) return;

    const qObj = {
      skill: document.getElementById("qzSkill").value,
      question: document.getElementById("qzPrompt").value.trim(),
      options: [
        document.getElementById("qzOpt0").value.trim(),
        document.getElementById("qzOpt1").value.trim(),
        document.getElementById("qzOpt2").value.trim(),
        document.getElementById("qzOpt3").value.trim()
      ],
      answer: Number(document.getElementById("qzAnswer").value),
      explanation: document.getElementById("qzExplanation").value.trim()
    };

    const list = JSON.parse(JSON.stringify(STORIES));
    const story = list.find((s) => s.id === storyId);
    if (!story) return;
    if (!Array.isArray(story.quiz)) story.quiz = [];

    if (editingQuizIdx !== null && story.quiz[editingQuizIdx]) {
      story.quiz[editingQuizIdx] = qObj;
      showToast("Quiz question updated");
    } else {
      story.quiz.push(qObj);
      showToast("Quiz question added");
    }

    saveManagedStories(list);
    resetQuizForm();
    renderAll();
  });

  document.getElementById("categoryForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = document.getElementById("newCatInput").value.trim();
    if (!val) return;
    if (ADMIN_CATEGORIES.some((c) => c.toLowerCase() === val.toLowerCase())) {
      showToast(`Category "${val}" already exists`);
      return;
    }
    saveManagedCategories([...ADMIN_CATEGORIES, val]);
    e.target.reset();
    renderAll();
    showToast(`Added category "${val}"`);
  });

  document.getElementById("exportCatalogBtn").addEventListener("click", () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      categories: ADMIN_CATEGORIES,
      stories: STORIES
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "readora-catalog.json";
    a.click();
    showToast("Catalog exported to JSON");
  });

  document.getElementById("importCatalogInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (Array.isArray(data.stories)) saveManagedStories(data.stories);
        if (Array.isArray(data.categories)) saveManagedCategories(data.categories);
        renderAll();
        showToast("Catalog imported successfully");
      } catch {
        showToast("Invalid JSON catalog file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  document.getElementById("resetCatalogBtn").addEventListener("click", () => {
    localStorage.removeItem(ADMIN_STORIES_KEY);
    localStorage.removeItem(ADMIN_CATEGORIES_KEY);
    STORIES = loadManagedStories();
    ADMIN_CATEGORIES = loadManagedCategories();
    selectedQuizStoryId = STORIES[0]?.id || "";
    resetQuizForm();
    renderAll();
    showToast("Restored default catalog");
  });
}

/* Init */
applyTheme(loadTheme());
bindEvents();
renderAll();
