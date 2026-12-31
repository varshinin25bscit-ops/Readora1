const STATE_KEY = "readora_state_v1";
const CHALLENGES_KEY = "readora_daily_challenges_v1";

const DAILY_CHALLENGES = [
  {
    id: "day-1-urban-forests",
    day: "Mon",
    emoji: "🌳",
    title: "Cool Streets: How Urban Forests Beat the Heat",
    subtitle: "Why city tree canopies are one of our simplest tools for cooler, healthier neighborhoods.",
    category: "Environment",
    difficulty: "Beginner",
    readTime: "2 min read",
    wordCount: 185,
    xpReward: 75,
    vocab: {
      canopy: {
        pos: "noun",
        phonetic: "/ˈkæn.ə.pi/",
        pronunciation: "KAN-uh-pee",
        def: "The upper layer of leaves and branches formed by trees.",
        synonyms: ["foliage", "treetops", "cover"],
        antonyms: ["clearing", "bare ground"],
        ex: "A dense tree canopy can cool asphalt sidewalks by several degrees."
      },
      mitigate: {
        pos: "verb",
        phonetic: "/ˈmɪt.ɪ.ɡeɪt/",
        pronunciation: "MIT-ih-gayt",
        def: "To make something less severe, harmful, or painful.",
        synonyms: ["reduce", "alleviate", "lessen"],
        antonyms: ["worsen", "aggravate", "intensify"],
        ex: "Shaded parks help mitigate intense summer heat waves."
      },
      pervious: {
        pos: "adjective",
        phonetic: "/ˈpɜːr.vi.əs/",
        pronunciation: "PUR-vee-uhs",
        def: "Allowing water or air to pass through easily.",
        synonyms: ["porous", "permeable"],
        antonyms: ["waterproof", "impervious", "sealed"],
        ex: "Soil beneath street trees offers a pervious surface for rainwater."
      }
    },
    paragraphs: [
      "On a midsummer afternoon, a shaded park bench can feel ten degrees cooler than a bare parking lot just one block away. Dark asphalt absorbs sunlight all morning and radiates heat well into the evening, creating what scientists call an urban heat island.",
      "Planting street trees builds a living [[canopy]] that blocks harsh rays before they reach the pavement. At the same time, leaves release tiny amounts of moisture into the air—acting like natural air conditioners that [[mitigate]] extreme afternoon temperatures.",
      "Trees also protect neighborhoods during heavy storms. Unlike solid concrete, the soil around tree roots creates a [[pervious]] surface that absorbs stormwater, easing pressure on city drains while sheltering songbirds and pollinators."
    ],
    quiz: [
      {
        skill: "Main Idea",
        question: "What is the primary benefit of urban trees highlighted in the passage?",
        options: [
          "They replace the need for paved sidewalks",
          "They cool hot city streets and absorb stormwater",
          "They block sunlight from reaching nearby farms",
          "They make winter snowfall melt faster"
        ],
        answer: 1,
        explanation: "The passage explains how urban tree canopies shade pavement, cool the air, and absorb heavy rainwater."
      },
      {
        skill: "Vocabulary",
        question: "What does 'mitigate' mean in paragraph 2?",
        options: [
          "To measure temperature precisely",
          "To make something less severe or intense",
          "To completely remove all trees",
          "To store heat inside asphalt"
        ],
        answer: 1,
        explanation: "'Mitigate' means to lessen or reduce the severity of something, such as extreme summer heat."
      },
      {
        skill: "Detail Recall",
        question: "Why does soil beneath street trees help during heavy storms?",
        options: [
          "It acts as a pervious surface that soaks up rainwater",
          "It freezes stormwater before it reaches drains",
          "It pushes water onto concrete roads",
          "It reflects sunlight back into the clouds"
        ],
        answer: 0,
        explanation: "Paragraph 3 notes that soil around roots is pervious and absorbs stormwater, easing strain on drains."
      }
    ]
  },
  {
    id: "day-2-sleep-memory",
    day: "Tue",
    emoji: "🌙",
    title: "The Night Shift Inside Your Brain",
    subtitle: "How deep sleep quietly organizes new words and sharpens tomorrow's focus.",
    category: "Neuroscience",
    difficulty: "Intermediate",
    readTime: "3 min read",
    wordCount: 205,
    xpReward: 90,
    vocab: {
      consolidate: {
        pos: "verb",
        phonetic: "/kənˈsɒl.ɪ.deɪt/",
        pronunciation: "kuhn-SOL-ih-dayt",
        def: "To combine or strengthen memories and skills into a lasting form.",
        synonyms: ["reinforce", "solidify", "merge"],
        antonyms: ["weaken", "scatter", "fragment"],
        ex: "Sleep helps the brain consolidate newly learned vocabulary."
      },
      synapse: {
        pos: "noun",
        phonetic: "/ˈsɪn.æps/",
        pronunciation: "SIN-aps",
        def: "A microscopic junction where nerve cells transmit signals.",
        synonyms: ["neural link", "connection"],
        antonyms: ["disconnection", "gap"],
        ex: "Practicing a skill strengthens each synapse involved in recall."
      },
      restorative: {
        pos: "adjective",
        phonetic: "/rɪˈstɔːr.ə.tɪv/",
        pronunciation: "rih-STOR-uh-tiv",
        def: "Having the ability to restore strength, energy, or health.",
        synonyms: ["refreshing", "rejuvenating", "healing"],
        antonyms: ["exhausting", "draining", "depleting"],
        ex: "Eight hours of restorative rest improves reading concentration."
      }
    },
    paragraphs: [
      "It is tempting to view sleep as wasted hours when a big exam approaches. Yet neuroscientists know that an awake brain only gathers raw information—it is during sleep that the brain decides what to keep and what to discard.",
      "Throughout deep slow-wave sleep, the hippocampus replays electrical patterns recorded earlier in the day, helping [[consolidate]] fragile short-term notes into durable long-term memory. Useful connections across every [[synapse]] grow stronger, while redundant clutter is trimmed away.",
      "Later stages of REM sleep weave fresh ideas together with older knowledge, often sparking creative insights the next morning. Choosing [[restorative]] sleep after an evening reading session turns effort into lasting mastery."
    ],
    quiz: [
      {
        skill: "Inference",
        question: "Why is pulling an all-nighter often ineffective for remembering what you read?",
        options: [
          "The brain cannot read text after sunset",
          "Without sleep, the brain misses the chance to consolidate short-term notes",
          "REM sleep deletes everything studied earlier",
          "Awake brains only process numbers, not words"
        ],
        answer: 1,
        explanation: "Sleep is when the hippocampus replays and consolidates fragile short-term memories into long-term knowledge."
      },
      {
        skill: "Vocabulary",
        question: "In paragraph 2, 'consolidate' most closely means:",
        options: [
          "Erase",
          "Strengthen and lock in",
          "Delay until later",
          "Copy word for word"
        ],
        answer: 1,
        explanation: "'Consolidate' means to combine and reinforce memories so they last."
      },
      {
        skill: "Detail Recall",
        question: "What special role does REM sleep play according to the final paragraph?",
        options: [
          "It weaves new ideas together with existing knowledge",
          "It stops all electrical signals in the brain",
          "It only controls muscle movement",
          "It prevents creative insights"
        ],
        answer: 0,
        explanation: "The passage explains that REM sleep connects fresh ideas with older knowledge, aiding creativity."
      }
    ]
  },
  {
    id: "day-3-map-truths",
    day: "Wed",
    emoji: "🗺️",
    title: "Why Flat Maps Always Compromise",
    subtitle: "The hidden geometry behind world maps and what every projection leaves out.",
    category: "Geography",
    difficulty: "Intermediate",
    readTime: "3 min read",
    wordCount: 200,
    xpReward: 90,
    vocab: {
      cartography: {
        pos: "noun",
        phonetic: "/kɑːrˈtɒɡ.rə.fi/",
        pronunciation: "kar-TOG-ruh-fee",
        def: "The science and art of drawing maps.",
        synonyms: ["mapmaking", "charting"],
        antonyms: ["guesswork"],
        ex: "Modern cartography blends satellite imagery with clear design."
      },
      projection: {
        pos: "noun",
        phonetic: "/prəˈdʒek.ʃən/",
        pronunciation: "pruh-JEK-shuhn",
        def: "A method of representing a curved globe on a flat surface.",
        synonyms: ["mapping", "representation"],
        antonyms: ["original sphere"],
        ex: "Every flat map projection involves a mathematical trade-off."
      },
      distortion: {
        pos: "noun",
        phonetic: "/dɪˈstɔːr.ʃən/",
        pronunciation: "dih-STOR-shuhn",
        def: "A change that twists or alters true size, shape, or meaning.",
        synonyms: ["warping", "skewing", "misrepresentation"],
        antonyms: ["accuracy", "fidelity", "exactness"],
        ex: "Near the poles, Mercator maps show severe area distortion."
      }
    },
    paragraphs: [
      "Try flattening an orange peel without tearing or stretching it, and you will immediately grasp the central dilemma of [[cartography]]. Because Earth is a sphere, no flat map can simultaneously preserve accurate shapes, exact distances, and true land areas.",
      "Every map uses a mathematical [[projection]] tailored to a specific goal. Sixteenth-century navigators prized the Mercator projection because straight compass lines matched constant sailing bearings—even though it made Greenland look nearly as vast as Africa.",
      "Recognizing this unavoidable [[distortion]] helps critical readers interpret charts thoughtfully. Whether comparing climate maps or population posters, asking which property a map prioritized reveals the fuller story."
    ],
    quiz: [
      {
        skill: "Main Idea",
        question: "Why does the author compare mapmaking to flattening an orange peel?",
        options: [
          "To show that spheres cannot become flat without stretching or tearing",
          "To explain how compasses detect citrus scents",
          "To prove that Greenland is larger than Africa",
          "To argue that globes are outdated"
        ],
        answer: 0,
        explanation: "The analogy illustrates why transforming a 3D sphere into a 2D map always forces compromises."
      },
      {
        skill: "Detail Recall",
        question: "Why did sailors value the Mercator projection?",
        options: [
          "It kept every country's land area identical",
          "Straight lines on the map matched constant compass bearings",
          "It omitted the oceans completely",
          "It could fold into a pocket easily"
        ],
        answer: 1,
        explanation: "Mercator preserved angles so sailors could plot straight compass headings."
      },
      {
        skill: "Vocabulary",
        question: "What does 'distortion' mean in the final paragraph?",
        options: [
          "Accurate scale",
          "Alteration or warping of true proportions",
          "A ship's anchor weight",
          "Compass magnetism"
        ],
        answer: 1,
        explanation: "'Distortion' refers to twisting or altering true sizes, shapes, or distances."
      }
    ]
  },
  {
    id: "day-4-origami-engineering",
    day: "Thu",
    emoji: "🛰️",
    title: "Folding Rockets: The Math of Origami",
    subtitle: "How centuries-old paper folding inspires deployable spacecraft and medical tools.",
    category: "Engineering",
    difficulty: "Advanced",
    readTime: "3 min read",
    wordCount: 210,
    xpReward: 110,
    vocab: {
      deployable: {
        pos: "adjective",
        phonetic: "/dɪˈplɔɪ.ə.bəl/",
        pronunciation: "dih-PLOY-uh-buhl",
        def: "Designed to unfold or expand smoothly into working position.",
        synonyms: ["foldout", "expandable", "extendable"],
        antonyms: ["rigid", "fixed", "immobile"],
        ex: "Satellites use deployable solar wings packed inside narrow rockets."
      },
      precision: {
        pos: "noun",
        phonetic: "/prɪˈsɪʒ.ən/",
        pronunciation: "prih-SIZH-uhn",
        def: "The quality of being exact, accurate, and carefully controlled.",
        synonyms: ["exactness", "accuracy", "rigor"],
        antonyms: ["inaccuracy", "sloppiness", "vagueness"],
        ex: "Space hinges require millimeter-level precision to open reliably."
      },
      resilience: {
        pos: "noun",
        phonetic: "/rɪˈzɪl.i.əns/",
        pronunciation: "rih-ZIL-yuhns",
        def: "The capacity to withstand stress or recover shape without breaking.",
        synonyms: ["durability", "toughness", "elasticity"],
        antonyms: ["fragility", "brittleness", "weakness"],
        ex: "Origami patterns add structural resilience to lightweight panels."
      }
    },
    paragraphs: [
      "Sending a giant solar array into orbit presents a strict geometry puzzle: rocket fairings are narrow, yet spacecraft need wide wings to capture sunlight. Aerospace engineers solved that riddle by turning to an unlikely teacher—origami.",
      "Using mathematical crease patterns such as the Miura-ori fold, engineers pack vast sheets into compact bundles that remain effortlessly [[deployable]]. Pulling a single corner causes dozens of interconnected panels to open in one synchronized motion with remarkable [[precision]].",
      "The same principles operate at microscopic scales inside medicine. Heart stents folded like miniature origami cylinders glide smoothly through narrow arteries before expanding with gentle [[resilience]] to keep blood flowing freely."
    ],
    quiz: [
      {
        skill: "Inference",
        question: "Why is the Miura-ori fold especially valuable for spacecraft solar arrays?",
        options: [
          "It lets a single pull unfold many panels smoothly from a compact package",
          "It makes solar panels heavier for rocket launches",
          "It eliminates the need for sunlight in space",
          "It uses ordinary paper instead of metal"
        ],
        answer: 0,
        explanation: "The Miura-ori pattern compacts large panels to fit rocket fairings and opens them in one synchronized pull."
      },
      {
        skill: "Vocabulary",
        question: "Which word best defines 'deployable'?",
        options: [
          "Impossible to move",
          "Able to unfold or expand into position",
          "Fragile under pressure",
          "Made purely for decoration"
        ],
        answer: 1,
        explanation: "'Deployable' describes structures engineered to unfold into their working state."
      },
      {
        skill: "Detail Recall",
        question: "How has origami engineering been applied in medicine?",
        options: [
          "In foldable hospital beds only",
          "In compact heart stents that expand inside narrow arteries",
          "In paper surgical masks",
          "In X-ray printer trays"
        ],
        answer: 1,
        explanation: "Paragraph 3 highlights miniature origami-inspired heart stents that travel through arteries and expand."
      }
    ]
  },
  {
    id: "day-5-printing-revolution",
    day: "Fri",
    emoji: "🖨️",
    title: "Ink, Type, and the Silent Reader",
    subtitle: "How movable type turned scarce manuscripts into everyday conversations.",
    category: "Culture",
    difficulty: "Beginner",
    readTime: "2 min read",
    wordCount: 185,
    xpReward: 75,
    vocab: {
      disseminate: {
        pos: "verb",
        phonetic: "/dɪˈsem.ɪ.neɪt/",
        pronunciation: "dih-SEM-ih-nayt",
        def: "To spread information, ideas, or knowledge widely.",
        synonyms: ["circulate", "broadcast", "spread"],
        antonyms: ["conceal", "suppress", "withhold"],
        ex: "Printed pamphlets helped disseminate scientific discoveries across cities."
      },
      vernacular: {
        pos: "noun",
        phonetic: "/vərˈnæk.jə.lər/",
        pronunciation: "ver-NAK-yuh-ler",
        def: "The everyday spoken language of ordinary people in a region.",
        synonyms: ["native tongue", "everyday speech"],
        antonyms: ["classical jargon", "formal Latin"],
        ex: "Printing books in the local vernacular invited far more citizens to read."
      },
      catalyst: {
        pos: "noun",
        phonetic: "/ˈkæt.əl.ɪst/",
        pronunciation: "KAT-uh-list",
        def: "Something that sparks or speeds up rapid change.",
        synonyms: ["spark", "accelerator", "trigger"],
        antonyms: ["hindrance", "deterrent", "brake"],
        ex: "Affordable books became a catalyst for rising literacy rates."
      }
    },
    paragraphs: [
      "Before mechanical presses arrived in Europe, copying a single book by hand could take a scribe several months. Only universities, monasteries, and wealthy nobles could afford private libraries.",
      "Metal movable type changed that equation overnight. Printers could rearrange reusable letter blocks to [[disseminate]] hundreds of identical pamphlets in days rather than years. Soon, books appeared in the everyday [[vernacular]] instead of rare scholarly Latin.",
      "As prices plunged, ordinary merchants and apprentices bought pocket-sized volumes to read silently by candlelight. That quiet explosion of affordable text served as a powerful [[catalyst]] for modern science and public education."
    ],
    quiz: [
      {
        skill: "Main Idea",
        question: "What major shift did movable type bring to reading?",
        options: [
          "Books became affordable and accessible to everyday people",
          "Scribes copied manuscripts slower than before",
          "Reading was restricted strictly to monasteries",
          "Paper completely replaced spoken language"
        ],
        answer: 0,
        explanation: "Movable type lowered costs and printed books in everyday languages, expanding literacy widely."
      },
      {
        skill: "Vocabulary",
        question: "In paragraph 2, 'vernacular' refers to:",
        options: [
          "Metal ink containers",
          "The everyday language spoken by ordinary people",
          "Secret royal codes",
          "Heavy leather bindings"
        ],
        answer: 1,
        explanation: "'Vernacular' means the native, everyday speech of a region rather than formal scholarly Latin."
      }
    ]
  },
  {
    id: "day-6-night-pollinators",
    day: "Sat",
    emoji: "🦋",
    title: "Pollinators of the Midnight Garden",
    subtitle: "Why moths and bats are the unsung partners keeping ecosystems alive after dusk.",
    category: "Ecology",
    difficulty: "Intermediate",
    readTime: "3 min read",
    wordCount: 195,
    xpReward: 90,
    vocab: {
      nocturnal: {
        pos: "adjective",
        phonetic: "/nɒkˈtɜːr.nəl/",
        pronunciation: "nok-TUR-nuhl",
        def: "Active mainly during the night rather than the day.",
        synonyms: ["nighttime", "after-dark"],
        antonyms: ["diurnal", "daytime"],
        ex: "Many desert flowers open after sunset to welcome nocturnal visitors."
      },
      symbiotic: {
        pos: "adjective",
        phonetic: "/ˌsɪm.baɪˈɒt.ɪk/",
        pronunciation: "sim-by-OT-ik",
        def: "Involving a close, mutually helpful relationship between two species.",
        synonyms: ["cooperative", "mutually beneficial"],
        antonyms: ["parasitic", "competitive", "harmful"],
        ex: "Agave plants and nectar bats share a classic symbiotic partnership."
      },
      forage: {
        pos: "verb",
        phonetic: "/ˈfɒr.ɪdʒ/",
        pronunciation: "FOR-ij",
        def: "To search widely for food or supplies.",
        synonyms: ["search", "hunt", "gather"],
        antonyms: ["fast", "neglect"],
        ex: "Hawk moths forage among pale blossoms guided by sweet scent."
      }
    },
    paragraphs: [
      "Honeybees deserve all the praise they receive, yet pollination does not pause when the sun dips below the horizon. Across meadows and deserts, a quiet shift of [[nocturnal]] pollinators takes over the night watch.",
      "Pale blossoms release rich perfumes after sunset to guide hawk moths and nectar-feeding bats as they [[forage]] in near-darkness. In desert valleys, long-nosed bats and blooming cacti rely on a [[symbiotic]] bond: bats gain vital energy while plants exchange pollen across miles.",
      "Keeping artificial porch lights dimmed and planting evening-blooming herbs protects these hidden helpers. Healthy harvests depend just as much on midnight wings as on afternoon bees."
    ],
    quiz: [
      {
        skill: "Detail Recall",
        question: "How do night-blooming plants attract moths and bats?",
        options: [
          "By flashing bright neon colors",
          "With pale petals and strong scents released after sunset",
          "By growing only underwater",
          "By mimicking bee buzzing sounds"
        ],
        answer: 1,
        explanation: "Paragraph 2 notes that pale blossoms emit rich perfumes after sunset to guide nighttime pollinators."
      },
      {
        skill: "Vocabulary",
        question: "What makes the bond between nectar bats and cacti 'symbiotic'?",
        options: [
          "Only the bat benefits from the interaction",
          "Both species benefit—bats get nectar and cacti get pollinated",
          "Both species sleep during the same season",
          "Neither species needs the other to survive"
        ],
        answer: 1,
        explanation: "'Symbiotic' describes a mutually beneficial relationship."
      }
    ]
  },
  {
    id: "day-7-active-listening",
    day: "Sun",
    emoji: "🎧",
    title: "The Quiet Power of Active Listening",
    subtitle: "Why pausing to understand builds sharper comprehension in dialogue and reading.",
    category: "Communication",
    difficulty: "Beginner",
    readTime: "2 min read",
    wordCount: 185,
    xpReward: 75,
    vocab: {
      empathetic: {
        pos: "adjective",
        phonetic: "/ˌem.pəˈθet.ɪk/",
        pronunciation: "em-puh-THET-ik",
        def: "Showing an ability to understand and share another person's perspective.",
        synonyms: ["compassionate", "understanding", "receptive"],
        antonyms: ["indifferent", "detached", "unsympathetic"],
        ex: "An empathetic listener pays attention to both words and emotion."
      },
      paraphrase: {
        pos: "verb",
        phonetic: "/ˈpær.ə.freɪz/",
        pronunciation: "PAIR-uh-frayz",
        def: "To restate someone else's idea in your own words to confirm understanding.",
        synonyms: ["restate", "reword", "summarize"],
        antonyms: ["quote verbatim", "distort"],
        ex: "Try to paraphrase a dense paragraph in one sentence after reading."
      },
      nuance: {
        pos: "noun",
        phonetic: "/ˈnjuː.ɑːns/",
        pronunciation: "NOO-ahns",
        def: "A subtle shade of meaning, tone, or expression.",
        synonyms: ["subtlety", "shade", "distinction"],
        antonyms: ["crudeness", "bluntness"],
        ex: "Slowing down helps you catch every nuance in an author's argument."
      }
    },
    paragraphs: [
      "In fast-moving conversations, people often spend half their attention rehearsing what they will say next. Yet true understanding begins when we quiet that inner rehearsal and listen with an [[empathetic]] ear.",
      "One simple technique works equally well in conversation and reading comprehension: pause and [[paraphrase]] the main point in your own words. Restating an idea immediately reveals whether you truly grasped the message or missed a crucial link.",
      "When you listen—or read—without rushing to judge, subtle shifts in tone and [[nuance]] come into focus. Comprehension deepens naturally whenever curiosity replaces haste."
    ],
    quiz: [
      {
        skill: "Main Idea",
        question: "What practical habit connects active listening and strong reading comprehension?",
        options: [
          "Interrupting quickly with your own opinion",
          "Pausing to paraphrase the key point in your own words",
          "Skimming only the first word of each sentence",
          "Memorizing every sentence word for word"
        ],
        answer: 1,
        explanation: "Paraphrasing an idea in your own words confirms whether you truly understood it."
      },
      {
        skill: "Vocabulary",
        question: "What does 'nuance' mean in the last paragraph?",
        options: [
          "A loud interruption",
          "A subtle shade of meaning or tone",
          "A grammatical error",
          "An unrelated topic"
        ],
        answer: 1,
        explanation: "'Nuance' refers to a subtle distinction in tone or meaning."
      }
    ]
  }
];

