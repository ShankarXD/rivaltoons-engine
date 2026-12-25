// RivalToons audio synth: original music beds + cartoon SFX. Pure JS, Node 22, no deps.
// renderAudio({dur,seed,style,sfx:[{t,type,gain,pan,dur?}],drops:[t]}) -> {full,sfx,sampleRate} (interleaved stereo Float32)
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const SAMPLE_RATE = 44100;
const SR = SAMPLE_RATE, TAU = Math.PI * 2;
const { sin, cos, tan, tanh, exp, abs, min, max, floor, round, pow, sqrt, PI } = Math;

// ───────────────────────── helpers ─────────────────────────
function hash(...a) {
  let h = 2166136261;
  for (const c of a.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507); return (h ^ (h >>> 13)) >>> 0;
}
function mkRng(seed) {
  let s = seed >>> 0;
  const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.range = (a, b) => a + (b - a) * r();
  r.int = (a, b) => floor(r.range(a, b + 1));
  r.pick = a => a[floor(r() * a.length)];
  r.n = () => r() * 2 - 1;
  return r;
}
const mtof = m => 440 * pow(2, (m - 69) / 12);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, x) => a + (b - a) * clamp(x, 0, 1);
const mk = (d, f) => { const n = max(1, round(d * SR)), b = new Float32Array(n); if (f) for (let i = 0; i < n; i++) b[i] = f(i / SR, i); return b; };
const noise = (d, r, env) => mk(d, env ? t => r.n() * env(t) : () => r.n());
const ad = (a, d) => t => t < a ? t / a : exp(-(t - a) / d);
const hump = (d, p = .5, k = 1) => t => { const x = t / d; return pow(x < p ? sin(x / p * PI / 2) : cos((x - p) / (1 - p) * PI / 2), k); };
const gate = (d, a = .008, r = .03) => t => min(1, t / a, max(0, (d - t) / r));
const blep = (p, dt) => p < dt ? (p /= dt, p + p - p * p - 1) : p > 1 - dt ? (p = (p - 1) / dt, p * p + p + p + 1) : 0;
// oscillator: freq number or fn(t); shape sine|saw|square|tri|pulse(narrow)
function osc(d, freq, shape = 'sine', env, ph = 0) {
  const n = max(1, round(d * SR)), b = new Float32Array(n), ff = typeof freq === 'function';
  let p = ph % 1;
  for (let i = 0; i < n; i++) {
    const t = i / SR, dt = min(.45, (ff ? freq(t) : freq) / SR);
    let v;
    if (shape === 'sine') v = sin(TAU * p);
    else if (shape === 'saw') v = 2 * p - 1 - blep(p, dt);
    else if (shape === 'tri') v = 4 * abs(p - .5) - 1;
    else { const w = shape === 'pulse' ? .16 : .5; v = (p < w ? 1 : -1) + blep(p, dt) - blep((p + 1 - w) % 1, dt); }
    b[i] = env ? v * env(t) : v;
    p += dt; if (p >= 1) p -= 1;
  }
  return b;
}
// TPT state-variable filter; fc number or fn(t). Returns a new buffer.
function filt(x, type, fc, q = .707) {
  const n = x.length, y = new Float32Array(n), k = 1 / q, ff = typeof fc === 'function';
  let z1 = 0, z2 = 0, a1 = 0, a2 = 0, a3 = 0;
  for (let i = 0; i < n; i++) {
    if (i === 0 || (ff && (i & 31) === 0)) { const g = tan(PI * clamp(ff ? fc(i / SR) : fc, 15, 19500) / SR); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
    const v0 = x[i], v3 = v0 - z2, v1 = a1 * z1 + a2 * v3, v2 = z2 + a2 * z1 + a3 * v3;
    z1 = 2 * v1 - z1; z2 = 2 * v2 - z2;
    y[i] = type === 'lp' ? v2 : type === 'bp' ? k * v1 : v0 - k * v1 - v2;
  }
  return y;
}
const mul = (x, f) => { for (let i = 0; i < x.length; i++) x[i] *= f(i / SR); return x; };
const drive = (x, g) => { const c = 1 / tanh(g); for (let i = 0; i < x.length; i++) x[i] = tanh(x[i] * g) * c; return x; };
const peakOf = x => { let p = 0; for (let i = 0; i < x.length; i++) { const a = abs(x[i]); if (a > p) p = a; } return p; };
const norm = (x, to = 1) => { const p = peakOf(x); if (p > 1e-9) { const g = to / p; for (let i = 0; i < x.length; i++) x[i] *= g; } return x; };
// layer [buf, gain, offsetSec] parts into a buffer of length d
function layers(d, ...parts) {
  const o = mk(d);
  for (const [b, g = 1, at = 0] of parts) { const s = round(at * SR), e = min(o.length, s + b.length); for (let i = max(0, s); i < e; i++) o[i] += b[i - s] * g; }
  return o;
}
const modal = (d, f, ratios, decs, amps) => { const o = mk(d); ratios.forEach((r, k) => { if (f * r > 18000) return; const w = TAU * f * r / SR, dc = exp(-1 / (decs[k] * SR)); let e = amps[k]; for (let i = 0; i < o.length; i++) { o[i] += sin(w * i) * e; e *= dc; } }); return o; };

const VOW = { a: [800, 1250, 2700, 3500], e: [480, 1900, 2600, 3500], i: [300, 2250, 3000, 3700], o: [480, 850, 2500, 3400], u: [330, 750, 2300, 3300], A: [950, 1500, 2900, 3900] };
// formant voice; v(t) -> [vowelA, vowelB, mix]
function voice(d, f0, v, { r, size = 1, breath = .08, env, rough = 0, roughHz = 60, shape = 'saw' }) {
  const src = osc(d, f0, shape), br = noise(d, r);
  for (let i = 0; i < src.length; i++) src[i] = src[i] * (rough ? 1 - rough * (.5 + .5 * sin(TAU * roughHz * i / SR)) : 1) + br[i] * breath;
  const o = mk(d), amp = [1, .75, .5, .3], qs = [6, 9, 11, 12];
  for (let k = 0; k < 4; k++) { const y = filt(src, 'bp', t => { const [a, b, m] = v(t); return size * lerp(VOW[a][k], VOW[b][k], m); }, qs[k]); for (let i = 0; i < o.length; i++) o[i] += y[i] * amp[k]; }
  for (let i = 0; i < o.length; i++) o[i] += src[i] * .04;
  return env ? mul(o, env) : o;
}
const bubble = (f, d) => osc(d, t => f * (1 + 1.1 * t / d), 'sine', t => min(1, t / .002) * exp(-t / (d * .35)));
const bell = (d, f, dec) => modal(d, f, [1, 2.003, 2.76, 4.1, 5.43], [dec, dec * .6, dec * .45, dec * .25, dec * .15], [1, .45, .4, .22, .18]);

// ───────────────────────── SFX ─────────────────────────
// fn(r, v, D) : r rng, v pitch variation (~.88-1.13), D optional requested duration for sustained sounds
const L = (level, fn, o = {}) => ({ level, fn, big: false, wide: false, send: .12, ...o });
const SFX = {
  whoosh: L(.7, (r, v) => { const d = r.range(.38, .55), p = r.range(.45, .62), n = noise(d, r); return mul(layers(d, [filt(n, 'bp', t => v * (350 + 2700 * hump(d, p, 1.5)(t)), 1.6)], [filt(n, 'hp', 5000), .12]), hump(d, p, 1.7)); }, { wide: true }),
  impact: L(1, (r, v) => layers(1, [drive(osc(1, t => v * (42 + 150 * exp(-t / .035)), 'sine', ad(.001, .22)), 3)], [filt(noise(.35, r, ad(.001, .06)), 'lp', t => 500 + 7000 * exp(-t / .04)), 1.1], [filt(noise(.9, r, ad(.002, .2)), 'bp', 240 * v, .8), .5]), { big: true, send: .22 }),
  boom: L(1, (r, v) => layers(1.6, [drive(osc(1.6, t => v * (34 + 62 * exp(-t / .12)), 'sine', ad(.003, .45)), 4)], [filt(noise(1.6, r, ad(.004, .35)), 'lp', t => 90 + 900 * exp(-t / .15)), 1.3]), { big: true, send: .25 }),
  thunder: L(1, (r) => { const d = r.range(2, 2.5), c = mk(d); let a = 1; for (let k = 0, at = 0; k < 6; k++) { const b = noise(.12, r, ad(.001, .028)), s = round(at * SR); for (let i = 0; i < b.length; i++) c[s + i] += b[i] * a; at += r.range(.02, .09); a *= .75; } let g = 1, gt = 1; const rum = filt(filt(noise(d, r), 'lp', t => 140 + 700 * exp(-t / .5)), 'lp', 420); for (let i = 0; i < rum.length; i++) { if (i % 2600 === 0) gt = r.range(.25, 1.2); g += (gt - g) * .0007; rum[i] *= g * exp(-i / SR / .75); } return drive(layers(d, [filt(c, 'hp', 700), .8], [norm(rum), 1.2]), 1.8); }, { big: true, wide: true, send: .3 }),
  pop: L(.75, (r, v) => layers(.13, [osc(.13, t => v * (380 + 1100 * min(1, t / .05)), 'sine', t => min(1, t / .002) * exp(-t / .028))], [filt(noise(.012, r, ad(.0005, .003)), 'hp', 1500), .5])),
  boing: L(.75, (r, v) => { const d = r.range(.75, .95), f = 150 * v, w = r.range(9, 13); const s = osc(d, t => f * (1 + .7 * t / d) * (1 + .3 * exp(-t / .4) * sin(TAU * w * t)), 'saw', ad(.002, .3)); return layers(d, [filt(s, 'bp', t => 900 + 650 * sin(TAU * w * t + 1), 3), 1.4], [filt(s, 'lp', 700), .7]); }),
  chop: L(.95, (r, v) => layers(.4, [noise(.02, r, ad(.0004, .004)), .9], [modal(.3, 310 * v, [1, 1.9, 3.3, 4.7], [.045, .035, .022, .014], [1, .8, .6, .35]), .8], [osc(.2, t => 60 + 90 * exp(-t / .02), 'sine', ad(.001, .05)), .9], [filt(noise(.18, r, t => r() < .12 ? exp(-t / .05) : 0), 'bp', 2400 * v, 1.2), 1.2, .015])),
  hammer: L(.9, (r, v) => layers(.5, [noise(.01, r, ad(.0003, .002)), .8], [modal(.5, 980 * v, [1, 2.42, 3.87, 5.9], [.11, .08, .05, .03], [.7, .6, .45, .3]), .8], [osc(.15, t => 90 + 140 * exp(-t / .015), 'sine', ad(.001, .04)), 1])),
  saw: L(.65, (r, v, D) => { const st = r.range(.24, .3), n = max(2, round((D || st * 4) / st)), d = n * st, teeth = 75 * v; const s = noise(d, r); let p = 0; for (let i = 0; i < s.length; i++) { const x = (i / SR % st) / st, sp = sin(PI * x); p += teeth * (.5 + sp) / SR; s[i] *= pow(1 - p % 1, 3) * pow(sp, .7) + .08 * sp; } return filt(s, 'bp', t => (floor(t / st) % 2 ? 2700 : 1900) * v, 1.5); }),
  splash: L(.9, (r, v) => { const p = [[filt(noise(1, r, ad(.006, .16)), 'bp', t => v * (900 + 3600 * exp(-t / .16)), .7), 1.5], [osc(.2, t => 70 + 130 * exp(-t / .03), 'sine', ad(.002, .05)), .6]]; for (let k = 0; k < 14; k++) p.push([bubble(r.range(450, 1700) * v, r.range(.03, .09)), r.range(.12, .35), r.range(.06, .75)]); return layers(1.05, ...p); }, { wide: true, send: .2 }),
  wave: L(.6, (r, v, D) => { const d = D || r.range(2.2, 2.8); return mul(layers(d, [filt(noise(d, r), 'lp', t => v * (250 + 3200 * hump(d, .42, 2)(t)), .6)], [filt(noise(d, r, t => hump(d, .55, 3)(t)), 'hp', 3500), .25]), hump(d, .42, 1.3)); }, { wide: true }),
  wind: L(.5, (r, v, D) => { const d = D || 2.2, a = r.range(.4, .7), b = r.range(1.1, 1.7), q = r() * 6; const w = t => .5 + .3 * sin(TAU * a * t + q) + .2 * sin(TAU * b * t); return mul(layers(d, [filt(noise(d, r), 'bp', t => v * (300 + 750 * w(t)), 5), 1.6], [filt(noise(d, r), 'bp', 420, .8), .35]), t => (.35 + .65 * w(t)) * gate(d, .15, .35)(t)); }, { wide: true }),
  rain: L(.4, (r, v, D) => { const d = D || 2.2, dr = mk(d); for (let k = 0; k < d * 70; k++) { const s = floor(r() * dr.length), f = r.range(1800, 6500) * v, a = r.range(.1, .7); for (let i = 0; i < 260 && s + i < dr.length; i++) dr[s + i] += a * sin(TAU * f * i / SR) * exp(-i / 55); } return mul(layers(d, [filt(noise(d, r), 'hp', 2200), .22], [filt(noise(d, r), 'bp', 700, .6), .16], [dr]), gate(d, .08, .3)); }, { wide: true }),
  cash: L(.75, (r, v) => layers(1.1, [filt(noise(.05, r, ad(.001, .012)), 'bp', 1600, .8), 1.4], [modal(.1, 420 * v, [1, 2.3], [.02, .012], [1, .6]), .6], [bell(1, 2090 * v, .28), .55, .11], [bell(.9, 2640 * v, .32), .5, .2], [filt(noise(.16, r, hump(.16)), 'bp', 2600, 1), .35, .05]), { send: .18 }),
  coins: L(.65, (r, v) => { const p = []; let at = 0; for (let k = 0, n = r.int(7, 11); k < n; k++) { p.push([modal(.3, r.range(3000, 5200) * v, [1, 1.51, 2.37], [.07, .05, .03], [1, .7, .4]), r.range(.35, .9), at]); at += r.range(.025, .1); } return layers(at + .3, ...p); }),
  sparkle: L(.55, (r, v) => { const sc = [0, 2, 4, 7, 9], p = [], n = r.int(9, 13); for (let k = 0; k < n; k++) p.push([bell(.5, 1050 * v * pow(2, (12 * floor(k / 5) + sc[k % 5]) / 12 + (r() < .25 ? .583 : 0)), .13), r.range(.4, .8), k * .045 + r() * .012]); return layers(n * .045 + .5, ...p); }, { send: .35, wide: true }),
  engine: L(.75, (r, v, D) => { const d = D || r.range(1.4, 1.8), f = t => v * (38 + 95 * pow(hump(d, .45)(t), 1.3) + (t > d * .6 ? 14 * sin(TAU * 7 * t) : 0)); const s = layers(d, [osc(d, f, 'pulse')], [osc(d, t => f(t) * .5, 'saw'), .7], [noise(d, r), .18]); return mul(drive(layers(d, [filt(s, 'lp', t => 350 + 14 * f(t), 1.2)], [filt(s, 'bp', 210 * v, 2), .8]), 2.6), gate(d, .04, .25)); }),
  horn: L(.8, (r, v) => { const b = r() < .7 ? [[0, .13], [.2, .42]] : [[0, .5]], f = 415 * v, p = []; for (const [a, l] of b) for (const q of [1, 1.26]) p.push([osc(l, f * q, 'square', gate(l, .01, .03)), .5, a]); return drive(filt(layers(.66, ...p), 'lp', 2900, 1.4), 1.5); }, { big: true }),
  scream: L(.95, (r, v) => { const d = r.range(.95, 1.35), f = 560 * v, w = r.range(7, 10); return drive(voice(d, t => f * (1 + .55 * min(1, t / .13) - .28 * pow(t / d, 2)) * (1 + .045 * sin(TAU * w * t)), t => ['a', 'A', t / .12], { r, size: 1.22, breath: .22, rough: .3, roughHz: 72, env: gate(d, .02, .22) }), 2.2); }, { big: true, send: .2 }),
  laugh: L(.85, (r, v) => { const n = r.int(5, 7), p = [], f = 330 * v, st = r.range(.125, .155), w = r.pick([['a', 'a'], ['e', 'e'], ['i', 'e'], ['o', 'a']]); for (let k = 0; k < n; k++) { const l = k === n - 1 ? .2 : .1; p.push([filt(noise(.04, r, hump(.04)), 'bp', 1700, .8), .1, k * st]); p.push([norm(voice(l, t => f * (1.32 - .09 * k) * (1 + .22 * sin(PI * min(1, t / l))), () => [w[0], w[1], 1], { r, size: 1.2, breath: .14, env: hump(l, .35, .8) })), k % 2 ? .75 : 1, k * st + .03]); } return layers(n * st + .25, ...p); }, { big: true }),
  gasp: L(.8, (r, v) => { const d = .48; return layers(d, [voice(d, t => 380 * v * (1 + .5 * t / d), t => ['o', 'a', t / d], { r, size: 1.2, breath: 2.6, env: hump(d, .72, 1.5) })], [filt(noise(d, r, hump(d, .75, 2)), 'bp', t => 1400 + 2600 * t / d, 1.4), .7]); }),
  growl: L(.9, (r, v) => { const d = r.range(1, 1.4); return drive(voice(d, t => 74 * v * (1 + .3 * hump(d, .4)(t)), t => ['o', 'a', hump(d, .5)(t)], { r, size: .85, breath: .45, rough: .75, roughHz: 27 * v, env: gate(d, .08, .3) }), 3); }, { big: true }),
  bite: L(.85, (r, v) => { const p = []; for (let c = 0; c < 2; c++) { const a = c * r.range(.16, .2); for (let k = 0; k < 7; k++) p.push([filt(noise(.03, r, ad(.0005, .006)), 'bp', r.range(1200, 4200) * v, 1.3), r.range(.5, 1.3) * (c ? .7 : 1), a + k * r.range(.006, .012)]); p.push([osc(.1, t => 90 + 130 * exp(-t / .02), 'sine', ad(.001, .025)), .7, a]); } return layers(.4, ...p); }),
  slip: L(.7, (r, v) => { const d = r.range(.6, .75), up = d * .3; return layers(d, [osc(d, t => v * (t < up ? 700 + 1300 * pow(t / up, .7) : 2000 * pow(.17, (t - up) / (d - up))) * (1 + .02 * sin(TAU * 22 * t)), 'sine', gate(d, .01, .06))], [osc(.09, t => 1500 * v + 9000 * t, 'saw', hump(.09)), .25], [filt(noise(d, r, gate(d, .02, .1)), 'bp', 2200, 2), .08]); }),
  ding: L(.65, (r, v) => bell(1.1, 1480 * v, .32), { send: .25 }),
  buzzer: L(.75, (r, v) => { const d = r.range(.6, .8), f = 118 * v; return drive(filt(layers(d, [osc(d, f, 'square')], [osc(d, f * 1.059, 'saw')], [osc(d, f * 2.01, 'square'), .4]), 'lp', 3000), 1.6).map((x, i) => x * gate(d, .005, .02)(i / SR)); }, { big: true }),
  typing: L(.6, (r, v) => { const p = []; let at = 0; const n = r.int(8, 11); for (let k = 0; k < n; k++) { const f = r.range(1700, 3000) * v; p.push([filt(noise(.03, r, ad(.0004, .005)), 'bp', f, 1.2), 1.4 * r.range(.6, 1), at], [modal(.04, r.range(240, 330), [1, 3.1], [.008, .005], [1, .5]), .5, at], [filt(noise(.02, r, ad(.0004, .003)), 'bp', f * 1.4, 1.5), .5, at + .045]); at += r.range(.06, .125); } return layers(at + .08, ...p); }),
  notification: L(.65, (r, v) => { const f = 880 * v, iv = r.pick([1.335, 1.5, 1.26]), m = q => modal(.5, f * q, [1, 3.98, 2], [.13, .04, .08], [1, .28, .25]); return layers(.65, [m(1), .8], [m(iv), 1, .11]); }, { send: .22 }),
  clock_tick: L(.65, (r, v, D) => { const n = max(2, round((D || 2) / .5)), p = []; for (let k = 0; k < n; k++) p.push([modal(.07, (k % 2 ? 1500 : 2050) * v, [1, 1.74, 2.9], [.014, .009, .005], [1, .7, .5]), 1, k * .5], [noise(.006, r, ad(.0003, .0015)), .6, k * .5]); return layers(n * .5 - .4, ...p); }),
  heartbeat: L(.95, (r, v, D) => { const bt = r.range(.62, .74), n = max(2, round((D || bt * 2) / bt)), p = [], th = (f, g) => drive(osc(.22, t => f * v * (1 + .9 * exp(-t / .02)), 'sine', ad(.004, .055)), g); for (let k = 0; k < n; k++) p.push([th(62, 3), 1, k * bt], [th(76, 2.4), .72, k * bt + .19]); return layers(n * bt, ...p); }),
  riser: L(.7, (r, v, D) => { const d = D || 1.5, e = t => pow(t / d, 1.8) * gate(d, .02, .015)(t); return mul(layers(d, [filt(noise(d, r), 'bp', t => 400 * pow(18, t / d), 1.6), 1.2], [filt(layers(d, [osc(d, t => 110 * v * pow(8, t / d), 'saw')], [osc(d, t => 111.3 * v * pow(8, t / d), 'saw')]), 'lp', t => 600 + 6000 * t / d), .35]), e); }, { wide: true }),
  crowd_cheer: L(.7, (r, v, D) => { const d = D || 2.1, p = []; for (let k = 0; k < 9; k++) { const f = r.range(230, 620) * v, a = r.range(0, .25), l = d - a - r.range(0, .3), w = r.range(3, 7), c = r.range(.1, .35); p.push([voice(l, t => f * (1 + c * sin(PI * min(1, t / l))) * (1 + .03 * sin(TAU * w * t)), t => ['e', 'a', t / .4], { r, size: r.range(.95, 1.25), breath: .5, env: hump(l, .3, .8) }), r.range(.5, 1), a]); } const cl = mk(d); for (let k = 0; k < d * 60; k++) { const s = floor(r() * cl.length), a = r.range(.2, .7); for (let i = 0; i < 400 && s + i < cl.length; i++) cl[s + i] += r.n() * a * exp(-i / 90); } return mul(layers(d, [norm(layers(d, ...p)), .9], [filt(noise(d, r), 'bp', 1300, .7), .3], [filt(cl, 'bp', 1500, .9), .5]), gate(d, .12, .5)); }, { wide: true, big: true, send: .22 }),
  step: L(.7, (r, v) => layers(.2, [osc(.12, t => v * (70 + 110 * exp(-t / .012)), 'sine', ad(.001, .03)), 1], [filt(noise(.12, r, ad(.002, .022)), 'bp', 900 * v, .8), .9], [filt(noise(.07, r, hump(.07)), 'hp', 3000), .12, .04])),
  dig: L(.8, (r, v) => { const d = .55, g = noise(d, r); let a = 1; for (let i = 0; i < g.length; i++) { if (i % 90 === 0) a = pow(r(), 1.6) * 1.4; g[i] *= a; } return layers(.75, [mul(filt(g, 'bp', t => v * (1500 + 2200 * t / .3), 1), t => t < .3 ? sin(PI * t / .3) : 0), 1.4], [osc(.15, t => 60 + 100 * exp(-t / .02), 'sine', ad(.001, .04)), .9, .3], [filt(noise(.3, r, t => r() < .2 ? exp(-t / .09) : 0), 'lp', 1500), 1.6, .32]); }),
  water_pour: L(.55, (r, v, D) => { const d = D || 1.8, p = [[filt(noise(d, r), 'bp', t => v * (600 + 900 * t / d), 3), .45], [filt(noise(d, r), 'hp', 3500), .07]]; for (let k = 0; k < d * 42; k++) { const a = r() * (d - .08); p.push([bubble(v * r.range(380, 900) * (1 + .8 * a / d), r.range(.025, .07)), r.range(.15, .5), a]); } return mul(layers(d, ...p), gate(d, .06, .2)); }, { wide: true }),
  fire: L(.55, (r, v, D) => { const d = D || 2.2, c = mk(d); for (let k = 0; k < d * 26; k++) { const s = floor(r() * c.length), a = pow(r(), 2) + .15, l = r.range(20, 160); for (let i = 0; i < l * 5 && s + i < c.length; i++) c[s + i] += r.n() * a * exp(-i / l); } return mul(layers(d, [filt(c, 'hp', 1100), .9], [filt(noise(d, r), 'bp', t => 220 + 90 * sin(TAU * 3.1 * t) + 60 * sin(TAU * 7.7 * t), .8), .5]), gate(d, .08, .35)); }, { wide: true }),
  explosion: L(1, (r, v) => { const d = 1.9; return drive(layers(d, [noise(.05, r, ad(.0005, .012)), 1.2], [filt(noise(d, r, ad(.002, .38)), 'lp', t => 160 + 5200 * exp(-t / .13), .8), 1.5], [osc(d, t => v * (32 + 95 * exp(-t / .07)), 'sine', ad(.002, .35)), 1.3], [filt(noise(d, r, t => r() < .03 ? exp(-t / .5) : 0), 'bp', 1300, .8), .8, .15]), 2.6); }, { big: true, wide: true, send: .28 }),
  car_skid: L(.7, (r, v) => { const d = r.range(.9, 1.25), j = filt(noise(d, r), 'lp', 60), f = (m, k) => { let i = 0; return t => v * m * (1 - .18 * t / d + 1.6 * j[min(j.length - 1, i++)] + .05 * sin(TAU * k * t)); }; return mul(layers(d, [osc(d, f(1050, 31), 'saw'), .5], [osc(d, f(1390, 37), 'tri'), .7], [filt(noise(d, r), 'bp', 1900 * v, 2), .8]), gate(d, .03, .2)); }, { big: true }),
  punch: L(1, (r, v) => drive(layers(.32, [filt(noise(.12, r, ad(.0008, .022)), 'bp', t => v * (900 + 1700 * exp(-t / .02)), .8), 1.7], [osc(.3, t => v * (55 + 170 * exp(-t / .025)), 'sine', ad(.001, .07)), 1.1], [noise(.008, r, ad(.0003, .002)), .7]), 2), { big: true, send: .16 }),
  snore: L(.75, (r, v) => { const a = .8, b = .65, s = noise(a, r); let p = 0; for (let i = 0; i < s.length; i++) { const t = i / SR; p += v * (30 + 14 * t / a) / SR; s[i] = (s[i] * .6 + .7) * pow(1 - p % 1, 5) * hump(a, .6)(t); } return layers(a + b + .1, [norm(layers(a, [filt(s, 'bp', 420 * v, 2.5)], [filt(s, 'bp', 1150 * v, 3), .7])), 1], [osc(b, t => v * (1250 - 420 * t / b) * (1 + .012 * sin(TAU * 9 * t)), 'sine', hump(b, .3)), .22, a + .06], [filt(noise(b, r, hump(b, .3)), 'bp', 1500, 1.5), .2, a + .06]); }),
  camera: L(.75, (r, v) => { const ck = f => layers(.05, [filt(noise(.03, r, ad(.0003, .005)), 'bp', f * v, 1), 1.6], [modal(.05, f * .42 * v, [1, 2.6], [.009, .006], [1, .6]), .6]); return layers(.32, [ck(3200)], [filt(noise(.07, r, hump(.07)), 'bp', 4200, 1.5), .25, .02], [ck(2200), .85, r.range(.085, .11)]); }),
  fail_trombone: L(.8, (r, v) => { const f = 311 * v, p = [], ls = [.27, .27, .27, .85]; let at = 0; ls.forEach((l, k) => { const g = f * pow(2, -k / 12), last = k === 3; p.push([voice(l, t => g * (1 - .05 * exp(-t / .03)) * (last ? 1 - .06 * t / l + .028 * sin(TAU * 5.5 * t) : 1), t => ['u', 'a', last ? .55 + .45 * sin(TAU * 5.5 * t) : sin(PI * min(1, t / l))], { r, size: .85, breath: .02, env: gate(l, .025, last ? .25 : .05) }), 1, at]); at += l + .02; }); return drive(layers(at + .05, ...p), 1.6); }, { big: true, send: .2 }),
  magic: L(.65, (r, v) => { const sc = r.pick([[0, 4, 7, 11], [0, 3, 7, 10], [0, 2, 6, 9]]), p = [], n = 16; for (let k = 0; k < n; k++) p.push([modal(.6, 520 * v * pow(2, floor(k / 4) + sc[k % 4] / 12) * .9, [1, 2, 3.01], [.18, .1, .05], [1, .3, .2]), .55, .6 * pow(k / n, .8)]); p.push([filt(noise(1.1, r, hump(1.1, .55, 1.5)), 'bp', t => 1500 + 6500 * t / 1.1, 3), .5], [osc(1.1, t => 400 * v * pow(3, t / 1.1) * (1 + .03 * sin(TAU * 12 * t)), 'sine', hump(1.1, .5, 1.4)), .35]); return layers(1.3, ...p); }, { send: .4, wide: true }),
};
const HEAVY = new Set(['impact', 'boom', 'thunder', 'explosion', 'punch', 'step', 'heartbeat', 'engine', 'growl']);
export const SFX_TYPES = Object.keys(SFX);
export function renderSfx(type, seed = 1, dur) { // mono one-shot, peak 1
  const r = mkRng(hash('sfx', type, seed)), D = Number.isFinite(+dur) && +dur > .05 ? min(+dur, 30) : 0;
  const b = norm(filt((Object.hasOwn(SFX, type) ? SFX[type] : SFX.pop).fn(r, r.range(.89, 1.13), D), 'hp', 26));
  if (HEAVY.has(type)) { const h = filt(b, 'hp', 420, .6); for (let i = 0; i < b.length; i++) b[i] = b[i] * .75 + h[i] * 2.2; norm(drive(norm(b), 3.2)); } // audible on phone speakers
  const f = min(200, b.length); for (let i = 0; i < f; i++) b[b.length - 1 - i] *= i / f; // no tail clicks
  return b;
}

// ───────────────────────── mixing ─────────────────────────
const bus = N => ({ L: new Float32Array(N), R: new Float32Array(N) });
function put(b, s, t, g, pan = 0, wrap = true, alt) { // equal-power pan; alt = decorrelated right channel
  const N = b.L.length, a = (clamp(pan, -1, 1) + 1) * PI / 4, gl = cos(a) * 1.414 * g, gr = sin(a) * 1.414 * g, s2 = alt || s;
  let j = round(t * SR); if (wrap) j = ((j % N) + N) % N;
  for (let i = 0; i < s.length; i++, j++) { if (j < 0) continue; if (j >= N) { if (!wrap) break; j -= N; } b.L[j] += s[i] * gl; b.R[j] += (s2[i] || 0) * gr; }
}
// short plate: predelay + 2 allpass diffusers + 8-line damped FDN. loop=true runs a warm-up pass so tails wrap.
function plate(inp, rt, loop) {
  const N = inp.L.length, out = bus(N), len = [1117, 1301, 1493, 1657, 1867, 2039, 2251, 2473], ds = len.map(n => new Float32Array(n)), ix = new Int32Array(8), lp = new Float64Array(8), o = new Float64Array(8);
  const g = len.map(n => pow(10, -3 * n / SR / rt)), ap = [225, 556, 441, 341].map(n => ({ b: new Float32Array(n), i: 0 }));
  const A = (a, x) => { const y = a.b[a.i], v = x + y * .6; a.b[a.i] = v; if (++a.i >= a.b.length) a.i = 0; return y - v * .6; };
  const pre = round(.012 * SR); let hl = 0, hr = 0;
  for (let pass = loop ? 0 : 1; pass < 2; pass++) for (let i = 0; i < N; i++) {
    const j = i - pre, k = j >= 0 ? j : loop && pass ? j + N : -1;
    let l = k < 0 ? 0 : inp.L[k], r = k < 0 ? 0 : inp.R[k];
    hl += .035 * (l - hl); hr += .035 * (r - hr); l -= hl; r -= hr; // ~250 Hz low cut keeps the low end dry
    l = A(ap[1], A(ap[0], l)); r = A(ap[3], A(ap[2], r));
    let s = 0;
    for (let q = 0; q < 8; q++) { lp[q] += .55 * (ds[q][ix[q]] * g[q] - lp[q]); o[q] = lp[q]; s += o[q]; }
    s *= .25;
    for (let q = 0; q < 8; q++) { ds[q][ix[q]] = o[q] - s + (q & 1 ? r : l) + 1e-20; if (++ix[q] >= len[q]) ix[q] = 0; }
    if (pass) { out.L[i] = (o[0] - o[2] + o[4] - o[6]) * .5; out.R[i] = (o[1] - o[3] + o[5] - o[7]) * .5; }
  }
  return out;
}
function biq(x, b0, b1, b2, a1, a2) { let p1 = 0, p2 = 0; const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { const v = x[i], o = b0 * v + p1; p1 = b1 * v - a1 * o + p2; p2 = b2 * v - a2 * o; y[i] = o; } return y; }
export function lufs(b) { // BS.1770 integrated, gated
  const kw = x => { let A = pow(10, 3.99984 / 40), w = TAU * 1681.974 / SR, c = cos(w), al = sin(w) / (2 * .70717), q = 2 * sqrt(A) * al, a0 = (A + 1) - (A - 1) * c + q;
    const y = biq(x, A * ((A + 1) + (A - 1) * c + q) / a0, -2 * A * ((A - 1) + (A + 1) * c) / a0, A * ((A + 1) + (A - 1) * c - q) / a0, 2 * ((A - 1) - (A + 1) * c) / a0, ((A + 1) - (A - 1) * c - q) / a0);
    w = TAU * 38.1355 / SR; c = cos(w); al = sin(w) / (2 * .50033); a0 = 1 + al; return biq(y, 1, -2, 1, -2 * c / a0, (1 - al) / a0); };
  const l = kw(b.L), r = kw(b.R), h = round(.1 * SR), e = [];
  for (let i = 0; i + h <= l.length; i += h) { let s = 0; for (let j = i; j < i + h; j++) s += l[j] * l[j] + r[j] * r[j]; e.push(s / h); }
  let bl = []; for (let i = 0; i + 4 <= e.length; i++) bl.push((e[i] + e[i + 1] + e[i + 2] + e[i + 3]) / 4);
  if (!bl.length) bl = e.length ? [e.reduce((a, c) => a + c) / e.length] : [0];
  const L_ = p => -.691 + 10 * Math.log10(p + 1e-12), mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const g1 = bl.filter(p => L_(p) > -70), th = L_(mean(g1)) - 10; return L_(mean(g1.filter(p => L_(p) > th)));
}
const TP = [1, 2, 3].map(p => { const f = p / 4, a = []; for (let k = -5; k <= 6; k++) { const x = k - f; a.push(sin(PI * x) / (PI * x) * (.5 + .5 * cos(PI * x / 6.5))); } return a; });
// look-ahead true-peak limiter (4x interpolated detection)
function limit(b, ceil) {
  const N = b.L.length, W = 88, need = new Float32Array(N).fill(1);
  for (const x of [b.L, b.R]) for (let i = 0; i < N; i++) {
    let p = abs(x[i]);
    if (p > ceil * .55 && i > 5 && i < N - 7) for (let f = 0; f < 3; f++) { const c = TP[f]; let s = 0; for (let k = 0; k < 12; k++) s += c[k] * x[i - 5 + k]; s = abs(s); if (s > p) p = s; }
    if (p > ceil) { const g = ceil / p; if (g < need[i]) need[i] = g; if (i + 1 < N && g < need[i + 1]) need[i + 1] = g; }
  }
  // sliding minimum over ±W, then release smoothing and a box average of width W
  const m = new Float32Array(N), dq = new Int32Array(N); let hd = 0, tl = 0;
  for (let i = 0; i < N + W; i++) { if (i < N) { while (tl > hd && need[dq[tl - 1]] >= need[i]) tl--; dq[tl++] = i; } const c = i - W; if (c >= 0) { while (dq[hd] < c - W) hd++; m[c] = need[dq[hd]]; } }
  const rel = 1 - exp(-1 / (.06 * SR)); let g = m[0]; for (let i = 0; i < N; i++) { g = m[i] < g ? m[i] : g + (m[i] - g) * rel; m[i] = g; }
  let s = 0; const B = W; for (let k = -B; k <= B; k++) s += m[clamp(k, 0, N - 1)];
  for (let i = 0; i < N; i++) { const q = s / (2 * B + 1); b.L[i] *= q; b.R[i] *= q; s += m[min(N - 1, i + B + 1)] - m[max(0, i - B)]; }
}
const interleave = b => { const N = b.L.length, o = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const l = b.L[i], r = b.R[i]; o[2 * i] = l === l ? clamp(l, -1, 1) : 0; o[2 * i + 1] = r === r ? clamp(r, -1, 1) : 0; } return o; };

