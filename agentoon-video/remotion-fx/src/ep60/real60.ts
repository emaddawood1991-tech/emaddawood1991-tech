/* VERBATIM captures made in this project on 2026-12-26 (see episodes/60-style1-opus-56-budget/data/real/). */
export const MODEL_PICKER = {
 "version": "v2.1.358",
 "title": "Select model",
 "sub": "Your pick is the default for new sessions. For other models, use --model.",
 "options": [
  {
   "n": "1",
   "name": "Default (recommended)",
   "desc": "Sonnet 5.6 · Most efficient for simpler tasks"
  },
  {
   "n": "2",
   "name": "Opus 5.6",
   "desc": "For complex work and everyday tasks"
  },
  {
   "n": "3",
   "name": "Sonnet 5.6",
   "desc": "Most efficient for simpler tasks"
  },
  {
   "n": "4",
   "name": "Fable 5.2",
   "desc": "For your toughest challenges"
  },
  {
   "n": "5",
   "name": "Haiku 5.5",
   "desc": "Fastest for quick answers"
  },
  {
   "n": "6",
   "name": "Opus 4.5 ✔",
   "desc": "Newer version available · select Opus for Opus 5.6"
  }
 ],
 "footer": "↑/↓ to navigate · s to use this session only · enter to save · esc to cancel"
} as const;
export const OPUS_OUT: { title: string; hook: string }[] = [
 {
  "title": "The \"Ask Me First\" Trick",
  "hook": "Your AI answers are generic because you're doing all the guessing. Make it interview you instead."
 },
 {
  "title": "Catch the AI Making a Mistake",
  "hook": "This AI summary looks perfect. One line may be completely wrong. Here's how to check in 60 seconds."
 },
 {
  "title": "From Messy Notes to a Clear Plan",
  "hook": "Don't tidy your notes. Give AI the mess."
 }
];
export const PROMPT = "Create three original beginner-friendly AI tutorial ideas. Include a hook, one practical demonstration and a short caption for each. Do not publish anything.";
