const DEFAULT_STORIES = [
  {
    id: "bioluminescent-oceans",
    title: "Lanterns of the Deep Sea",
    subtitle: "How marine organisms create living light to survive in total darkness.",
    category: "Science",
    difficulty: "Intermediate",
    readTime: "3 min read",
    wordCount: 245,
    emoji: "🪼",
    gradient: "linear-gradient(135deg, #0b7285 0%, #1971c2 100%)",
    summary: "Explore the chemistry and survival strategies behind ocean bioluminescence.",
    vocab: {
      bioluminescence: {
        pos: "noun",
        phonetic: "/ˌbaɪ.oʊˌluː.mɪˈnes.əns/",
        pronunciation: "BY-oh-loo-mih-NES-uhns",
        syllables: "6 syllables · stress on 5th (\"NES\")",
        def: "The production and emission of light by a living organism.",
        synonyms: ["living light", "chemiluminescence", "radiance", "glow"],
        antonyms: ["darkness", "opacity", "blackout"],
        ex: "Divers watched the eerie bioluminescence glow along the waves.",
        examples: [
          "Divers watched the eerie bioluminescence glow along the midnight waves.",
          "Deep-sea jellyfish rely on bioluminescence to communicate and confuse predators."
        ]
      },
      elusive: {
        pos: "adjective",
        phonetic: "/ɪˈluː.sɪv/",
        pronunciation: "ih-LOO-siv",
        syllables: "3 syllables · stress on 2nd (\"LOO\")",
        def: "Difficult to find, catch, or achieve.",
        synonyms: ["evasive", "hard to find", "shy", "fleeting"],
        antonyms: ["accessible", "obvious", "common", "conspicuous"],
        ex: "The elusive anglerfish rarely swims near the ocean surface.",
        examples: [
          "The elusive anglerfish rarely swims near the sunlit ocean surface.",
          "A clear, distraction-free routine can feel elusive during busy weeks."
        ]
      },
      camouflage: {
        pos: "noun",
        phonetic: "/ˈkæm.ə.flɑːʒ/",
        pronunciation: "KAM-uh-flahzh",
        syllables: "3 syllables · stress on 1st (\"KAM\")",
        def: "The disguising of an organism by blending in with its surroundings.",
        synonyms: ["disguise", "concealment", "masking", "blending"],
        antonyms: ["exposure", "visibility", "disclosure"],
        ex: "Counter-illumination acts as camouflage against predators below.",
        examples: [
          "Counter-illumination acts as natural camouflage against predators looking upward.",
          "Arctic foxes grow white winter coats for effective snow camouflage."
        ]
      }
    },
    paragraphs: [
      "Far below the sunlit surface of the ocean lies a twilight realm where shadows stretch endlessly. In this frigid expanse, more than seventy percent of marine animals possess an extraordinary adaptation known as [[bioluminescence]]. Rather than relying on sunlight, creatures from microscopic plankton to drifting jellyfish manufacture their own cool, blue-green glow.",
      "This living light serves several vital purposes. Some species use bright flashes to startle predators, creating a momentary distraction that lets them dart away. Others, such as the [[elusive]] anglerfish, dangle a luminous lure directly in front of their jaws to attract curious prey.",
      "Perhaps the most ingenious use of light is counter-illumination. Certain mid-water squid generate a faint glow across their bellies that matches the dim light filtering down from above. To a hunter looking upward, the squid's silhouette vanishes into perfect [[camouflage]].",
      "Scientists studying deep-sea chemistry have even borrowed fluorescent proteins from jellyfish to illuminate living cells inside medical laboratories. What began as a survival trick in the abyss now helps researchers understand human biology and track diseases."
    ],
    quiz: [
      {
        skill: "Main Idea",
        question: "What is the central focus of this passage?",
        options: [
          "How sunlight penetrates the deepest parts of the ocean",
          "Why and how marine animals produce their own light",
          "How deep-sea submarines are designed for dark water",
          "Why plankton populations are declining worldwide"
        ],
        answer: 1,
        explanation: "The passage focuses on bioluminescence—how sea creatures make light for defense, hunting, and camouflage, plus its impact on science."
      },
      {
        skill: "Inference",
        question: "Why does counter-illumination help a squid avoid predators?",
        options: [
          "It blinds predators with a sudden flash of red light",
          "It makes the squid look larger than it really is",
          "It matches the dim light from above so the squid's shadow disappears",
          "It warms the water around the squid to repel hunters"
        ],
        answer: 2,
        explanation: "By matching the faint light filtering down from above, a predator looking up cannot see the squid's silhouette."
      },
      {
        skill: "Vocabulary",
        question: "In the second paragraph, what does the word 'elusive' most closely mean?",
        options: [
          "Very bright",
          "Hard to find or catch",
          "Extremely loud",
          "Fast-growing"
        ],
        answer: 1,
        explanation: "'Elusive' describes something that is difficult to find, spot, or capture—like the deep-sea anglerfish."
      },
      {
        skill: "Detail Recall",
        question: "How have scientists used discoveries from jellyfish in laboratories?",
        options: [
          "To power underwater batteries",
          "To illuminate living cells for medical research",
          "To build quieter sonar systems",
          "To create edible sea vegetation"
        ],
        answer: 1,
        explanation: "The final paragraph notes that fluorescent proteins from jellyfish help illuminate living cells in medical labs."
      }
    ]
  },
  {
    id: "library-of-alexandria",
    title: "Echoes of Alexandria",
    subtitle: "The ancient ambition to gather all human knowledge under one roof.",
    category: "History",
    difficulty: "Intermediate",
    readTime: "3 min read",
    wordCount: 230,
    emoji: "🏛️",
    gradient: "linear-gradient(135deg, #c2410c 0%, #d97706 100%)",
    summary: "Step inside the legendary ancient center of scholarship and discovery.",
    vocab: {
      ambition: {
        pos: "noun",
        phonetic: "/æmˈbɪʃ.ən/",
        pronunciation: "am-BISH-uhn",
        syllables: "3 syllables · stress on 2nd (\"BISH\")",
        def: "A strong desire to do or achieve something remarkable.",
        synonyms: ["aspiration", "drive", "goal", "determination"],
        antonyms: ["apathy", "indifference", "laziness"],
        ex: "Building a universal library was an extraordinary ambition.",
        examples: [
          "Building a universal library in Alexandria was an extraordinary ambition.",
          "Her ambition to read thirty books this year kept her motivated every evening."
        ]
      },
      scholars: {
        pos: "noun",
        phonetic: "/ˈskɒl.ərz/",
        pronunciation: "SKOL-erz",
        syllables: "2 syllables · stress on 1st (\"SKOL\")",
        def: "People who study a subject deeply and have extensive knowledge.",
        synonyms: ["researchers", "academics", "savants", "intellectuals"],
        antonyms: ["novices", "beginners", "amateurs"],
        ex: "Scholars traveled from distant kingdoms to read the scrolls.",
        examples: [
          "Scholars traveled from distant kingdoms to debate inside the Great Library.",
          "Modern scholars still analyze ancient papyrus fragments to reconstruct history."
        ]
      },
      meticulous: {
        pos: "adjective",
        phonetic: "/məˈtɪk.jə.ləs/",
        pronunciation: "muh-TIK-yuh-luhs",
        syllables: "4 syllables · stress on 2nd (\"TIK\")",
        def: "Showing great attention to detail; very careful and precise.",
        synonyms: ["thorough", "precise", "scrupulous", "exacting"],
        antonyms: ["careless", "sloppy", "haphazard", "negligent"],
        ex: "Scribes kept meticulous records of every borrowed manuscript.",
        examples: [
          "Scribes kept meticulous records of every borrowed manuscript in Alexandria.",
          "Her meticulous notes made reviewing for the comprehension quiz effortless."
        ]
      }
    },
    paragraphs: [
      "Founded in Egypt around the third century BCE, the Great Library of Alexandria was born from an audacious [[ambition]]: to collect every written work in the known world. Ships arriving in the harbor were routinely inspected for scrolls, which scribes carefully copied before returning the originals.",
      "More than a warehouse of papyrus, the library functioned as a thriving research community. Mathematicians, astronomers, and poets lived and debated inside its colonnades. [[Scholars]] such as Eratosthenes used the library's archives and simple geometry to calculate the Earth's circumference with remarkable accuracy.",
      "Organizing hundreds of thousands of scrolls required a [[meticulous]] cataloging system. Poets and librarians created subject lists arranged alphabetically by author, laying the groundwork for how modern libraries organize books today.",
      "Although the library's gradual decline spanned centuries of political upheaval and fires, its spirit endures. Every digital archive and public library echoes Alexandria's belief that shared knowledge lifts all of humanity."
    ],
    quiz: [
      {
        skill: "Detail Recall",
        question: "How did the Library of Alexandria acquire many of its scrolls?",
        options: [
          "By trading gold for ancient stone tablets",
          "By inspecting arriving ships and copying scrolls found aboard",
          "By only accepting books written by local poets",
          "By printing copies using wooden presses"
        ],
        answer: 1,
        explanation: "The passage explains that ships entering the harbor were inspected for scrolls, which scribes copied."
      },
      {
        skill: "Vocabulary",
        question: "What does 'meticulous' mean in the context of cataloging scrolls?",
        options: [
          "Hurried and messy",
          "Very careful and detailed",
          "Expensive to maintain",
          "Secretive and hidden"
        ],
        answer: 1,
        explanation: "'Meticulous' means showing great care and attention to detail."
      },
      {
        skill: "Inference",
        question: "Why does the author call the library a 'thriving research community'?",
        options: [
          "Because it charged high fees for entry",
          "Because experts lived, studied, and debated discoveries there together",
          "Because it only stored military maps",
          "Because it was built on an isolated island"
        ],
        answer: 1,
        explanation: "Mathematicians, astronomers, and poets actively collaborated and made breakthroughs inside the library."
      }
    ]
  },
  {
    id: "power-of-microhabits",
    title: "The Science of Tiny Habits",
    subtitle: "Why small, consistent actions outperform dramatic bursts of motivation.",
    category: "Psychology",
    difficulty: "Beginner",
    readTime: "2 min read",
    wordCount: 205,
    emoji: "🧠",
    gradient: "linear-gradient(135deg, #5f3dc4 0%, #3b5bdb 100%)",
    summary: "Learn how cue-routine-reward loops rewire your daily behavior.",
    vocab: {
      consistency: {
        pos: "noun",
        phonetic: "/kənˈsɪs.tən.si/",
        pronunciation: "kuhn-SIS-tuhn-see",
        syllables: "4 syllables · stress on 2nd (\"SIS\")",
        def: "The quality of achieving a steady level of performance over time.",
        synonyms: ["steadiness", "regularity", "persistence", "reliability"],
        antonyms: ["inconsistency", "unpredictability", "irregularity"],
        ex: "Consistency in reading ten minutes daily builds strong comprehension.",
        examples: [
          "Consistency in reading ten minutes daily builds lasting comprehension.",
          "Athletes and learners alike succeed through quiet daily consistency."
        ]
      },
      friction: {
        pos: "noun",
        phonetic: "/ˈfrɪk.ʃən/",
        pronunciation: "FRIK-shuhn",
        syllables: "2 syllables · stress on 1st (\"FRIK\")",
        def: "Small obstacles or resistance that make a task harder to begin.",
        synonyms: ["resistance", "obstacle", "hurdle", "drag"],
        antonyms: ["ease", "smoothness", "harmony", "flow"],
        ex: "Keeping a book on your pillow reduces the friction of starting to read.",
        examples: [
          "Keeping a book on your pillow lowers the mental friction of starting to read.",
          "Removing digital distractions cuts down friction during deep study."
        ]
      },
      compound: {
        pos: "verb",
        phonetic: "/kəmˈpaʊnd/",
        pronunciation: "kuhm-POWND",
        syllables: "2 syllables · stress on 2nd (\"POWND\")",
        def: "To combine and increase in effect over time.",
        synonyms: ["accumulate", "multiply", "escalate", "amplify"],
        antonyms: ["diminish", "lessen", "shrink", "dissipate"],
        ex: "Small daily improvements compound into impressive fluency.",
        examples: [
          "Small daily reading sessions compound into impressive fluency over a year.",
          "When you review five words every morning, your vocabulary gains compound rapidly."
        ]
      }
    },
    paragraphs: [
      "When people decide to build a new skill, they often rely on bursts of enthusiasm—vowing to read for two hours every night. Yet motivation fades quickly when days grow busy. Behavioral scientists find that [[consistency]] beats intensity almost every time.",
      "The secret lies in shrinking the habit until it feels effortless. Reading just two pages after morning coffee lowers the mental [[friction]] that causes procrastination. Once you begin, momentum often carries you further than planned.",
      "Over months, these modest sessions [[compound]] like interest in a savings account. Twenty minutes of focused reading each day adds up to more than a hundred hours a year—enough to finish a dozen books and absorb hundreds of new words."
    ],
    quiz: [
      {
        skill: "Main Idea",
        question: "According to the passage, what is the best way to build a lasting reading habit?",
        options: [
          "Wait for a burst of high motivation on weekends",
          "Start with small, consistent daily actions",
          "Force yourself to read for two hours every night",
          "Only read books you have already finished"
        ],
        answer: 1,
        explanation: "The passage argues that shrinking habits and staying consistent outperforms relying on intense bursts of motivation."
      },
      {
        skill: "Vocabulary",
        question: "In paragraph 2, 'friction' refers to:",
        options: [
          "Physical heat generated by rubbing pages",
          "Mental obstacles that make starting a task harder",
          "Disagreements between scientists",
          "The weight of a hardcover book"
        ],
        answer: 1,
        explanation: "Mental friction means small barriers or resistance that make it harder to begin a habit."
      },
      {
        skill: "Inference",
        question: "Why does the author compare reading habits to compound interest?",
        options: [
          "Because books are expensive to purchase",
          "Because small daily efforts steadily build into large results over time",
          "Because libraries charge interest on late books",
          "Because reading is only useful for finance careers"
        ],
        answer: 1,
        explanation: "Just like compound interest grows steadily, small daily reading sessions accumulate into massive progress over a year."
      }
    ]
  },
  {
    id: "how-neural-nets-see",
    title: "Teaching Machines to See",
    subtitle: "Inside the layered patterns that help AI recognize photos and text.",
    category: "Technology",
    difficulty: "Advanced",
    readTime: "3 min read",
    wordCount: 225,
    emoji: "🤖",
    gradient: "linear-gradient(135deg, #087f5b 0%, #2b8a3e 100%)",
    summary: "A clear visual metaphor for how modern neural networks detect patterns.",
    vocab: {
      hierarchical: {
        pos: "adjective",
        phonetic: "/ˌhaɪ.əˈrɑːr.kɪ.kəl/",
        pronunciation: "hy-uh-RAR-kih-kuhl",
        syllables: "5 syllables · stress on 3rd (\"RAR\")",
        def: "Arranged in order of rank or progressive layers.",
        synonyms: ["layered", "tiered", "ranked", "structured"],
        antonyms: ["flat", "unstructured", "egalitarian", "random"],
        ex: "Visual recognition works in a hierarchical sequence from edges to objects.",
        examples: [
          "Neural networks use a hierarchical sequence from simple edges to whole objects.",
          "Outlining an essay follows a hierarchical structure of main ideas and evidence."
        ]
      },
      calibrate: {
        pos: "verb",
        phonetic: "/ˈkæl.ɪ.breɪt/",
        pronunciation: "KAL-ih-brayt",
        syllables: "3 syllables · stress on 1st (\"KAL\")",
        def: "To adjust carefully to achieve accurate results.",
        synonyms: ["fine-tune", "adjust", "align", "regulate"],
        antonyms: ["distort", "misalign", "disrupt"],
        ex: "Training helps the model calibrate its internal weights.",
        examples: [
          "During training, the system compares predictions to calibrate its internal weights.",
          "Practice quizzes help readers calibrate how closely they remember key details."
        ]
      },
      ambiguity: {
        pos: "noun",
        phonetic: "/ˌæm.bɪˈɡjuː.ə.ti/",
        pronunciation: "am-bih-GYOO-ih-tee",
        syllables: "5 syllables · stress on 3rd (\"GYOO\")",
        def: "The quality of being open to more than one interpretation.",
        synonyms: ["vagueness", "uncertainty", "obscurity", "equivocation"],
        antonyms: ["clarity", "certainty", "precision", "explicitness"],
        ex: "Blurry lighting introduces ambiguity into image recognition.",
        examples: [
          "Blurry lighting and fog introduce ambiguity into computer vision.",
          "Good technical writing removes ambiguity so every instruction is crystal clear."
        ]
      }
    },
    paragraphs: [
      "To human eyes, spotting a bicycle in a crowded street happens instantaneously. For a computer, however, a photograph is merely a vast grid of numbers representing color and brightness. Bridging that gap requires a [[hierarchical]] approach to pattern recognition.",
      "Modern neural networks process images in stacked layers. Early layers detect simple fragments such as vertical edges and curves. Middle layers assemble those lines into recognizable shapes like wheels and handlebars, while deeper layers combine shapes to infer the entire object.",
      "During training, the system compares its guesses against millions of labeled examples and nudges internal weights to [[calibrate]] future predictions. Gradually, errors shrink and accuracy climbs.",
      "Yet even advanced models stumble when faced with [[ambiguity]]—such as a bicycle half-hidden behind a tree or photographed in unusual fog. Understanding both the power and the limits of these systems helps engineers design safer tools for the real world."
    ],
    quiz: [
      {
        skill: "Detail Recall",
        question: "What do the earliest layers of a neural network typically detect?",
        options: [
          "Complete bicycles and cars",
          "Simple fragments like edges and curves",
          "Written captions under a photo",
          "The photographer's location"
        ],
        answer: 1,
        explanation: "Early layers detect basic lines, edges, and curves before deeper layers combine them into shapes and objects."
      },
      {
        skill: "Vocabulary",
        question: "Which word best replaces 'calibrate' in paragraph 3?",
        options: [
          "Delete",
          "Fine-tune",
          "Ignore",
          "Duplicate"
        ],
        answer: 1,
        explanation: "'Calibrate' means to carefully adjust or fine-tune for greater accuracy."
      },
      {
        skill: "Main Idea",
        question: "Why do neural networks sometimes make mistakes on real-world photos?",
        options: [
          "They cannot process color images",
          "Ambiguity like partial occlusion or fog makes patterns harder to classify",
          "They only work on drawings instead of photographs",
          "They forget everything after one prediction"
        ],
        answer: 1,
        explanation: "The final paragraph highlights that ambiguous conditions, like objects hidden behind trees or fog, still challenge models."
      }
    ]
  },
  {
    id: "art-of-short-stories",
    title: "The Magic of Brevity",
    subtitle: "How great writers pack entire worlds into just a few pages.",
    category: "Literature",
    difficulty: "Beginner",
    readTime: "2 min read",
    wordCount: 195,
    emoji: "📖",
    gradient: "linear-gradient(135deg, #be185d 0%, #9333ea 100%)",
    summary: "Discover the craft of pacing, subtext, and unforgettable endings.",
    vocab: {
      subtext: {
        pos: "noun",
        phonetic: "/ˈsʌb.tekst/",
        pronunciation: "SUB-tekst",
        syllables: "2 syllables · stress on 1st (\"SUB\")",
        def: "An underlying and often unspoken theme or message in a story.",
        synonyms: ["undercurrent", "implication", "undertone", "nuance"],
        antonyms: ["literal meaning", "explicitness", "surface text"],
        ex: "A polite conversation can carry tense subtext underneath.",
        examples: [
          "A polite conversation between rivals often carries tense subtext underneath.",
          "Great short stories rely on subtext rather than spelling out every feeling."
        ]
      },
      evocative: {
        pos: "adjective",
        phonetic: "/ɪˈvɒk.ə.tɪv/",
        pronunciation: "ih-VOK-uh-tiv",
        syllables: "4 syllables · stress on 2nd (\"VOK\")",
        def: "Bringing strong images, memories, or feelings to mind.",
        synonyms: ["vivid", "expressive", "suggestive", "poignant"],
        antonyms: ["dull", "uninspiring", "bland", "lifeless"],
        ex: "One evocative sentence can describe an entire rainy afternoon.",
        examples: [
          "One evocative sentence can paint the atmosphere of an entire rainy afternoon.",
          "The author's evocative imagery made the coastal village feel real."
        ]
      },
      resonance: {
        pos: "noun",
        phonetic: "/ˈrez.ə.nəns/",
        pronunciation: "REZ-uh-nuhns",
        syllables: "3 syllables · stress on 1st (\"REZ\")",
        def: "The power to evoke enduring emotional meaning.",
        synonyms: ["impact", "depth", "reverberation", "significance"],
        antonyms: ["emptiness", "irrelevance", "insignificance"],
        ex: "The final line gave the short story lasting resonance.",
        examples: [
          "The quiet final line gave the brief story lasting emotional resonance.",
          "Themes of courage and curiosity retain universal resonance across generations."
        ]
      }
    },
    paragraphs: [
      "Novels invite readers to wander through sprawling cities and decades of history. Short stories, by contrast, operate like a sudden beam of light—capturing a single turning point with surgical precision.",
      "Because every sentence must earn its place, skilled storytellers rely heavily on [[subtext]]. Rather than explaining a character's fear directly, an author might simply show them checking the door lock three times.",
      "Carefully chosen, [[evocative]] details invite the reader's imagination to fill in the silence between words. That collaboration between writer and reader is what gives a brief tale its surprising emotional [[resonance]]."
    ],
    quiz: [
      {
        skill: "Inference",
        question: "What does showing a character checking a door lock three times accomplish?",
        options: [
          "It explains the history of locks",
          "It conveys fear or anxiety through subtext instead of stating it directly",
          "It proves the character is a carpenter",
          "It slows the story down unnecessarily"
        ],
        answer: 1,
        explanation: "Using actions to hint at emotion is an example of subtext—showing rather than telling."
      },
      {
        skill: "Vocabulary",
        question: "What does 'evocative' mean?",
        options: [
          "Confusing and technical",
          "Bringing vivid images or feelings to mind",
          "Very long and detailed",
          "Without any emotion"
        ],
        answer: 1,
        explanation: "'Evocative' describes language that vividly calls forth images, memories, or emotions."
      }
    ]
  }
];

