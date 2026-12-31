const STATE_KEY = "readora_state_v1";

const DEFAULT_FALLBACK_STATE = {
  theme: "light",
  fontSize: 19,
  streak: 5,
  xp: 120,
  completed: ["power-of-microhabits"],
  scoresByStory: { "power-of-microhabits": 100 },
  bestScore: 100,
  dailyRead: 1,
  weekly: [1, 0, 2, 1, 1, 2, 1],
  vocab: [...INITIAL_VOCAB],
  bookmarks: {}
};

let state = loadState();
let activeMode = "explorer";
let searchQuery = "";
let scopeFilter = "all";
let categoryFilter = "All";
let difficultyFilter = "All";
let flashIndex = 0;
let practiceDeck = [];
let practiceIdx = 0;
let practiceScore = 0;

function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return structuredClone(DEFAULT_FALLBACK_STATE);
    return { ...structuredClone(DEFAULT_FALLBACK_STATE), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_FALLBACK_STATE);
  }
}

function saveState() {
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function highlightTargetWord(sentence, word) {
  const safeSentence = escapeHtml(sentence);
  const safeWord = String(word || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (!safeWord) return safeSentence;
  const regex = new RegExp(`\\b(${safeWord}\\w*)\\b`, "gi");
  return safeSentence.replace(regex, "<mark>$1</mark>");
}

function showToast(msg) {
  const el = document.getElementById("vocToast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2500);
}

/* Merge catalog words + user saved/custom words without duplicates */
function enrichEntry(raw) {
  const key = (raw.word || "").toLowerCase();
  const base = VOCAB_CATALOG.find((item) => item.word.toLowerCase() === key) || {};
  const examples =
    Array.isArray(raw.examples) && raw.examples.length
      ? raw.examples
      : Array.isArray(base.examples) && base.examples.length
      ? base.examples
      : raw.ex
      ? [raw.ex]
      : base.ex
      ? [base.ex]
      : [];

  return {
    word: raw.word || base.word,
    pos: raw.pos || base.pos || "noun",
    category: raw.category || base.category || "General",
    difficulty: raw.difficulty || base.difficulty || "Intermediate",
    phonetic: raw.phonetic || base.phonetic || "",
    pronunciation: raw.pronunciation || base.pronunciation || "",
    syllables: raw.syllables || base.syllables || "",
    def: raw.def || base.def || "",
    synonyms: Array.isArray(raw.synonyms) && raw.synonyms.length ? raw.synonyms : base.synonyms || [],
    antonyms: Array.isArray(raw.antonyms) && raw.antonyms.length ? raw.antonyms : base.antonyms || [],
    ex: raw.ex || base.ex || examples[0] || "",
    examples
  };
}

function getAllVocabulary() {
  const savedMap = new Map();
  (state.vocab || []).forEach((v) => {
    savedMap.set(v.word.toLowerCase(), v);
  });

  const merged = VOCAB_CATALOG.map((item) => {
    const saved = savedMap.get(item.word.toLowerCase());
    return {
      ...enrichEntry(item),
      saved: Boolean(saved),
      mastered: Boolean(saved?.mastered)
    };
  });

  /* Append custom user words not in VOCAB_CATALOG */
  (state.vocab || []).forEach((v) => {
    const exists = merged.some((m) => m.word.toLowerCase() === v.word.toLowerCase());
    if (!exists) {
      merged.unshift({
        ...enrichEntry(v),
        saved: true,
        mastered: Boolean(v.mastered)
      });
    }
  });

  return merged;
}

function getFilteredVocabulary() {
  const all = getAllVocabulary();
  const q = searchQuery.trim().toLowerCase();

  return all.filter((item) => {
    if (scopeFilter === "saved" && !item.saved) return false;
    if (scopeFilter === "mastered" && !item.mastered) return false;
    if (scopeFilter === "learning" && (!item.saved || item.mastered)) return false;

    if (categoryFilter !== "All" && item.category !== categoryFilter) return false;
    if (difficultyFilter !== "All" && item.difficulty !== difficultyFilter) return false;

    if (!q) return true;
    const hay = [
      item.word,
      item.pos,
      item.category,
      item.def,
      item.pronunciation,
      ...(item.synonyms || []),
      ...(item.antonyms || []),
      ...(item.examples || [])
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}

/* Theme */
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.setTheme === theme);
  });
  saveState();
}

/* Pronunciation via Web Speech API */
function speakWord(word, rate = 1, btnEl = null) {
  if (!("speechSynthesis" in window)) {
    showToast(`Pronounce "${word}" using the syllable guide shown.`);
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(word);
  utter.lang = "en-US";
  utter.rate = rate;

  if (btnEl) btnEl.classList.add("speaking");
  utter.onend = () => btnEl && btnEl.classList.remove("speaking");
  utter.onerror = () => btnEl && btnEl.classList.remove("speaking");
  window.speechSynthesis.speak(utter);
}

/* Deck Operations */
function toggleSaveWord(wordObj) {
  const idx = (state.vocab || []).findIndex(
    (v) => v.word.toLowerCase() === wordObj.word.toLowerCase()
  );
  if (idx >= 0) {
    state.vocab.splice(idx, 1);
    showToast(`Removed "${wordObj.word}" from your deck`);
  } else {
    state.vocab.unshift({
      ...enrichEntry(wordObj),
      mastered: false
    });
    showToast(`Saved "${wordObj.word}" to your deck`);
  }
  saveState();
  renderAll();
}

function toggleMasteredWord(wordObj) {
  let entry = (state.vocab || []).find(
    (v) => v.word.toLowerCase() === wordObj.word.toLowerCase()
  );
  if (!entry) {
    entry = { ...enrichEntry(wordObj), mastered: true };
    state.vocab.unshift(entry);
    showToast(`Saved & marked "${wordObj.word}" as mastered`);
  } else {
    entry.mastered = !entry.mastered;
    showToast(
      entry.mastered
        ? `Marked "${wordObj.word}" as mastered!`
        : `Moved "${wordObj.word}" back to learning`
    );
  }
  saveState();
  renderAll();
}

/* Stats & Filters */
function renderStats() {
  const all = getAllVocabulary();
  const savedCount = all.filter((w) => w.saved).length;
  const masteredCount = all.filter((w) => w.mastered).length;
  const pct = savedCount ? Math.round((masteredCount / savedCount) * 100) : 0;

  document.getElementById("statTotalWords").textContent = all.length;
  document.getElementById("statSavedWords").textContent = savedCount;
  document.getElementById("statMasteredWords").textContent = masteredCount;
  document.getElementById("statMasteryPct").textContent = `${pct}%`;
}

function populateCategoryOptions() {
  const all = getAllVocabulary();
  const cats = ["All", ...new Set(all.map((w) => w.category))];
  const select = document.getElementById("categoryFilter");
  const current = select.value || "All";
  select.innerHTML = cats
    .map(
      (c) =>
        `<option value="${escapeHtml(c)}">${c === "All" ? "All Categories" : escapeHtml(c)}</option>`
    )
    .join("");
  select.value = cats.includes(current) ? current : "All";
  categoryFilter = select.value;
}

/* Render Explorer */
function renderExplorer() {
  const items = getFilteredVocabulary();
  document.getElementById("resultsCountText").textContent = `Showing ${items.length} ${
    items.length === 1 ? "word" : "words"
  }`;

  const grid = document.getElementById("vocabGrid");
  if (!items.length) {
    grid.innerHTML = `<div class="empty-card">No vocabulary words match your filters. Try clearing the search or switching filters.</div>`;
    return;
  }

  grid.innerHTML = items
    .map((item) => {
      const safeWord = escapeHtml(item.word);
      const syns = (item.synonyms || [])
        .map((s) => `<span class="tag-syn">${escapeHtml(s)}</span>`)
        .join("");
      const ants = (item.antonyms || [])
        .map((a) => `<span class="tag-ant">${escapeHtml(a)}</span>`)
        .join("");
      const exList = (item.examples || [])
        .map((ex) => `<li>${highlightTargetWord(ex, item.word)}</li>`)
        .join("");

      return `
        <article class="word-card">
          <div class="word-card-head">
            <div class="word-title-wrap">
              <h2>${safeWord}</h2>
              <div class="word-badges">
                <span class="pill pill-pos">${escapeHtml(item.pos)}</span>
                <span class="pill pill-meta">${escapeHtml(item.category)}</span>
                <span class="pill pill-meta">${escapeHtml(item.difficulty)}</span>
              </div>
            </div>
            ${item.mastered ? `<span class="pill pill-mastered">✓ Mastered</span>` : ""}
          </div>

          <div class="pronounce-box">
            <div class="pronounce-info">
              ${item.phonetic ? `<span class="ipa-text">${escapeHtml(item.phonetic)}</span>` : ""}
              ${
                item.pronunciation
                  ? `<span class="respelling-text">${escapeHtml(item.pronunciation)}</span>`
                  : `<span class="respelling-text">Tap Listen for audio</span>`
              }
              ${item.syllables ? `<span class="syllable-note">${escapeHtml(item.syllables)}</span>` : ""}
            </div>
            <div class="audio-controls">
              <button type="button" class="btn-audio" data-speak="${safeWord}" data-rate="1" aria-label="Listen to ${safeWord}">🔊 Listen</button>
              <button type="button" class="btn-audio" data-speak="${safeWord}" data-rate="0.7" aria-label="Listen slowly to ${safeWord}">🐢 Slow</button>
            </div>
          </div>

          <div>
            <span class="block-label">Definition</span>
            <p class="def-text">${escapeHtml(item.def)}</p>
          </div>

          <div class="relations-grid">
            <div>
              <span class="block-label">Synonyms</span>
              <div class="tags-list">${syns || `<span class="syllable-note">—</span>`}</div>
            </div>
            <div>
              <span class="block-label">Antonyms</span>
              <div class="tags-list">${ants || `<span class="syllable-note">—</span>`}</div>
            </div>
          </div>

          <div>
            <span class="block-label">Example Sentences</span>
            <ul class="examples-list">${exList}</ul>
          </div>

          <div class="word-card-actions">
            <button type="button" class="btn btn-sm ${item.saved ? "btn-ghost" : "btn-primary"}" data-toggle-save="${safeWord}">
              ${item.saved ? "✓ In My Deck" : "+ Save to Deck"}
            </button>
            <button type="button" class="btn btn-sm btn-ghost" data-toggle-master="${safeWord}">
              ${item.mastered ? "Mark Learning" : "✓ Mark Mastered"}
            </button>
          </div>
        </article>`;
    })
    .join("");

  grid.querySelectorAll("[data-speak]").forEach((btn) => {
    btn.addEventListener("click", () => {
      speakWord(btn.dataset.speak, Number(btn.dataset.rate) || 1, btn);
    });
  });

  grid.querySelectorAll("[data-toggle-save]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = items.find((w) => w.word === btn.dataset.toggleSave);
      if (target) toggleSaveWord(target);
    });
  });

  grid.querySelectorAll("[data-toggle-master]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = items.find((w) => w.word === btn.dataset.toggleMaster);
      if (target) toggleMasteredWord(target);
    });
  });
}

