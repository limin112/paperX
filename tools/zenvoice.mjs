// Voices a film with ZenMux (Gemini TTS) instead of the Mac's voices, and can sing.
//   node tools/zenvoice.mjs <film id> [--check]
//     -> out/<id>-speech.wav          every line on one track at the film's own times
//        out/<id>-lines.json          each line: when, how long, who, kind (say / sing / hum / caption), for the music
//        universe/films/<id>.voice.json   how long each shown line really takes (the player keeps it on screen)
//        out/<id>-voice.wav           the track film.mjs puts under the picture: speech, plus out/<id>-music.wav if it
//                                     exists (quieter while anyone speaks)
// The film says who speaks with which voice:  voices: { narrator: { zen: 'Achernar' }, mer: { zen: 'Aoede', style } }
// A beat with `sing: true` is sung (its ♪ marks are not read); a beat with `hum: '嗯——'` is heard but not shown.
// A song of several lines is better sung in one go (same tune, same voice) and cut at its pauses:
//   songs: { lullaby: { voice: 'Aoede', lines: ['海浪摇呀摇，珊瑚轻轻笑', '雾里别害怕，跟着歌回家'] } }
//   beat:  { t, who: 'mer', say: '♪ 海浪摇呀摇，珊瑚轻轻笑 ♪', sing: 'lullaby', line: 0 }
// Lines are kept in out/zenvoice/<id>/ by voice + text + instructions, so running again only makes what changed.
// --check has an audio model write down what it hears in each new line, to catch misread words.
// Needs ZENMUX_API_KEY.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// fetch() ignores http_proxy unless Node is told to use it: run again with NODE_USE_ENV_PROXY=1 when a proxy is set
if ((process.env.https_proxy || process.env.HTTPS_PROXY) && !process.env.NODE_USE_ENV_PROXY) {
  try { execFileSync(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1' } }); process.exit(0); }
  catch (e) { process.exit(e.status ?? 1); }
}

const id = process.argv[2];
const check = process.argv.includes('--check');
if (!id) { console.error('usage: node tools/zenvoice.mjs <film id> [--check]'); process.exit(1); }
const KEY = process.env.ZENMUX_API_KEY;
if (!KEY) { console.error('ZENMUX_API_KEY is not set'); process.exit(1); }
const MODEL = 'google/gemini-3.8-flash-tts';
const { film } = await import(`../universe/films/${id}.mjs`);

// How each kind of line is asked for. Spoken lines and hums send these as `instructions` next to the plain words.
// Gemini sings far more often when the direction is written in front of the lyrics instead, but then it also reads
// the direction out first; so a sung take is cut after its first long pause and only the singing is kept (cutSong).
const HOW = {
  caption: 'You are the narrator of a gentle animated fairy tale for children, speaking Mandarin Chinese. Warm, clear, calm storyteller voice, natural pace, no exaggeration.',
  say: 'You are voicing a character in a gentle animated fairy tale, speaking Mandarin Chinese. Speak naturally and with feeling, at a natural pace.',
  sing: 'Sing the following Chinese lyrics as a gentle, slow lullaby with a clear, simple, memorable melody, like a young girl singing softly under the sea. Hold the long vowels. Do not speak or recite: sing every word on pitch.',
  hum: 'Hum softly with closed lips: one low, long, warm note, rising a little and falling again, like a whale humming under the sea. No words at all.',
};
const asked = (kind, extra) => [HOW[kind], extra].filter(Boolean).join(' ');
const sungInText = (l) => l.kind === 'sing' && MODEL.startsWith('google/');
const inputFor = (l) => (sungInText(l) ? `${l.instructions} Sing only the lyrics:\n${l.spoken}` : l.spoken);
const voiceOf = (who) => film.voices?.[who] ?? film.voices?.narrator ?? { zen: 'Achernar' };

// every line, in film time
const lines = [];
let start = 0;
film.scenes.forEach((scene, si) => {
  for (const b of scene.beats ?? []) {
    const kind = b.caption ? 'caption' : b.hum ? 'hum' : b.say ? (b.sing ? 'sing' : 'say') : null;
    if (!kind) continue;
    const who = kind === 'caption' ? 'narrator' : b.who;
    const v = voiceOf(who);
    const text = b.caption ?? b.hum ?? b.say;
    const spoken = text.replace(/[♪“”"]/g, '').trim();
    const instructions = asked(kind, [kind === 'say' || kind === 'caption' ? v.style : null, b.tone].filter(Boolean).join(' '));
    const song = typeof b.sing === 'string' ? { name: b.sing, line: b.line ?? 0 } : null;
    lines.push({ scene: si, t: b.t, at: start + b.t + 0.12, who, kind, text, spoken, voice: song ? film.songs[song.name].voice ?? v.zen : v.zen, instructions, song });
  }
  start += scene.duration;
});
lines.sort((a, b) => a.at - b.at);

const dir = `out/zenvoice/${id}`;
mkdirSync(dir, { recursive: true });
const seconds = (f) => Number(execFileSync('afinfo', [f]).toString().match(/estimated duration: ([\d.]+)/)[1]);

const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
// ZenMux now and then answers 5xx: try again a few times before giving up
async function post(url, body) {
  for (let k = 0; ; k++) {
    const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.ok || r.status < 500 || k >= 3) return r;
    await sleep(2000 * (k + 1));
  }
}

async function speak(l, raw) {
  const r = await post('https://zenmux.ai/api/v1/audio/speech', { model: MODEL, input: inputFor(l), voice: l.voice, response_format: 'pcm', ...(sungInText(l) ? {} : { instructions: l.instructions }) });
  if (!r.ok) throw new Error(`ZenMux ${r.status}: ${(await r.text()).slice(0, 300)}`);
  let buf = Buffer.from(await r.arrayBuffer());
  if ((r.headers.get('content-type') ?? '').includes('json')) buf = Buffer.from(JSON.parse(buf.toString()).audio, 'base64');
  if (buf.subarray(0, 4).toString() === 'RIFF') { writeFileSync(raw, buf); return; }   // a whole wav already
  const head = Buffer.alloc(44);                                                         // raw 24 kHz 16-bit mono
  head.write('RIFF', 0); head.writeUInt32LE(36 + buf.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22); head.writeUInt32LE(24000, 24); head.writeUInt32LE(48000, 28);
  head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(buf.length, 40);
  writeFileSync(raw, Buffer.concat([head, buf]));
}

const ASK = '逐字写出这段音频的内容（没有字就写“无字”），再用一句话说：是说、唱还是哼，声音像谁，自然不自然。格式：文字｜描述';
const ASK_SUNG = '这段音频是在唱歌还是在说话？1）逐字写出内容；2）是“唱”（有稳定音高、旋律、拖长音）还是“念”；3）一句话描述；4）“像唱歌”的程度 1-10 分。格式：文字｜唱/念｜描述｜分数';
async function hear(file, question = ASK) {
  const wav = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', '16000', '-f', 'wav', '-'], { maxBuffer: 1 << 28 });
  const r = await post('https://zenmux.ai/api/v1/chat/completions', { model: 'google/gemini-3.8-flash', messages: [{ role: 'user', content: [
    { type: 'text', text: question }, { type: 'input_audio', input_audio: { data: wav.toString('base64'), format: 'wav' } }] }] });
  return r.ok ? (await r.json()).choices[0].message.content.trim() : `(listen failed ${r.status})`;
}
// Gemini's takes clip now and then: repair the clipped peaks, take the hiss off the top, leave headroom, and soften
// both ends of every line so nothing clicks where it starts or stops
const trim = (raw, out) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af',
  'adeclip,lowpass=f=9000,volume=0.5,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,afade=t=in:d=0.02,areverse,afade=t=in:d=0.06,areverse',
  '-ar', '48000', '-ac', '2', out]);

// quiet stretches of a file, neighbours that touch merged into one: [{ a, b }] in seconds
function pauses(file, minimum = 0.2) {
  const det = execFileSync('sh', ['-c', `ffmpeg -v info -i "${file}" -af silencedetect=noise=-38dB:d=${minimum} -f null - 2>&1 || true`]).toString();
  const starts = [...det.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]), ends = [...det.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  const length = seconds(file), out = [];
  starts.forEach((a, i) => { const b = ends[i] ?? length; if (out.length && a - out.at(-1).b < 0.08) out.at(-1).b = b; else out.push({ a, b }); });
  return out;
}
// a sung take that began with the direction read aloud: keep what follows the longest pause in its first two thirds
function cutSong(take, out) {
  const length = seconds(take), lead = pauses(take, 0.3).filter((g) => g.a > 3 && g.b < length * 0.67).sort((x, y) => (y.b - y.a) - (x.b - x.a))[0];
  if (!lead) { execFileSync('cp', [take, out]); return; }
  const raw = out.replace('.wav', '-cut.wav');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', take, '-ss', String(lead.b - 0.05), raw]);
  trim(raw, out);
}
// a take is good when the listener hears singing, every lyric and no English
function judge(said, text) {
  const words = said.split('｜')[0] ?? '', score = Number((said.match(/(\d+(?:\.\d+)?)\s*分?\s*$/) ?? [])[1] ?? 0);
  const sung = /｜\s*唱\s*｜/.test(said), english = /[A-Za-z]{3,}/.test(words);
  const han = (x) => x.replace(/[^\u4e00-\u9fff]/g, ''), want = han(text), got = han(words);
  const hit = [...want].filter((c) => got.includes(c)).length / Math.max(1, want.length);
  return { ok: sung && !english && score >= 8 && hit >= 0.8, rank: (sung ? 10 : 0) + score + hit * 5 - (english ? 20 : 0) };
}

// whole songs: the best of a few takes, cut into its lines at the longest pauses
const songParts = {};
for (const [name, song] of Object.entries(film.songs ?? {})) {
  const voice = song.voice ?? 'Aoede', text = song.lines.join('；') + '。';
  const key = createHash('sha1').update([MODEL, voice, text, asked('sing'), 'v4'].join('|')).digest('hex').slice(0, 12);
  const parts = song.lines.map((_, i) => `${dir}/song-${name}-${key}-${i}.wav`);
  songParts[name] = parts;
  if (parts.every((f) => existsSync(f))) continue;
  let best = null;
  for (let k = 0; k < 6; k++) {
    const raw = `${dir}/song-${name}-${key}-try${k}-raw.wav`, take = `${dir}/song-${name}-${key}-try${k}.wav`;
    const whole = `${dir}/song-${name}-${key}-try${k}-whole.wav`;
    await speak({ spoken: text, voice, kind: 'sing', instructions: asked('sing') }, raw); trim(raw, whole); cutSong(whole, take);
    const said = await hear(take, ASK_SUNG), j = judge(said, text);
    console.log(`song ${name} try ${k + 1} (${seconds(take).toFixed(1)} s): ${said}`);
    if (!best || j.rank > best.rank) best = { take, said, rank: j.rank };
    if (j.ok) break;
  }
  // the n-1 longest pauses inside the take are where the lines meet
  const length = seconds(best.take);
  const gaps = pauses(best.take).filter((g) => g.a > 0.3 && g.b < length - 0.3).sort((x, y) => (y.b - y.a) - (x.b - x.a));
  if (gaps.length < song.lines.length - 1) throw new Error(`song ${name}: found ${gaps.length} pauses for ${song.lines.length} lines in ${best.take}`);
  const cuts = gaps.slice(0, song.lines.length - 1).map((g) => (g.a + g.b) / 2).sort((x, y) => x - y);
  const edges = [0, ...cuts, length];
  parts.forEach((f, i) => {
    const raw = f.replace('.wav', '-raw.wav');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', best.take, '-ss', String(edges[i]), '-to', String(edges[i + 1]), raw]);
    trim(raw, f);
  });
  console.log(`song ${name}: kept ${best.take.split('/').pop()} (${best.said.split('｜').slice(1, 2)}), cut at ${cuts.map((c) => c.toFixed(2)).join(', ')} s`);
}

for (const [i, l] of lines.entries()) {
  if (l.song) {
    l.file = songParts[l.song.name][l.song.line];
    l.dur = Math.round(seconds(l.file) * 100) / 100;
    console.log(`${l.at.toFixed(1).padStart(5)}  ${l.kind.padEnd(7)} ${l.who.padEnd(8)} ${l.voice.padEnd(9)} ${l.dur.toFixed(2)} s  ${l.text}  (song ${l.song.name}, line ${l.song.line + 1})`);
    continue;
  }
  const key = createHash('sha1').update([MODEL, l.voice, l.spoken, l.instructions, 'v4'].join('|')).digest('hex').slice(0, 12);
  l.file = `${dir}/${key}.wav`;
  const fresh = !existsSync(l.file);
  let heard = '';
  if (fresh && l.kind === 'sing') {
    // the model does not always sing: take up to five tries, keep the one that sounds most like singing
    let best = null;
    for (let k = 0; k < 5; k++) {
      const raw = `${dir}/${key}-try${k}-raw.wav`, take = `${dir}/${key}-try${k}.wav`;
      const whole = `${dir}/${key}-try${k}-whole.wav`;
      await speak(l, raw); trim(raw, whole); cutSong(whole, take);
      const said = await hear(take, ASK_SUNG), j = judge(said, l.spoken);
      console.log(`        try ${k + 1}: ${said}`);
      if (!best || j.rank > best.rank) best = { take, said, rank: j.rank };
      if (j.ok) break;
    }
    execFileSync('cp', [best.take, l.file]);
    heard = `  ←  ${best.said}`;
  } else if (fresh) {
    const raw = `${dir}/${key}-raw.wav`;
    await speak(l, raw);
    trim(raw, l.file);   // the quiet at both ends off, 48 kHz stereo like the rest of the track
    if (check) heard = `  ←  ${await hear(l.file)}`;
  }
  l.dur = Math.round(seconds(l.file) * 100) / 100;
  console.log(`${l.at.toFixed(1).padStart(5)}  ${l.kind.padEnd(7)} ${l.who.padEnd(8)} ${l.voice.padEnd(9)} ${l.dur.toFixed(2)} s  ${l.text}${heard}`);
}
for (let i = 0; i + 1 < lines.length; i++) {
  const a = lines[i], b = lines[i + 1];
  if (a.kind !== 'hum' && b.kind !== 'hum' && a.at + a.dur > b.at) console.warn(`overlap: "${a.text.slice(0, 14)}…" runs ${(a.at + a.dur - b.at).toFixed(1)} s into the next line (scene ${a.scene + 1}, t ${a.t})`);
}

// the speech track
const total = start;
const mix = (inputs, filter, out) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', filter, '-map', '[out]', '-t', String(total), '-ar', '48000', out]);
const ins = lines.flatMap((l) => ['-i', l.file]);
// every line brought to the same loudness (takes come back louder or softer), the hum well below; sung lines get a
// little presence so a breathy take still carries
const level = (l) => (l.kind === 'hum' ? 'loudnorm=I=-28:LRA=7:TP=-3' : l.kind === 'sing' ? 'equalizer=f=3000:t=q:w=1.2:g=3,loudnorm=I=-18:LRA=9:TP=-2' : 'loudnorm=I=-19:LRA=7:TP=-2');
mix(ins, lines.map((l, i) => `[${i}]${level(l)},aresample=48000,adelay=${Math.round(l.at * 1000)}:all=1[a${i}]`).join(';') + ';' +
  lines.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${lines.length}:normalize=0,apad=whole_dur=${total}[out]`, `out/${id}-speech.wav`);
writeFileSync(`out/${id}-lines.json`, JSON.stringify({ total, lines: lines.map(({ scene, t, at, dur, who, kind, text, voice, file }) => ({ scene, t, at, dur, who, kind, voice, text, file })) }, null, 1));
writeFileSync(`universe/films/${id}.voice.json`, JSON.stringify(lines.filter((l) => l.kind !== 'hum').map(({ scene, t, dur, text }) => ({ scene, t, dur, text })), null, 1));

// speech over music: the music drops to a third while anyone speaks, and to 0.4 while she sings (the score itself is
// silent then; what is left is the sea and the shimmer, which must sit under the voice)
const music = `out/${id}-music.wav`;
if (existsSync(music)) {
  const span = (k) => lines.filter((l) => l.kind === k || (k === 'say' && l.kind === 'caption')).map((l) => `between(t,${(l.at - 0.25).toFixed(2)},${(l.at + l.dur + 0.3).toFixed(2)})`).join('+') || '0';
  mix(['-i', `out/${id}-speech.wav`, '-i', music],
    `[1]aresample=48000,volume='if(${span('say')},0.33,if(${span('sing')},0.4,1))':eval=frame[m];[0][m]amix=inputs=2:normalize=0[out]`, `out/${id}-voice.wav`);
  console.log(`speech + music -> out/${id}-voice.wav`);
} else {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `out/${id}-speech.wav`, `out/${id}-voice.wav`]);
  console.log(`speech only (no out/${id}-music.wav yet) -> out/${id}-voice.wav`);
}
console.log(`${lines.length} lines, ${total} s`);
