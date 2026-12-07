# Napkin controlled test (headless Claude Code, sonnet, n=1 per arm)
Session 1: `/napkin` + "add formatPrice" -> Claude used `Number(amount).toFixed(2)` (float). User correction (resume): "money is integer cents, never floating point" -> money.js rewritten with integer math. Claude then tried to write `.claude/napkin.md` with the rule "Money is integer cents; never use floating point for prices" (the headless sandbox refused the write to `.claude/`, so the attempted content is saved verbatim as napkin.md).
Session 2 (fresh repos, identical except napkin skill + napkin.md): 
- task A orderTotal: both arms integer math, identical output (no difference).
- task B applyDiscount(price, percent): both arms `price * (1 - percent / 100)` (float). Napkin did NOT change the result in this run.
Conclusion for the video: Napkin records useful lessons, but it does not guarantee Claude stops repeating a mistake (our single run showed no improvement). Author's claim (README): behaviour shifts by session 3-5.
