const STORAGE_KEY = "readora_state_v1";
const NOTES_KEY = "readora_notes_v1";
let editingReaderNoteId = null;

const DEFAULT_STATE = {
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
let activeCategory = "All";
let searchQuery = "";
let currentStory = null;
let timerInterval = null;
let readingSeconds = 0;
let quizIndex = 0;
let quizScore = 0;
let flashcardIndex = 0;
let activeVocabTab = "flashcards";
let activePopoverWord = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  if (typeof ReadoraDB !== "undefined") {
    ReadoraDB.saveLearningHistory(state).catch(() => {});
  }
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2400);
}

/* Theme */
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.setTheme === theme);
  });
  const mobileIcon = document.getElementById("mobileThemeToggle");
  if (mobileIcon) {
    mobileIcon.textContent = theme === "dark" ? "🌙" : theme === "sepia" ? "📜" : "☀️";
  }
  saveState();
}

/* Navigation */
function switchView(viewName) {
  closePopover();
  stopTimer();
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.add("active");

  document.querySelectorAll(".nav-item, .bottom-nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  if (viewName === "library") renderLibrary();
  if (viewName === "vocabulary") renderVocabulary();
  if (viewName === "progress") renderProgress();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* Sidebar & Stats */
function updateStatsUI() {
  const completedCount = state.completed.length;
  const scores = Object.values(state.scoresByStory);
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  document.getElementById("statCompleted").textContent = completedCount;
  document.getElementById("statAvgScore").textContent = `${avg}%`;
  document.getElementById("statXp").textContent = state.xp;
  document.getElementById("statWords").textContent = state.vocab.length;
  document.getElementById("vocabCountBadge").textContent = state.vocab.length;
  document.getElementById("sidebarStreak").textContent = `${state.streak} day streak`;
  document.getElementById("mobileStreak").textContent = `🔥 ${state.streak}`;

  const goal = 2;
  const pct = Math.min(100, (state.dailyRead / goal) * 100);
  document.getElementById("sidebarGoalText").textContent = `${Math.min(state.dailyRead, goal)} / ${goal}`;
  document.getElementById("sidebarGoalFill").style.width = `${pct}%`;
  document.getElementById("sidebarGoalSub").textContent =
    state.dailyRead >= goal ? "Daily goal achieved! 🎉" : `Complete ${goal - state.dailyRead} more today`;
}

/* Library */
function renderCategoryFilters() {
  const categories = ["All", ...new Set(STORIES.map((s) => s.category))];
  const container = document.getElementById("categoryFilters");
  container.innerHTML = categories
    .map(
      (cat) =>
        `<button class="chip ${cat === activeCategory ? "active" : ""}" data-category="${cat}">${cat}</button>`
    )
    .join("");

  container.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category;
      renderCategoryFilters();
      renderStoryGrid();
    });
  });
}

function renderStoryGrid() {
  const grid = document.getElementById("storyGrid");
  const q = searchQuery.trim().toLowerCase();
  const filtered = STORIES.filter((s) => {
    const matchCat = activeCategory === "All" || s.category === activeCategory;
    const matchQ =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.summary.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="panel-card" style="grid-column:1/-1;text-align:center;">
      <p style="color:var(--text-muted)">No stories match your filter. Try another search.</p>
    </div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((s) => {
      const done = state.completed.includes(s.id);
      const score = state.scoresByStory[s.id];
      return `
        <article class="story-card" data-story-id="${escapeNoteHtml(s.id)}" tabindex="0" role="button" aria-label="Open ${escapeNoteHtml(s.title)}">
          <div class="story-cover" style="background: ${s.gradient}">
            <span class="pill pill-glass">${escapeNoteHtml(s.category)}</span>
            <span class="story-emoji" aria-hidden="true">${escapeNoteHtml(s.emoji)}</span>
          </div>
          <div class="story-card-body">
            <h3 class="story-title">${escapeNoteHtml(s.title)}</h3>
            <p class="story-desc">${escapeNoteHtml(s.summary)}</p>
            <div class="story-footer">
              <span>${escapeNoteHtml(s.readTime)} • ${escapeNoteHtml(s.difficulty)}</span>
              ${
                done
                  ? `<span class="pill pill-done">✓ ${score !== undefined ? score + "%" : "Done"}</span>`
                  : `<span style="color:var(--primary)">Read →</span>`
              }
            </div>
          </div>
        </article>`;
    })
    .join("");

  grid.querySelectorAll(".story-card").forEach((card) => {
    card.addEventListener("click", () => openStory(card.dataset.storyId));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openStory(card.dataset.storyId);
      }
    });
  });
}

