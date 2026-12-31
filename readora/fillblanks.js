const FB_BANK = [
  {
    skill: "Vocabulary",
    before: "Deep-sea creatures use",
    after: "to produce a cool blue-green glow in total darkness.",
    answer: "bioluminescence",
    options: ["bioluminescence", "camouflage", "friction", "subtext"],
    hint: "It literally means living light created by an organism.",
    explanation: "Bioluminescence is the production and emission of light by a living organism."
  },
  {
    skill: "Vocabulary",
    before: "Scribes kept",
    after: "records of every scroll copied at the Library of Alexandria.",
    answer: "meticulous",
    options: ["elusive", "meticulous", "evocative", "hierarchical"],
    hint: "It describes being extremely careful and detail-oriented.",
    explanation: "Meticulous means showing great attention to detail."
  },
  {
    skill: "Context",
    before: "Keeping a book on your pillow lowers the mental",
    after: "of starting to read each night.",
    answer: "friction",
    options: ["resonance", "friction", "ambiguity", "ambition"],
    hint: "Small obstacles that make a task harder to begin.",
    explanation: "Mental friction refers to small barriers that cause procrastination."
  },
  {
    skill: "Vocabulary",
    before: "Neural networks rely on a",
    after: "sequence of layers from simple edges to full objects.",
    answer: "hierarchical",
    options: ["hierarchical", "evocative", "elusive", "meticulous"],
    hint: "Arranged in progressive levels or ranks.",
    explanation: "Hierarchical describes things organized into ranked or progressive layers."
  },
  {
    skill: "Grammar",
    before: "Each of the scholars",
    after: "ancient manuscripts to calculate the Earth's circumference.",
    answer: "studied",
    options: ["studied", "studying", "studiesly", "studyed"],
    hint: "Use the simple past tense verb matching the historical context.",
    explanation: "'Studied' is the correct past-tense form of 'study'."
  },
  {
    skill: "Grammar",
    before: "Small daily reading sessions",
    after: "into impressive fluency over several months.",
    answer: "compound",
    options: ["compounding", "compound", "compoundedly", "compounds"],
    hint: "Plural subject 'sessions' requires a plural verb in present tense.",
    explanation: "With the plural subject 'sessions', the base form 'compound' agrees correctly."
  },
  {
    skill: "Context",
    before: "Showing a character checking a door lock three times reveals fear through",
    after: "rather than direct narration.",
    answer: "subtext",
    options: ["subtext", "ambiguity", "bioluminescence", "consistency"],
    hint: "An unspoken underlying meaning behind actions or dialogue.",
    explanation: "Subtext conveys emotion or meaning indirectly."
  },
  {
    skill: "Context",
    before: "Blurry lighting or fog introduces",
    after: "that makes image recognition harder for AI.",
    answer: "ambiguity",
    options: ["consistency", "resonance", "ambiguity", "ambition"],
    hint: "Open to more than one interpretation; unclear.",
    explanation: "Ambiguity means uncertainty or being open to multiple interpretations."
  }
];

let items = [...FB_BANK];
let idx = 0;
let score = 0;
let checked = false;

function loadSet(skill) {
  items = skill === "All" ? [...FB_BANK] : FB_BANK.filter((i) => i.skill === skill);
  idx = 0;
  score = 0;
  document.getElementById("fbSummary").classList.add("hidden");
  document.getElementById("fbCard").classList.remove("hidden");
  renderExercise();
}

function renderExercise() {
  checked = false;
  const it = items[idx];
  document.getElementById("fbLabel").textContent = `Exercise ${idx + 1} of ${items.length}`;
  document.getElementById("fbScore").textContent = `Score: ${score}`;
  document.getElementById("fbFill").style.width = `${((idx + 1) / items.length) * 100}%`;

  const card = document.getElementById("fbCard");
  card.innerHTML = `
    <span class="skill-badge">${it.skill}</span>
    <p class="sentence">
      ${it.before}
      <input type="text" id="blankInput" class="blank-input" placeholder="type or tap" aria-label="Fill in the blank" autocomplete="off" />
      ${it.after}
    </p>
    <div class="word-bank">
      ${it.options.map((w) => `<button type="button" class="word-chip" data-word="${w}">${w}</button>`).join("")}
    </div>
    <div id="hintSlot" class="hint-box hidden">💡 Hint: ${it.hint}</div>
    <div class="action-row">
      <button type="button" class="btn btn-primary" id="checkBtn">Check Answer</button>
      <button type="button" class="btn btn-ghost" id="hintBtn">Show Hint</button>
    </div>
    <div id="fbFeedback"></div>
  `;

  const input = document.getElementById("blankInput");
  card.querySelectorAll(".word-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (checked) return;
      input.value = chip.dataset.word;
      input.focus();
    });
  });

  document.getElementById("hintBtn").addEventListener("click", () => {
    document.getElementById("hintSlot").classList.remove("hidden");
  });

  document.getElementById("checkBtn").addEventListener("click", checkAnswer);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") checkAnswer();
  });
}

function checkAnswer() {
  if (checked) return;
  const input = document.getElementById("blankInput");
  const val = input.value.trim().toLowerCase();
  if (!val) {
    input.focus();
    return;
  }

  checked = true;
  const it = items[idx];
  const isCorrect = val === it.answer.toLowerCase();
  if (isCorrect) score++;
  document.getElementById("fbScore").textContent = `Score: ${score}`;
  input.disabled = true;

  const isLast = idx === items.length - 1;
  document.getElementById("fbFeedback").innerHTML = `
    <div class="feedback ${isCorrect ? "correct" : "incorrect"}">
      <strong>${isCorrect ? "✓ Correct!" : `✗ Answer: "${it.answer}"`}</strong> ${it.explanation}
    </div>
    <div class="action-row" style="justify-content:flex-end;margin-top:1rem;">
      <button type="button" class="btn btn-primary" id="nextFbBtn">${isLast ? "See Results →" : "Next Exercise →"}</button>
    </div>
  `;

  document.getElementById("nextFbBtn").addEventListener("click", () => {
    if (isLast) showSummary();
    else {
      idx++;
      renderExercise();
    }
  });
}

function showSummary() {
  const pct = Math.round((score / items.length) * 100);
  document.getElementById("fbCard").classList.add("hidden");
  const summary = document.getElementById("fbSummary");
  summary.classList.remove("hidden");
  summary.innerHTML = `
    <div class="summary-circle">${pct}%</div>
    <h2>${pct >= 80 ? "Awesome Mastery!" : "Keep Practicing!"}</h2>
    <p style="color:var(--text-muted);margin-top:0.35rem;">
      You completed <strong>${score} of ${items.length}</strong> blanks accurately.
    </p>
    <div class="summary-buttons">
      <button type="button" class="btn btn-ghost" id="fbRetry">Try Again</button>
      <a href="dashboard.html" class="btn btn-primary">Back to Dashboard →</a>
    </div>
  `;
  document.getElementById("fbRetry").addEventListener("click", () => loadSet(document.getElementById("fbFilter").value));
}

document.getElementById("fbFilter").addEventListener("change", (e) => loadSet(e.target.value));
loadSet("All");