// ───────────────────────── instruments ─────────────────────────
function kit(r) { // seeded drum/instrument one-shots, cached per render
  const c = new Map(), C = (k, f) => { let v = c.get(k); if (!v) c.set(k, v = f()); return v; };
  const kf = r.range(44, 54), kd = r.range(.09, .14), cf = r.range(1250, 1900), hf = r.range(6500, 8500), sf = r.range(175, 215), tk = r.range(.9, 1.15), fmR = r.pick([1.41, 2.76, 3.5, 2.0]), cbR = r.pick([1.482, 1.5, 1.34]);
  const saws = (d, f, det, n, env) => { const o = mk(d); for (let k = 0; k < n; k++) { const s = osc(d, f * (1 + det * (k / (n - 1) * 2 - 1)), 'saw', null, r()); for (let i = 0; i < o.length; i++) o[i] += s[i] / n; } return env ? mul(o, env) : o; };
  return {
    kick: () => C('k', () => norm(drive(layers(.32, [osc(.32, t => kf + 230 * exp(-t / .013) + 60 * exp(-t / .05), 'sine', ad(.0008, kd))], [filt(noise(.01, r, ad(.0003, .003)), 'hp', 2000), .5]), 3.2))),
    clap: () => C('c', () => norm(layers(.35, [filt(noise(.3, r, t => (t < .03 ? .8 * exp(-(t % .01) / .004) : exp(-(t - .03) / .075))), 'bp', cf, .9), 1], [filt(noise(.12, r, ad(.001, .03)), 'hp', 4500), .3]))),
    snare: () => C('s', () => norm(drive(layers(.3, [osc(.2, t => sf + 120 * exp(-t / .012), 'sine', ad(.001, .055)), .8], [filt(noise(.28, r, ad(.001, .07)), 'bp', 2900, .5), 1.2]), 1.8))),
    hat: () => C('h', () => norm(filt(layers(.07, [noise(.07, r, ad(.0005, .014)), 1], [osc(.07, hf * .73, 'square', ad(.0005, .01)), .3]), 'hp', hf))),
    open: () => C('o', () => norm(filt(noise(.3, r, ad(.001, .085)), 'hp', hf * .85))),
    crash: s => C('cr' + s, () => { const q = mkRng(s + 77); return norm(filt(layers(1.8, [noise(1.8, q, ad(.001, .42)), 1], [modal(1.8, 3170 + s * 90, [1, 1.37, 1.83, 2.41], [.5, .4, .35, .3], [.12, .1, .1, .08]), 1]), 'hp', 3200)); }),
    taiko: h => C('t' + h, () => { const f = (h ? 92 : 62) * tk; return norm(drive(layers(.9, [osc(.9, t => f * (1 + .7 * exp(-t / .03)), 'sine', ad(.001, h ? .16 : .26)), 1], [modal(.5, f, [1.59, 2.14, 2.65], [.11, .08, .06], [.45, .3, .2]), 1], [filt(noise(.1, r, ad(.0008, .018)), 'bp', h ? 900 : 550, .7), 1.1]), 2.4)); }),
    sub: () => C('sub', () => norm(drive(layers(1.4, [osc(1.4, t => 32 + 75 * exp(-t / .22), 'sine', ad(.001, .4)), 1], [filt(noise(.6, r, ad(.001, .1)), 'lp', t => 300 + 5000 * exp(-t / .06)), .8]), 3))),
    b808: (m0, m, d, dr) => C(`8${m0},${m},${d.toFixed(3)}`, () => { const f0 = mtof(m0), f1 = mtof(m); return filt(drive(osc(d, t => f1 * pow(f0 / f1, exp(-t / .045)) * (1 + .5 * exp(-t / .008)), 'sine', t => min(1, t / .002) * exp(-t / .9) * min(1, (d - t) / .015)), dr), 'lp', 3400); }),
    cow: (m, d) => C(`w${m},${d.toFixed(3)}`, () => { const f = mtof(m), e = t => min(1, t / .001) * (.65 * exp(-t / .05) + .35 * exp(-t / .19)) * min(1, (d - t) / .01); return norm(drive(filt(layers(d, [osc(d, f, 'square', e), 1], [osc(d, f * cbR, 'square', e), .62]), 'bp', min(6000, f * 2.3), .75), 2.2)); }),
    bell: (m, d) => C(`b${m},${d.toFixed(3)}`, () => { const f = mtof(m), w = TAU * f; return norm(mk(d, t => (sin(w * t + 2.6 * exp(-t / .16) * sin(w * fmR * t)) + .35 * sin(2 * w * t) * exp(-t / .1)) * min(1, t / .001) * exp(-t / .34) * min(1, (d - t) / .01))); }),
    str: (m, d, s) => C(`v${m},${d.toFixed(3)},${s}`, () => norm(filt(saws(d, mtof(m), .006, 4, t => min(1, t / .006) * exp(-t / .11) * min(1, (d - t) / .012)), 'lp', t => 900 + 5200 * exp(-t / .05), 1))),
    brass: (m, d, s) => C(`z${m},${d.toFixed(3)},${s}`, () => norm(drive(filt(saws(d, mtof(m), .005, 4, gate(d, .012, .12)), 'lp', t => 350 + 4200 * min(1, t / .05) * exp(-t / (d * .5)), 1.1), 2.4))),
    pad: (m, d, s) => C(`p${m},${d.toFixed(3)},${s}`, () => filt(saws(d, mtof(m), .009, 4, gate(d, .04, .08)), 'lp', 1500)),
    cbass: (m, d) => C(`q${m},${d.toFixed(3)}`, () => norm(drive(filt(layers(d, [osc(d, mtof(m), 'saw'), 1], [osc(d, mtof(m) * 1.006, 'square'), .7], [osc(d, mtof(m - 12), 'sine'), .9]), 'lp', t => 260 + 2600 * exp(-t / .045), 2), 2.6).map((x, i) => x * gate(d, .002, .01)(i / SR)))),
    stab: (m, d, s) => C(`y${m},${d.toFixed(3)},${s}`, () => norm(filt(saws(d, mtof(m), .011, 4, t => min(1, t / .002) * exp(-t / .13) * min(1, (d - t) / .01)), 'lp', t => 1200 + 6500 * exp(-t / .07), 1.4))),
  };
}

