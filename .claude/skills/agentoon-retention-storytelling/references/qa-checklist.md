# Retention QA checklist (run on the rendered MP4; fix before delivery, do not just report)
Score each item PASS / FAIL with the timestamp; write the result into `data/QC-REPORT.md` (the `/agentoon-qc` report).

**Hook & value**
- [ ] First frame carries the subject; narration starts within 1 s; no logo or greeting first
- [ ] Hook promise is clear within 3 s and is paid off in the PAYOFF
- [ ] A second reason to stay (BOOST) appears by 10 s
- [ ] First piece of real value arrives by about 30 s (earlier for short videos)
**Rhythm**
- [ ] A new, story-advancing reason to continue about every 5-8 s (list the timestamps)
- [ ] A visual change every 2-4 s; no static hold over about 3 s (motion-profile.sh)
- [ ] No re-hook that is only a transition; no section the retention map marked BORING remains
- [ ] Narration 155-170 wpm speaking pace, no silent gap over about 1 s
**Visuals**
- [ ] Every important concept has a meaningful visual; no decorative filler
- [ ] Charts/counters settle on the exact source values; labels present for anything simulated/recreated
- [ ] Real software/command/source shown where the subject is technical; finance dates and projections labelled
- [ ] Text readable at 360 px width, inside safe areas, subtitles clear of graphics
**Robot / characters**
- [ ] Robot reacts, points, demonstrates, celebrates; never idle for long; never covers content
- [ ] Robot legs visible in every shot with the robot (permanent rule); natural hands, accurate lip-sync
**Audio**
- [ ] Voice dominant; music/SFX below; SFX synced to events; -15 LUFS, TP <= -1 dBTP
**Ending**
- [ ] PAYOFF delivered before the CTA; one natural CTA; signature ending short and branded
**Honesty**
- [ ] No fabricated statistics, terminal output, results, rankings or analytics; guaranteed-outcome language absent
