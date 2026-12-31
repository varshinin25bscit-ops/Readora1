const STATE_KEY = "readora_state_v1";
const REWARDS_KEY = "readora_rewards_v1";
const CHALLENGES_KEY = "readora_daily_challenges_v1";
const QUIZ_HIST_KEY = "readora_quiz_history_v1";
const NOTES_KEY = "readora_notes_v1";
const USERS_KEY = "readora_users_v1";
const SESSION_KEY = "readora_session_v1";

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getAppState() {
  const fallback = {
    theme: "light",
    fontSize: 19,
    streak: 5,
    xp: 120,
    completed: ["power-of-microhabits"],
    scoresByStory: { "power-of-microhabits": 100 },
    bestScore: 100,
    dailyRead: 1,
    weekly: [1, 0, 2, 1, 1, 2, 1],
    vocab: typeof INITIAL_VOCAB !== "undefined" ? [...INITIAL_VOCAB] : [],
    bookmarks: {}
  };
  return { ...fallback, ...readJSON(STATE_KEY, {}) };
}

function saveAppState(s) {
  localStorage.setItem(STATE_KEY, JSON.stringify(s));
}

function getRewardsState() {
  return {
    claimedIds: [],
    lastCheckInDate: "",
    recipientName: "",
    ...readJSON(REWARDS_KEY, {})
  };
}

function saveRewardsState(r) {
  localStorage.setItem(REWARDS_KEY, JSON.stringify(r));
}

function getCurrentUserName() {
  const email = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  if (!email) return "";
  const users = readJSON(USERS_KEY, []);
  return users.find((u) => u.email === email)?.name || "";
}

function buildMetrics() {
  const app = getAppState();
  const challenges = readJSON(CHALLENGES_KEY, { completedIds: [], scoresById: {} });
  const quizHist = readJSON(QUIZ_HIST_KEY, []);
  const notes = readJSON(NOTES_KEY, []);

  const storiesDone = (app.completed || []).length;
  const vocabCount = (app.vocab || []).length;
  const masteredVocab = (app.vocab || []).filter((v) => v.mastered).length;
  const challengesDone = (challenges.completedIds || []).length;
  const notesCount = notes.length;

  const allScores = [
    ...Object.values(app.scoresByStory || {}),
    ...Object.values(challenges.scoresById || {}),
    ...quizHist.map((h) => h.pct).filter((n) => typeof n === "number")
  ];
  const avgScore = allScores.length
    ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
    : 0;

  return {
    app,
    storiesDone,
    totalStories: typeof STORIES !== "undefined" ? STORIES.length : 5,
    vocabCount,
    masteredVocab,
    challengesDone,
    notesCount,
    streak: app.streak || 0,
    xp: app.xp || 0,
    bestScore: Math.max(app.bestScore || 0, ...allScores, 0),
    avgScore
  };
}

const BADGE_CATALOG = [
  {
    id: "first-chapter",
    icon: "🌟",
    title: "First Chapter",
    desc: "Complete your very first comprehension story.",
    current: (m) => m.storiesDone,
    target: 1
  },
  {
    id: "quiz-whiz",
    icon: "🏆",
    title: "Quiz Whiz",
    desc: "Achieve a 100% score on any comprehension quiz.",
    current: (m) => m.bestScore,
    target: 100,
    unit: "%"
  },
  {
    id: "streak-spark",
    icon: "🔥",
    title: "Streak Igniter",
    desc: "Maintain a 5-day continuous reading streak.",
    current: (m) => m.streak,
    target: 5,
    unit: "d"
  },
  {
    id: "word-collector",
    icon: "🗂️",
    title: "Word Collector",
    desc: "Save at least 5 vocabulary words to your deck.",
    current: (m) => m.vocabCount,
    target: 5
  },
  {
    id: "vocab-master",
    icon: "🧠",
    title: "Lexicon Master",
    desc: "Mark 3 vocabulary words as mastered.",
    current: (m) => m.masteredVocab,
    target: 3
  },
  {
    id: "avid-reader",
    icon: "📚",
    title: "Avid Reader",
    desc: "Complete 3 reading comprehension passages.",
    current: (m) => m.storiesDone,
    target: 3
  },
  {
    id: "daily-challenger",
    icon: "⚡",
    title: "Daily Challenger",
    desc: "Finish 2 Daily Reading Challenges.",
    current: (m) => m.challengesDone,
    target: 2
  },
  {
    id: "note-taker",
    icon: "📝",
    title: "Thoughtful Annotator",
    desc: "Save 2 personal study notes for reading cards.",
    current: (m) => m.notesCount,
    target: 2
  },
  {
    id: "xp-scholar",
    icon: "💎",
    title: "XP Scholar",
    desc: "Earn 250+ total learning XP.",
    current: (m) => m.xp,
    target: 250
  },
  {
    id: "library-finisher",
    icon: "🎓",
    title: "Library Graduate",
    desc: "Complete all 5 core reading library passages.",
    current: (m) => m.storiesDone,
    target: 5
  }
];