// ───────────────────────── music ─────────────────────────
const STY = {
  phonk: { bpm: [118, 150], rt: .7, drive: 1.5 }, drift: { bpm: [150, 172], rt: .6, drive: 1.8 }, epic: { bpm: [126, 152], rt: 1.4, drive: 1.1 },
  trap: { bpm: [132, 156], rt: 1, drive: 1.2 }, chase: { bpm: [160, 182], rt: .6, drive: 1.3 },
};
export const STYLES = Object.keys(STY);

// Tempo map: the loop holds a whole number of beats, and anchored drops land on a downbeat.
function tempoMap(dur, [lo, hi], drops, r) {
  let best = null;
  for (let k = 0; k < 24; k++) {
    const bpm = r.range(lo, hi), segs = []; let a = 0, cost = r() * .08;
    for (const d of [...drops, dur]) {
      const len = d - a, n = round(len * bpm / 60), dev = n > 0 ? abs(n / len * 60 / bpm - 1) : 9, last = d === dur;
      if (!last && (n < 3 || dev > .05 || (dur - d) * bpm / 60 < 3)) { cost += .05; continue; } // too close: keep grid, impact lands off-grid
      const nn = max(1, n); segs.push({ t: a, n: nn, bt: len / nn, build: !last }); cost += dev + (nn % 4 ? nn % 2 ? .05 : .015 : 0); a = d;
    }
    if (!best || cost < best.cost) best = { cost, segs };
  }
  return best.segs;
}