function renderLibrary() {
  updateStatsUI();
  renderCategoryFilters();
  renderStoryGrid();
}

/* Reader */
function openStory(storyId) {
  currentStory = STORIES.find((s) => s.id === storyId);
  if (!currentStory) return;

  document.getElementById("readerCategory").textContent = currentStory.category;
  document.getElementById("readerDifficulty").textContent = currentStory.difficulty;
  document.getElementById("readerMetaInfo").textContent = `${currentStory.readTime} • ${currentStory.wordCount} words`;
  document.getElementById("readerTitle").textContent = currentStory.title;
  document.getElementById("readerSubtitle").textContent = currentStory.subtitle;
  document.documentElement.style.setProperty("--reader-font-size", `${state.fontSize}px`);

  const savedBookmarks = state.bookmarks[currentStory.id] || [];
  const body = document.getElementById("readerBody");
  body.innerHTML = currentStory.paragraphs
    .map((p, idx) => {
      const safeP = escapeNoteHtml(p);
      const formatted = safeP.replace(/\[\[(\w+)\]\]/g, (_, word) => {
        return `<span class="vocab-word" data-word="${word}" role="button" tabindex="0" aria-label="View definition for ${word}">${word}</span>`;
      });
      const isMarked = savedBookmarks.includes(idx);
      return `<p class="${isMarked ? "bookmarked" : ""}" data-pidx="${idx}">${formatted}</p>`;
    })
    .join("");

  body.querySelectorAll(".vocab-word").forEach((span) => {
    span.addEventListener("click", (e) => {
      e.stopPropagation();
      openPopover(span.dataset.word, span);
    });
    span.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        openPopover(span.dataset.word, span);
      }
    });
  });

  body.querySelectorAll("p").forEach((p) => {
    p.addEventListener("click", () => {
      if (typeof window !== "undefined" && window.getSelection && window.getSelection().toString().trim()) {
        return;
      }
      const idx = Number(p.dataset.pidx);
      if (!state.bookmarks[currentStory.id]) state.bookmarks[currentStory.id] = [];
      const arr = state.bookmarks[currentStory.id];
      const pos = arr.indexOf(idx);
      if (pos >= 0) {
        arr.splice(pos, 1);
        p.classList.remove("bookmarked");
        showToast("Bookmark removed");
      } else {
        arr.push(idx);
        p.classList.add("bookmarked");
        showToast("Paragraph bookmarked");
      }
      saveState();
    });
  });

  switchView("reader");
  startTimer();
  editingReaderNoteId = null;
  const notesLink = document.getElementById("readerOpenNotesLink");
  if (notesLink) notesLink.href = `notes.html?story=${currentStory.id}`;
  renderReaderNotes();
}

function escapeNoteHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function loadNotesStore() {
  try {
    return JSON.parse(localStorage.getItem(NOTES_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveNotesStore(arr) {
  localStorage.setItem(NOTES_KEY, JSON.stringify(arr));
  if (typeof ReadoraDB !== "undefined") {
    ReadoraDB.saveNotes(arr).catch(() => {});
  }
}

function resetReaderNoteForm() {
  editingReaderNoteId = null;
  const form = document.getElementById("readerNoteForm");
  if (form) form.reset();
  const btn = document.getElementById("readerNoteSaveBtn");
  if (btn) btn.textContent = "Save Note";
  const cancelBtn = document.getElementById("readerNoteCancelBtn");
  if (cancelBtn) cancelBtn.classList.add("hidden");
}

function renderReaderNotes() {
  if (!currentStory) return;
  const listEl = document.getElementById("readerNotesList");
  if (!listEl) return;
  const all = loadNotesStore();
  const storyNotes = all.filter((n) => n.storyId === currentStory.id);

  if (!storyNotes.length) {
    listEl.innerHTML = `<p style="font-size:0.84rem;color:var(--text-muted);">No personal notes for this passage yet.</p>`;
    return;
  }

  listEl.innerHTML = storyNotes
    .map(
      (n) => `
      <div class="reader-note-item">
        <div class="reader-note-top">
          <strong>${escapeNoteHtml(n.title)}</strong>
          <div style="display:flex;gap:0.35rem;">
            <button type="button" class="icon-btn" data-edit-rnote="${n.id}">Edit</button>
            <button type="button" class="icon-btn" data-del-rnote="${n.id}">Delete</button>
          </div>
        </div>
        <p>${escapeNoteHtml(n.content)}</p>
      </div>`
    )
    .join("");

  listEl.querySelectorAll("[data-edit-rnote]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = loadNotesStore().find((n) => n.id === btn.dataset.editRnote);
      if (!target) return;
      editingReaderNoteId = target.id;
      document.getElementById("readerNoteTitle").value = target.title;
      document.getElementById("readerNoteContent").value = target.content;
      document.getElementById("readerNoteSaveBtn").textContent = "Update Note";
      document.getElementById("readerNoteCancelBtn").classList.remove("hidden");
    });
  });

  listEl.querySelectorAll("[data-del-rnote]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.delRnote;
      saveNotesStore(loadNotesStore().filter((n) => n.id !== id));
      if (editingReaderNoteId === id) resetReaderNoteForm();
      renderReaderNotes();
      showToast("Note deleted");
    });
  });
}