const MILESTONE_REWARDS = [
  {
    id: "rew-starter",
    title: "Reading Ignition Milestone",
    desc: "Complete at least 1 story and maintain a 3-day streak.",
    rewardLabel: "+50 Bonus XP",
    xpBonus: 50,
    progress: (m) => (m.storiesDone >= 1 && m.streak >= 3 ? 100 : Math.min(90, m.storiesDone * 50))
  },
  {
    id: "rew-vocab",
    title: "Vocabulary Builder Milestone",
    desc: "Build a deck of 5+ saved words.",
    rewardLabel: "+75 Bonus XP",
    xpBonus: 75,
    progress: (m) => Math.min(100, Math.round((m.vocabCount / 5) * 100))
  },
  {
    id: "rew-streak-7",
    title: "7-Day Habit Champion",
    desc: "Reach a 7-day learning streak using daily readings or check-ins.",
    rewardLabel: "+100 Bonus XP",
    xpBonus: 100,
    progress: (m) => Math.min(100, Math.round((m.streak / 7) * 100))
  },
  {
    id: "rew-graduate",
    title: "Comprehension Scholar Honor",
    desc: "Complete 3+ core stories with an 80%+ average quiz score.",
    rewardLabel: "+150 Bonus XP",
    xpBonus: 150,
    progress: (m) =>
      m.storiesDone >= 3 && m.avgScore >= 80
        ? 100
        : Math.min(95, Math.round(((Math.min(3, m.storiesDone) / 3) * 0.6 + (Math.min(80, m.avgScore) / 80) * 0.4) * 100))
  }
];

const CERTIFICATES = [
  {
    id: "cert-foundations",
    title: "Foundations of Active Reading",
    desc: "Awarded for completing your first reading passage and demonstrating comprehension mastery.",
    codePrefix: "RDR-FND",
    check: (m) => m.storiesDone >= 1,
    requirement: "Complete at least 1 story",
    metricLabel: (m) => `${m.bestScore}% Best Score`
  },
  {
    id: "cert-vocab",
    title: "Vocabulary & Context Mastery",
    desc: "Awarded for curating and studying a personal vocabulary deck with definitions and pronunciation.",
    codePrefix: "RDR-VOC",
    check: (m) => m.vocabCount >= 3,
    requirement: "Save at least 3 vocabulary words",
    metricLabel: (m) => `${m.vocabCount} Words Saved`
  },
  {
    id: "cert-streak",
    title: "Consistent Daily Learner",
    desc: "Awarded for sustaining a 5+ day reading habit and active comprehension practice.",
    codePrefix: "RDR-STR",
    check: (m) => m.streak >= 5,
    requirement: "Achieve a 5-day reading streak",
    metricLabel: (m) => `${m.streak}-Day Streak`
  },
  {
    id: "cert-graduate",
    title: "Readora Comprehension Honors",
    desc: "Awarded for completing all 5 core passages across Science, History, Psychology, Technology, and Literature.",
    codePrefix: "RDR-HON",
    check: (m) => m.storiesDone >= m.totalStories,
    requirement: "Complete all 5 library passages",
    metricLabel: (m) => `${m.avgScore}% Avg. Accuracy`
  }
];

