# Music and sea sounds for 《雾里的歌》, all made here in code (no samples, nothing downloaded).
#   python3 universe/films/fog-song.music.py   ->  out/fog-song-music.wav  (48 kHz stereo, the film's length)
# Reads the film (scene starts, effect beats) and out/fog-song-lines.json (when the song is sung), so run
# `node tools/zenvoice.mjs fog-song` first and run it again afterwards: it mixes this file under the voices.
#
# While she sings there is no pitched music at all: the TTS singer keeps no fixed key, and any chord under her would
# clash. The song gets the sea and a soft shimmer; the music-box tune plays between the song lines.
import json, subprocess, wave
import numpy as np

SR = 48000
FILM = 'fog-song'
info = json.loads(subprocess.run(['node', '-e', f"""import('./universe/films/{FILM}.mjs').then((m) => {{
  let a = 0; const scenes = [], fx = [];
  for (const s of m.film.scenes) {{
    scenes.push({{ place: s.place, start: a, end: a + s.duration }});
    for (const b of s.beats) if (['sparkle', 'bubbles', 'vanish', 'go'].includes(b.do)) fx.push({{ do: b.do, at: a + b.t, for: b.for ?? b.dur ?? 1, who: b.who ?? null, to: b.to ?? null, steady: !!b.steady }});
    a += s.duration;
  }}
  console.log(JSON.stringify({{ total: a, scenes, fx }})); }})"""], capture_output=True, text=True, check=True).stdout)
lines = json.load(open(f'out/{FILM}-lines.json'))['lines']
TOTAL = info['total']
S = [s['start'] for s in info['scenes']] + [TOTAL]
songs = [(l['at'], l['at'] + l['dur']) for l in lines if l['kind'] == 'sing']
rng = np.random.default_rng(7)
N = int(TOTAL * SR)
music = np.zeros(N)       # pitched music (mono, widened at the end)
sea = np.zeros((N, 2))    # ambience and effects (stereo)

def hz(n): return 440.0 * 2 ** ((n - 69) / 12)
def put(buf, sig, at):
    i = int(at * SR)
    if i >= len(buf) or i + len(sig) <= 0: return
    a = max(0, -i); j = min(len(buf), i + len(sig))
    buf[max(i, 0):j] += sig[a:a + j - max(i, 0)]
def ramp(n, a, b): return np.linspace(a, b, n)
def lowpass(x, cut, order=1.0):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / cut) ** (2 * order)), len(x))
def bandpass(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * (f > lo) * (f < hi) * 1.0, len(x))

# ---- instruments ----
def bell(f, dur, amp):               # music box: bright, quick decay
    t = np.arange(int(dur * SR)) / SR
    env = np.exp(-t * 3.4) * np.minimum(1, t * 500)
    return amp * env * (np.sin(2 * np.pi * f * t) + 0.32 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 5) + 0.1 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 9))
def harp(f, dur, amp):               # plucked, warmer than the bell
    t = np.arange(int(dur * SR)) / SR
    env = np.exp(-t * 2.2) * np.minimum(1, t * 300)
    return amp * env * (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3) + 0.2 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 6))
def pad(f, dur, amp, fade=0.8):      # soft sustained chord tone
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(1, t / fade) * np.minimum(1, (dur - t) / fade)
    vib = 1 + 0.003 * np.sin(2 * np.pi * 4.5 * t)
    return amp * env * (np.sin(2 * np.pi * f * vib * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t))
def ship_bell(dur=4.0, amp=0.16):    # a ship's bell in the fog: inharmonic partials, long ring
    t = np.arange(int(dur * SR)) / SR
    parts = [(1.0, 1.0, 0.7), (2.76, 0.5, 1.6), (5.4, 0.3, 3), (8.9, 0.15, 5)]
    return amp * sum(a * np.exp(-t * d) * np.sin(2 * np.pi * 392 * r * t) for r, a, d in parts) * np.minimum(1, t * 800)

C, Am, F, G, Em, Dm = [60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59], [50, 53, 57]
TUNE = [[76, None, 74], [72, None, 67], [69, 72, 74], [72, None, None], [76, None, 79], [77, 76, 74], [72, 74, 71], [72, None, None]]

