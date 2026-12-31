const STATE_KEY = "readora_state_v1";
const USERS_KEY = "readora_users_v1";
const SESSION_KEY = "readora_session_v1";

function loadState() {
  const fallback = {
    streak: 5,
    xp: 120,
    completed: ["power-of-microhabits"],
    scoresByStory: { "power-of-microhabits": 100 },
    bestScore: 100,
    dailyRead: 1,
    weekly: [1, 0, 2, 1, 1, 2, 1],
    vocab: [...INITIAL_VOCAB]
  };
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function getCurrentUser() {
  const email = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  if (!email) return null;
  try {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    return users.find((u) => u.email === email) || null;
  } catch {
    return null;
  }
}

function renderDashboard() {
  const state = loadState();
  const user = getCurrentUser();
  const firstName = user?.name ? user.name.split(" ")[0] : "Reader";
  const dailyGoal = user?.dailyGoal || 2;

  document.getElementById("welcomeHeading").textContent = `Welcome back, ${firstName}!`;

  const goalPct = Math.min(100, Math.round((state.dailyRead / dailyGoal) * 100));
  document.getElementById("goalPercent").textContent = `${goalPct}%`;
  document.getElementById("goalLabel").textContent = `${Math.min(state.dailyRead, dailyGoal)} / ${dailyGoal} Today`;
  document.getElementById("goalRing").style.background = `conic-gradient(#20c997 ${goalPct}%, rgba(255,255,255,0.22) 0)`;

  const scores = Object.values(state.scoresByStory);
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  document.getElementById("kpiStories").textContent = state.completed.length;
  document.getElementById("kpiScore").textContent = `${avgScore}%`;
  document.getElementById("kpiStreak").textContent = `${state.streak} days`;
  document.getElementById("kpiXp").textContent = `${state.xp} XP`;

  /* Weekly Chart */
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const maxVal = Math.max(2, ...state.weekly);
  document.getElementById("weeklyChart").innerHTML = state.weekly
    .map((val, i) => {
      const h = Math.max(8, Math.round((val / maxVal) * 95));
      return `<div class="bar-col">
        <span style="font-size:0.72rem;font-weight:700;">${val}</span>
        <div class="bar-fill" style="height:${h}px"></div>
        <span class="bar-label">${days[i]}</span>
      </div>`;
    })
    .join("");

  /* Category Progress */
  const categories = [...new Set(STORIES.map((s) => s.category))];
  document.getElementById("categoryProgress").innerHTML = categories
    .map((cat) => {
      const catScores = STORIES.filter((s) => s.category === cat)
        .map((s) => state.scoresByStory[s.id])
        .filter((v) => v !== undefined);
      const avg = catScores.length ? Math.round(catScores.reduce((a, b) => a + b, 0) / catScores.length) : 0;
      return `<div>
        <div class="cat-row-head">
          <span>${cat}</span>
          <span>${catScores.length ? avg + "%" : "Not started"}</span>
        </div>
        <div class="track"><div class="track-fill" style="width:${avg}%"></div></div>
      </div>`;
    })
    .join("");

  /* Recent Reading Activities */
  const actList = document.getElementById("activityList");
  const completedStories = STORIES.filter((s) => state.completed.includes(s.id));
  if (!completedStories.length) {
    actList.innerHTML = `<li class="activity-item"><span class="activity-info">No completed stories yet. Start reading from the Library!</span></li>`;
  } else {
    actList.innerHTML = completedStories
      .map((s) => {
        const score = state.scoresByStory[s.id];
        return `<li class="activity-item">
          <span class="activity-emoji" aria-hidden="true">${s.emoji}</span>
          <div class="activity-info">
            <strong>${s.title}</strong>
            <span>${s.category} • ${s.difficulty} • ${s.readTime}</span>
          </div>
          <span class="score-pill">${score !== undefined ? score + "%" : "Done"}</span>
        </li>`;
      })
      .join("");
  }

  /* Saved Vocabulary Cards */
  const vocab = state.vocab || [];
  document.getElementById("savedCardsCount").textContent = `${vocab.length} cards`;
  document.getElementById("savedCardsGrid").innerHTML = vocab.length
    ? vocab
        .slice(0, 6)
        .map(
          (v) => `<div class="vocab-mini-card">
            <strong>${v.word}</strong>
            <p>${v.def}</p>
          </div>`
        )
        .join("")
    : `<p style="color:var(--text-muted);font-size:0.88rem;">No saved cards yet. Tap highlighted words while reading!</p>`;

  /* Achievements */
  const unlockedCount = ACHIEVEMENTS.filter((a) => a.check(state)).length;
  document.getElementById("achievementsCount").textContent = `${unlockedCount} unlocked`;
  document.getElementById("achievementsList").innerHTML = ACHIEVEMENTS.map((a) => {
    const ok = a.check(state);
    return `<div class="ach-item ${ok ? "" : "locked"}">
      <span class="ach-icon" aria-hidden="true">${a.icon}</span>
      <div>
        <strong>${a.title}</strong>
        <span>${a.desc}</span>
      </div>
    </div>`;
  }).join("");

  /* Personalized Recommendations */
  if (typeof ReadoraRecommender !== "undefined") {
    const { profile, items } = ReadoraRecommender.getRecommendations(3);
    const noteEl = document.getElementById("recProfileNote");
    if (noteEl) {
      noteEl.textContent = `Based on your ${profile.avgScore}% quiz average, ${profile.recommendedLevel} readiness, and ${
        profile.prefs.topics.join(", ") || "all"
      } interests.`;
    }
    const recEl = document.getElementById("dashRecGrid");
    if (recEl) {
      recEl.innerHTML = items.length
        ? items
            .map(
              (item) => `<a href="index.html?story=${item.story.id}" class="vocab-mini-card" style="display:flex;flex-direction:column;gap:0.3rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.74rem;font-weight:700;">
                  <span style="color:var(--primary);">${item.story.emoji} ${item.story.category}</span>
                  <span style="color:var(--success);">${item.matchPct}% Match</span>
                </div>
                <strong style="font-size:1.05rem;">${item.story.title}</strong>
                <p>${item.reasons[0] || item.story.summary}</p>
              </a>`
            )
            .join("")
        : `<p style="color:var(--text-muted);font-size:0.88rem;">Open Recommendations to restore or select interests.</p>`;
    }
  }
}

renderDashboard();