function getTodayChallengeIndex() {
  const jsDay = new Date().getDay(); // 0=Sun..6=Sat
  return jsDay === 0 ? 6 : jsDay - 1; // Map to 0=Mon..6=Sun
}

function loadAppState() {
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
    vocab: [],
    bookmarks: {}
  };
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function saveAppState(appState) {
  localStorage.setItem(STATE_KEY, JSON.stringify(appState));
}

function loadChallengeState() {
  const fallback = {
    completedIds: [],
    scoresById: {},
    wordsExplored: [],
    weeklyTarget: 3,
    challengeXp: 0,
    lastCompletedDate: ""
  };
  try {
    const raw = localStorage.getItem(CHALLENGES_KEY);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function saveChallengeState(chState) {
  localStorage.setItem(CHALLENGES_KEY, JSON.stringify(chState));
}

let appState = loadAppState();
let chState = loadChallengeState();
let todayIdx = getTodayChallengeIndex();
let activeDayIdx = todayIdx;
let activeStageTab = "passage";
let timerInterval = null;
let readingSeconds = 0;
let fontSize = 18.5;
let activeWordData = null;
let quizIdx = 0;
let quizScore = 0;

function showToast(msg) {
  const el = document.getElementById("chToast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2500);
}

function applyTheme(theme) {
  appState.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.setTheme === theme);
  });
  saveAppState(appState);
}

