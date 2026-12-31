const HISTORY_KEY = "readora_quiz_history_v1";

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveHistory(entry) {
  const hist = loadHistory();
  hist.unshift(entry);
  const sliced = hist.slice(0, 25);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(sliced));
  if (typeof ReadoraDB !== "undefined") {
    ReadoraDB.saveQuizResponse(entry, sliced).catch(() => {});
  }
}

const select = document.getElementById("quizStorySelect");
select.innerHTML =
  `<option value="all">Mixed Randomized Quiz (${STORIES.reduce((n, s) => n + s.quiz.length, 0)} Qs)</option>` +
  STORIES.map((s) => `<option value="${s.id}">${s.title} (${s.quiz.length} Qs)</option>`).join("");

let questions = [];
let idx = 0;
let score = 0;
let answersLog = [];

function buildRandomizedQuestions(storyId) {
  const raw =
    storyId === "all"
      ? STORIES.flatMap((s) => s.quiz.map((q) => ({ ...q, storyTitle: s.title })))
      : (STORIES.find((st) => st.id === storyId) || STORIES[0]).quiz.map((q) => ({
          ...q,
          storyTitle: (STORIES.find((st) => st.id === storyId) || STORIES[0]).title
        }));

  return shuffle(raw).map((q) => {
    const tagged = q.options.map((text, i) => ({ text, isCorrect: i === q.answer }));
    const shuffledOpts = shuffle(tagged);
    return {
      ...q,
      options: shuffledOpts.map((o) => o.text),
      answer: shuffledOpts.findIndex((o) => o.isCorrect)
    };
  });
}

function loadQuiz(storyId) {
  questions = buildRandomizedQuestions(storyId);
  idx = 0;
  score = 0;
  answersLog = [];
  document.getElementById("qzSummary").classList.add("hidden");
  document.getElementById("qzCard").classList.remove("hidden");
  renderQuestion();
}

function renderQuestion() {
  const q = questions[idx];
  const letters = ["A", "B", "C", "D"];
  document.getElementById("qzLabel").textContent = `Question ${idx + 1} of ${questions.length}`;
  document.getElementById("qzScorePill").textContent = `Score: ${score}`;
  document.getElementById("qzProgressFill").style.width = `${((idx + 1) / questions.length) * 100}%`;

  const card = document.getElementById("qzCard");
  card.innerHTML = `
    <span class="skill-badge">${q.skill} • ${q.storyTitle}</span>
    <h2 class="qz-question">${q.question}</h2>
    <div class="options-list">
      ${q.options
        .map(
          (opt, i) => `
          <button type="button" class="option-btn" data-opt="${i}">
            <span class="opt-letter">${letters[i]}</span>
            <span>${opt}</span>
          </button>`
        )
        .join("")}
    </div>
    <div id="feedbackSlot"></div>
  `;

  card.querySelectorAll(".option-btn").forEach((btn) => {
    btn.addEventListener("click", () => selectAnswer(Number(btn.dataset.opt)));
  });
}

function selectAnswer(chosen) {
  const q = questions[idx];
  const isCorrect = chosen === q.answer;
  if (isCorrect) score++;
  answersLog.push({ question: q.question, skill: q.skill, isCorrect });

  document.getElementById("qzScorePill").textContent = `Score: ${score}`;
  document.querySelectorAll(".option-btn").forEach((b, i) => {
    b.disabled = true;
    if (i === q.answer) b.classList.add("correct");
    else if (i === chosen && !isCorrect) b.classList.add("incorrect");
  });

  const isLast = idx === questions.length - 1;
  document.getElementById("feedbackSlot").innerHTML = `
    <div class="feedback-box ${isCorrect ? "correct" : "incorrect"}">
      <strong>${isCorrect ? "✓ Correct!" : "✗ Not quite."}</strong> ${q.explanation}
    </div>
    <div class="qz-actions">
      <button type="button" class="btn btn-primary" id="nextBtn">${isLast ? "View Results →" : "Next Question →"}</button>
    </div>
  `;

  document.getElementById("nextBtn").addEventListener("click", () => {
    if (isLast) showSummary();
    else {
      idx++;
      renderQuestion();
    }
  });
}

function showSummary() {
  const total = questions.length;
  const pct = Math.round((score / total) * 100);
  const xpEarned = score * 20;

  saveHistory({
    storyId: select.value,
    topic: select.value === "all" ? "Mixed Quiz" : (STORIES.find((s) => s.id === select.value)?.title || "Quiz"),
    score,
    total,
    pct,
    answers: answersLog,
    date: new Date().toLocaleDateString(),
    createdAt: new Date().toISOString()
  });

  const hist = loadHistory();
  const best = Math.max(...hist.map((h) => h.pct));

  document.getElementById("qzCard").classList.add("hidden");
  const summary = document.getElementById("qzSummary");
  summary.classList.remove("hidden");
  summary.innerHTML = `
    <div class="summary-circle">${pct}%</div>
    <h2>${pct >= 80 ? "Excellent Comprehension!" : "Great Practice!"}</h2>
    <p style="color:var(--text-muted);margin-top:0.4rem;">
      Correct: <strong>${score}</strong> • Incorrect: <strong>${total - score}</strong> • Earned: <strong>+${xpEarned} XP</strong> • Best: <strong>${best}%</strong>
    </p>
    <p style="color:var(--text-muted);font-size:0.84rem;margin-top:0.35rem;">
      Total quizzes completed on this device: <strong>${hist.length}</strong>
    </p>
    <div class="summary-buttons">
      <button type="button" class="btn btn-ghost" id="retryBtn">🔀 Shuffle &amp; Retry</button>
      <a href="dashboard.html" class="btn btn-primary">Go to Dashboard →</a>
    </div>
  `;
  document.getElementById("retryBtn").addEventListener("click", () => loadQuiz(select.value));
}

select.addEventListener("change", (e) => loadQuiz(e.target.value));
loadQuiz("all");