/* Render Flashcards */
function renderFlashcards() {
  const items = getFilteredVocabulary();
  const stage = document.getElementById("flashcardStage");
  if (!items.length) {
    stage.innerHTML = `<div class="empty-card">No words in this filter for flashcards. Try selecting "All Words".</div>`;
    return;
  }

  if (flashIndex >= items.length) flashIndex = 0;
  const item = items[flashIndex];
  const syns = (item.synonyms || [])
    .map((s) => `<span class="tag-syn">${escapeHtml(s)}</span>`)
    .join("");
  const ants = (item.antonyms || [])
    .map((a) => `<span class="tag-ant">${escapeHtml(a)}</span>`)
    .join("");
  const exList = (item.examples || [])
    .map((ex) => `<li>${highlightTargetWord(ex, item.word)}</li>`)
    .join("");

  stage.innerHTML = `
    <div class="flashcard" id="vocFlashcard" role="button" tabindex="0" aria-label="Flip flashcard for ${escapeHtml(item.word)}">
      <div class="flashcard-inner">
        <div class="flashcard-face flashcard-front">
          <div class="word-badges">
            <span class="pill pill-pos">${escapeHtml(item.pos)}</span>
            <span class="pill pill-meta">${escapeHtml(item.category)}</span>
            ${item.mastered ? `<span class="pill pill-mastered">✓ Mastered</span>` : ""}
          </div>
          <div class="fc-word">${escapeHtml(item.word)}</div>
          <div class="ipa-text">${escapeHtml(item.phonetic)}</div>
          <div class="respelling-text">${escapeHtml(item.pronunciation)}</div>
          <div class="audio-controls" style="margin-top:0.4rem;">
            <button type="button" class="btn-audio" id="fcSpeakBtn">🔊 Listen</button>
            <button type="button" class="btn-audio" id="fcSlowBtn">🐢 Slow</button>
          </div>
          <span class="fc-hint">Tap card to reveal definition, synonyms, antonyms &amp; examples</span>
        </div>

        <div class="flashcard-face flashcard-back">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-family:'Newsreader',serif;font-size:1.35rem;">${escapeHtml(item.word)}</strong>
            <span class="pill ${item.mastered ? "pill-mastered" : "pill-pos"}">${
    item.mastered ? "Mastered" : escapeHtml(item.pos)
  }</span>
          </div>
          <div>
            <span class="block-label">Definition</span>
            <p class="def-text">${escapeHtml(item.def)}</p>
          </div>
          <div class="relations-grid">
            <div>
              <span class="block-label">Synonyms</span>
              <div class="tags-list">${syns || "—"}</div>
            </div>
            <div>
              <span class="block-label">Antonyms</span>
              <div class="tags-list">${ants || "—"}</div>
            </div>
          </div>
          <div>
            <span class="block-label">Examples</span>
            <ul class="examples-list">${exList}</ul>
          </div>
        </div>
      </div>
    </div>

    <div class="fc-controls">
      <button type="button" class="btn btn-ghost btn-sm" id="fcPrev">← Prev</button>
      <span style="font-size:0.86rem;font-weight:700;color:var(--text-muted);">${flashIndex + 1} / ${items.length}</span>
      <button type="button" class="btn btn-ghost btn-sm" id="fcNext">Next →</button>
      <button type="button" class="btn btn-ghost btn-sm" id="fcShuffle">🔀 Random</button>
      <button type="button" class="btn btn-primary btn-sm" id="fcMaster">${
        item.mastered ? "Mark Learning" : "✓ Mark Mastered"
      }</button>
    </div>
  `;

  const card = document.getElementById("vocFlashcard");
  card.addEventListener("click", () => card.classList.toggle("flipped"));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      card.classList.toggle("flipped");
    }
  });

  document.getElementById("fcSpeakBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    speakWord(item.word, 1, e.currentTarget);
  });
  document.getElementById("fcSlowBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    speakWord(item.word, 0.7, e.currentTarget);
  });

  document.getElementById("fcPrev").addEventListener("click", () => {
    flashIndex = (flashIndex - 1 + items.length) % items.length;
    renderFlashcards();
  });
  document.getElementById("fcNext").addEventListener("click", () => {
    flashIndex = (flashIndex + 1) % items.length;
    renderFlashcards();
  });
  document.getElementById("fcShuffle").addEventListener("click", () => {
    flashIndex = items.length > 1 ? Math.floor(Math.random() * items.length) : 0;
    renderFlashcards();
  });
  document.getElementById("fcMaster").addEventListener("click", () => {
    toggleMasteredWord(item);
  });
}