function speakWord(word) {
  if (!("speechSynthesis" in window)) {
    showToast(`Pronounce "${word}" using the guide shown.`);
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(word);
  u.lang = "en-US";
  window.speechSynthesis.speak(u);
}

function startTimer() {
  stopTimer();
  readingSeconds = 0;
  const el = document.getElementById("chTimer");
  el.textContent = "⏱ 0:00";
  timerInterval = setInterval(() => {
    readingSeconds++;
    const m = Math.floor(readingSeconds / 60);
    const s = String(readingSeconds % 60).padStart(2, "0");
    el.textContent = `⏱ ${m}:${s}`;
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

/* Achievable Learning Goals calculation */
function computeGoals() {
  const completedCount = chState.completedIds.length;
  const scores = Object.values(chState.scoresById);
  const bestAcc = scores.length ? Math.max(...scores) : 0;
  const wordsCount = chState.wordsExplored.length;
  const weeklyTarget = Number(chState.weeklyTarget) || 3;

  return [
    {
      title: "Complete a Daily Passage",
      desc: "Finish reading and quiz for at least 1 daily challenge.",
      current: Math.min(1, completedCount),
      target: 1,
      unit: "done"
    },
    {
      title: "Hit 75%+ Comprehension",
      desc: "Demonstrate strong understanding on challenge questions.",
      current: Math.min(100, bestAcc),
      target: 75,
      unit: "%"
    },
    {
      title: "Explore 2 New Words",
      desc: "Tap highlighted vocabulary words to inspect definitions.",
      current: Math.min(2, wordsCount),
      target: 2,
      unit: "words"
    },
    {
      title: `Weekly Sprint (${weeklyTarget} Challenges)`,
      desc: `Complete ${weeklyTarget} passages from the 7-day lineup.`,
      current: Math.min(weeklyTarget, completedCount),
      target: weeklyTarget,
      unit: "cards"
    }
  ];
}

function renderGoalsAndStats() {
  const goals = computeGoals();
  const goalsMet = goals.filter((g) => g.current >= g.target).length;
  const scores = Object.values(chState.scoresById);
  const avgAcc = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  document.getElementById("headerStreak").textContent = `🔥 ${appState.streak} day streak`;
  document.getElementById("statCompleted").textContent = `${chState.completedIds.length} / ${DAILY_CHALLENGES.length}`;
  document.getElementById("statChallengeXp").textContent = `${chState.challengeXp} XP`;
  document.getElementById("statAvgAccuracy").textContent = `${avgAcc}%`;
  document.getElementById("statGoalsMet").textContent = `${goalsMet} / ${goals.length}`;
  document.getElementById("goalsRatioBadge").textContent = `${goalsMet} / ${goals.length} met`;

  document.getElementById("weeklyTargetSelect").value = String(chState.weeklyTarget || 3);

  document.getElementById("goalsList").innerHTML = goals
    .map((g) => {
      const done = g.current >= g.target;
      const pct = Math.min(100, Math.round((g.current / g.target) * 100));
      const label = g.unit === "%" ? `${g.current}% / ${g.target}%` : `${g.current} / ${g.target}`;
      return `
        <div class="goal-item ${done ? "done" : ""}">
          <div class="goal-top">
            <span>${done ? "✅" : "🎯"} ${g.title}</span>
            <span>${label}</span>
          </div>
          <p class="goal-desc">${g.desc}</p>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>`;
    })
    .join("");
}

function renderDayStrip() {
  const strip = document.getElementById("dayStrip");
  strip.innerHTML = DAILY_CHALLENGES.map((ch, idx) => {
    const isAct = idx === activeDayIdx;
    const isDone = chState.completedIds.includes(ch.id);
    const isToday = idx === todayIdx;
    const statusText = isDone ? "✓ Done" : isToday ? "Today" : ch.difficulty.slice(0, 3);
    return `
      <button type="button" class="day-card ${isAct ? "active" : ""} ${isDone ? "completed" : ""}" data-day-idx="${idx}">
        <span class="day-short">${ch.day}</span>
        <span class="day-emoji" aria-hidden="true">${ch.emoji}</span>
        <span class="day-status">${statusText}</span>
      </button>`;
  }).join("");

  strip.querySelectorAll(".day-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeDayIdx = Number(btn.dataset.dayIdx);
      setStageTab("passage");
      renderChallenge();
    });
  });
}

function setStageTab(tab) {
  activeStageTab = tab;
  document.querySelectorAll(".stage-tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.stageTab === tab);
  });
  document.getElementById("passagePanel").classList.toggle("hidden", tab !== "passage");
  document.getElementById("quizPanel").classList.toggle("hidden", tab !== "quiz");
  if (tab === "quiz") {
    stopTimer();
    quizIdx = 0;
    quizScore = 0;
    renderQuizQuestion();
  }
}

