// augur · lexicon
// the corpus the augur speaks from.
// curated, not generated. every phrase here was placed by hand.

export const NOUNS = [
  "the lattice", "the loom", "the well", "the wick", "the ledger",
  "the orchard", "the harbor", "the spine", "the gallery", "the choir",
  "the hinge", "the river", "the kiln", "the threshold", "the lantern",
  "the courtyard", "the crow", "the corridor", "the field", "the verge",
  "the cipher", "the engine", "the rookery", "the embers", "the spire",
];

export const ADJ = [
  "patient", "restless", "earnest", "brittle", "deliberate",
  "vacant", "humming", "starved", "ornate", "spare",
  "stubborn", "tender", "feverish", "saturnine", "rinsed",
  "indignant", "cordial", "exhausted", "fluent", "thrifty",
  "shaken", "honest", "knurled", "luminous", "anodyne",
];

export const VERBS = [
  "wears", "carries", "remembers", "forgets", "courts",
  "rehearses", "betrays", "houses", "thins", "knots",
  "unbraids", "hoards", "argues with", "shoulders", "rents",
  "outlives", "answers", "outwaits", "swallows", "mirrors",
];

export const ABSTRACT = [
  "ambition", "memory", "doubt", "fatigue", "appetite",
  "consequence", "patience", "fidelity", "thrift", "weather",
  "vigilance", "instinct", "intention", "rumor", "habit",
];

export const DIRECTIONS = [
  "the north", "the east", "the south", "the west",
  "the threshold", "the high ground", "the long road", "the near distance",
];

// vital signs — the poetic names + their honest glosses
// (key is the aspects-object key from analyzer)
export const VITALS = {
  weight: { name: "Length of the Thread", gloss: "the body of the offering" },
  tension: { name: "Cardinal Tension", gloss: "branching per breath" },
  depth: { name: "Depth of the Well", gloss: "how far the dive goes" },
  bloom: { name: "Limbs and Branches", gloss: "the count of named hands" },
  lexicalDiversity: { name: "Lexical Wilderness", gloss: "unique speech among the tokens" },
  marginalia: { name: "Marginalia", gloss: "what the author whispers beside the work" },
  speech: { name: "The Speaking Tongue", gloss: "code that addresses an audience" },
  void: { name: "The Open Door", gloss: "the absence accounted for" },
  wind: { name: "Wind in the Rafters", gloss: "scatter, gather, spread" },
  shadow: { name: "Marks of Postponement", gloss: "promises left for another hour" },
  rune: { name: "Pattern-Glyphs", gloss: "expressions read in a single glance" },
  fork: { name: "The Forked Path", gloss: "decisions made in a single breath" },
  echo: { name: "Echo of the Self", gloss: "the work reaches inward" },
  numbers: { name: "Unsung Numbers", gloss: "constants without a name" },
  defense: { name: "Watchtowers", gloss: "the work expects ill weather" },
  entropy: { name: "Restlessness", gloss: "how chaotically the symbols arrive" },
  operators: { name: "Friction", gloss: "the density of action between names" },
  longLines: { name: "Far Horizons", gloss: "lines that exceed the column" },
};