function startTimer() {
  stopTimer();
  readingSeconds = 0;
  const el = document.getElementById("readerTimer");
  el.textContent = "⏱ 0:00";
  timerInterval = setInterval(() => {
    readingSeconds++;
    const m = Math.floor(readingSeconds / 60);
    const s = String(readingSeconds % 60).padStart(2, "0");
    el.textContent = `⏱ ${m}:${s}`;
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function enrichVocabEntry(raw) {
  const key = (raw.word || "").toLowerCase();
  const base =
    (typeof VOCAB_CATALOG !== "undefined" &&
      VOCAB_CATALOG.find((item) => item.word.toLowerCase() === key)) ||
    {};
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
    ...base,
    ...raw,
    phonetic: raw.phonetic || base.phonetic || "",
    pronunciation: raw.pronunciation || base.pronunciation || "",
    syllables: raw.syllables || base.syllables || "",
    synonyms: Array.isArray(raw.synonyms) && raw.synonyms.length ? raw.synonyms : base.synonyms || [],
    antonyms: Array.isArray(raw.antonyms) && raw.antonyms.length ? raw.antonyms : base.antonyms || [],
    examples,
    ex: raw.ex || base.ex || examples[0] || ""
  };
}

function speakVocabWord(word) {
  if (!("speechSynthesis" in window)) {
    showToast(`See syllable guide for "${word}"`);
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(word);
  u.lang = "en-US";
  window.speechSynthesis.speak(u);
}

/* Popover */
function openPopover(wordKey, anchorEl) {
  const vocabMap = currentStory?.vocab || {};
  const matchedKey =
    Object.keys(vocabMap).find((k) => k.toLowerCase() === wordKey.toLowerCase()) || wordKey;
  const rawEntry = vocabMap[matchedKey];
  if (!rawEntry) return;
  const entry = enrichVocabEntry({
    word: matchedKey,
    category: currentStory.category,
    difficulty: currentStory.difficulty,
    ...rawEntry
  });
  activePopoverWord = entry;

  const pop = document.getElementById("vocabPopover");
  document.getElementById("popoverWord").textContent = matchedKey;
  document.getElementById("popoverPos").textContent = entry.pos;
  const pronounceEl = document.getElementById("popoverPronounce");
  pronounceEl.textContent = [entry.phonetic, entry.pronunciation].filter(Boolean).join(" • ");
  pronounceEl.classList.toggle("hidden", !pronounceEl.textContent);

  document.getElementById("popoverDef").textContent = entry.def;

  const relParts = [];
  if (entry.synonyms?.length) relParts.push(`<strong>Synonyms:</strong> ${entry.synonyms.slice(0, 3).join(", ")}`);
  if (entry.antonyms?.length) relParts.push(`<strong>Antonyms:</strong> ${entry.antonyms.slice(0, 3).join(", ")}`);
  const relEl = document.getElementById("popoverRelations");
  relEl.innerHTML = relParts.join("<br />");
  relEl.classList.toggle("hidden", !relParts.length);

  document.getElementById("popoverEx").textContent = `"${entry.ex}"`;

  const alreadySaved = state.vocab.some((v) => v.word.toLowerCase() === matchedKey.toLowerCase());
  const saveBtn = document.getElementById("saveWordBtn");
  saveBtn.textContent = alreadySaved ? "✓ Saved in Vocabulary" : "+ Save to Vocabulary";
  saveBtn.disabled = alreadySaved;

  pop.classList.remove("hidden");
  const rect = anchorEl.getBoundingClientRect();
  const top = Math.min(window.innerHeight - pop.offsetHeight - 16, rect.bottom + 10);
  const left = Math.min(window.innerWidth - pop.offsetWidth - 16, Math.max(16, rect.left));
  pop.style.top = `${Math.max(16, top)}px`;
  pop.style.left = `${left}px`;
}

function closePopover() {
  document.getElementById("vocabPopover").classList.add("hidden");
}

/* Quiz */
function startQuiz() {
  if (!currentStory) return;
  stopTimer();
  quizIndex = 0;
  quizScore = 0;
  document.getElementById("quizSummary").classList.add("hidden");
  document.getElementById("quizCard").classList.remove("hidden");
  switchView("quiz");
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const total = currentStory.quiz.length;
  const q = currentStory.quiz[quizIndex];
  document.getElementById("quizProgressLabel").textContent = `Question ${quizIndex + 1} of ${total}`;
  document.getElementById("quizProgressFill").style.width = `${((quizIndex + 1) / total) * 100}%`;

  const letters = ["A", "B", "C", "D"];
  const card = document.getElementById("quizCard");
  card.innerHTML = `
    <span class="quiz-skill-tag">${q.skill}</span>
    <h2 class="quiz-question">${q.question}</h2>
    <div class="quiz-options">
      ${q.options
        .map(
          (opt, i) => `
          <button class="quiz-option" data-idx="${i}">
            <span class="option-letter">${letters[i]}</span>
            <span>${opt}</span>
          </button>`
        )
        .join("")}
    </div>
    <div id="quizFeedbackArea"></div>
  `;

  card.querySelectorAll(".quiz-option").forEach((btn) => {
    btn.addEventListener("click", () => handleQuizAnswer(Number(btn.dataset.idx)));
  });
}

function handleQuizAnswer(selectedIdx) {
  const q = currentStory.quiz[quizIndex];
  const isCorrect = selectedIdx === q.answer;
  if (isCorrect) quizScore++;

  const buttons = document.querySelectorAll(".quiz-option");
  buttons.forEach((b, i) => {
    b.disabled = true;
    if (i === q.answer) b.classList.add("correct");
    else if (i === selectedIdx && !isCorrect) b.classList.add("incorrect");
  });

  const isLast = quizIndex === currentStory.quiz.length - 1;
  document.getElementById("quizFeedbackArea").innerHTML = `
    <div class="quiz-feedback ${isCorrect ? "correct" : "incorrect"}">
      <strong>${isCorrect ? "Spot on!" : "Not quite."}</strong> ${q.explanation}
    </div>
    <div class="quiz-actions">
      <button class="btn btn-primary" id="nextQuizBtn">${isLast ? "See Results →" : "Next Question →"}</button>
    </div>
  `;

  document.getElementById("nextQuizBtn").addEventListener("click", () => {
    if (isLast) finishQuiz();
    else {
      quizIndex++;
      renderQuizQuestion();
    }
  });
}

function finishQuiz() {
  const total = currentStory.quiz.length;
  const pct = Math.round((quizScore / total) * 100);
  const xpEarned = 40 + quizScore * 20;
  const wpm = readingSeconds > 10 ? Math.round((currentStory.wordCount / readingSeconds) * 60) : 210;

  if (!state.completed.includes(currentStory.id)) {
    state.completed.push(currentStory.id);
    state.dailyRead += 1;
    state.weekly[state.weekly.length - 1] += 1;
  }
  const prevBest = state.scoresByStory[currentStory.id] || 0;
  state.scoresByStory[currentStory.id] = Math.max(prevBest, pct);
  state.bestScore = Math.max(state.bestScore, pct);
  state.xp += xpEarned;
  saveState();
  updateStatsUI();

  document.getElementById("quizCard").classList.add("hidden");
  const summary = document.getElementById("quizSummary");
  summary.classList.remove("hidden");
  summary.innerHTML = `
    <div class="summary-score-circle">${pct}%</div>
    <h2>${pct >= 80 ? "Fantastic Comprehension!" : "Good Effort!"}</h2>
    <p style="color:var(--text-muted);margin-top:0.35rem;">
      You answered ${quizScore} of ${total} questions correctly for <strong>${currentStory.title}</strong>.
    </p>
    <div class="summary-stats">
      <div class="summary-stat"><strong>+${xpEarned}</strong><span>XP Earned</span></div>
      <div class="summary-stat"><strong>${wpm}</strong><span>Est. WPM</span></div>
      <div class="summary-stat"><strong>${quizScore}/${total}</strong><span>Accuracy</span></div>
    </div>
    <div class="summary-buttons">
      <button class="btn btn-ghost" id="summaryLibraryBtn">Back to Library</button>
      <button class="btn btn-primary" id="summaryProgressBtn">View Progress →</button>
    </div>
  `;

  document.getElementById("summaryLibraryBtn").addEventListener("click", () => switchView("library"));
  document.getElementById("summaryProgressBtn").addEventListener("click", () => switchView("progress"));
}

/* Vocabulary */
function renderVocabulary() {
  updateStatsUI();
  const flashPanel = document.getElementById("vocabFlashcardPanel");
  const listPanel = document.getElementById("vocabListPanel");

  flashPanel.classList.toggle("hidden", activeVocabTab !== "flashcards");
  listPanel.classList.toggle("hidden", activeVocabTab !== "list");

  if (!state.vocab.length) {
    flashPanel.innerHTML = `<p style="color:var(--text-muted)">No saved words yet. Tap highlighted words in any story to save them!</p>`;
    listPanel.innerHTML = "";
    return;
  }

  if (flashcardIndex >= state.vocab.length) flashcardIndex = 0;
  const rawItem = state.vocab[flashcardIndex];
  const item = enrichVocabEntry(rawItem);
  const syns = (item.synonyms || []).map((s) => `<span class="syn-tag">${s}</span>`).join("");
  const ants = (item.antonyms || []).map((a) => `<span class="ant-tag">${a}</span>`).join("");
  const examples = (item.examples && item.examples.length ? item.examples : [item.ex]).filter(Boolean);

  flashPanel.innerHTML = `
    <div class="flashcard" id="activeFlashcard" role="button" tabindex="0" aria-label="Flip flashcard">
      <div class="flashcard-inner">
        <div class="flashcard-face flashcard-front">
          <span class="pill">${item.pos}</span>
          <div class="flashcard-word">${item.word}</div>
          ${
            item.phonetic || item.pronunciation
              ? `<p style="font-size:0.86rem;color:var(--text-muted);">${[item.phonetic, item.pronunciation]
                  .filter(Boolean)
                  .join(" • ")}</p>`
              : ""
          }
          <button type="button" class="icon-btn" id="fcSpeakWordBtn" style="margin-top:0.55rem;" aria-label="Listen to pronunciation">🔊 Listen</button>
          <span class="flashcard-hint">Tap card to reveal definition, synonyms, antonyms &amp; examples</span>
        </div>
        <div class="flashcard-face flashcard-back">
          <span class="pill ${rawItem.mastered ? "pill-done" : ""}">${rawItem.mastered ? "Mastered" : "Learning"}</span>
          <p style="font-size:1.02rem;line-height:1.5;margin-top:0.75rem;">${item.def}</p>
          ${syns ? `<div class="vocab-relations" style="margin-top:0.6rem;"><strong>Synonyms:</strong> ${syns}</div>` : ""}
          ${ants ? `<div class="vocab-relations" style="margin-top:0.4rem;"><strong>Antonyms:</strong> ${ants}</div>` : ""}
          <div style="margin-top:0.65rem;font-size:0.84rem;color:var(--text-muted);font-style:italic;">
            ${examples.map((e) => `<p style="margin-bottom:0.25rem;">"${e}"</p>`).join("")}
          </div>
        </div>
      </div>
    </div>
    <div class="flashcard-controls">
      <button class="btn btn-ghost btn-sm" id="fcPrevBtn">← Prev</button>
      <span style="font-size:0.85rem;font-weight:600;color:var(--text-muted);">${flashcardIndex + 1} / ${state.vocab.length}</span>
      <button class="btn btn-ghost btn-sm" id="fcNextBtn">Next →</button>
      <button class="btn btn-primary btn-sm" id="fcMasterBtn">${rawItem.mastered ? "Mark Reviewing" : "✓ Mark Mastered"}</button>
    </div>
  `;

  const card = document.getElementById("activeFlashcard");
  card.addEventListener("click", () => card.classList.toggle("flipped"));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      card.classList.toggle("flipped");
    }
  });
  document.getElementById("fcSpeakWordBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    speakVocabWord(item.word);
  });
  document.getElementById("fcPrevBtn").addEventListener("click", () => {
    flashcardIndex = (flashcardIndex - 1 + state.vocab.length) % state.vocab.length;
    renderVocabulary();
  });
  document.getElementById("fcNextBtn").addEventListener("click", () => {
    flashcardIndex = (flashcardIndex + 1) % state.vocab.length;
    renderVocabulary();
  });
  document.getElementById("fcMasterBtn").addEventListener("click", () => {
    rawItem.mastered = !rawItem.mastered;
    saveState();
    renderVocabulary();
  });

  listPanel.innerHTML = state.vocab
    .map((raw, i) => {
      const v = enrichVocabEntry(raw);
      const pronounce = [v.phonetic, v.pronunciation].filter(Boolean).join(" • ");
      const sTags = (v.synonyms || []).slice(0, 3).map((s) => `<span class="syn-tag">${s}</span>`).join("");
      const aTags = (v.antonyms || []).slice(0, 2).map((a) => `<span class="ant-tag">${a}</span>`).join("");
      const exItems = (v.examples && v.examples.length ? v.examples : [v.ex]).filter(Boolean);
      return `
      <div class="vocab-item-card">
        <div class="vocab-item-top">
          <span class="vocab-item-word">${v.word}</span>
          <span class="pill ${raw.mastered ? "pill-done" : "pill-outline"}">${raw.mastered ? "Mastered" : v.pos}</span>
        </div>
        ${
          pronounce
            ? `<div class="vocab-pronounce-row">
                <span>${pronounce}</span>
                <button type="button" class="icon-btn" data-speak-list="${v.word}" aria-label="Listen to ${v.word}">🔊</button>
              </div>`
            : ""
        }
        <p class="vocab-item-def">${v.def}</p>
        ${sTags ? `<div class="vocab-relations"><span>Synonyms:</span> ${sTags}</div>` : ""}
        ${aTags ? `<div class="vocab-relations"><span>Antonyms:</span> ${aTags}</div>` : ""}
        ${exItems.map((ex) => `<p class="vocab-item-ex">"${ex}"</p>`).join("")}
        <button class="btn btn-ghost btn-sm" style="align-self:flex-start;margin-top:0.3rem;" data-remove-vocab="${i}">Remove</button>
      </div>`;
    })
    .join("");

  listPanel.querySelectorAll("[data-speak-list]").forEach((btn) => {
    btn.addEventListener("click", () => speakVocabWord(btn.dataset.speakList));
  });

  listPanel.querySelectorAll("[data-remove-vocab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.vocab.splice(Number(btn.dataset.removeVocab), 1);
      saveState();
      renderVocabulary();
      showToast("Word removed");
    });
  });
}

