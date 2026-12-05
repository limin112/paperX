// Speaks a film's words with the Mac's own voices (no outside service) and lays them on one track.
//   node tools/voice.mjs <film id>   ->  out/<id>-voice.wav  and  universe/films/<id>.voice.json
// Captions are read by the narrator; a character's `say` lines use film.voices[name] if given.
// The JSON lists how long each line really takes, so the director keeps the words on screen until it ends.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
const id = process.argv[2];
if (!id) { console.error('usage: node tools/voice.mjs <film id>'); process.exit(1); }
const { film } = await import(`../universe/films/${id}.mjs`);
const NARRATOR = film.voices?.narrator ?? { voice: 'Tingting', rate: 165 };
const tmp = `out/voice-${id}`;
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const lines = [];
let start = 0;
film.scenes.forEach((scene, si) => {
  for (const b of scene.beats ?? []) {
    const text = b.caption ?? b.say;
    if (!text) continue;
    const v = b.say ? (film.voices?.[b.who] ?? NARRATOR) : NARRATOR;
    lines.push({ scene: si, t: b.t, at: start + b.t + 0.12, text, voice: v.voice, rate: v.rate ?? 165 });
  }
  start += scene.duration;
});
lines.sort((a, b) => a.at - b.at);
lines.forEach((l, i) => {
  const aiff = `${tmp}/${i}.aiff`, wav = `${tmp}/${i}.wav`;
  execFileSync('say', ['-v', l.voice, '-r', String(l.rate), '-o', aiff, l.text.replace(/[“”"]/g, '')]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', aiff, '-ar', '48000', '-ac', '2', wav]);
  l.dur = Number(execFileSync('afinfo', [wav]).toString().match(/estimated duration: ([\d.]+)/)[1]);
  l.file = wav;
});
for (let i = 0; i + 1 < lines.length; i++) if (lines[i].at + lines[i].dur > lines[i + 1].at) console.warn(`overlap: "${lines[i].text.slice(0, 14)}…" runs ${(lines[i].at + lines[i].dur - lines[i + 1].at).toFixed(1)} s into the next line (scene ${lines[i].scene + 1}, t ${lines[i].t})`);
const args = ['-v', 'error', '-y'];
lines.forEach((l) => args.push('-i', l.file));
const filter = lines.map((l, i) => `[${i}]adelay=${Math.round(l.at * 1000)}:all=1[a${i}]`).join(';') + ';' + lines.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${lines.length}:normalize=0,apad=whole_dur=${start}[out]`;
execFileSync('ffmpeg', [...args, '-filter_complex', filter, '-map', '[out]', '-t', String(start), `out/${id}-voice.wav`]);
writeFileSync(`universe/films/${id}.voice.json`, JSON.stringify(lines.map(({ scene, t, dur, text }) => ({ scene, t, dur: Math.round(dur * 100) / 100, text })), null, 1));
rmSync(tmp, { recursive: true, force: true });
console.log(`${lines.length} lines, ${start} s -> out/${id}-voice.wav`);