def waltz(t0, t1, bpm=96, chords=(C, Am, F, G), tune=True, amp=1.0, voice=bell, lead_in=0, buf=None):
    buf = music if buf is None else buf
    beat = 60 / bpm; bar = 3 * beat; k = 0; t = t0
    while t + bar * 0.5 < t1:
        ch = chords[k % len(chords)]
        put(buf, pad(hz(ch[0] - 24), bar + 0.4, 0.035 * amp), t)
        for i, n in enumerate(ch): put(buf, voice(hz(n), 1.6, 0.06 * amp), t + i * beat)
        if tune and k >= lead_in:
            for i, n in enumerate(TUNE[(k - lead_in) % len(TUNE)]):
                if n: put(buf, voice(hz(n), 2.2, 0.1 * amp), t + i * beat)
        k += 1; t += bar
    return t

# ---- the score, scene by scene ----
s1, s2, s3, s4, s5 = S[:5]
song1, song2, song3 = songs
# 1 garden: three bars of the tune under the title, gone before she sings; the waltz again after the song
seg = np.zeros(N)
waltz(s1 + 0.2, song1[0] - 0.2, bpm=104, chords=(C, F, G, C), lead_in=0, buf=seg)
i0, i1 = int((song1[0] - 1.2) * SR), int(song1[0] * SR)
seg[i0:i1] *= ramp(i1 - i0, 1, 0); seg[i1:] = 0
music += seg
waltz(song1[1] + 0.6, s2 - 0.3, bpm=96, chords=(C, Am, F, G), amp=0.9, voice=harp, lead_in=1)
# 2 fog: a low drone in A minor that swells and falls, the ship's bell twice
for f, a in [(45, 0.07), (52, 0.05), (57, 0.03)]:
    put(music, pad(hz(f), (song2[0] - 0.3) - s2, a, fade=2.5), s2)
