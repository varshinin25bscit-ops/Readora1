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

function renderDetail(id) {
  const s = STORIES.find((st) => st.id === id) || STORIES[0];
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

  const extra = DETAIL_EXTRAS[s.id] || { objectives: [], takeaways: [] };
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
}

select.addEventListener("change", (e) => renderDetail(e.target.value));

const params = new URLSearchParams(window.location.search);
renderDetail(params.get("id") || STORIES[0].id);