const VOCAB_EXTRAS = [
  {
    word: "ephemeral",
    pos: "adjective",
    category: "Literature",
    difficulty: "Advanced",
    phonetic: "/ɪˈfem.ər.əl/",
    pronunciation: "ih-FEM-er-uhl",
    syllables: "4 syllables · stress on 2nd (\"FEM\")",
    def: "Lasting for only a very short time.",
    synonyms: ["fleeting", "transient", "brief", "temporary"],
    antonyms: ["permanent", "enduring", "eternal", "lasting"],
    ex: "Cherry blossoms are famous for their ephemeral spring beauty.",
    examples: [
      "Cherry blossoms are celebrated for their ephemeral beauty each spring.",
      "Viral trends are often ephemeral compared to timeless works of literature."
    ]
  },
  {
    word: "resilient",
    pos: "adjective",
    category: "Psychology",
    difficulty: "Beginner",
    phonetic: "/rɪˈzɪl.i.ənt/",
    pronunciation: "rih-ZIL-yuhnt",
    syllables: "3 syllables · stress on 2nd (\"ZIL\")",
    def: "Able to recover quickly from difficulties, setbacks, or change.",
    synonyms: ["adaptable", "hardy", "buoyant", "tough"],
    antonyms: ["fragile", "brittle", "vulnerable"],
    ex: "Resilient learners view mistakes as feedback rather than failure.",
    examples: [
      "Resilient learners treat difficult passages as opportunities to sharpen focus.",
      "Coral reefs are resilient ecosystems when protected from warming waters."
    ]
  },
  {
    word: "pragmatic",
    pos: "adjective",
    category: "History",
    difficulty: "Intermediate",
    phonetic: "/præɡˈmæt.ɪk/",
    pronunciation: "prag-MAT-ik",
    syllables: "3 syllables · stress on 2nd (\"MAT\")",
    def: "Dealing with things sensibly and realistically in a practical way.",
    synonyms: ["practical", "realistic", "sensible", "matter-of-fact"],
    antonyms: ["idealistic", "impractical", "unrealistic"],
    ex: "Taking concise margin notes is a pragmatic strategy for exam prep.",
    examples: [
      "Taking concise margin notes is a pragmatic way to retain complex arguments.",
      "Ancient librarians designed pragmatic alphabetical catalogs to locate scrolls fast."
    ]
  },
  {
    word: "ubiquitous",
    pos: "adjective",
    category: "Technology",
    difficulty: "Advanced",
    phonetic: "/juːˈbɪk.wɪ.təs/",
    pronunciation: "yoo-BIK-wih-tuhs",
    syllables: "4 syllables · stress on 2nd (\"BIK\")",
    def: "Present, appearing, or found everywhere.",
    synonyms: ["omnipresent", "pervasive", "universal", "widespread"],
    antonyms: ["rare", "scarce", "uncommon"],
    ex: "Smartphones have made digital dictionaries nearly ubiquitous.",
    examples: [
      "Smartphones have made instant lookup dictionaries nearly ubiquitous.",
      "Pattern-recognition models are now ubiquitous across everyday software."
    ]
  },
  {
    word: "synthesize",
    pos: "verb",
    category: "Science",
    difficulty: "Intermediate",
    phonetic: "/ˈsɪn.θə.saɪz/",
    pronunciation: "SIN-thuh-syz",
    syllables: "3 syllables · stress on 1st (\"SIN\")",
    def: "To combine separate ideas or elements into a coherent whole.",
    synonyms: ["integrate", "combine", "blend", "unify"],
    antonyms: ["separate", "divide", "dissect", "fragment"],
    ex: "Strong readers synthesize clues from multiple paragraphs to form conclusions.",
    examples: [
      "Strong readers synthesize clues across paragraphs to infer an author's purpose.",
      "Marine organisms synthesize light-emitting compounds inside specialized cells."
    ]
  }
];