/* Practice Quiz Generator */
function shuffleArr(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function startPracticeQuiz() {
  const pool = getAllVocabulary();
  const filtered = getFilteredVocabulary();
  const source = filtered.length >= 4 ? filtered : pool;

  const picked = shuffleArr(source).slice(0, Math.min(8, source.length));
  practiceDeck = picked.map((item, idx) => {
    const mode = idx % 3;
    if (mode === 1 && item.synonyms.length) {
      const correctSyn = item.synonyms[0];
      const distractors = shuffleArr(
        pool.filter((p) => p.word !== item.word && p.synonyms.length).map((p) => p.synonyms[0])
      ).slice(0, 3);
      const opts = shuffleArr([correctSyn, ...distractors]);
      return {
        type: "Synonym Match",
        word: item.word,
        pronunciation: item.pronunciation,
        prompt: `Which word is a synonym for "${item.word}"?`,
        options: opts,
        answer: opts.indexOf(correctSyn),
        explanation: `"${item.word}" (${item.pronunciation}) means: ${item.def}`
      };
    }
    if (mode === 2 && item.antonyms.length) {
      const correctAnt = item.antonyms[0];
      const distractors = shuffleArr(
        pool.filter((p) => p.word !== item.word && p.antonyms.length).map((p) => p.antonyms[0])
      ).slice(0, 3);
      const opts = shuffleArr([correctAnt, ...distractors]);
      return {
        type: "Antonym Match",
        word: item.word,
        pronunciation: item.pronunciation,
        prompt: `Which word is an antonym (opposite) of "${item.word}"?`,
        options: opts,
        answer: opts.indexOf(correctAnt),
        explanation: `"${correctAnt}" means the opposite of "${item.word}" (${item.def}).`
      };
    }
    const distractors = shuffleArr(pool.filter((p) => p.word !== item.word).map((p) => p.def)).slice(0, 3);
    const opts = shuffleArr([item.def, ...distractors]);
    return {
      type: "Definition Match",
      word: item.word,
      pronunciation: item.pronunciation,
      prompt: `What is the definition of "${item.word}"?`,
      options: opts,
      answer: opts.indexOf(item.def),
      explanation: `Example: "${item.ex || item.examples[0] || ""}"`
    };
  });

  practiceIdx = 0;
  practiceScore = 0;
  renderPracticeQuestion();
}

function renderPracticeQuestion() {
  const wrap = document.getElementById("practiceWrap");
  if (!practiceDeck.length) {
    wrap.innerHTML = `<div class="empty-card">Not enough words to generate a practice quiz yet.</div>`;
    return;
  }

  if (practiceIdx >= practiceDeck.length) {
    const pct = Math.round((practiceScore / practiceDeck.length) * 100);
    wrap.innerHTML = `
      <div class="practice-card" style="text-align:center;">
        <div class="pill pill-pos" style="margin-bottom:0.8rem;">Practice Complete</div>
        <h2 style="font-size:2.2rem;font-weight:800;color:var(--primary);">${pct}%</h2>
        <p style="margin:0.5rem 0 1.4rem;color:var(--text-muted);">
          You answered <strong>${practiceScore} of ${practiceDeck.length}</strong> vocabulary questions correctly.
        </p>
        <div style="display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="restartPracticeBtn">🔀 New Practice Round</button>
          <button type="button" class="btn btn-ghost" id="backExplorerBtn">Back to Explorer</button>
        </div>
      </div>`;
    document.getElementById("restartPracticeBtn").addEventListener("click", startPracticeQuiz);
    document.getElementById("backExplorerBtn").addEventListener("click", () => setMode("explorer"));
    return;
  }

  const q = practiceDeck[practiceIdx];
  const letters = ["A", "B", "C", "D"];
  wrap.innerHTML = `
    <div class="practice-card">
      <div class="practice-top">
        <span>${q.type} • Question ${practiceIdx + 1} of ${practiceDeck.length}</span>
        <button type="button" class="btn-audio" id="pqSpeakBtn">🔊 Hear "${escapeHtml(q.word)}"</button>
      </div>
      <h2 class="practice-question">${escapeHtml(q.prompt)}</h2>
      <div class="practice-options">
        ${q.options
          .map(
            (opt, i) => `
            <button type="button" class="practice-opt" data-opt="${i}">
              <span class="pill pill-meta">${letters[i]}</span>
              <span>${escapeHtml(opt)}</span>
            </button>`
          )
          .join("")}
      </div>
      <div id="pqFeedbackSlot"></div>
    </div>
  `;

  document.getElementById("pqSpeakBtn").addEventListener("click", (e) => speakWord(q.word, 1, e.currentTarget));
  wrap.querySelectorAll(".practice-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosen = Number(btn.dataset.opt);
      const isCorrect = chosen === q.answer;
      if (isCorrect) practiceScore++;

      wrap.querySelectorAll(".practice-opt").forEach((b, i) => {
        b.disabled = true;
        if (i === q.answer) b.classList.add("correct");
        else if (i === chosen && !isCorrect) b.classList.add("incorrect");
      });

      const isLast = practiceIdx === practiceDeck.length - 1;
      document.getElementById("pqFeedbackSlot").innerHTML = `
        <div class="practice-feedback ${isCorrect ? "correct" : "incorrect"}">
          <strong>${isCorrect ? "✓ Correct!" : "✗ Not quite."}</strong> ${escapeHtml(q.explanation)}
        </div>
        <div style="display:flex;justify-content:flex-end;margin-top:1rem;">
          <button type="button" class="btn btn-primary" id="pqNextBtn">${
            isLast ? "See Score Summary →" : "Next Question →"
          }</button>
        </div>
      `;
      document.getElementById("pqNextBtn").addEventListener("click", () => {
        practiceIdx++;
        renderPracticeQuestion();
      });
    });
  });
}