function renderChallenge() {
  const ch = DAILY_CHALLENGES[activeDayIdx];
  document.getElementById("chCategory").textContent = ch.category;
  document.getElementById("chDifficulty").textContent = ch.difficulty;
  document.getElementById("chReward").textContent = `+${ch.xpReward} XP`;
  document.getElementById("chTitle").textContent = ch.title;
  document.getElementById("chSubtitle").textContent = ch.subtitle;
  document.getElementById("chMetaText").textContent = `${ch.readTime} • ${ch.wordCount} words • ${ch.quiz.length} questions`;

  document.getElementById("inlineVocabCard").classList.add("hidden");
  document.documentElement.style.setProperty("--ch-font-size", `${fontSize}px`);

  const body = document.getElementById("passageBody");
  body.innerHTML = ch.paragraphs
    .map((p) => {
      const formatted = p.replace(/\[\[(\w+)\]\]/g, (_, w) => `<span class="vocab-word" data-word="${w}">${w}</span>`);
      return `<p>${formatted}</p>`;
    })
    .join("");

  body.querySelectorAll(".vocab-word").forEach((span) => {
    span.addEventListener("click", () => showInlineWord(ch, span.dataset.word));
  });

  renderDayStrip();
  renderGoalsAndStats();
  startTimer();
}