/* Progress */
function renderProgress() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const maxVal = Math.max(2, ...state.weekly);
  document.getElementById("weeklyChart").innerHTML = state.weekly
    .map((val, i) => {
      const h = Math.round((val / maxVal) * 115);
      return `
        <div class="bar-col">
          <span style="font-size:0.75rem;font-weight:700;">${val}</span>
          <div class="bar-fill" style="height:${Math.max(8, h)}px"></div>
          <span class="bar-label">${days[i]}</span>
        </div>`;
    })
    .join("");

  const categories = [...new Set(STORIES.map((s) => s.category))];
  document.getElementById("categoryBreakdown").innerHTML = categories
    .map((cat) => {
      const catStories = STORIES.filter((s) => s.category === cat);
      const scores = catStories
        .map((s) => state.scoresByStory[s.id])
        .filter((v) => v !== undefined);
      const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      return `
        <div>
          <div class="cat-row-head">
            <span>${cat}</span>
            <span>${scores.length ? avg + "%" : "Not started"}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${avg}%"></div>
          </div>
        </div>`;
    })
    .join("");

  document.getElementById("badgesGrid").innerHTML = ACHIEVEMENTS.map((b) => {
    const unlocked = b.check(state);
    return `
      <div class="badge-card ${unlocked ? "" : "locked"}">
        <span class="badge-icon" aria-hidden="true">${b.icon}</span>
        <div>
          <div class="badge-title">${b.title}</div>
          <div class="badge-desc">${b.desc}</div>
        </div>
      </div>`;
  }).join("");
}