// prophecy registers — keyed by dominant aspect.
// each is a small bank of stanzas. tokens like {{noun}}, {{adj}}, {{verb}}, {{abstract}}
// are filled deterministically from the offering's hash.
export const REGISTERS = {
  weight: [
    "{{the noun}} is heavy with {{abstract}}. you have written more than one self.",
    "the work is a long one, and it {{verb}} its own length. trust the {{adj}} pages.",
    "such bulk does not happen by accident. somewhere in {{the noun}}, a decision compounds.",
  ],
  tension: [
    "every line {{verb}} a fork. the {{noun}} does not yet know which way it will fall.",
    "you have written a hinge. it bears {{abstract}} the way a door bears wind.",
    "the conditions multiply. soon you will need a name for the {{adj}} case.",
  ],
  depth: [
    "the descent is long. on the {{nth}} level, the work {{verb}} a different name.",
    "you have built {{the noun}} downward. light still reaches the floor, but it {{verb}}.",
    "deep nesting is a kind of vow. the {{adj}} reader will keep it. the rest will turn back.",
  ],
  bloom: [
    "{{the noun}} has many hands. they {{verb}} the same loaf with {{adj}} care.",
    "a forest of small offices. each one keeps {{abstract}}; together they keep the gate.",
    "you have populated this work. when one limb falters, the others will know.",
  ],
  marginalia: [
    "the author writes twice — once in code, once in shadow. the {{adj}} margin is heard.",
    "{{the noun}} keeps a journal beside itself. read both. believe the second.",
    "explanation, here, outnumbers instruction. you are answering questions no one has asked yet — that is mercy.",
  ],
  speech: [
    "{{the noun}} murmurs to whoever is listening. the audience is the future maintainer.",
    "the work narrates itself. {{verb}} this when the silence in production grows {{adj}}.",
    "noise here is not sloppiness. it is breadcrumbs. follow them backward when the path forgets you.",
  ],
  void: [
    "{{the noun}} has learned to expect absence. the {{adj}} null is held as carefully as a coin.",
    "the work fears the missing thing and has built doors for it. that is mature {{abstract}}.",
    "every value is a maybe. you have spoken to the maybe directly — that is a small holiness.",
  ],
  wind: [
    "{{the noun}} {{verb}} itself across the room. spread, gather, spread again — the {{adj}} habit of weather.",
    "the rest operator is a small wind. notice where it enters; notice where it leaves.",
    "you have asked the work to carry many things at once. for now, it does. for now.",
  ],
  shadow: [
    "{{the noun}} carries {{abstract}} marked for a later hour. that hour is closer than it pretends.",
    "the TODO is a candle held in the next room. it has been burning for some time.",
    "{{the adj}} promises gather at the edges. one of them will be called upon this week.",
  ],
  rune: [
    "the regex is a sigil older than the augur. you have inscribed several. {{the noun}} hums with them.",
    "where others {{verb}} loops, you have written runes. they read more like incantations than instructions.",
    "pattern is a kind of confession. you trust the shape of the data. for now, the trust holds.",
  ],
  fork: [
    "{{the noun}} chooses, chooses, chooses. each ternary is a flinch. each flinch is honest.",
    "decisions arrive single-breath. count them — there are more than you remember writing.",
    "the {{adj}} branch will be the one that surprises you. it has been there all along.",
  ],
  echo: [
    "{{the noun}} reaches inward. recursion is a kind of mirror. the {{adj}} mirror is the one you cannot see.",
    "the work calls itself. it expects to be answered. it usually is.",
    "self-reference {{verb}} the depth of the well. listen for the moment it stops echoing.",
  ],
  numbers: [
    "unsung constants gather in {{the noun}} like coins in a fountain. each had a {{adj}} reason once.",
    "{{adj}} magic numbers, undocumented, do their {{abstract}}. give them names before they outlive you.",
    "every number you did not name is a wager. the work {{verb}} them faithfully — for now.",
  ],
  defense: [
    "{{the noun}} expects {{adj}} weather. the watchtowers are staffed. someone is paying for that.",
    "you have built shelter into the work. the rain may not come, but the roof is honest labor.",
    "every try is a vow to outlast surprise. one of these towers will save you. one of them will be unnecessary.",
  ],
  entropy: [
    "{{the noun}} is loud with symbol. {{abstract}} arrives without invitation. the work {{verb}} it anyway.",
    "the texture of this offering is {{adj}} — almost too {{adj}}. let it breathe between operations.",
    "you have packed weight against weight. somewhere a vowel would relieve a continent of consonants.",
  ],
  operators: [
    "{{the noun}} grinds. the operators are dense as gravel. press carefully when reading.",
    "friction is doing work here, but it is not free. notice the {{adj}} cost.",
    "every keystroke does several things at once. that is artistry. it is also fatigue.",
  ],
  longLines: [
    "the line {{verb}} the page. some sentences refuse to end; this is one of them.",
    "{{the noun}} runs past the horizon. break the body, or build a wider room.",
    "horizontal scrolling is a kind of asking too much. the {{adj}} reader will not forgive you twice.",
  ],
  lexicalDiversity: [
    "every word in {{the noun}} is new. you have not yet repeated yourself. that is either care or anxiety.",
    "the vocabulary is wide. somewhere among the names is the one that should be {{adj}} and {{adj}} only.",
    "{{the noun}} introduces itself many times. consider letting some names recur — there is grace in echo.",
  ],
  stillness: [
    "no offering. the void has spoken, and it has said nothing. this too is a prophecy.",
    "an empty page is a kind of {{abstract}}. the augur honors it.",
    "you have brought silence. the augur leans closer.",
  ],
};

