const STATE_KEY = "readora_state_v1";
const QUIZ_HIST_KEY = "readora_quiz_history_v1";
const SAVED_CARDS_KEY = "readora_saved_cards_v1";

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function renderHistory() {
  const state = loadJSON(STATE_KEY, {
    completed: ["power-of-microhabits"],
    scoresByStory: { "power-of-microhabits": 100 }
  });
  const quizHist = loadJSON(QUIZ_HIST_KEY, []);
  const savedIds = loadJSON(SAVED_CARDS_KEY, []);

  const completedStories = STORIES.filter((s) => (state.completed || []).includes(s.id));
  const totalSessions = completedStories.length + quizHist.length;

  document.getElementById("histCount").textContent = totalSessions;
  document.getElementById("histRing").style.background = "conic-gradient(#20c997 100%, rgba(255,255,255,0.22) 0)";
  document.getElementById("compBadge").textContent = `${completedStories.length} completed`;
  document.getElementById("quizHistBadge").textContent = `${quizHist.length} attempts`;

  document.getElementById("completedList").innerHTML = completedStories.length
    ? completedStories
        .map((s) => {
          const sc = state.scoresByStory?.[s.id];
          return `<li class="activity-item">
            <span class="activity-emoji" aria-hidden="true">${s.emoji}</span>
            <div class="activity-info">
              <strong>${s.title}</strong>
              <span>${s.category} • ${s.difficulty} • ${s.readTime}</span>
            </div>
            <span class="score-pill">${sc !== undefined ? sc + "%" : "Done"}</span>
          </li>`;
        })
        .join("")
    : `<li class="activity-item"><span class="activity-info">No completed reading cards yet.</span></li>`;

  document.getElementById("quizHistoryList").innerHTML = quizHist.length
    ? quizHist
        .map(
          (h) => `<li class="activity-item">
            <span class="activity-emoji" aria-hidden="true">📝</span>
            <div class="activity-info">
              <strong>${h.topic}</strong>
              <span>${h.score}/${h.total} correct • ${h.date}</span>
            </div>
            <span class="score-pill">${h.pct}%</span>
          </li>`
        )
        .join("")
    : `<li class="activity-item"><span class="activity-info">No quiz attempts recorded yet. Try the Quiz page!</span></li>`;

  const savedStories = STORIES.filter((s) => savedIds.includes(s.id));
  document.getElementById("savedDecisionsGrid").innerHTML = savedStories.length
    ? savedStories
        .map(
          (s) => `<a href="detail.html?id=${s.id}" class="vocab-mini-card">
            <strong>${s.emoji} ${s.title}</strong>
            <p>${s.category} • ${s.difficulty}</p>
          </a>`
        )
        .join("")
    : `<p style="color:var(--text-muted);font-size:0.9rem;">No bookmarked cards yet. Save cards from the Interactive Cards deck.</p>`;
}

document.getElementById("clearHistoryBtn").addEventListener("click", () => {
  localStorage.removeItem(QUIZ_HIST_KEY);
  renderHistory();
});

renderHistory();