let activeTab = "badges";
let badgeFilter = "all";
let activeCertPreview = null;

function showToast(msg) {
  const el = document.getElementById("achToast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2500);
}

function applyTheme(theme) {
  const s = getAppState();
  s.theme = theme;
  saveAppState(s);
  document.documentElement.setAttribute("data-theme", theme);
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.setTheme === theme);
  });
}

function getRankTitle(xp) {
  if (xp >= 500) return "Grandmaster Reader";
  if (xp >= 300) return "Comprehension Scholar";
  if (xp >= 150) return "Focused Explorer";
  return "Apprentice Reader";
}

function renderHeroAndStreak(m) {
  const unlockedBadges = BADGE_CATALOG.filter((b) => b.current(m) >= b.target).length;
  const earnedCerts = CERTIFICATES.filter((c) => c.check(m)).length;

  document.getElementById("learnerRankPill").textContent = `Rank: ${getRankTitle(m.xp)}`;
  document.getElementById("kpiBadges").textContent = `${unlockedBadges} / ${BADGE_CATALOG.length}`;
  document.getElementById("kpiStreak").textContent = `${m.streak} days`;
  document.getElementById("kpiXp").textContent = `${m.xp} XP`;
  document.getElementById("kpiCerts").textContent = `${earnedCerts} ready`;

  document.getElementById("streakHeading").textContent = `${m.streak}-Day Reading Streak`;
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const activeCount = Math.min(7, m.streak);
  document.getElementById("streakWeekRow").innerHTML = days
    .map((d, i) => {
      const lit = i >= 7 - activeCount;
      return `<div class="streak-dot ${lit ? "active" : ""}">
        <span>${d}</span>
        <span>${lit ? "🔥" : "·"}</span>
      </div>`;
    })
    .join("");

  const today = new Date().toISOString().slice(0, 10);
  const rew = getRewardsState();
  const checkBtn = document.getElementById("checkInBtn");
  if (rew.lastCheckInDate === today) {
    checkBtn.textContent = "✓ Checked In Today";
    checkBtn.disabled = true;
  } else {
    checkBtn.textContent = "✓ Daily Check-In (+25 XP)";
    checkBtn.disabled = false;
  }
}

function renderBadges(m) {
  const unlockedCount = BADGE_CATALOG.filter((b) => b.current(m) >= b.target).length;
  document.getElementById("badgeCountNote").textContent = `${unlockedCount} of ${BADGE_CATALOG.length} unlocked`;

  const list = BADGE_CATALOG.filter((b) => {
    const ok = b.current(m) >= b.target;
    if (badgeFilter === "unlocked") return ok;
    if (badgeFilter === "locked") return !ok;
    return true;
  });

  document.getElementById("badgesGrid").innerHTML = list
    .map((b) => {
      const cur = Math.min(b.target, b.current(m));
      const unlocked = cur >= b.target;
      const pct = Math.min(100, Math.round((cur / b.target) * 100));
      const unit = b.unit || "";
      return `
        <article class="badge-card ${unlocked ? "unlocked" : "locked"}">
          <div class="badge-top">
            <span class="badge-icon" aria-hidden="true">${b.icon}</span>
            <span class="pill ${unlocked ? "pill-success" : "pill-muted"}">${unlocked ? "✓ Unlocked" : "In Progress"}</span>
          </div>
          <h3 class="badge-title">${b.title}</h3>
          <p class="badge-desc">${b.desc}</p>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
          <span class="progress-label">${cur}${unit} / ${b.target}${unit}</span>
        </article>`;
    })
    .join("");
}