/* Mode Switching & Full Render */
function setMode(mode) {
  activeMode = mode;
  document.querySelectorAll(".mode-btn").forEach((b) => {
    const isAct = b.dataset.mode === mode;
    b.classList.toggle("active", isAct);
    b.setAttribute("aria-selected", String(isAct));
  });
  document.getElementById("panel-explorer").classList.toggle("hidden", mode !== "explorer");
  document.getElementById("panel-flashcards").classList.toggle("hidden", mode !== "flashcards");
  document.getElementById("panel-practice").classList.toggle("hidden", mode !== "practice");

  if (mode === "explorer") renderExplorer();
  if (mode === "flashcards") renderFlashcards();
  if (mode === "practice") startPracticeQuiz();
}

function renderAll() {
  renderStats();
  populateCategoryOptions();
  if (activeMode === "explorer") renderExplorer();
  if (activeMode === "flashcards") renderFlashcards();
}

/* Modal for Adding Custom Word */
function openAddModal() {
  document.getElementById("addWordModal").classList.remove("hidden");
  document.getElementById("cwWord").focus();
}

function closeAddModal() {
  document.getElementById("addWordModal").classList.add("hidden");
}

function bindEvents() {
  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.setTheme));
  });

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.dataset.mode));
  });

  document.getElementById("heroFlashcardsBtn").addEventListener("click", () => setMode("flashcards"));
  document.getElementById("heroPracticeBtn").addEventListener("click", () => setMode("practice"));

  document.getElementById("vocabSearch").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    flashIndex = 0;
    renderAll();
  });

  document.getElementById("scopeFilter").addEventListener("change", (e) => {
    scopeFilter = e.target.value;
    flashIndex = 0;
    renderAll();
  });

  document.getElementById("categoryFilter").addEventListener("change", (e) => {
    categoryFilter = e.target.value;
    flashIndex = 0;
    renderAll();
  });

  document.getElementById("difficultyFilter").addEventListener("change", (e) => {
    difficultyFilter = e.target.value;
    flashIndex = 0;
    renderAll();
  });

  document.getElementById("openAddWordBtn").addEventListener("click", openAddModal);
  document.getElementById("closeAddWordBtn").addEventListener("click", closeAddModal);
  document.getElementById("cancelAddWordBtn").addEventListener("click", closeAddModal);

  document.getElementById("addWordModal").addEventListener("click", (e) => {
    if (e.target.id === "addWordModal") closeAddModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAddModal();
  });

  document.getElementById("addWordForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const word = document.getElementById("cwWord").value.trim();
    const def = document.getElementById("cwDef").value.trim();
    const rawExamples = document
      .getElementById("cwExamples")
      .value.split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (!word || !def || !rawExamples.length) return;

    const parseTags = (id) =>
      document
        .getElementById(id)
        .value.split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    const newEntry = {
      word,
      pos: document.getElementById("cwPos").value,
      phonetic: document.getElementById("cwPhonetic").value.trim(),
      pronunciation: document.getElementById("cwPronunciation").value.trim(),
      syllables: "",
      category: document.getElementById("cwCategory").value.trim() || "Custom",
      difficulty: document.getElementById("cwDifficulty").value,
      def,
      synonyms: parseTags("cwSynonyms"),
      antonyms: parseTags("cwAntonyms"),
      ex: rawExamples[0],
      examples: rawExamples,
      mastered: false
    };

    const existingIdx = (state.vocab || []).findIndex(
      (v) => v.word.toLowerCase() === word.toLowerCase()
    );
    if (existingIdx >= 0) state.vocab[existingIdx] = newEntry;
    else state.vocab.unshift(newEntry);

    saveState();
    e.target.reset();
    closeAddModal();
    setMode("explorer");
    renderAll();
    showToast(`Added "${word}" to your Vocabulary Deck`);
  });
}

/* Init */
applyTheme(state.theme);
bindEvents();
renderAll();