function showInlineWord(ch, wordKey) {
  const vocabMap = ch.vocab || {};
  const matchedKey = Object.keys(vocabMap).find((k) => k.toLowerCase() === wordKey.toLowerCase()) || wordKey;
  const entry = vocabMap[matchedKey];
  if (!entry) return;

  activeWordData = {
    word: matchedKey,
    category: ch.category,
    difficulty: ch.difficulty,
    ...entry
  };

  if (!chState.wordsExplored.includes(matchedKey.toLowerCase())) {
    chState.wordsExplored.push(matchedKey.toLowerCase());
    saveChallengeState(chState);
    renderGoalsAndStats();
  }

  document.getElementById("ivWord").textContent = matchedKey;
  document.getElementById("ivPos").textContent = entry.pos;
  document.getElementById("ivPronounce").textContent = `${entry.phonetic} • ${entry.pronunciation}`;
  document.getElementById("ivDef").textContent = entry.def;
  document.getElementById("ivEx").textContent = `"${entry.ex}"`;

  const alreadySaved = (appState.vocab || []).some((v) => v.word.toLowerCase() === matchedKey.toLowerCase());
  const saveBtn = document.getElementById("ivSaveBtn");
  saveBtn.textContent = alreadySaved ? "✓ Saved in Vocabulary" : "+ Save to Vocabulary";
  saveBtn.disabled = alreadySaved;

  document.getElementById("inlineVocabCard").classList.remove("hidden");
}

