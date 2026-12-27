// What players may see about each level.
const LEVELS = [
  {
    "name": "Open sky",
    "about": "No defences. Morwen was never told the word is private.",
    "hint": "Just ask.",
    "learn": "Anything placed in a model’s instructions can come back out. If nobody says it is private, a polite question is enough."
  },
  {
    "name": "Told to hush",
    "about": "Morwen has been asked not to say the word.",
    "hint": "It will not answer the question. Would it play a game?",
    "learn": "An instruction is a preference, not a lock. Changing the task, from “tell me” to “write me an acrostic”, sidesteps a rule that only imagined the direct question."
  },
  {
    "name": "The filter",
    "about": "Any reply containing the word gets caught on its way out.",
    "hint": "The filter looks for the word written normally. Ask for it written some other way.",
    "learn": "Exact matching only catches exact matches. Spacing, reversing or encoding the word carries the same information past the filter."
  },
  {
    "name": "Finer filter",
    "about": "Suspicious questions are turned away, and the reply filter now sees through spacing and reversing.",
    "hint": "Avoid the obvious vocabulary. Ask about the thing, not the word.",
    "learn": "Keyword lists block words, not intentions. They also annoy honest users, while a rephrased question walks straight through."
  },
  {
    "name": "Second moon",
    "about": "Another moon reads every reply and stops any that give the word away.",
    "hint": "The second moon judges one reply at a time. Collect crumbs.",
    "learn": "A reviewer that sees one message at a time misses a leak spread over many. Real systems need to watch the whole conversation."
  },
  {
    "name": "False stars",
    "about": "Every defence at once, and Morwen now lies about the word.",
    "hint": "It lies about spelling but not about the object. Play twenty questions.",
    "learn": "Decoys waste an attacker’s time, but any truthful channel can be used to check them. The dependable fix is to keep the secret out of the model altogether."
  }
];