put(music, ship_bell(), s2 + 3.0); put(music, ship_bell(amp=0.11), s2 + 9.2)
# 3 her song, then hope: rising arpeggios while the ship turns, brightening into C as the fog lifts
t = song2[1] + 0.3
steps = [(Am, 0), (F, 0), (G, 0), (C, 12), (F, 12), (G, 12), (C, 12)]
beat = 0.42
for k, (ch, up) in enumerate(steps):
    if t > s4 - 1: break
    amp = 0.6 + 0.07 * k
    put(music, pad(hz(ch[0] - 12 + up // 2), beat * 6 + 0.6, 0.03 * amp), t)
    for i, n in enumerate(ch + [ch[0] + 12, ch[1] + 12, ch[2] + 12]):
        put(music, harp(hz(n + up), 1.8, 0.06 * amp), t + i * beat)
    t += beat * 6
put(music, pad(hz(48), s4 - t + 0.5, 0.04, fade=1.2), t)        # held C under the last caption
for n in C + [72]: put(music, bell(hz(n + 12), 2.5, 0.05), t)
# 4 dawn on the shore: a light, quicker waltz
waltz(s4 + 0.2, s5 - 0.4, bpm=112, chords=(C, G, Am, F), amp=0.85, lead_in=1)
# 5 the song again, then the tune's last phrase and a final chord
t = song3[1] + 0.4
beat = 60 / 92
for i, n in enumerate([76, 74, 72, 74, 76, 79, 72]):
    put(music, bell(hz(n), 2.4, 0.1), t + i * beat * (1.5 if i == 6 else 1))
end = t + 6 * beat * 1.0 + beat * 1.5
for n in [48, 55, 60, 64, 67, 72]: put(music, harp(hz(n), TOTAL - end + 0.5, 0.05), end + (n - 48) * 0.012)

# never any music under the singing: a one-second fade either side
gate = np.ones(N)
for a, b in songs:
    ia, ib = int((a - 0.25) * SR), int((b + 0.15) * SR)
    gate[max(0, ia - SR):ia] = np.minimum(gate[max(0, ia - SR):ia], ramp(ia - max(0, ia - SR), 1, 0))
    gate[ia:ib] = 0
    gate[ib:ib + SR] = np.minimum(gate[ib:ib + SR], ramp(min(SR, N - ib), 0, 1))
music *= gate

# ---- sea and effects ----
noise = rng.standard_normal(N)
under = lowpass(noise, 260, 2) * 0.5                     # underwater: a dark, steady hush
waves_ = lowpass(noise, 900, 1.5)                         # surface swells
wind = bandpass(rng.standard_normal(N), 300, 1800) * 0.5  # fog wind
t_all = np.arange(N) / SR
swell = 0.55 + 0.45 * np.sin(2 * np.pi * t_all / 6.5) ** 2
gust = 0.4 + 0.6 * (0.5 + 0.5 * np.sin(2 * np.pi * t_all / 9.0 + 1.0))
for k, sc in enumerate(info['scenes']):
    a, b = int(sc['start'] * SR), int(sc['end'] * SR)
    w = np.minimum(1, np.minimum(np.arange(b - a), np.arange(b - a)[::-1]) / (0.4 * SR))
    if sc['place'] == 'seabed-garden': amb = under[a:b] * 0.35
    elif sc['place'] == 'foggy-sea': amb = waves_[a:b] * swell[a:b] * 0.32 + wind[a:b] * gust[a:b] * (0.12 if k == 1 else 0.07)
    else: amb = waves_[a:b] * swell[a:b] * 0.26
    sea[a:b, 0] += amb * w; sea[a:b, 1] += np.roll(amb, 300) * w

def blip(f0, dur=0.07, amp=0.08):     # one bubble: a short rising chirp
    t = np.arange(int(dur * SR)) / SR
    return amp * np.sin(2 * np.pi * (f0 * t + f0 * 2.5 * t * t / dur)) * np.exp(-t * 40) * np.minimum(1, t * 2000)
def bubbles(at, dur, n):
    for _ in range(n):
        x = blip(rng.uniform(500, 1400), amp=rng.uniform(0.03, 0.07)); pan = rng.uniform(0.2, 0.8)
        tt = at + rng.uniform(0, dur)
        put(sea[:, 0], x * (1 - pan), tt); put(sea[:, 1], x * pan, tt)
def splash(at, amp=0.25):
    d = int(0.9 * SR); t = np.arange(d) / SR
    x = bandpass(rng.standard_normal(d), 400, 6000) * np.exp(-t * 5) * np.minimum(1, t * 60) * amp
    put(sea[:, 0], x, at); put(sea[:, 1], np.roll(x, 200), at)
def shimmer(at, dur, amp=0.05):        # magic glitter: high, unpitched, twinkling
    d = int(dur * SR); t = np.arange(d) / SR
    x = bandpass(rng.standard_normal(d), 5500, 12000)
    tw = (rng.random(d) < 0.0009).astype(float); tw = np.convolve(tw, np.exp(-np.arange(int(0.05 * SR)) / (0.012 * SR)), 'same')
    env = np.minimum(1, t / 0.5) * np.minimum(1, (dur - t) / 0.8)
    y = x * (0.25 + 2.5 * tw) * env * amp
    put(sea[:, 0], y, at); put(sea[:, 1], np.roll(y, 480), at)

for e in info['fx']:
    if e['do'] == 'bubbles': bubbles(e['at'], e['for'], int(10 * e['for']))
    if e['do'] == 'sparkle' and e['steady']: shimmer(e['at'], min(e['for'], 9), 0.045)
    if e['do'] == 'vanish': splash(e['at'] - 0.1, 0.2)
    if e['do'] == 'go' and e['to'] == 'surface': splash(e['at'] + 1.9, 0.22)

# ---- out ----
d = int(0.014 * SR)
mus = np.stack([music, np.concatenate([np.zeros(d), music[:-d]])], 1)
mix = mus / max(1e-9, np.max(np.abs(mus))) * 0.42 + sea * 0.9
mix[: int(0.6 * SR)] *= ramp(int(0.6 * SR), 0, 1)[:, None]
mix[-int(2.0 * SR):] *= ramp(int(2.0 * SR), 1, 0)[:, None]
peak = np.max(np.abs(mix))
if peak > 0.95: mix *= 0.95 / peak
with wave.open(f'out/{FILM}-music.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print(f'out/{FILM}-music.wav', round(TOTAL, 1), 's; quiet under', ', '.join(f'{a:.1f}-{b:.1f}' for a, b in songs))
