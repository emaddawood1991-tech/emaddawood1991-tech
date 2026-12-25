#!/usr/bin/env python3
"""Windows+R Part 8 (repo ep59) audio: SFX scheduled from the same timeline/constants as the composition (Win+R key presses, typing, Enter / Ctrl+Shift+Enter, window open, highlights) + music -> audio/mix.wav (-15 LUFS)."""
import json, subprocess, shutil, os, math
E = '../episodes/59-windows-run-part8/'; FPS = 30; PAD = 60; TYP0 = 34; TYPE_FR = 2.2
tl = json.load(open('public/data/win8-timeline.json')); L = {l['id']: l for l in tl['lines']}
W = lambda f: round(f / FPS, 3); total = tl['frames'] / FPS; sfx = []
def add(n, f, g=0.3, **k): sfx.append({'name': n, 't': W(f), 'gain': g, **k})
CMD = {'c56': 'cmd /k powercfg /batteryreport', 'c57': 'cmd /k netstat -abno', 'c58': 'ms-settings:clipboard', 'c59': 'dccw', 'c60': 'ms-settings:appsfeatures'}
words = tl['words']
def cue(lid, w):
    m = [x for x in words if x['line'] == lid and w in x['w'].lower()]; return m[0]['s'] if m else L[lid]['sf'] + 30
CUES = {'c56': ['report', 'original', 'divide'], 'c57': ['connections', 'process', 'applications'], 'c58': ['settings', 'history', 'plus'], 'c59': ['dark', 'colors', 'cancel'], 'c60': ['installed', 'unfamiliar', 'remove']}
# hook: report zoom ticks, impact, keys
add('power', 2, 0.32); add('tick', 10, 0.3); add('tick', 22, 0.3); add('whoosh', 46, 0.2)
add('pop', 56, 0.3); add('click', 74, 0.35); add('click', 92, 0.35); add('chime', 106, 0.2)
for lid, cmd in CMD.items():
    s0 = L[lid]['sf'] - PAD; n = len(cmd); te = TYP0 + math.ceil(n * TYPE_FR); en = te + 8; op = te + 14
    add('whoosh', s0 + 2, 0.2); add('pop', s0 + 10, 0.34)               # number reveal
    add('click', s0 + 8, 0.38); add('click', s0 + 15, 0.38)               # Win, R key presses
    add('chime', s0 + 28, 0.16)                                          # Run dialog appears
    sfx.append({'name': 'type', 't': W(s0 + TYP0), 'dur': round(n * TYPE_FR / FPS, 2), 'cps': round(FPS / TYPE_FR, 1), 'gain': 0.26})
    if lid == 'c57':                                                     # Ctrl + Shift + Enter
        add('click', s0 + en - 4, 0.34); add('click', s0 + en - 1, 0.34); add('click', s0 + en + 2, 0.4); add('chime', s0 + en + 12, 0.18)
    else: add('click', s0 + en, 0.4)                                     # Enter
    add('pop', s0 + op, 0.3); add('sparkle', s0 + op + 6, 0.2)          # window opens
    for w in CUES[lid]: add('tick', cue(lid, w) - 4, 0.34)              # highlights follow narration
    add('pop', s0 + PAD + 40, 0.26)                                      # identity card
    if lid == 'c56': add('sparkle', cue(lid, 'divide') + 14, 0.24); add('pop', cue(lid, 'report') + 30, 0.28)
    if lid == 'c58': add('click', cue(lid, 'plus') - 2, 0.34); add('click', cue(lid, 'plus') + 4, 0.34); add('paper', cue(lid, 'plus') + 12, 0.2)
    if lid == 'c59': add('chime', cue(lid, 'cancel') + 12, 0.2)
    if lid == 'c60': add('click', cue(lid, 'remove') - 2, 0.3)
c = L['close']['sf']
for i in range(5): add('pop', c + 2 + 8 + i * 14, 0.28)
add('sparkle', cue('close', 'save') - 4, 0.28); add('chime', cue('close', 'follow') + 10, 0.22); add('sparkle', L['close']['ef'] + 8, 0.3)
sfx.sort(key=lambda x: x['t'])
cs = round(L['close']['sf'] / FPS, 2); c56s = round(L['c56']['sf'] / FPS, 2)
mus = [{'t0': 0, 't1': round(c56s - 2, 2), 'mood': 'hook'}, {'t0': round(c56s - 2, 2), 't1': round(L['c59']['sf'] / FPS, 2), 'mood': 'demo'}, {'t0': round(L['c59']['sf'] / FPS, 2), 't1': cs, 'mood': 'disc'}, {'t0': cs, 't1': round(total, 2), 'mood': 'result'}]
json.dump({'total': round(total, 3), 'music': mus, 'sfx': sfx}, open(E + 'episode.json', 'w'), indent=1)
subprocess.run(['python3', '../kit/py/build_audio.py', 'mix', E + 'episode.json'], check=True)
shutil.copy(E + 'audio/mix.wav', 'public/audio/win8-mix.wav')
print('audio ok', len(sfx), 'sfx')