const ADMIN_STORIES_KEY = "readora_admin_stories_v1";
const ADMIN_CATEGORIES_KEY = "readora_admin_categories_v1";

function loadManagedStories() {
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(ADMIN_STORIES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    }
  } catch {
    // Ignore storage read errors and fall back to defaults
  }
  return DEFAULT_STORIES.map((s) => JSON.parse(JSON.stringify(s)));
}

let STORIES = loadManagedStories();

function loadManagedCategories() {
  const fromStories = STORIES.map((s) => s.category).filter(Boolean);
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(ADMIN_CATEGORIES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return [...new Set([...parsed, ...fromStories])];
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return [...new Set(["Science", "History", "Psychology", "Technology", "Literature", ...fromStories])];
}

let ADMIN_CATEGORIES = loadManagedCategories();

function saveManagedStories(list) {
  STORIES = list;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(ADMIN_STORIES_KEY, JSON.stringify(list));
    }
    if (typeof ReadoraDB !== "undefined") {
      ReadoraDB.saveReadingContent(list).catch(() => {});
    }
  } catch {
    // Ignore storage write errors
  }
}

function saveManagedCategories(cats) {
  ADMIN_CATEGORIES = [...new Set(cats.map((c) => String(c).trim()).filter(Boolean))];
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(ADMIN_CATEGORIES_KEY, JSON.stringify(ADMIN_CATEGORIES));
    }
  } catch {
    // Ignore storage write errors
  }
}