const RH = {
  phonk: [[0, 3, 6, 8, 11, 14], [0, 2, 3, 6, 8, 10, 11, 14], [0, 3, 4, 7, 8, 11, 12, 14], [0, 4, 6, 8, 12, 14, 15], [0, 3, 6, 10, 12, 14], [0, 2, 6, 8, 10, 14], [0, 1, 4, 6, 8, 9, 12, 14], [0, 3, 6, 9, 12, 14]],
  trap: [[0, 3, 6, 12], [0, 6, 8, 14], [0, 3, 8, 11, 14], [0, 4, 7, 10, 14], [0, 2, 6, 10, 12]],
  stab: [[0, 3, 6], [0, 6, 12], [0, 3, 10], [0, 7, 10], [0, 3, 6, 11, 14]],
};
const KICKS = { phonk: [[0, 6, 10], [0, 3, 8, 10], [0, 7, 8, 14], [0, 6, 8, 11]], drift: [[0, 4, 8, 12], [0, 3, 6, 8, 11, 14], [0, 4, 7, 8, 12, 15]], trap: [[0, 7, 10], [0, 3, 10], [0, 6, 11, 14], [0, 10, 13]], chase: [[0, 2, 10, 11], [0, 6, 10], [0, 2, 8, 10]], epic: [[0, 6, 8, 12], [0, 3, 6, 8, 11, 14], [0, 4, 6, 8, 12, 14]] };
const PROG = [[0, 0, -4, -2], [0, 0, 1, 0], [0, 3, -2, -4], [0, -4, 0, 1], [0, 0, -5, -4], [0, -2, -4, -5]];