// closing verdicts — pulled by aspect bucket
export const VERDICTS = {
  bright: [
    "the work breathes. trust your hand for one more pass.",
    "send it; the augur sees no fire at the gate.",
    "this is the moment to step away. the work continues without you.",
    "if you ship this, future-you will recognize the author kindly.",
  ],
  cautious: [
    "you are nearly there. nearly is not yet there.",
    "one more reading. then sleep on it.",
    "before you push: name three things you would explain at the door.",
    "the work is honest. the work is also tired. so are you.",
  ],
  ominous: [
    "this is not the hour to ship.",
    "the augur counsels delay. the cost of waiting is less than the cost of certainty.",
    "the work is brave but the bones are not yet set.",
    "leave it. return tomorrow. ask it different questions.",
  ],
  void: [
    "begin. the augur waits with you.",
    "the page is not empty. it is full of every line you have not yet written.",
    "an offering, even imperfect, will be received.",
  ],
};

// omens — surfaced when specific patterns appear
export const OMENS = [
  {
    test: (m) => m.idiom.empty_catch > 0,
    kind: "shadow",
    text: "an <em>empty catch</em> stands by the door. it has caught silence for some time. it will catch louder things if asked.",
  },
  {
    test: (m) => m.idiom.todo >= 3,
    kind: "shadow",
    text: "the work carries <em>{{idiom.todo}} unfulfilled vows</em>. the oldest of these has begun to speak in its own voice.",
  },
  {
    test: (m) => m.idiom.console >= 5,
    kind: "shadow",
    text: "the work calls out to its watchers <em>{{idiom.console}}× over</em>. you intended to hush these. you remember intending.",
  },
  {
    test: (m) => m.depth >= 5,
    kind: "shadow",
    text: "<em>five levels deep</em> the augur reaches before finding the body. consider the door at the third floor.",
  },
  {
    test: (m) => m.idiom.magic_number >= 3,
    kind: "shadow",
    text: "constants without names cluster like coins in a fountain. <em>{{idiom.magic_number}} of them</em> wait to be christened.",
  },
  {
    test: (m) => m.aspects.tension > 0.7 && m.commentRatio < 0.04,
    kind: "shadow",
    text: "the work is <em>dense and quiet</em>. great forks, no marginalia. the augur warns: the next reader will not be you.",
  },
  {
    test: (m) => m.aspects.marginalia > 0.6,
    kind: "benign",
    text: "<em>the comments are abundant</em>. this is the work of a kind hand.",
  },
  {
    test: (m) => m.idiom.trycatch >= 3,
    kind: "benign",
    text: "<em>watchtowers stand at every gate</em>. you do not trust the wind. the augur approves.",
  },
  {
    test: (m) => m.idiom.null_check >= 4,
    kind: "benign",
    text: "you have spoken plainly with <em>the absence</em>. the augur counts {{idiom.null_check}} such conversations.",
  },
  {
    test: (m) => m.aspects.lexicalDiversity > 0.85 && m.idCount > 20,
    kind: "shadow",
    text: "<em>every name appears once</em>. either the vocabulary is large, or no idea has yet had a second chance.",
  },
  {
    test: (m) => m.aspects.longLines > 0.5,
    kind: "shadow",
    text: "<em>{{longLines} lines</em> run past the horizon. the page is not the territory.",
  },
  {
    test: (m) => m.idiom.recursion_hint >= 2 && m.depth >= 3,
    kind: "shadow",
    text: "the work <em>turns back upon itself</em>. confirm the floor. confirm the floor again.",
  },
  {
    test: (m) => m.empty,
    kind: "benign",
    text: "<em>nothing is offered.</em> the augur honors the empty hand.",
  },
];

