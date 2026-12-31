const STATE_KEY = "readora_state_v1";
const NOTES_KEY = "readora_notes_v1";

const DEFAULT_SAMPLE_NOTES = [
  {
    id: "note_sample_1",
    storyId: "bioluminescent-oceans",
    title: "Counter-illumination survival strategy",
    tag: "Key Insight",
    content:
      "Mid-water squid glow faintly across their bellies to match sunlight from above, hiding their silhouette from predators looking up.",
    pinned: true,
    createdAt: "2026-12-30T10:15:00.000Z",
    updatedAt: "2026-12-30T10:15:00.000Z"
  },
  {
    id: "note_sample_2",
    storyId: "power-of-microhabits",
    title: "Two-page anchor rule",
    tag: "Summary",
    content:
      "Shrinking reading to two effortless pages removes mental friction—consistency compounds into 100+ hours a year.",
    pinned: false,
    createdAt: "2026-12-31T08:30:00.000Z",
    updatedAt: "2026-12-31T08:30:00.000Z"
  }
];

let notes = loadNotes();
let editingNoteId = null;
let searchQuery = "";
let filterStory = "All";
let filterTag = "All";

function loadAppState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? JSON.parse(raw) : { theme: "light" };
  } catch {
    return { theme: "light" };
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.setTheme === theme);
  });
  const s = loadAppState();
  s.theme = theme;
  localStorage.setItem(STATE_KEY, JSON.stringify(s));
}

function loadNotes() {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (raw === null) {
      localStorage.setItem(NOTES_KEY, JSON.stringify(DEFAULT_SAMPLE_NOTES));
      return structuredClone(DEFAULT_SAMPLE_NOTES);
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveNotes() {
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  if (typeof ReadoraDB !== "undefined") {
    ReadoraDB.saveNotes(notes).catch(() => {});
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(msg) {
  const el = document.getElementById("notesToast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2300);
}

function getStoryMeta(storyId) {
  return (
    STORIES.find((s) => s.id === storyId) || {
      id: "general",
      title: "General Reading Note",
      emoji: "📝"
    }
  );
}

function populateStoryDropdowns() {
  const storyOpts = STORIES.map(
    (s) => `<option value="${s.id}">${s.emoji} ${escapeHtml(s.title)}</option>`
  ).join("");

  document.getElementById("noteStorySelect").innerHTML =
    storyOpts + `<option value="general">📝 General Study Note</option>`;

  document.getElementById("filterStorySelect").innerHTML =
    `<option value="All">All Reading Cards</option>` +
    storyOpts +
    `<option value="general">📝 General Study Note</option>`;
}

function updateCounter() {
  const text = document.getElementById("noteContent").value;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  document.getElementById("charCounter").textContent = `${words} words • ${text.length} chars`;
}

function updateStats() {
  const pinnedCount = notes.filter((n) => n.pinned).length;
  const covered = new Set(notes.map((n) => n.storyId).filter((id) => STORIES.some((s) => s.id === id)));
  const totalWords = notes.reduce(
    (sum, n) => sum + (n.content.trim() ? n.content.trim().split(/\s+/).length : 0),
    0
  );

  document.getElementById("statTotalNotes").textContent = notes.length;
  document.getElementById("statPinnedNotes").textContent = pinnedCount;
  document.getElementById("statCardsCovered").textContent = `${covered.size} / ${STORIES.length}`;
  document.getElementById("statWordsWritten").textContent = totalWords;
}

function resetEditor() {
  editingNoteId = null;
  document.getElementById("noteForm").reset();
  if (filterStory !== "All") document.getElementById("noteStorySelect").value = filterStory;
  document.getElementById("editorHeading").textContent = "Write a New Note";
  document.getElementById("saveNoteBtn").textContent = "Save Note";
  document.getElementById("editingBadge").classList.add("hidden");
  document.getElementById("cancelEditBtn").classList.add("hidden");
  updateCounter();
}

function startEditNote(noteId) {
  const note = notes.find((n) => n.id === noteId);
  if (!note) return;

  editingNoteId = note.id;
  document.getElementById("noteStorySelect").value = note.storyId;
  document.getElementById("noteTitle").value = note.title;
  document.getElementById("noteTag").value = note.tag;
  document.getElementById("noteContent").value = note.content;
  document.getElementById("notePinned").checked = Boolean(note.pinned);

  document.getElementById("editorHeading").textContent = "Edit Note";
  document.getElementById("saveNoteBtn").textContent = "Update Note";
  document.getElementById("editingBadge").classList.remove("hidden");
  document.getElementById("cancelEditBtn").classList.remove("hidden");
  updateCounter();
  document.getElementById("noteTitle").focus();
}

function renderNotesList() {
  updateStats();
  const q = searchQuery.trim().toLowerCase();

  const filtered = notes
    .filter((n) => {
      if (filterStory !== "All" && n.storyId !== filterStory) return false;
      if (filterTag !== "All" && n.tag !== filterTag) return false;
      if (!q) return true;
      const meta = getStoryMeta(n.storyId);
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tag.toLowerCase().includes(q) ||
        meta.title.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (Boolean(b.pinned) !== Boolean(a.pinned)) return b.pinned ? 1 : -1;
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });

  document.getElementById("notesCountLabel").textContent = `${filtered.length} ${
    filtered.length === 1 ? "note" : "notes"
  }`;

  const container = document.getElementById("notesList");
  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state">No notes match your filter yet. Write your first note using the editor!</div>`;
    return;
  }

  container.innerHTML = filtered
    .map((n) => {
      const story = getStoryMeta(n.storyId);
      const dateStr = new Date(n.updatedAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric"
      });
      const storyBadge =
        story.id === "general"
          ? `<span class="pill pill-story">${story.emoji} ${escapeHtml(story.title)}</span>`
          : `<a href="detail.html?id=${story.id}" class="pill pill-story">${story.emoji} ${escapeHtml(
              story.title
            )}</a>`;

      return `
        <article class="note-card ${n.pinned ? "pinned" : ""}">
          <div class="note-card-top">
            <div class="note-badges">
              ${storyBadge}
              <span class="pill pill-primary">${escapeHtml(n.tag)}</span>
              ${n.pinned ? `<span class="pill pill-pin">📌 Pinned</span>` : ""}
            </div>
          </div>
          <h3 class="note-title">${escapeHtml(n.title)}</h3>
          <p class="note-body">${escapeHtml(n.content)}</p>
          <div class="note-footer">
            <span>Updated ${dateStr}</span>
            <div class="note-actions">
              <button type="button" class="icon-action" data-pin="${n.id}">${n.pinned ? "Unpin" : "📌 Pin"}</button>
              <button type="button" class="icon-action" data-edit="${n.id}">✏️ Edit</button>
              <button type="button" class="icon-action delete" data-del="${n.id}">🗑️ Delete</button>
            </div>
          </div>
        </article>`;
    })
    .join("");

  container.querySelectorAll("[data-pin]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = notes.find((n) => n.id === btn.dataset.pin);
      if (!target) return;
      target.pinned = !target.pinned;
      target.updatedAt = new Date().toISOString();
      saveNotes();
      renderNotesList();
    });
  });

  container.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => startEditNote(btn.dataset.edit));
  });

  container.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.del;
      notes = notes.filter((n) => n.id !== id);
      if (editingNoteId === id) resetEditor();
      saveNotes();
      renderNotesList();
      showToast("Note deleted");
    });
  });
}

