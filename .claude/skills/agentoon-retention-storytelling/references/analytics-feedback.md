# Audience analytics feedback loop (only with real numbers supplied by the owner)
Never invent or estimate metrics. When the owner provides Instagram/TikTok analytics for a video:
1. Append an entry to `agentoon-video/docs/ANALYTICS-LEDGER.md` using the template below (copy exactly; leave unknown fields as "not provided").
2. Compare only with videos of similar duration (+/- 20 %) and subject type.
3. Map each drop-off to a scene in that episode's `data/retention-map.json` (which hook/re-hook/visual was on screen).
4. Write evidence-based recommendations: what held attention, what lost it, one change to test next. Label them hypotheses; a single video is weak evidence, three or more comparable videos are stronger. Never claim a formula guarantees virality.
5. Feed confirmed findings back into `hook-library.md` (pattern, evidence, date), the next episode's PLAN.md and the retention-map defaults.

## Ledger entry template
```
### EP<NN> <title> (<style>, <duration> s, published <date or not provided>)
Hook used: <pattern + first line>   Re-hooks: <timestamps + types>   Payoff at: <s>   CTA: <type>
Metrics (copy from the platform; "not provided" if missing): reach, plays, avg watch time, retention at 3 s / 10 s / 50 %, completion rate, replays, saves, shares, comments, followers gained
Drop-off points: <timestamp -> scene -> what was on screen>
Comparable videos (similar length and subject): <ids>
What held attention (evidence): ...
What lost attention (evidence): ...
Recommendation (hypothesis, confidence low/medium/high): ...
Next test: <one change>
```
