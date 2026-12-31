const SAVED_CARDS_KEY = "readora_saved_cards_v1";

const ENRICHMENT = {
  "bioluminescent-oceans": {
    concepts: [
      { title: "Bioluminescence", desc: "Chemical reaction inside living cells that converts energy into cool blue-green light." },
      { title: "Counter-Illumination", desc: "Matching belly light to dim sunlight above so predators looking upward cannot see a silhouette." },
      { title: "Lure Adaptation", desc: "Using glowing appendages to draw curious prey within striking range." }
    ],
    examples: [
      { title: "Medical Cell Imaging", desc: "Green fluorescent protein (GFP) from jellyfish is used in labs worldwide to trace cancer cells and neural pathways." },
      { title: "Glowing Beaches", desc: "Bioluminescent dinoflagellates make coastal waves glow electric blue when disturbed at night." }
    ]
  },
  "library-of-alexandria": {
    concepts: [
      { title: "Universal Knowledge Archive", desc: "The ambition to gather, copy, and preserve every written scroll in the ancient world." },
      { title: "Cataloging Systems", desc: "Organizing manuscripts alphabetically by author and subject—early foundations of modern library science." }
    ],
    examples: [
      { title: "Digital Archives Today", desc: "Modern initiatives like the Internet Archive and Google Books echo Alexandria's mission to preserve human knowledge." },
      { title: "Scientific Collaboration", desc: "University research hubs bring together mathematicians, engineers, and historians under one roof." }
    ]
  },
  "power-of-microhabits": {
    concepts: [
      { title: "Consistency Over Intensity", desc: "Small, repeatable actions outperform occasional bursts of extreme motivation." },
      { title: "Mental Friction", desc: "Subtle barriers that stop you from starting a habit—and how shrinking the task removes them." },
      { title: "Compound Growth", desc: "Modest daily reading sessions accumulate into dozens of finished books over a year." }
    ],
    examples: [
      { title: "Two-Minute Rule", desc: "Putting your book on your pillow so reading two pages before sleep becomes effortless." },
      { title: "Language Apps", desc: "Five-minute daily practice streaks build long-term vocabulary far better than cramming once a month." }
    ]
  },
  "how-neural-nets-see": {
    concepts: [
      { title: "Hierarchical Pattern Detection", desc: "Stacked layers progress from simple edges to shapes to full object recognition." },
      { title: "Model Calibration", desc: "Iteratively adjusting internal weights against labeled examples to lower prediction errors." },
      { title: "Visual Ambiguity", desc: "Real-world occlusion, fog, or unusual angles still challenge even strong AI models." }
    ],
    examples: [
      { title: "Medical Scans", desc: "Computer vision assists radiologists by spotting subtle patterns in X-rays and MRI scans." },
      { title: "Autonomous Driving", desc: "Vehicles identify pedestrians, lanes, and road signs in real time from camera streams." }
    ]
  },
  "art-of-short-stories": {
    concepts: [
      { title: "Subtext", desc: "Conveying emotion or conflict indirectly through actions and dialogue rather than explicit narration." },
      { title: "Evocative Detail", desc: "Using crisp, sensory imagery that invites the reader's imagination to fill the gaps." },
      { title: "Emotional Resonance", desc: "Ending on a memorable turning point that lingers after the final sentence." }
    ],
    examples: [
      { title: "Film Storytelling", desc: "A short movie scene showing a character nervously checking their watch says more than a monologue." },
      { title: "Memorable Speeches", desc: "Concise phrasing makes iconic speeches and essays far easier to remember and quote." }
    ]
  }
};

let cardIdx = 0;
let activeTab = "passage";

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_CARDS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveSaved(arr) {
  localStorage.setItem(SAVED_CARDS_KEY, JSON.stringify(arr));
  if (typeof ReadoraDB !== "undefined") {
    ReadoraDB.saveBookmarks(arr).catch(() => {});
  }
}

function renderCard() {
  const s = STORIES[cardIdx];
  const saved = loadSaved();
  const isSaved = saved.includes(s.id);

  document.getElementById("cardCounter").textContent = `Card ${cardIdx + 1} of ${STORIES.length}`;
  document.getElementById("deckProgressFill").style.width = `${((cardIdx + 1) / STORIES.length) * 100}%`;
  document.getElementById("cardTop").style.background = s.gradient;
  document.getElementById("cardCategory").textContent = s.category;
  document.getElementById("cardDifficulty").textContent = s.difficulty;
  document.getElementById("cardEmoji").textContent = s.emoji;
  document.getElementById("cardTitle").textContent = s.title;
  document.getElementById("cardSubtitle").textContent = s.subtitle;

  const bm = document.getElementById("bookmarkBtn");
  bm.textContent = isSaved ? "★ Saved" : "☆ Save";
  bm.classList.toggle("saved", isSaved);
  const readerLink = document.getElementById("cardsReaderLink");
  if (readerLink) readerLink.href = `index.html?story=${s.id}`;

  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === activeTab);
  });

  const panel = document.getElementById("cardPanel");
  const extra = ENRICHMENT[s.id] || {
    concepts: [{ title: s.category, desc: s.summary || s.subtitle }],
    examples: [{ title: "Applied Reading", desc: `Use "${s.title}" to practice identifying main ideas and context clues.` }]
  };

  if (activeTab === "passage") {
    panel.innerHTML = `<div class="passage-text">${s.paragraphs
      .map((p) => `<p>${p.replace(/\[\[(\w+)\]\]/g, "<strong>$1</strong>")}</p>`)
      .join("")}</div>`;
  } else if (activeTab === "concepts") {
    panel.innerHTML = `<div class="info-list">${extra.concepts
      .map((c) => `<div class="info-box"><strong>${c.title}</strong><p>${c.desc}</p></div>`)
      .join("")}</div>`;
  } else if (activeTab === "explanations") {
    panel.innerHTML = `<div class="info-list">${Object.entries(s.vocab)
      .map(
        ([word, v]) =>
          `<div class="info-box"><strong>${word} <em>(${v.pos})</em></strong><p>${v.def} — <em>"${v.ex}"</em></p></div>`
      )
      .join("")}</div>`;
  } else {
    panel.innerHTML = `<div class="info-list">${extra.examples
      .map((ex) => `<div class="info-box example"><strong>${ex.title}</strong><p>${ex.desc}</p></div>`)
      .join("")}</div>`;
  }

  document.getElementById("dotsRow").innerHTML = STORIES.map(
    (_, i) => `<button type="button" class="dot ${i === cardIdx ? "active" : ""}" data-dot="${i}" aria-label="Go to card ${i + 1}"></button>`
  ).join("");

  document.querySelectorAll(".dot").forEach((d) => {
    d.addEventListener("click", () => {
      cardIdx = Number(d.dataset.dot);
      renderCard();
    });
  });
}

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeTab = btn.dataset.tab;
    renderCard();
  });
});

document.getElementById("prevCardBtn").addEventListener("click", () => {
  cardIdx = (cardIdx - 1 + STORIES.length) % STORIES.length;
  renderCard();
});

document.getElementById("nextCardBtn").addEventListener("click", () => {
  cardIdx = (cardIdx + 1) % STORIES.length;
  renderCard();
});

document.getElementById("bookmarkBtn").addEventListener("click", () => {
  const id = STORIES[cardIdx].id;
  const saved = loadSaved();
  const pos = saved.indexOf(id);
  if (pos >= 0) saved.splice(pos, 1);
  else saved.push(id);
  saveSaved(saved);
  renderCard();
});

renderCard();