function exportNotesMarkdown() {
  if (!notes.length) {
    showToast("No notes to export yet");
    return;
  }
  const md = [
    "# Readora Personal Study Notes",
    "",
    ...notes.map((n) => {
      const story = getStoryMeta(n.storyId);
      return [
        `## ${n.title}`,
        `- **Reading Card:** ${story.title}`,
        `- **Tag:** ${n.tag}`,
        `- **Updated:** ${new Date(n.updatedAt).toLocaleString()}`,
        "",
        n.content,
        ""
      ].join("\n");
    })
  ].join("\n");

  const blob = new Blob([md], { type: "text/markdown" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "readora-notes.md";
  a.click();
  showToast("Exported readora-notes.md");
}

function bindEvents() {
  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.setTheme));
  });

  document.getElementById("noteContent").addEventListener("input", updateCounter);
  document.getElementById("cancelEditBtn").addEventListener("click", resetEditor);

  document.getElementById("noteForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const storyId = document.getElementById("noteStorySelect").value;
    const title = document.getElementById("noteTitle").value.trim();
    const tag = document.getElementById("noteTag").value;
    const content = document.getElementById("noteContent").value.trim();
    const pinned = document.getElementById("notePinned").checked;

    if (!title || !content) return;
    const now = new Date().toISOString();

    if (editingNoteId) {
      const idx = notes.findIndex((n) => n.id === editingNoteId);
      if (idx >= 0) {
        notes[idx] = { ...notes[idx], storyId, title, tag, content, pinned, updatedAt: now };
        showToast("Note updated");
      }
    } else {
      notes.unshift({
        id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        storyId,
        title,
        tag,
        content,
        pinned,
        createdAt: now,
        updatedAt: now
      });
      showToast("Note saved");
    }

    saveNotes();
    resetEditor();
    renderNotesList();
  });

  document.getElementById("notesSearch").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderNotesList();
  });

  document.getElementById("filterStorySelect").addEventListener("change", (e) => {
    filterStory = e.target.value;
    renderNotesList();
  });

  document.getElementById("filterTagSelect").addEventListener("change", (e) => {
    filterTag = e.target.value;
    renderNotesList();
  });

  document.getElementById("clearFiltersBtn").addEventListener("click", () => {
    searchQuery = "";
    filterStory = "All";
    filterTag = "All";
    document.getElementById("notesSearch").value = "";
    document.getElementById("filterStorySelect").value = "All";
    document.getElementById("filterTagSelect").value = "All";
    renderNotesList();
  });

  document.getElementById("exportNotesBtn").addEventListener("click", exportNotesMarkdown);
}

/* Init */
applyTheme(loadAppState().theme || "light");
populateStoryDropdowns();

const params =
  typeof window !== "undefined" && window.location && window.location.search
    ? new URLSearchParams(window.location.search)
    : null;
const initialStory = params?.get("story");
if (initialStory && STORIES.some((s) => s.id === initialStory)) {
  filterStory = initialStory;
  document.getElementById("filterStorySelect").value = initialStory;
  document.getElementById("noteStorySelect").value = initialStory;
}

bindEvents();
updateCounter();
renderNotesList();
