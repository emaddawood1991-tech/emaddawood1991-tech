#!/usr/bin/env python3
"""Ep50 audio: kit mix (stand-in voice + original music + quiet SFX synced to the same word cues the composition uses) + a very soft room tone -> -15 LUFS mix."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os
E = '../episodes/50-style2-seo-aeo-geo-aio-sxo/'; FPS = 30; SR = 48000
tl = json.load(open('public/data/ep50-timeline.json')); S = {s['id']: s for s in tl['scenes']}; total = tl['frames'] / FPS
norm = lambda s: ''.join(ch for ch in s.lower() if ch.isalnum())
def wf(line, word, nth=0):
    m = [w for w in tl['words'] if w['line'] == line and norm(w['w']) == norm(word)]; return (m[nth] if nth < len(m) else m[0])['s']
lw = lambda line, word, nth=0: wf(line, word, nth) - S[line]['start']
g = lambda line, loc: (S[line]['start'] + loc) / FPS          # scene-local frame -> seconds
sfx = []
def add(n, t, gain, **k): sfx.append({'name': n, 't': round(t, 3), 'gain': gain, **k})
# hook: five acronym pills dock into the HUD
t0 = wf('hook', 'five') - 6
for i in range(5): add('pop', (t0 + i * 14 + 40) / FPS, 0.32)
add('sparkle', (t0 + 4 * 14 + 48) / FPS, 0.28)
for sid in ['seo', 'aeo', 'geo', 'aio', 'sxo', 'end']: add('whoosh', S[sid]['start'] / FPS - 0.1, 0.2)
# SEO: diagram nodes, search typing + clicks, result cards, callouts
for i in range(3): add('pop', g('seo', 24 + i * 22 + 8), 0.26)
mid = lw('seo', 'Useful') - 14
add('type', g('seo', mid + 20), 0.28, dur=2.0, cps=10)
for i in range(3): add('tick', g('seo', mid + 66 + i * 12), 0.34)
for w in ['Useful', 'descriptive', 'relevant', 'technically']: add('pop', g('seo', lw('seo', w)), 0.3)
# AEO
add('pop', g('aeo', lw('aeo', 'Give') - 4), 0.3); add('tick', g('aeo', lw('aeo', 'headings') + 10), 0.34)
add('sparkle', g('aeo', lw('aeo', 'helpful')), 0.32); add('pop', g('aeo', lw('aeo', 'search') + 2), 0.28)
# GEO (Motion Canvas clip timing: cards 0.5-1.4 s, packets arrive 2.85 / 3.7 / 4.55 s, answer 5.35 s, citations ~5.9 s)
for k in range(3): add('pop', g('geo', 0) + 0.5 + k * 0.3 + 0.1, 0.22)
for t in (2.85, 3.7, 4.55): add('tick', g('geo', 0) + t, 0.36)
add('sparkle', g('geo', 0) + 5.6, 0.32); add('pop', g('geo', 0) + 5.95, 0.26); add('pop', g('geo', 0) + 6.15, 0.26)
# AIO
for w in ['business', 'details', 'consistent', 'information', 'accurate', 'website']: add('pop', g('aio', lw('aio', w) + 6), 0.26)
add('sparkle', g('aio', lw('aio', 'accurate') + 8), 0.3); add('tick', g('aio', lw('aio', 'systems')), 0.34); add('pop', g('aio', lw('aio', 'retrieve')), 0.26)
# SXO
for i, k in enumerate([16, 10, 30, 50]): add('tick', g('sxo', lw('sxo', 'discovers') - k + (0 if i == 0 else 26)), 0.3)
add('pop', g('sxo', lw('sxo', 'Make') - 20), 0.3); add('pop', g('sxo', lw('sxo', 'Make') - 12), 0.3)
for w in ['fast', 'mobile', 'accessible', 'navigate']: add('tick', g('sxo', lw('sxo', w) + 2), 0.34)
add('sparkle', g('sxo', lw('sxo', 'navigate') + 10), 0.3)
# END
for i in range(5): add('pop', g('end', 20 + i * 12 + 14), 0.26)
add('chime', g('end', 196), 0.4); add('sparkle', g('end', 226), 0.34)
sfx.sort(key=lambda d: d['t'])
json.dump({'total': round(total, 2), 'music': [{'t0': 0, 't1': 6.0, 'mood': 'hook'}, {'t0': 6.0, 't1': round(total - 8, 2), 'mood': 'demo'}, {'t0': round(total - 8, 2), 't1': round(total, 2), 'mood': 'result'}], 'sfx': sfx}, open(E + 'episode.json', 'w'))
subprocess.run(['python3', '../kit/py/build_audio.py', 'mix', E + 'episode.json'], check=True)
n = int(total * SR); rs = np.random.RandomState(50); t = np.arange(n) / SR
x = rs.randn(n); o = np.convolve(np.convolve(x, np.ones(120) / 120, 'same'), np.ones(60) / 60, 'same'); o = o / np.sqrt(np.mean(o ** 2))
amb = o * (0.8 + 0.2 * np.sin(2 * np.pi * t / 8.0)) * 0.009
sf.write(E + 'audio/ambience.wav', np.stack([amb, amb], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', E + 'audio/mix.wav', '-i', E + 'audio/ambience.wav', '-filter_complex', '[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '48000', E + 'audio/mix_amb.wav'], check=True)
os.makedirs('public/audio', exist_ok=True); shutil.copy(E + 'audio/mix_amb.wav', 'public/audio/ep50-mix.wav')
print('audio ok', round(total, 1), 's', len(sfx), 'sfx')