function renderMilestones(m) {
  const rew = getRewardsState();
  document.getElementById("rewardsClaimedBadge").textContent = `${rew.claimedIds.length} claimed`;

  document.getElementById("milestonesList").innerHTML = MILESTONE_REWARDS.map((item) => {
    const pct = item.progress(m);
    const isReady = pct >= 100;
    const isClaimed = rew.claimedIds.includes(item.id);
    return `
      <article class="milestone-card">
        <div class="milestone-main">
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
        <div class="milestone-reward">
          <span class="reward-tag">🎁 ${item.rewardLabel}</span>
          <button type="button" class="btn btn-sm ${isClaimed ? "btn-ghost" : "btn-primary"}" data-claim="${item.id}" ${
      !isReady || isClaimed ? "disabled" : ""
    }>
            ${isClaimed ? "✓ Reward Claimed" : isReady ? "Claim Reward" : `${pct}% Complete`}
          </button>
        </div>
      </article>`;
  }).join("");

  document.querySelectorAll("[data-claim]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = MILESTONE_REWARDS.find((r) => r.id === btn.dataset.claim);
      if (!target) return;
      const rState = getRewardsState();
      if (rState.claimedIds.includes(target.id)) return;

      rState.claimedIds.push(target.id);
      saveRewardsState(rState);

      const app = getAppState();
      app.xp = (app.xp || 0) + target.xpBonus;
      saveAppState(app);

      showToast(`Claimed ${target.rewardLabel}!`);
      renderAll();
    });
  });
}

function renderCertificates(m) {
  const rew = getRewardsState();
  const input = document.getElementById("certNameInput");
  if (!input.value) {
    input.value = rew.recipientName || getCurrentUserName() || "Dedicated Reader";
  }

  document.getElementById("certsGrid").innerHTML = CERTIFICATES.map((cert) => {
    const earned = cert.check(m);
    return `
      <article class="cert-card ${earned ? "earned" : ""}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:1.7rem;" aria-hidden="true">${earned ? "🎓" : "🔒"}</span>
          <span class="pill ${earned ? "pill-success" : "pill-muted"}">${earned ? "Earned" : "Locked"}</span>
        </div>
        <h3>${cert.title}</h3>
        <p>${cert.desc}</p>
        <div style="font-size:0.8rem;font-weight:700;color:var(--primary);">
          ${earned ? `Highlight: ${cert.metricLabel(m)}` : `Requirement: ${cert.requirement}`}
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-cert="${cert.id}" ${earned ? "" : "disabled"}>
          ${earned ? "Preview & Download Certificate" : "Complete Requirement to Unlock"}
        </button>
      </article>`;
  }).join("");

  document.querySelectorAll("[data-cert]").forEach((btn) => {
    btn.addEventListener("click", () => openCertificateModal(btn.dataset.cert, m));
  });
}

function openCertificateModal(certId, metrics) {
  const cert = CERTIFICATES.find((c) => c.id === certId);
  if (!cert) return;

  const name = document.getElementById("certNameInput").value.trim() || "Dedicated Reader";
  const dateStr = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
  const verId = `${cert.codePrefix}-${String(metrics.xp).padStart(4, "0")}`;
  const perf = cert.metricLabel(metrics);

  activeCertPreview = {
    recipient: name,
    title: cert.title,
    desc: cert.desc,
    date: dateStr,
    id: verId,
    perf
  };

  document.getElementById("pvRecipient").textContent = name;
  document.getElementById("pvDescription").textContent = cert.desc;
  document.getElementById("pvCourseTitle").textContent = cert.title;
  document.getElementById("pvDate").textContent = dateStr;
  document.getElementById("pvId").textContent = verId;
  document.getElementById("pvScore").textContent = perf;

  document.getElementById("certModal").classList.remove("hidden");
}