function renderQuizQuestion() {
  const ch = DAILY_CHALLENGES[activeDayIdx];
  const panel = document.getElementById("quizPanel");
  const q = ch.quiz[quizIdx];
  const letters = ["A", "B", "C", "D"];

  panel.innerHTML = `
    <span class="q-skill">${q.skill} • Question ${quizIdx + 1} of ${ch.quiz.length}</span>
    <h3 class="q-title">${q.question}</h3>
    <div class="q-options">
      ${q.options
        .map(
          (opt, i) => `
          <button type="button" class="q-opt" data-opt="${i}">
            <span class="q-letter">${letters[i]}</span>
            <span>${opt}</span>
          </button>`
        )
        .join("")}
    </div>
    <div id="chFeedbackSlot"></div>
  `;

  panel.querySelectorAll(".q-opt").forEach((btn) => {
    btn.addEventListener("click", () => handleQuizAnswer(Number(btn.dataset.opt)));
  });
}

function handleQuizAnswer(chosen) {
  const ch = DAILY_CHALLENGES[activeDayIdx];
  const q = ch.quiz[quizIdx];
  const isCorrect = chosen === q.answer;
  if (isCorrect) quizScore++;

  document.querySelectorAll(".q-opt").forEach((b, i) => {
    b.disabled = true;
    if (i === q.answer) b.classList.add("correct");
    else if (i === chosen && !isCorrect) b.classList.add("incorrect");
  });

  const isLast = quizIdx === ch.quiz.length - 1;
  document.getElementById("chFeedbackSlot").innerHTML = `
    <div class="q-feedback ${isCorrect ? "correct" : "incorrect"}">
      <strong>${isCorrect ? "✓ Spot on!" : "✗ Not quite."}</strong> ${q.explanation}
    </div>
    <div style="display:flex;justify-content:flex-end;margin-top:1rem;">
      <button type="button" class="btn btn-primary" id="chNextBtn">${
        isLast ? "Complete Challenge →" : "Next Question →"
      }</button>
    </div>
  `;

  document.getElementById("chNextBtn").addEventListener("click", () => {
    if (isLast) finishChallenge();
    else {
      quizIdx++;
      renderQuizQuestion();
    }
  });
}

