(function (global) {
  const STATE_KEY = "readora_state_v1";
  const SAVED_CARDS_KEY = "readora_saved_cards_v1";
  const QUIZ_HIST_KEY = "readora_quiz_history_v1";
  const INTERESTS_KEY = "readora_interests_v1";

  const LEVELS_ORDER = ["Beginner", "Intermediate", "Advanced"];

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function loadPreferences() {
    const defaults = {
      topics: ["Science", "Psychology"],
      focusMode: "balanced",
      dismissedIds: []
    };
    const saved = readJSON(INTERESTS_KEY, null);
    return saved ? { ...defaults, ...saved } : defaults;
  }

  function savePreferences(prefs) {
    localStorage.setItem(INTERESTS_KEY, JSON.stringify(prefs));
  }

  function analyzeLearnerProfile() {
    const state = readJSON(STATE_KEY, {
      completed: ["power-of-microhabits"],
      scoresByStory: { "power-of-microhabits": 100 },
      vocab: []
    });
    const savedCardIds = readJSON(SAVED_CARDS_KEY, []);
    const quizHist = readJSON(QUIZ_HIST_KEY, []);
    const prefs = loadPreferences();

    const completedIds = state.completed || [];
    const scoresByStory = state.scoresByStory || {};
    const storyScores = Object.values(scoresByStory);
    const histScores = quizHist.map((h) => h.pct).filter((n) => typeof n === "number");
    const allScores = [...storyScores, ...histScores];
    const avgScore = allScores.length
      ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
      : 0;

    /* Determine recommended difficulty based on quiz performance & history */
    let highestMasteredIdx = -1;
    STORIES.forEach((s) => {
      const sc = scoresByStory[s.id];
      if (completedIds.includes(s.id) && (sc === undefined || sc >= 80)) {
        const idx = LEVELS_ORDER.indexOf(s.difficulty);
        if (idx > highestMasteredIdx) highestMasteredIdx = idx;
      }
    });

    let recommendedLevel = "Beginner";
    if (prefs.focusMode === "review") {
      recommendedLevel = avgScore > 0 && avgScore < 75 ? "Beginner" : "Intermediate";
    } else if (prefs.focusMode === "challenge") {
      recommendedLevel = LEVELS_ORDER[Math.min(2, Math.max(1, highestMasteredIdx + 1))];
    } else {
      if (avgScore >= 80 && highestMasteredIdx >= 0) {
        recommendedLevel = LEVELS_ORDER[Math.min(2, highestMasteredIdx + 1)];
      } else if (avgScore >= 60) {
        recommendedLevel = LEVELS_ORDER[Math.max(0, highestMasteredIdx)];
      }
    }

    /* Category signals from saved cards, vocabulary, and completed stories */
    const categoryAffinities = {};
    STORIES.forEach((s) => {
      categoryAffinities[s.category] = categoryAffinities[s.category] || 0;
    });

    (prefs.topics || []).forEach((cat) => {
      categoryAffinities[cat] = (categoryAffinities[cat] || 0) + 35;
    });

    savedCardIds.forEach((id) => {
      const st = STORIES.find((s) => s.id === id);
      if (st) categoryAffinities[st.category] = (categoryAffinities[st.category] || 0) + 20;
    });

    (state.vocab || []).forEach((v) => {
      if (v.category) categoryAffinities[v.category] = (categoryAffinities[v.category] || 0) + 10;
    });

    return {
      completedIds,
      scoresByStory,
      savedCardIds,
      avgScore,
      recommendedLevel,
      categoryAffinities,
      prefs
    };
  }

  function scoreStory(story, profile) {
    const { completedIds, scoresByStory, savedCardIds, avgScore, recommendedLevel, categoryAffinities, prefs } =
      profile;
    const isCompleted = completedIds.includes(story.id);
    const prevScore = scoresByStory[story.id];
    const reasons = [];
    let points = 42;

    /* 1. Learning history status */
    if (!isCompleted) {
      points += 26;
      reasons.push("Unread passage ready for your next session");
    } else if (prevScore !== undefined && prevScore < 75) {
      points += 22;
      reasons.push(`Boost your ${prevScore}% quiz score with a quick review`);
    } else {
      points -= 18;
      reasons.push(`Completed earlier (${prevScore !== undefined ? prevScore + "%" : "Done"})`);
    }

    /* 2. User explicit interests */
    if ((prefs.topics || []).includes(story.category)) {
      points += 26;
      reasons.unshift(`Matches your ${story.category} interest`);
    } else if (!completedIds.some((id) => STORIES.find((s) => s.id === id)?.category === story.category)) {
      points += 8;
      reasons.push(`Explore a new topic: ${story.category}`);
    }

    /* 3. Saved cards & vocab affinity */
    if (savedCardIds.includes(story.id)) {
      points += 10;
      reasons.push("Saved in your Bookmarks");
    } else if ((categoryAffinities[story.category] || 0) >= 15 && !(prefs.topics || []).includes(story.category)) {
      points += 10;
      reasons.push(`Related to your saved ${story.category} vocabulary`);
    }

    /* 4. Quiz performance & level tuning */
    const storyLvlIdx = LEVELS_ORDER.indexOf(story.difficulty);
    const targetLvlIdx = LEVELS_ORDER.indexOf(recommendedLevel);

    if (prefs.focusMode === "challenge") {
      if (story.difficulty === "Advanced") {
        points += 24;
        reasons.unshift(`Stretch challenge tailored to your ${avgScore || 80}% quiz accuracy`);
      } else if (story.difficulty === "Intermediate") {
        points += 14;
      }
    } else if (prefs.focusMode === "review") {
      if (story.difficulty === "Beginner" || (prevScore !== undefined && prevScore < 80)) {
        points += 22;
        reasons.unshift("Ideal for reinforcing comprehension confidence");
      }
    } else {
      if (storyLvlIdx === targetLvlIdx) {
        points += 20;
        reasons.unshift(
          avgScore > 0
            ? `${story.difficulty} level fits your ${avgScore}% quiz performance`
            : `Great ${story.difficulty} starting point`
        );
      } else if (Math.abs(storyLvlIdx - targetLvlIdx) === 1) {
        points += 10;
      }
    }

    const matchPct = Math.max(60, Math.min(99, Math.round(points)));
    let tag = "Recommended";
    if (!isCompleted && (prefs.topics || []).includes(story.category)) tag = "Top Interest Pick";
    else if (isCompleted && prevScore !== undefined && prevScore < 75) tag = "Score Booster";
    else if (story.difficulty === recommendedLevel && !isCompleted) tag = "Level Match";

    return {
      story,
      score: points,
      matchPct,
      tag,
      reasons: [...new Set(reasons)].slice(0, 3),
      isCompleted,
      prevScore
    };
  }

  function getRecommendations(limit) {
    const profile = analyzeLearnerProfile();
    const dismissed = profile.prefs.dismissedIds || [];

    const ranked = STORIES.filter((s) => !dismissed.includes(s.id))
      .map((s) => scoreStory(s, profile))
      .sort((a, b) => b.score - a.score);

    return {
      profile,
      items: typeof limit === "number" ? ranked.slice(0, limit) : ranked
    };
  }

  global.ReadoraRecommender = {
    loadPreferences,
    savePreferences,
    analyzeLearnerProfile,
    getRecommendations
  };
})(window);