function downloadCertificatePNG() {
  if (!activeCertPreview) return;
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 820;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    showToast("Use Print to save your certificate as PDF.");
    return;
  }

  ctx.fillStyle = "#fffdf8";
  ctx.fillRect(0, 0, 1200, 820);

  ctx.strokeStyle = "#c9971c";
  ctx.lineWidth = 10;
  ctx.strokeRect(32, 32, 1136, 756);
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, 1104, 724);

  ctx.textAlign = "center";
  ctx.fillStyle = "#3b5bdb";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("READORA LEARNING STUDIO", 600, 130);

  ctx.fillStyle = "#9c7410";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("CERTIFICATE OF COMPLETION", 600, 190);

  ctx.fillStyle = "#656058";
  ctx.font = "22px sans-serif";
  ctx.fillText("This certifies that", 600, 270);

  ctx.fillStyle = "#1c1a17";
  ctx.font = "bold 56px Georgia, serif";
  ctx.fillText(activeCertPreview.recipient, 600, 355);

  ctx.fillStyle = "#4a453e";
  ctx.font = "22px sans-serif";
  ctx.fillText(activeCertPreview.desc.slice(0, 72), 600, 440);
  if (activeCertPreview.desc.length > 72) {
    ctx.fillText(activeCertPreview.desc.slice(72), 600, 475);
  }

  ctx.fillStyle = "#2b44b5";
  ctx.font = "bold 36px Georgia, serif";
  ctx.fillText(activeCertPreview.title, 600, 560);

  ctx.fillStyle = "#656058";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText(`Issued: ${activeCertPreview.date}   |   ID: ${activeCertPreview.id}   |   ${activeCertPreview.perf}`, 600, 685);

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `${activeCertPreview.id.toLowerCase()}-certificate.png`;
  link.click();
  showToast("Certificate PNG downloaded");
}

function setTab(tab) {
  activeTab = tab;
  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tab);
  });
  document.getElementById("tab-badges").classList.toggle("hidden", tab !== "badges");
  document.getElementById("tab-milestones").classList.toggle("hidden", tab !== "milestones");
  document.getElementById("tab-certificates").classList.toggle("hidden", tab !== "certificates");
}

function renderAll() {
  const m = buildMetrics();
  renderHeroAndStreak(m);
  renderBadges(m);
  renderMilestones(m);
  renderCertificates(m);
}

function bindEvents() {
  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.setTheme));
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => setTab(btn.dataset.tab));
  });

  document.querySelectorAll("#badgeFilterChips .chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      badgeFilter = btn.dataset.filter;
      document.querySelectorAll("#badgeFilterChips .chip").forEach((c) => {
        c.classList.toggle("active", c.dataset.filter === badgeFilter);
      });
      renderBadges(buildMetrics());
    });
  });

  document.getElementById("checkInBtn").addEventListener("click", () => {
    const today = new Date().toISOString().slice(0, 10);
    const rew = getRewardsState();
    if (rew.lastCheckInDate === today) return;

    rew.lastCheckInDate = today;
    saveRewardsState(rew);

    const app = getAppState();
    app.streak = (app.streak || 0) + 1;
    app.xp = (app.xp || 0) + 25;
    saveAppState(app);

    showToast("Daily check-in complete! +25 XP & streak extended 🔥");
    renderAll();
  });

  document.getElementById("certNameInput").addEventListener("input", (e) => {
    const rew = getRewardsState();
    rew.recipientName = e.target.value;
    saveRewardsState(rew);
  });

  document.getElementById("closeCertModalBtn").addEventListener("click", () => {
    document.getElementById("certModal").classList.add("hidden");
  });

  document.getElementById("certModal").addEventListener("click", (e) => {
    if (e.target.id === "certModal") {
      document.getElementById("certModal").classList.add("hidden");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.getElementById("certModal").classList.add("hidden");
    }
  });

  document.getElementById("printCertBtn").addEventListener("click", () => {
    if (typeof window.print === "function") window.print();
  });

  document.getElementById("downloadCertBtn").addEventListener("click", downloadCertificatePNG);
}

/* Init */
applyTheme(getAppState().theme || "light");
bindEvents();
renderAll();
