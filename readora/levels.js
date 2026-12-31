const LEVEL_META = {
  Beginner: {
    badgeClass: "badge-beginner",
    title: "Beginner — Foundations of Comprehension",
    desc: "Build confidence with shorter passages, clear everyday vocabulary, and direct recall questions.",
    targetWpm: "140–170 WPM",
    skills: [
      "✓ Identify the main idea of short passages",
      "✓ Understand new words from simple context clues",
      "✓ Recall key facts and sequence of events"
    ]
  },
  Intermediate: {
    badgeClass: "badge-intermediate",
    title: "Intermediate — Inference & Analysis",
    desc: "Step up to richer science and history articles that reward reading between the lines and connecting ideas.",
    targetWpm: "180–220 WPM",
    skills: [
      "✓ Draw logical inferences from evidence",
      "✓ Compare causes, effects, and author intent",
      "✓ Master academic & domain vocabulary"
    ]
  },
  Advanced: {
    badgeClass: "badge-advanced",
    title: "Advanced — Critical Reading & Synthesis",
    desc: "Tackle technical, nuanced topics that challenge you to evaluate arguments, tone, and real-world limits.",
    targetWpm: "230+ WPM",
    skills: [
      "✓ Evaluate complex systems and subtle nuance",
      "✓ Recognize ambiguity, assumptions, and trade-offs",
      "✓ Synthesize concepts across disciplines"
    ]
  }
};

function loadCompleted() {
  try {
    const raw = localStorage.getItem("readora_state_v1");
    return raw ? JSON.parse(raw).completed || [] : ["power-of-microhabits"];
  } catch {
    return [];
  }
}

function renderLevel(level) {
  const meta = LEVEL_META[level];
  const completed = loadCompleted();
  const list = STORIES.filter((s) => s.difficulty === level);

  document.querySelectorAll(".lvl-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.level === level);
  });

  document.getElementById("levelPanel").innerHTML = `
    <div class="level-overview">
      <div>
        <span class="level-badge ${meta.badgeClass}">${level} Level</span>
        <h2>${meta.title}</h2>
        <p>${meta.desc}</p>
      </div>
      <div class="target-box">
        <strong>${meta.targetWpm}</strong>
        <span>Recommended Speed</span>
      </div>
    </div>

    <div class="goals-row">
      ${meta.skills.map((sk) => `<div class="goal-chip">${sk}</div>`).join("")}
    </div>

    <div class="stories-grid">
      ${list
        .map((s) => {
          const isDone = completed.includes(s.id);
          return `<article class="story-box">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:1.5rem;" aria-hidden="true">${s.emoji}</span>
              ${isDone ? `<span class="level-badge badge-beginner" style="margin:0;">✓ Completed</span>` : `<span style="font-size:0.76rem;color:var(--text-muted);font-weight:700;">${s.category}</span>`}
            </div>
            <h3>${s.title}</h3>
            <p>${s.summary}</p>
            <div class="story-meta">
              <span>${s.readTime} • ${s.quiz.length} questions</span>
              <a href="index.html?story=${s.id}" class="story-link">Start →</a>
            </div>
          </article>`;
        })
        .join("")}
    </div>
  `;
}

document.querySelectorAll(".lvl-tab").forEach((btn) => {
  btn.addEventListener("click", () => renderLevel(btn.dataset.level));
});

renderLevel("Beginner");