function music(N, dur, seed, style, drops) {
  const r = mkRng(hash('music', style, seed)), cfg = STY[style], K = kit(r);
  const segs = tempoMap(dur, cfg.bpm, drops, r);
  const drums = bus(N), bass = bus(N), mel = bus(N), fx = bus(N), send = bus(N), pump = new Float32Array(N).fill(1), gapG = new Float32Array(N).fill(1);
  const root = r.int(style === 'epic' || style === 'chase' ? 37 : 36, 45), scale = r.pick(style === 'phonk' || style === 'drift' || style === 'chase' ? [[0, 1, 3, 5, 7, 8, 10], [0, 2, 3, 5, 7, 8, 10], [0, 1, 4, 5, 7, 8, 10]] : [[0, 2, 3, 5, 7, 8, 10], [0, 2, 3, 5, 7, 8, 11], [0, 1, 3, 5, 7, 8, 10]]);
  const prog = r.pick(PROG), deg = d => scale[((d % 7) + 7) % 7] + 12 * floor(d / 7), snap = s => { const o = floor(s / 12) * 12, x = s - o; let b = 0; for (const q of scale) if (abs(q - x) < abs(b - x)) b = q; return o + b; };
  const rhy = (set) => { const a = new Set(r.pick(RH[set])); if (r() < .6) { const s = r.int(1, 15); a.has(s) ? a.delete(s) : a.add(s); } return [...a].sort((x, y) => x - y); };
  // 2-bar motif (A, A') + answer: chord-tone anchors on strong steps, small moves between
  const mkBar = set => { let d = r.pick([0, 0, 2, 4, 7]); return rhy(set).map(s => { if (s % 8 === 0) d = r.pick([0, 0, 4, 7, 2]); else d = clamp(d + r.pick([-2, -1, -1, 1, 1, 2, 0]), -2, 9); return [s, d]; }); };
  const set = style === 'trap' ? 'trap' : 'phonk', A = mkBar(set), A2 = A.map(([s, d], i) => [s, i >= A.length - 2 ? clamp(d + r.pick([-2, 1, 2, 3]), -2, 10) : d]), B = mkBar(set), bars = r.pick([[A, A2, A, B], [A, A2, B, A2], [A, B, A, A2]]);
  const ost = Array.from({ length: 8 }, (_, i) => i === 0 ? 0 : r.pick([0, 0, 2, 4, 4, 7, 1, 5])), kp = r.pick(KICKS[style]), kp2 = r.pick(KICKS[style]), stabR = rhy('stab');
  const hatDiv = r.pick([1, 2, 2]), rollAt = [r.pick([6, 14]), r.pick([7, 11, 15])], oct = style === 'trap' ? 60 : 60 + (r() < .4 ? 12 : 0), swing = style === 'trap' ? r.range(0, .12) : r.range(0, .06);
  const kick = (t, g = 1) => { put(drums, K.kick(), t, g * .95); const s = round(t * SR); for (let i = 0; i < 11000; i++) { const j = (s + i) % N, p = 1 - .72 * g * min(1, exp(-(i - 1300) / 2600)); if (p < pump[j]) pump[j] = p; } };
  const hatH = (t, g) => put(drums, K.hat(), t, g * .3, r.range(.15, .5) * (r() < .5 ? -1 : 1));
  const S2 = (b, f, t, g, sd = 0, w = 1) => { const l = f(0), q = f(1); put(b, l, t, g, 0, true, w ? q : l); if (sd) put(send, l, t, g * sd, 0, true, q); };
  const crash = (t, g) => { put(drums, K.crash(1), t, g, 0, true, K.crash(2)); };
  let echo = .25, side = 1;
  const lead = (t, m, d, g) => { const p = r.range(-.25, .25); side = -side; { const e = style === 'trap' ? K.bell(m, max(.5, d)) : K.cow(m, max(.18, min(.5, d * 1.6))); put(mel, e, t + echo, g * .24, side * .95); put(mel, e, t + echo * 2, g * .13, -side * .95); } if (style === 'trap') { const b = K.bell(m, max(.5, d)); put(mel, b, t, g * .62, p); put(send, b, t, g * .3, -p); } else { const b = K.cow(m, max(.18, min(.5, d * 1.6))); put(mel, b, t, g * .62, p); put(send, b, t, g * .22, -p); } };
  let prev = root - 12;
  segs.forEach((sg, si) => {
    const st = sg.bt / 4; echo = st * 3; const tot = sg.n * 4, hot = si > 0, bl = !sg.build ? 0 : min(tot >> 1, tot >= 24 ? 8 : 4), last = si === segs.length - 1;
    const T = s => sg.t + s * st + (s % 2 ? swing * st : 0);
    for (let s = 0; s < tot; s++) {
      const x = s % 16, bar = floor(s / 16), left = tot - s, t = T(s), rt = snap(prog[bar % 4]), inB = left <= bl, fill = last && left <= 4;
      if (s === 0) { crash(t, .34); if (si === 0) put(fx, K.sub(), t, .5); }
      if (inB) { // build: drop the low end, accelerate snares, climb
        const u = 1 - left / bl, sn = K.snare(), dv = left <= bl / 2 ? 2 : 1;
        for (let q = 0; q < dv; q++) { put(drums, sn, t + q * st / dv, .5 + .4 * u, .15 * (q ? 1 : -1)); put(send, sn, t + q * st / dv, .1); }
        if (style === 'epic') put(drums, K.taiko(1), t, .35 + .4 * u, 0);
        const m = root + 24 + deg(floor(u * 8)) + (oct > 66 ? 12 : 0);
        if (style === 'phonk' || style === 'drift' || style === 'trap') lead(t, m, st, .75 + .35 * u); else S2(mel, c => K.str(m + 12, st, c), t, .55 + .35 * u, .3);
        continue;
      }
      const pat = bars[bar % 4], K_ = bar % 2 ? kp2 : kp;
      // ── drums
      if (style === 'epic') {
        if (K_.includes(x)) { const g = x === 0 ? 1 : .72; put(drums, K.taiko(x % 8 ? 1 : 0), t, g * .85, x % 8 ? r.range(-.4, .4) : 0); put(send, K.taiko(1), t, g * .1); }
        if (x % 4 === 0) kick(t, x % 8 ? .5 : .8);
        if (hot && x % 8 === 4) { put(drums, K.snare(), t, .55); put(send, K.snare(), t, .25); }
        if (x % 2 === 0) hatH(t, hot ? .8 : .5);
      } else {
        if (K_.includes(x)) kick(t, x === 0 ? 1 : .9);
        const sn = style === 'trap' ? x === 8 : x === 4 || x === 12;
        if (sn) { const v = style === 'chase' ? K.snare() : K.clap(); put(drums, v, t, .78); put(send, v, t, .2); if (style !== 'trap' && hot) put(drums, K.snare(), t, .35); }
        if (style === 'chase' && [7, 9, 15].includes(x) && r() < .75) put(drums, K.snare(), t, .2, .1);
        const hd = style === 'chase' || style === 'drift' ? 2 : hatDiv;
        if (rollAt.includes(x) && style !== 'chase' && (bar % 2 || hot)) { const n = r.pick([3, 4, 2]); for (let q = 0; q < n; q++) hatH(t + q * st / n, .5 + .5 * q / n); }
        else if (x % hd === 0) hatH(t, x % 4 === 0 ? .7 : x % 4 === 2 ? 1 : .5);
        if ((style === 'drift' || style === 'chase' || hot) && x % 4 === 2) put(drums, K.open(), t, .17, .3);
      }
      if (fill) { put(drums, K.snare(), t, .35 + .1 * (4 - left), .1); if (left === 1) put(drums, K.snare(), t + st / 2, .6, -.1); }
      // ── bass
      if (style === 'chase') { const m = root - (root > 41 ? 12 : 0) + rt + [0, 0, 12, 0, 0, 12, 0, 7][x % 8]; put(bass, K.cbass(m, st * .92), t, x % 4 ? .5 : .62); }
      else if (style === 'epic') { if (x % 4 === 0) { const m = root - 12 + rt; put(bass, K.b808(m, m, sg.bt * .95, 2), t, .42); } }
      else if (K_.includes(x)) { const nx = K_.find(q => q > x) ?? 16, d = min(nx - x, left - bl) * st * .97, m = root - (root > 41 ? 12 : 0) + rt; const mm = m < 28 ? m + 12 : m, sl = r() < .4 && x ? prev : mm, end = r() < .22 && x > 4 ? mm + 12 : mm; put(bass, K.b808(sl, end, d, style === 'trap' ? 3.4 : 5.5), t, .55); prev = end; }
      // ── melody
      if (style === 'epic') {
        const m = root + 24 + snap(rt + deg(ost[x % 8])); S2(mel, c => K.str(m, st * .95, c), t, x % 4 ? .34 : .5, .25);
        if (hot) S2(mel, c => K.str(m + 12, st * .95, c), t, .24, .25);
        if (x === 0 || (hot && x === 6) || (bar % 2 && x === 12)) for (const iv of [0, 7, 12, 15]) S2(mel, c => K.brass(root + 12 + snap(rt + iv), x ? st * 2 : st * 5, c), t, .3, .3);
        if (x === 0) for (const iv of [0, 7, 12]) S2(mel, c => K.pad(root + 24 + snap(rt + iv), min(16, left - bl) * st, c), t, .13, .3);
      } else {
        const hit = style === 'chase' ? null : pat.find(q => q[0] === x);
        if (hit) { const nx = pat.find(q => q[0] > x)?.[0] ?? 16, m = root - 36 + oct + deg(hit[1]); lead(t, m, (nx - x) * st, x % 4 ? .85 : 1); if (hot) lead(t, m + 12, (nx - x) * st, .42); }
        if (style === 'chase') {
          if (stabR.includes(x)) for (const iv of [0, 3, 7]) S2(mel, c => K.stab(root + 24 + snap(rt + iv), st * 2, c), t, .3, .3);
          const n = ost[(x + bar * 3) % 8]; if (hot || bar % 2 || x >= 8) S2(mel, c => K.str(root + 36 + deg(n), st * .9, c), t, .34, .2);
        } else if (x === 0) for (const iv of [0, 7, 12]) S2(mel, c => K.pad(root + 12 + snap(rt + iv), min(16, left - bl) * st, c), t, .11, .25);
      }
    }
  });
  // ── tension + impact at every drop, exactly on time
  drops.forEach((d, i) => {
    const pr = i ? drops[i - 1] : 0, len = clamp((d - pr) * .7, 0, 1.7);
    if (len > .25) {
      const q = mkRng(hash(seed, 'rise', i)), e = t => pow(t / len, 2) * min(1, (len - t) / .012), s = () => norm(mul(layers(len, [filt(noise(len, q), 'bp', t => 500 * pow(16, t / len), 1.4), 1], [filt(osc(len, t => mtof(root + 12) * pow(4, t / len), 'saw', null, q()), 'lp', t => 500 + 5000 * t / len), .3]), e));
      put(fx, s(), d - len, .8, 0, true, s());
      const a = round((d - min(.075, len * .2)) * SR), b = round(d * SR); for (let j = max(0, a); j < b; j++) gapG[j] = max(.12, 1 - (j - a) / 260); // tiny breath before the hit
    }
    put(fx, K.sub(), d, .95); crash(d, .42);
    if (style === 'epic' || style === 'trap') for (const iv of [0, 7, 12]) S2(fx, c => K.brass(root + iv, 1.1, c), d, .3, .35);
  });
  const wet = plate(send, cfg.rt, true); for (let i = 0; i < N; i++) { const a = (mel.L[i] - mel.R[i]) * (style === 'epic' ? -.1 : .45), w = (wet.L[i] - wet.R[i]) * (style === 'epic' ? 0 : .5); mel.L[i] += a; mel.R[i] -= a; wet.L[i] += w; wet.R[i] -= w; }
  const out = bus(N), dg = cfg.drive, c = 1 / tanh(dg);
  for (const ch of ['L', 'R']) for (let i = 0, h1 = 0; i < N; i++) {
    const p = pump[i]; let v = drums[ch][i] * .8 + bass[ch][i] * p * .58 + (mel[ch][i] + wet[ch][i] * .9) * (.45 + .55 * p) * 1.05 + fx[ch][i] * .75;
    h1 += .3 * (v - h1); v += (v - h1) * 1.1; // presence shelf (~2.5 kHz up)
    out[ch][i] = tanh(v * gapG[i] * dg * .62) * c;
  }
  out.info = { bpm: segs.map(s => +(60 / s.bt).toFixed(2)), beats: segs.map(s => s.n), root };
  return out;
}