const VOCAB_CATALOG = [
  ...STORIES.flatMap((s) =>
    Object.entries(s.vocab || {}).map(([word, entry]) => ({
      word,
      category: s.category,
      difficulty: s.difficulty,
      storyId: s.id,
      storyTitle: s.title,
      ...entry
    }))
  ),
  ...VOCAB_EXTRAS
];

const INITIAL_VOCAB = [
  {
    word: "bioluminescence",
    pos: "noun",
    category: "Science",
    difficulty: "Intermediate",
    phonetic: "/ˌbaɪ.oʊˌluː.mɪˈnes.əns/",
    pronunciation: "BY-oh-loo-mih-NES-uhns",
    syllables: "6 syllables · stress on 5th (\"NES\")",
    def: "The production and emission of light by a living organism.",
    synonyms: ["living light", "chemiluminescence", "radiance", "glow"],
    antonyms: ["darkness", "opacity", "blackout"],
    ex: "Divers watched the eerie bioluminescence glow along the waves.",
    examples: [
      "Divers watched the eerie bioluminescence glow along the midnight waves.",
      "Deep-sea jellyfish rely on bioluminescence to communicate and confuse predators."
    ],
    mastered: false
  },
  {
    word: "consistency",
    pos: "noun",
    category: "Psychology",
    difficulty: "Beginner",
    phonetic: "/kənˈsɪs.tən.si/",
    pronunciation: "kuhn-SIS-tuhn-see",
    syllables: "4 syllables · stress on 2nd (\"SIS\")",
    def: "The quality of achieving a steady level of performance over time.",
    synonyms: ["steadiness", "regularity", "persistence", "reliability"],
    antonyms: ["inconsistency", "unpredictability", "irregularity"],
    ex: "Consistency in reading ten minutes daily builds strong comprehension.",
    examples: [
      "Consistency in reading ten minutes daily builds lasting comprehension.",
      "Athletes and learners alike succeed through quiet daily consistency."
    ],
    mastered: true
  },
  {
    word: "subtext",
    pos: "noun",
    category: "Literature",
    difficulty: "Beginner",
    phonetic: "/ˈsʌb.tekst/",
    pronunciation: "SUB-tekst",
    syllables: "2 syllables · stress on 1st (\"SUB\")",
    def: "An underlying and often unspoken theme or message in a story.",
    synonyms: ["undercurrent", "implication", "undertone", "nuance"],
    antonyms: ["literal meaning", "explicitness", "surface text"],
    ex: "A polite conversation can carry tense subtext underneath.",
    examples: [
      "A polite conversation between rivals often carries tense subtext underneath.",
      "Great short stories rely on subtext rather than spelling out every feeling."
    ],
    mastered: false
  }
];

const ACHIEVEMENTS = [
  { id: "first-read", icon: "🌟", title: "First Chapter", desc: "Complete your first story", check: (s) => s.completed.length >= 1 },
  { id: "quiz-whiz", icon: "🏆", title: "Quiz Whiz", desc: "Score 100% on any quiz", check: (s) => s.bestScore === 100 },
  { id: "word-collector", icon: "🗂️", title: "Word Collector", desc: "Save 5 vocabulary words", check: (s) => s.vocab.length >= 5 },
  { id: "daily-scholar", icon: "🔥", title: "Daily Scholar", desc: "Reach 200+ total XP", check: (s) => s.xp >= 200 },
  { id: "bookworm", icon: "📚", title: "Avid Reader", desc: "Complete 3 stories", check: (s) => s.completed.length >= 3 }
];