// names of sigil aspects (the colored ring around the sigil)
export const ASPECT_NAMES = {
  weight: "of the Long Thread",
  tension: "of the Hinge",
  depth: "of the Long Descent",
  bloom: "of the Many Hands",
  marginalia: "of the Margin",
  speech: "of the Speaking Stone",
  void: "of the Open Door",
  wind: "of Rafters",
  shadow: "of the Postponed Hour",
  rune: "of Patterns",
  fork: "of the Forked Path",
  echo: "of the Mirror",
  numbers: "of Unsung Coin",
  defense: "of the Watchtower",
  entropy: "of Restlessness",
  operators: "of Friction",
  longLines: "of the Far Horizon",
  lexicalDiversity: "of First Names",
  stillness: "of the Empty Hand",
};

export const ASPECT_COLOR = {
  weight: "#d4af37",
  tension: "#c34a36",
  depth: "#6fa39a",
  bloom: "#c8a96e",
  marginalia: "#9bb4e6",
  speech: "#d4af37",
  void: "#7f7f9d",
  wind: "#aac8c4",
  shadow: "#c34a36",
  rune: "#b48ead",
  fork: "#d68a59",
  echo: "#6fa39a",
  numbers: "#c8a96e",
  defense: "#88a86f",
  entropy: "#d4af37",
  operators: "#c34a36",
  longLines: "#d4af37",
  lexicalDiversity: "#b48ead",
  stillness: "#7f7f9d",
};

// "the nth" — ordinal words
export const ORDINALS = [
  "first", "second", "third", "fourth", "fifth", "sixth",
  "seventh", "eighth", "ninth", "tenth",
];

// for the daily augury — bound to date+codex
export const DAILY_OPENERS = [
  "today the augur asks of you:",
  "this day, the lattice reveals:",
  "an augury for the date alone:",
  "the field, read at dawn, says:",
];

export const DAILY_LINES = [
  "you will write a line whose author you do not recognize tomorrow.",
  "the bug you suspect is not the bug. it has a sibling, two functions away.",
  "you will be tempted to optimize what is not yet slow. resist, gently.",
  "today is a reading day. ship nothing; learn everything.",
  "a name you wrote in haste will outlive its meaning. consider renaming it now.",
  "the test you almost wrote is the one the production needs. write it before lunch.",
  "the augur sees a small grace in your tooling. it will save you sixteen minutes this week.",
  "a refactor will arrive disguised as a feature. let it.",
  "you will be asked to estimate. do not lie, even by half.",
  "the silence in your codebase is louder than the noise.",
  "you will type the same thing into a search bar three times. that is the bug. it is in you.",
  "a comment you wrote two years ago will turn out to have been a love letter.",
];

// resonance phrases (when two augurings share an aspect)
export const RESONANCE_PHRASES = [
  "{{a}} and {{b}} hum the same note.",
  "the augur recognizes the hand. {{a}} shares blood with {{b}}.",
  "{{a}} answers {{b}}, though neither asked.",
  "this is the same well, drawn at a different hour.",
];

// secret words → modes (Easter eggs)
export const SECRET_WORDS = {
  delphi: "delphi-mode",
  tetragrammaton: "flare",
  ouroboros: "constellation-mode",
  pythia: "delphi-mode",
};
