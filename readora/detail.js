const DETAIL_EXTRAS = {
  "bioluminescent-oceans": {
    objectives: [
      "Identify why deep-sea organisms evolved bioluminescence.",
      "Explain how counter-illumination camouflages mid-water squid.",
      "Connect jellyfish proteins to modern medical imaging."
    ],
    takeaways: [
      "Over 70% of deep-sea animals generate their own living light.",
      "Bioluminescence serves defense, hunting, and camouflage roles.",
      "Nature-inspired discoveries accelerate human biomedical research."
    ]
  },
  "library-of-alexandria": {
    objectives: [
      "Describe how Alexandria gathered manuscripts from arriving ships.",
      "Explain how scholars used archived records for scientific discovery.",
      "Trace how ancient cataloging inspired modern libraries."
    ],
    takeaways: [
      "The library was both an archive and an active research community.",
      "Alphabetical subject lists laid the groundwork for modern indexing.",
      "Shared, accessible knowledge drives long-term human progress."
    ]
  },
  "power-of-microhabits": {
    objectives: [
      "Contrast consistency with short-lived bursts of motivation.",
      "Define mental friction and how shrinking a task reduces it.",
      "Explain how small daily reading habits compound over time."
    ],
    takeaways: [
      "Consistency beats intensity when forming lasting habits.",
      "Starting small eliminates procrastination and builds momentum.",
      "Twenty minutes daily adds up to over 100 reading hours per year."
    ]
  },
  "how-neural-nets-see": {
    objectives: [
      "Trace how layered neural networks progress from edges to objects.",
      "Explain how training calibrates internal weights to reduce error.",
      "Identify why visual ambiguity still challenges modern AI."
    ],
    takeaways: [
      "Computers view images as grids of numbers, not objects.",
      "Hierarchical layers assemble simple fragments into complex meaning.",
      "Understanding AI limits is essential for building safe tools."
    ]
  },
  "art-of-short-stories": {
    objectives: [
      "Define subtext and recognize how actions reveal emotion.",
      "Analyze how evocative details engage the reader's imagination.",
      "Appreciate why concise endings leave lasting resonance."
    ],
    takeaways: [
      "Every sentence in a short story must serve a clear purpose.",
      "Showing behavior is often more powerful than stating feelings.",
      "Readers co-create meaning by filling in the spaces between words."
    ]
  }
};

const select = document.getElementById("storySelect");
select.innerHTML = STORIES.map((s) => `<option value="${s.id}">${s.title}</option>`).join("");

const NOTES_KEY = "readora_notes_v1";
let currentStoryId = STORIES[0].id;
let editingDetNoteId = null;

function escapeNoteHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(NOTES_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveNotes(arr) {
  localStorage.setItem(NOTES_KEY, JSON.stringify(arr));
}

function resetDetNoteForm() {
  editingDetNoteId = null;
  document.getElementById("detNoteForm").reset();
  document.getElementById("detNoteSaveBtn").textContent = "Save Note";
  document.getElementById("detNoteCancelBtn").classList.add("hidden");
}

function renderStoryNotes(storyId) {
  const listEl = document.getElementById("detNotesList");
  const allLink = document.getElementById("detAllNotesLink");
  if (allLink) allLink.href = `notes.html?story=${storyId}`;
  if (!listEl) return;

  const filtered = loadNotes().filter((n) => n.storyId === storyId);
  if (!filtered.length) {
    listEl.innerHTML = `<p style="font-size:0.86rem;color:var(--text-muted);">No notes added for this reading card yet.</p>`;
    return;
  }

  listEl.innerHTML = filtered
    .map(
      (n) => `
      <div class="det-note-card">
        <div class="det-note-head">
          <strong>${escapeNoteHtml(n.title)}</strong>
          <div style="display:flex;gap:0.35rem;">
            <button type="button" class="mini-btn" data-edit-dnote="${n.id}">Edit</button>
            <button type="button" class="mini-btn" data-del-dnote="${n.id}">Delete</button>
          </div>
        </div>
        <p>${escapeNoteHtml(n.content)}</p>
      </div>`
    )
    .join("");

  listEl.querySelectorAll("[data-edit-dnote]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = loadNotes().find((n) => n.id === btn.dataset.editDnote);
      if (!target) return;
      editingDetNoteId = target.id;
      document.getElementById("detNoteTitle").value = target.title;
      document.getElementById("detNoteContent").value = target.content;
      document.getElementById("detNoteSaveBtn").textContent = "Update Note";
      document.getElementById("detNoteCancelBtn").classList.remove("hidden");
    });
  });

  listEl.querySelectorAll("[data-del-dnote]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.delDnote;
      saveNotes(loadNotes().filter((n) => n.id !== id));
      if (editingDetNoteId === id) resetDetNoteForm();
      renderStoryNotes(currentStoryId);
    });
  });
}