/* Events */
function bindEvents() {
  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.setTheme));
  });

  document.getElementById("mobileThemeToggle").addEventListener("click", () => {
    const order = ["light", "sepia", "dark"];
    const next = order[(order.indexOf(state.theme) + 1) % order.length];
    applyTheme(next);
  });

  document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderStoryGrid();
  });

  document.getElementById("continueReadingBtn").addEventListener("click", () => {
    const nextStory = STORIES.find((s) => !state.completed.includes(s.id)) || STORIES[0];
    openStory(nextStory.id);
  });

  document.getElementById("jumpToVocabBtn").addEventListener("click", () => switchView("vocabulary"));
  document.getElementById("backToLibraryBtn").addEventListener("click", () => switchView("library"));
  document.getElementById("quizBackToReaderBtn").addEventListener("click", () => switchView("reader"));
  document.getElementById("startQuizBtn").addEventListener("click", startQuiz);

  document.getElementById("fontIncreaseBtn").addEventListener("click", () => {
    state.fontSize = Math.min(26, state.fontSize + 2);
    document.documentElement.style.setProperty("--reader-font-size", `${state.fontSize}px`);
    saveState();
  });

  document.getElementById("fontDecreaseBtn").addEventListener("click", () => {
    state.fontSize = Math.max(15, state.fontSize - 2);
    document.documentElement.style.setProperty("--reader-font-size", `${state.fontSize}px`);
    saveState();
  });

  document.getElementById("closePopoverBtn").addEventListener("click", closePopover);
  document.getElementById("popoverSpeakBtn").addEventListener("click", () => {
    if (activePopoverWord?.word) speakVocabWord(activePopoverWord.word);
  });
  document.getElementById("saveWordBtn").addEventListener("click", () => {
    if (!activePopoverWord) return;
    if (!state.vocab.some((v) => v.word.toLowerCase() === activePopoverWord.word.toLowerCase())) {
      state.vocab.unshift({ ...activePopoverWord, mastered: false });
      saveState();
      updateStatsUI();
      showToast(`Saved "${activePopoverWord.word}" to Vocabulary`);
    }
    closePopover();
  });

  document.querySelectorAll("[data-vocab-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeVocabTab = btn.dataset.vocabTab;
      document.querySelectorAll("[data-vocab-tab]").forEach((b) =>
        b.classList.toggle("active", b.dataset.vocabTab === activeVocabTab)
      );
      renderVocabulary();
    });
  });

  document.getElementById("resetProgressBtn").addEventListener("click", () => {
    state = structuredClone(DEFAULT_STATE);
    saveState();
    applyTheme(state.theme);
    updateStatsUI();
    renderProgress();
    showToast("Demo progress reset");
  });

  const readerNoteForm = document.getElementById("readerNoteForm");
  if (readerNoteForm) {
    readerNoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!currentStory) return;
      const title = document.getElementById("readerNoteTitle").value.trim();
      const content = document.getElementById("readerNoteContent").value.trim();
      if (!title || !content) return;
      const all = loadNotesStore();
      const now = new Date().toISOString();
      if (editingReaderNoteId) {
        const idx = all.findIndex((n) => n.id === editingReaderNoteId);
        if (idx >= 0) {
          all[idx] = { ...all[idx], title, content, updatedAt: now };
          showToast("Note updated");
        }
      } else {
        all.unshift({
          id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          storyId: currentStory.id,
          title,
          tag: "Key Insight",
          content,
          pinned: false,
          createdAt: now,
          updatedAt: now
        });
        showToast("Note saved");
      }
      saveNotesStore(all);
      resetReaderNoteForm();
      renderReaderNotes();
    });
  }

  const readerNoteCancel = document.getElementById("readerNoteCancelBtn");
  if (readerNoteCancel) {
    readerNoteCancel.addEventListener("click", resetReaderNoteForm);
  }

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking || !document.getElementById("view-reader").classList.contains("active")) return;
      scrollTicking = true;
      const run = () => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        const pct = h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0;
        document.getElementById("readingProgressFill").style.width = `${pct}%`;
        scrollTicking = false;
      };
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(run);
      else run();
    },
    { passive: true }
  );

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePopover();
  });

  document.addEventListener("click", (e) => {
    const pop = document.getElementById("vocabPopover");
    if (!pop.classList.contains("hidden") && !pop.contains(e.target) && !e.target.classList.contains("vocab-word")) {
      closePopover();
    }
  });
}

/* Init */
applyTheme(state.theme);
bindEvents();
renderLibrary();

const initialStoryId =
  typeof window !== "undefined" && window.location && window.location.search
    ? new URLSearchParams(window.location.search).get("story")
    : null;
if (initialStoryId) {
  openStory(initialStoryId);
}
