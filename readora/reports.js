const STATE_KEY = "readora_state_v1";
const QUIZ_HIST_KEY = "readora_quiz_history_v1";

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function buildReport() {
  const state = loadJSON(STATE_KEY, {
    completed: ["power-of-microhabits"],
    scoresByStory: { "power-of-microhabits": 100 },
    bestScore: 100,
    xp: 120,
    streak: 5,
    vocab: [...INITIAL_VOCAB]
  });
  const quizHist = loadJSON(QUIZ_HIST_KEY, []);

  const totalStories = STORIES.length;
  const completedCount = (state.completed || []).length;
  const completionPct = Math.round((completedCount / totalStories) * 100);

  const scores = Object.values(state.scoresByStory || {});
  const avgAccuracy = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const bestScore = Math.max(state.bestScore || 0, ...scores, ...quizHist.map((h) => h.pct || 0), 0);

  document.getElementById("overallPct").textContent = `${completionPct}%`;
  document.getElementById("overallRatio").textContent = `${completedCount} / ${totalStories} cards`;
  document.getElementById("overallRing").style.background = `conic-gradient(#20c997 ${completionPct}%, rgba(255,255,255,0.22) 0)`;

  document.getElementById("repCompleted").textContent = `${completionPct}%`;
  document.getElementById("repAccuracy").textContent = `${avgAccuracy}%`;
  document.getElementById("repBest").textContent = `${bestScore}%`;
  document.getElementById("repVocab").textContent = (state.vocab || []).length;

  /* Difficulty breakdown */
  const levels = ["Beginner", "Intermediate", "Advanced"];
  document.getElementById("difficultyReport").innerHTML = levels
    .map((lvl) => {
      const items = STORIES.filter((s) => s.difficulty === lvl);
      const done = items.filter((s) => (state.completed || []).includes(s.id)).length;
      const pct = items.length ? Math.round((done / items.length) * 100) : 0;
      return `<div>
        <div class="cat-row-head">
          <span>${lvl} (${done}/${items.length})</span>
          <span>${pct}% complete</span>
        </div>
        <div class="track"><div class="track-fill" style="width:${pct}%"></div></div>
      </div>`;
    })
    .join("");

  /* Category breakdown */
  const cats = [...new Set(STORIES.map((s) => s.category))];
  document.getElementById("categoryReport").innerHTML = cats
    .map((cat) => {
      const catScores = STORIES.filter((s) => s.category === cat)
        .map((s) => state.scoresByStory?.[s.id])
        .filter((v) => v !== undefined);
      const avg = catScores.length ? Math.round(catScores.reduce((a, b) => a + b, 0) / catScores.length) : 0;
      return `<div>
        <div class="cat-row-head">
          <span>${cat}</span>
          <span>${catScores.length ? avg + "% accuracy" : "Not started"}</span>
        </div>
        <div class="track"><div class="track-fill" style="width:${avg}%"></div></div>
      </div>`;
    })
    .join("");

  const badge = avgAccuracy >= 85 ? "Top Performer" : avgAccuracy >= 60 ? "Steady Progress" : "Getting Started";
  document.getElementById("statusBadge").textContent = badge;
  document.getElementById("summaryText").textContent =
    `You have completed ${completedCount} of ${totalStories} reading cards (${completionPct}%) with an average comprehension accuracy of ${avgAccuracy}%, a highest score of ${bestScore}%, and ${(state.vocab || []).length} saved vocabulary words. Total recorded quiz attempts: ${quizHist.length}.`;

  document.getElementById("exportReportBtn").onclick = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      completionPct,
      completedCount,
      totalStories,
      avgAccuracy,
      bestScore,
      savedWords: (state.vocab || []).length,
      quizAttempts: quizHist.length
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "readora-performance-report.json";
    a.click();
  };
}

buildReport();