// ───────────────────────── public API ─────────────────────────
export function renderAudio({ dur = 12, seed = 1, style = 'phonk', sfx = [], drops = [] } = {}) {
  dur = clamp(+dur || 12, 1, 180); if (!Object.hasOwn(STY, style)) style = STYLES[hash('style', style, seed) % STYLES.length];
  const N = round(dur * SR), D = [...new Set((drops || []).map(Number).filter(t => t > .05 && t < dur - .05))].sort((a, b) => a - b).filter((t, i, a) => !i || t - a[i - 1] > .15);
  // SFX stem
  const s = bus(N), sSend = bus(N), dk = bus(N); let any = false;
  (sfx || []).forEach((e, i) => {
    if (!e) return; const t = Number(e.t); if (!Number.isFinite(t) || t >= dur || t < -1) return;
    const type = Object.hasOwn(SFX, e.type) ? e.type : 'pop', def = SFX[type], g = (Number.isFinite(+e.gain) && e.gain != null ? max(0, +e.gain) : 1) * def.level, pan = Number.isFinite(+e.pan) ? +e.pan : 0;
    const vs = hash(seed, i, type), b = renderSfx(type, vs, e.dur), alt = def.wide ? renderSfx(type, vs, e.dur) : null;
    if (alt) { const q = filt(b, 'hp', 350), n = round(.009 * SR); for (let k = 0; k < b.length; k++) alt[k] = b[k] - q[k] * .55 + (k >= n ? q[k - n] * .85 : 0); } // Haas-style width above 350 Hz
    put(s, b, max(0, t), g, pan * .8, false, alt); put(sSend, b, max(0, t), g * def.send, -pan * .5, false); put(dk, b, max(0, t), g * (def.big ? 1 : .4), 0, false); any = true;
  });
  if (any) {
    const w = plate(sSend, .8, false), fade = round(.02 * SR);
    for (const ch of ['L', 'R']) { const y = s[ch]; let h = 0; for (let i = 0; i < N; i++) { let v = y[i] + w[ch][i]; h += .003 * (v - h); v -= h; y[i] = tanh(v * 1.15) * (i > N - fade ? (N - i) / fade : 1); } }
    const p = max(peakOf(s.L), peakOf(s.R)), g = p > 0 ? .708 / p : 1; for (const y of [s.L, s.R]) for (let i = 0; i < N; i++) y[i] *= g * 1.12;
    limit(s, .7);
  }
  // music, loudness-matched, ducked under SFX
  const m = music(N, dur, seed, style, D), info = m.info, mg = pow(10, (-13 - lufs(m)) / 20), full = bus(N);
  let env = 0; const at = 1 - exp(-1 / (.004 * SR)), re = 1 - exp(-1 / (.16 * SR));
  for (let i = 0; i < N; i++) { const a = max(abs(dk.L[i]), abs(dk.R[i])); env += (a - env) * (a > env ? at : re); const g = mg * (1 - .62 * min(1, env * 1.5)); full.L[i] = m.L[i] * g + s.L[i] * .95; full.R[i] = m.R[i] * g + s.R[i] * .95; }
  // master: gain to target -> soft clip -> true-peak limiter, twice to settle loudness
  let out, g = pow(10, (-11 - lufs(full)) / 20);
  for (let k = 0; k < 3; k++) {
    out = bus(N);
    for (const ch of ['L', 'R']) { const x = full[ch], y = out[ch]; for (let i = 0; i < N; i++) { const v = x[i] * g, a = abs(v); y[i] = a < .6 ? v : (v < 0 ? -1 : 1) * (.6 + .5 * tanh((a - .6) / .5)); } }
    limit(out, .795); const L_ = lufs(out); if (abs(L_ + 11) < .3) break; g *= pow(10, clamp(-11 - L_, -6, 4) / 20);
  }
  return { full: interleave(out), sfx: interleave(s), sampleRate: SR, info: { style, seed, ...info } };
}

