const STORIES = [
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
        def: "The production and emission of light by a living organism.",
        ex: "Divers watched the eerie bioluminescence glow along the waves."
      },
      elusive: {
        pos: "adjective",
        def: "Difficult to find, catch, or achieve.",
        ex: "The elusive anglerfish rarely swims near the ocean surface."
      },
      camouflage: {
        pos: "noun",
        def: "The disguising of an organism by blending in with its surroundings.",
        ex: "Counter-illumination acts as camouflage against predators below."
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
        def: "A strong desire to do or achieve something remarkable.",
        ex: "Building a universal library was an extraordinary ambition."
      },
      scholars: {
        pos: "noun",
        def: "People who study a subject deeply and have extensive knowledge.",
        ex: "Scholars traveled from distant kingdoms to read the scrolls."
      },
      meticulous: {
        pos: "adjective",
        def: "Showing great attention to detail; very careful and precise.",
        ex: "Scribes kept meticulous records of every borrowed manuscript."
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
        def: "The quality of achieving a steady level of performance over time.",
        ex: "Consistency in reading ten minutes daily builds strong comprehension."
      },
      friction: {
        pos: "noun",
        def: "Small obstacles or resistance that make a task harder to begin.",
        ex: "Keeping a book on your pillow reduces the friction of starting to read."
      },
      compound: {
        pos: "verb",
        def: "To combine and increase in effect over time.",
        ex: "Small daily improvements compound into impressive fluency."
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
        def: "Arranged in order of rank or progressive layers.",
        ex: "Visual recognition works in a hierarchical sequence from edges to objects."
      },
      calibrate: {
        pos: "verb",
        def: "To adjust carefully to achieve accurate results.",
        ex: "Training helps the model calibrate its internal weights."
      },
      ambiguity: {
        pos: "noun",
        def: "The quality of being open to more than one interpretation.",
        ex: "Blurry lighting introduces ambiguity into image recognition."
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
        def: "An underlying and often unspoken theme or message in a story.",
        ex: "A polite conversation can carry tense subtext underneath."
      },
      evocative: {
        pos: "adjective",
        def: "Bringing strong images, memories, or feelings to mind.",
        ex: "One evocative sentence can describe an entire rainy afternoon."
      },
      resonance: {
        pos: "noun",
        def: "The power to evoke enduring emotional meaning.",
        ex: "The final line gave the short story lasting resonance."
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

const INITIAL_VOCAB = [
  {
    word: "bioluminescence",
    pos: "noun",
    def: "The production and emission of light by a living organism.",
    ex: "Divers watched the eerie bioluminescence glow along the waves.",
    mastered: false
  },
  {
    word: "consistency",
    pos: "noun",
    def: "The quality of achieving a steady level of performance over time.",
    ex: "Consistency in reading ten minutes daily builds strong comprehension.",
    mastered: true
  },
  {
    word: "subtext",
    pos: "noun",
    def: "An underlying and often unspoken theme or message in a story.",
    ex: "A polite conversation can carry tense subtext underneath.",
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