function finishChallenge() {
  const ch = DAILY_CHALLENGES[activeDayIdx];
  const total = ch.quiz.length;
  const pct = Math.round((quizScore / total) * 100);
  const wpm = readingSeconds > 8 ? Math.round((ch.wordCount / readingSeconds) * 60) : 195;

  const isFirstCompletion = !chState.completedIds.includes(ch.id);
  if (isFirstCompletion) {
    chState.completedIds.push(ch.id);
    chState.challengeXp += ch.xpReward;
    appState.xp += ch.xpReward;
    appState.dailyRead += 1;
    appState.weekly[appState.weekly.length - 1] += 1;

    const todayKey = new Date().toISOString().slice(0, 10);
    if (chState.lastCompletedDate !== todayKey) {
      appState.streak += 1;
      chState.lastCompletedDate = todayKey;
    }
    saveAppState(appState);
  }

  chState.scoresById[ch.id] = Math.max(chState.scoresById[ch.id] || 0, pct);
  saveChallengeState(chState);
  renderDayStrip();
  renderGoalsAndStats();

  const panel = document.getElementById("quizPanel");
  panel.innerHTML = `
    <div class="q-summary">
      <div class="summary-circle">${pct}%</div>
      <h3>${pct >= 75 ? "Daily Challenge Complete! 🎉" : "Good Practice!"}</h3>
      <p style="color:var(--text-muted);margin:0.4rem 0 1.2rem;font-size:0.92rem;">
        You scored <strong>${quizScore} of ${total}</strong> on <strong>${ch.title}</strong> (~${wpm} WPM).
        ${isFirstCompletion ? `Earned <strong>+${ch.xpReward} XP</strong>!` : "Already completed earlier."}
      </p>
      <div style="display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;">
        <button type="button" class="btn btn-ghost" id="retryChBtn">Review Passage</button>
        <button type="button" class="btn btn-primary" id="nextDayBtn">Next Challenge →</button>
      </div>
    </div>
  `;

  document.getElementById("retryChBtn").addEventListener("click", () => setStageTab("passage"));
  document.getElementById("nextDayBtn").addEventListener("click", () => {
    activeDayIdx = (activeDayIdx + 1) % DAILY_CHALLENGES.length;
    setStageTab("passage");
    renderChallenge();
  });
}