export function writeWav(path, buf, sampleRate = SR) { // interleaved stereo Float32 -> 16-bit PCM with TPDF dither
  const n = buf.length, b = Buffer.alloc(44 + n * 2), r = mkRng(1);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(sampleRate, 24); b.writeUInt32LE(sampleRate * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(clamp(round(buf[i] * 32767 + (buf[i] ? r() - r() : 0)), -32768, 32767), 44 + i * 2);
  writeFileSync(path, b); return path;
}

// CLI: node engine/audio.mjs --style phonk --dur 12 --out x.wav [--seed N --drops 4,8 --sfx "1:whoosh,2.5:impact" --stem sfx.wav]
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = {}; process.argv.slice(2).forEach((x, i, v) => { if (x.startsWith('--')) a[x.slice(2)] = v[i + 1]; });
  const t0 = performance.now(), res = renderAudio({ dur: +(a.dur || 12), seed: +(a.seed || 1), style: a.style || 'phonk', drops: a.drops ? a.drops.split(',').map(Number) : [], sfx: a.sfx ? a.sfx.split(',').map(e => { const [t, type, gain, pan] = e.split(':'); return { t: +t, type, gain, pan }; }) : [] });
  writeWav(a.out || 'out.wav', res.full); if (a.stem) writeWav(a.stem, res.sfx);
  console.log(JSON.stringify({ out: a.out || 'out.wav', ms: round(performance.now() - t0), ...res.info }));
}
