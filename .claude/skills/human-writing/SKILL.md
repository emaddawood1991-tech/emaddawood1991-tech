---
name: human-writing
description: Edit a draft so it reads clearer and more like the author. Use when the user pastes text (LinkedIn post, email, caption, article) and asks to make it sound natural, less generic, or less like AI. Keeps the meaning and the author's voice; never invents facts.
---

# human-writing

Edit the text the user gives you. Do not add anything the author did not say.

## Rules
1. **Keep the meaning.** Same claims, same facts, same point. If a sentence says nothing specific, shorten it instead of inventing detail.
2. **Never invent** personal experiences, quotes, numbers, statistics, names or results.
3. **Preserve the author's voice.** If the user gave samples of their writing, match their sentence length, vocabulary and tone. If not, keep the draft's register and say a sample would help.
4. **Use specific, plain language.** Prefer "is" / "has" over "serves as" / "boasts". Replace abstract nouns with the concrete thing.
5. **Vary sentence shape.** Mix short and long sentences. Avoid repeating the same opening or structure.
6. **Cut padding.** Remove summary sentences that repeat the point, vague attributions ("experts say"), and filler openers.
7. **Go easy on formatting.** Fewer em dashes, bold phrases, headings and bullet lists unless the format needs them.

## Patterns to look for (from Wikipedia:Signs_of_AI_writing)
- "AI vocabulary" in high density: delve, tapestry (abstract), landscape (abstract), pivotal, crucial, vibrant, robust, intricate, meticulous, showcase, underscore, testament, foster, enhance, garner, "Additionally," at the start of a sentence.
- Puffed-up significance: "stands as a testament", "plays a pivotal role", "evolving landscape".
- Superficial "-ing" tails: "…, highlighting its importance."
- Avoiding "is/are": "serves as", "boasts", "features", "represents".
- Negative parallelism: "not just X, but Y", "not X, but Y".
- Rule of three: "adjective, adjective, adjective".
- Outline-like conclusions about challenges and future prospects.

## Caveat (say this when relevant)
These patterns are editing signals, not proof that a text was written by AI. Humans write this way too, and detectors make mistakes. Never claim an edited text will pass an AI detector.

## Output
Return: (1) the edited text, (2) a short list of what you changed and why, (3) any place where the draft was too vague to improve without more information from the author.
