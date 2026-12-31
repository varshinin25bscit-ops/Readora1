const TF_BANK = [
  {
    storyId: "bioluminescent-oceans",
    storyTitle: "Lanterns of the Deep Sea",
    statement: "More than seventy percent of deep-sea marine animals can produce their own light.",
    answer: true,
    explanation: "True! The passage states that over 70% of marine animals in the twilight zone possess bioluminescence."
  },
  {
    storyId: "bioluminescent-oceans",
    storyTitle: "Lanterns of the Deep Sea",
    statement: "Counter-illumination makes a squid's silhouette darker so predators stay away.",
    answer: false,
    explanation: "False. Counter-illumination creates a faint glow on the squid's belly to match the light above, making its silhouette vanish."
  },
  {
    storyId: "library-of-alexandria",
    storyTitle: "Echoes of Alexandria",
    statement: "Ships arriving at Alexandria's harbor were inspected for scrolls that scribes copied.",
    answer: true,
    explanation: "True! The passage describes how scribes copied scrolls from arriving ships before returning the originals."
  },
  {
    storyId: "library-of-alexandria",
    storyTitle: "Echoes of Alexandria",
    statement: "The Library of Alexandria was strictly a storage room where scholars were not allowed to debate.",
    answer: false,
    explanation: "False. It functioned as a thriving research community where mathematicians, astronomers, and poets lived and debated."
  },
  {
    storyId: "power-of-microhabits",
    storyTitle: "The Science of Tiny Habits",
    statement: "Behavioral scientists find that consistency outperforms intense, occasional bursts of motivation.",
    answer: true,
    explanation: "True! Small, consistent daily actions lead to lasting habits far more reliably than short-lived enthusiasm."
  },
  {
    storyId: "power-of-microhabits",
    storyTitle: "The Science of Tiny Habits",
    statement: "Reading just twenty minutes a day adds up to less than thirty hours of reading per year.",
    answer: false,
    explanation: "False. Twenty minutes a day adds up to more than 100 hours a year—enough to finish a dozen books."
  },
  {
    storyId: "how-neural-nets-see",
    storyTitle: "Teaching Machines to See",
    statement: "Early layers of a neural network detect simple fragments like edges and curves.",
    answer: true,
    explanation: "True! Deeper layers then assemble those edges into shapes and full objects."
  },
  {
    storyId: "how-neural-nets-see",
    storyTitle: "Teaching Machines to See",
    statement: "Modern neural networks never struggle when objects are hidden behind trees or fog.",
    answer: false,
    explanation: "False. The passage notes that visual ambiguity such as fog or occlusion still challenges advanced models."
  },
  {
    storyId: "art-of-short-stories",
    storyTitle: "The Magic of Brevity",
    statement: "Showing a character checking a door lock three times is an example of subtext.",
    answer: true,
    explanation: "True! Actions convey emotion indirectly instead of stating fear directly."
  },
  {
    storyId: "art-of-short-stories",
    storyTitle: "The Magic of Brevity",
    statement: "Short stories require writers to explain every emotion directly rather than inviting the reader's imagination.",
    answer: false,
    explanation: "False. Evocative details invite the reader to fill in the silence between words."
  }
];

const select = document.getElementById("tfSelect");
select.innerHTML =
  `<option value="all">All Stories (${TF_BANK.length})</option>` +
  STORIES.map((s) => `<option value="${s.id}">${s.title}</option>`).join("");

let items = [];
let idx = 0;
let score = 0;

function loadSet(storyId) {
  items = storyId === "all" ? [...TF_BANK] : TF_BANK.filter((i) => i.storyId === storyId);
  idx = 0;
  score = 0;
  document.getElementById("tfSummary").classList.add("hidden");
  document.getElementById("tfCard").classList.remove("hidden");
  renderItem();
}

function renderItem() {
  const it = items[idx];
  document.getElementById("tfLabel").textContent = `Statement ${idx + 1} of ${items.length}`;
  document.getElementById("tfScore").textContent = `Score: ${score}`;
  document.getElementById("tfFill").style.width = `${((idx + 1) / items.length) * 100}%`;

  const card = document.getElementById("tfCard");
  card.innerHTML = `
    <span class="topic-badge">${it.storyTitle}</span>
    <p class="statement">"${it.statement}"</p>
    <div class="tf-buttons">
      <button type="button" class="tf-btn" data-val="true">✓ True</button>
      <button type="button" class="tf-btn" data-val="false">✗ False</button>
    </div>
    <div id="tfFeedback"></div>
  `;

  card.querySelectorAll(".tf-btn").forEach((btn) => {
    btn.addEventListener("click", () => checkAnswer(btn.dataset.val === "true"));
  });
}

function checkAnswer(chosen) {
  const it = items[idx];
  const isCorrect = chosen === it.answer;
  if (isCorrect) score++;
  document.getElementById("tfScore").textContent = `Score: ${score}`;

  document.querySelectorAll(".tf-btn").forEach((b) => {
    const val = b.dataset.val === "true";
    b.disabled = true;
    if (val === it.answer) b.classList.add("correct");
    else if (val === chosen && !isCorrect) b.classList.add("incorrect");
  });

  const isLast = idx === items.length - 1;
  document.getElementById("tfFeedback").innerHTML = `
    <div class="feedback ${isCorrect ? "correct" : "incorrect"}">
      <strong>${isCorrect ? "Correct!" : "Not quite."}</strong> ${it.explanation}
    </div>
    <div class="tf-actions">
      <button type="button" class="btn btn-primary" id="tfNext">${isLast ? "See Summary →" : "Next Statement →"}</button>
    </div>
  `;

  document.getElementById("tfNext").addEventListener("click", () => {
    if (isLast) showSummary();
    else {
      idx++;
      renderItem();
    }
  });
}

function showSummary() {
  const pct = Math.round((score / items.length) * 100);
  document.getElementById("tfCard").classList.add("hidden");
  const summary = document.getElementById("tfSummary");
  summary.classList.remove("hidden");
  summary.innerHTML = `
    <div class="summary-circle">${pct}%</div>
    <h2>${pct >= 80 ? "Sharp Reading!" : "Good Effort!"}</h2>
    <p style="color:var(--text-muted);margin-top:0.35rem;">
      You evaluated <strong>${score} of ${items.length}</strong> statements accurately.
    </p>
    <div class="summary-buttons">
      <button type="button" class="btn btn-ghost" id="tfRetry">Try Again</button>
      <a href="dashboard.html" class="btn btn-primary">Back to Dashboard →</a>
    </div>
  `;
  document.getElementById("tfRetry").addEventListener("click", () => loadSet(select.value));
}

select.addEventListener("change", (e) => loadSet(e.target.value));
loadSet("all");
