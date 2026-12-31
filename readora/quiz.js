const select = document.getElementById("quizStorySelect");
select.innerHTML =
  `<option value="all">Mixed Challenge (${STORIES.reduce((n, s) => n + s.quiz.length, 0)} Qs)</option>` +
  STORIES.map((s) => `<option value="${s.id}">${s.title} (${s.quiz.length} Qs)</option>`).join("");

let questions = [];
let idx = 0;
let score = 0;

function loadQuiz(storyId) {
  if (storyId === "all") {
    questions = STORIES.flatMap((s) => s.quiz.map((q) => ({ ...q, storyTitle: s.title })));
  } else {
    const s = STORIES.find((st) => st.id === storyId) || STORIES[0];
    questions = s.quiz.map((q) => ({ ...q, storyTitle: s.title }));
  }
  idx = 0;
  score = 0;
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
  const pct = Math.round((score / questions.length) * 100);
  document.getElementById("qzCard").classList.add("hidden");
  const summary = document.getElementById("qzSummary");
  summary.classList.remove("hidden");
  summary.innerHTML = `
    <div class="summary-circle">${pct}%</div>
    <h2>${pct >= 80 ? "Excellent Comprehension!" : "Great Practice!"}</h2>
    <p style="color:var(--text-muted);margin-top:0.4rem;">
      You answered <strong>${score} out of ${questions.length}</strong> questions correctly.
    </p>
    <div class="summary-buttons">
      <button type="button" class="btn btn-ghost" id="retryBtn">Try Again</button>
      <a href="dashboard.html" class="btn btn-primary">Go to Dashboard →</a>
    </div>
  `;
  document.getElementById("retryBtn").addEventListener("click", () => loadQuiz(select.value));
}

select.addEventListener("change", (e) => loadQuiz(e.target.value));
loadQuiz("all");