function renderDetail(id) {
  const s = STORIES.find((st) => st.id === id) || STORIES[0];
  currentStoryId = s.id;
  select.value = s.id;

  document.getElementById("detHero").style.background = s.gradient;
  document.getElementById("detCategory").textContent = s.category;
  document.getElementById("detDifficulty").textContent = s.difficulty;
  document.getElementById("detMeta").textContent = `${s.readTime} • ${s.wordCount} words`;
  document.getElementById("detTitle").textContent = s.title;
  document.getElementById("detSubtitle").textContent = s.subtitle;

  document.getElementById("detPassage").innerHTML = s.paragraphs
    .map((p) => `<p>${p.replace(/\[\[(\w+)\]\]/g, "<mark>$1</mark>")}</p>`)
    .join("");

  const extra = DETAIL_EXTRAS[s.id] || {
    objectives: [`Understand the central ideas of "${s.title}".`, "Interpret key vocabulary in context."],
    takeaways: [s.summary || s.subtitle]
  };
  const quizLink = document.getElementById("detReaderQuizLink");
  if (quizLink) quizLink.href = `index.html?story=${s.id}`;
  document.getElementById("detObjectives").innerHTML = extra.objectives
    .map((o) => `<li>${o}</li>`)
    .join("");
  document.getElementById("detTakeaways").innerHTML = extra.takeaways
    .map((t) => `<li>${t}</li>`)
    .join("");

  document.getElementById("detVocab").innerHTML = Object.entries(s.vocab)
    .map(([word, v]) => {
      const pronounce = [v.phonetic, v.pronunciation].filter(Boolean).join(" • ");
      const syns = (v.synonyms || []).join(", ");
      const ants = (v.antonyms || []).join(", ");
      const exList = (v.examples && v.examples.length ? v.examples : [v.ex]).filter(Boolean);
      return `
      <div class="vocab-card">
        <div class="vocab-head">
          <strong>${word}</strong>
          <em>${v.pos}</em>
        </div>
        ${pronounce ? `<p class="pronounce">${pronounce}</p>` : ""}
        <p>${v.def}</p>
        ${syns ? `<p class="rel"><strong>Synonyms:</strong> ${syns}</p>` : ""}
        ${ants ? `<p class="rel"><strong>Antonyms:</strong> ${ants}</p>` : ""}
        ${exList.map((ex) => `<p class="ex">"${ex}"</p>`).join("")}
      </div>`;
    })
    .join("");

  resetDetNoteForm();
  renderStoryNotes(s.id);
}

document.getElementById("detNoteForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("detNoteTitle").value.trim();
  const content = document.getElementById("detNoteContent").value.trim();
  if (!title || !content) return;
  const all = loadNotes();
  const now = new Date().toISOString();
  if (editingDetNoteId) {
    const idx = all.findIndex((n) => n.id === editingDetNoteId);
    if (idx >= 0) all[idx] = { ...all[idx], title, content, updatedAt: now };
  } else {
    all.unshift({
      id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      storyId: currentStoryId,
      title,
      tag: "Key Insight",
      content,
      pinned: false,
      createdAt: now,
      updatedAt: now
    });
  }
  saveNotes(all);
  resetDetNoteForm();
  renderStoryNotes(currentStoryId);
});

document.getElementById("detNoteCancelBtn").addEventListener("click", resetDetNoteForm);

select.addEventListener("change", (e) => renderDetail(e.target.value));

const params =
  typeof window !== "undefined" && window.location && window.location.search
    ? new URLSearchParams(window.location.search)
    : null;
renderDetail(params?.get("id") || STORIES[0].id);