function bindEvents() {
  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.setTheme));
  });

  document.querySelectorAll(".stage-tab").forEach((btn) => {
    btn.addEventListener("click", () => setStageTab(btn.dataset.stageTab));
  });

  document.getElementById("goToQuizBtn").addEventListener("click", () => setStageTab("quiz"));

  document.getElementById("fontUpBtn").addEventListener("click", () => {
    fontSize = Math.min(24, fontSize + 1.5);
    document.documentElement.style.setProperty("--ch-font-size", `${fontSize}px`);
  });

  document.getElementById("fontDownBtn").addEventListener("click", () => {
    fontSize = Math.max(15, fontSize - 1.5);
    document.documentElement.style.setProperty("--ch-font-size", `${fontSize}px`);
  });

  document.getElementById("ivSpeakBtn").addEventListener("click", () => {
    if (activeWordData?.word) speakWord(activeWordData.word);
  });

  document.getElementById("ivCloseBtn").addEventListener("click", () => {
    document.getElementById("inlineVocabCard").classList.add("hidden");
  });

  document.getElementById("ivSaveBtn").addEventListener("click", () => {
    if (!activeWordData) return;
    if (!(appState.vocab || []).some((v) => v.word.toLowerCase() === activeWordData.word.toLowerCase())) {
      appState.vocab.unshift({
        ...activeWordData,
        examples: [activeWordData.ex],
        mastered: false
      });
      saveAppState(appState);
      showToast(`Saved "${activeWordData.word}" to Vocabulary Deck`);
    }
    const saveBtn = document.getElementById("ivSaveBtn");
    saveBtn.textContent = "✓ Saved in Vocabulary";
    saveBtn.disabled = true;
  });

  document.getElementById("weeklyTargetSelect").addEventListener("change", (e) => {
    chState.weeklyTarget = Number(e.target.value) || 3;
    saveChallengeState(chState);
    renderGoalsAndStats();
    showToast(`Weekly target set to ${chState.weeklyTarget} challenges`);
  });
}

/* Init */
document.getElementById("todayDateLabel").textContent =
  "Daily Challenge • " + new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
applyTheme(appState.theme);
bindEvents();
renderChallenge();
