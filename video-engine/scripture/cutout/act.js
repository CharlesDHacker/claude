// Moves cut-out figures between key poses. The face goes first, then the body, elbows, hands (each a little later), hands travel in arcs, hair drags behind, eyes lead the head.
import { CAST, POSE } from './cast.js';
export const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), lerp = (a, b, k) => a + (b - a) * k;
export const spring = (u, f = 11, d = 8) => u < -.1 ? 0 : u < 0 ? -.07 * Math.sin(Math.PI * (u + .1) / .1) : 1 - Math.exp(-d * u) * Math.cos(f * u);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), hash = n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
const mix = (a, b, k) => a == null ? b : b == null ? a : typeof a == 'number' ? lerp(a, b, k) : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : k > .4 ? b : a;

// Named expressions: emo('smug'), emo('furious', { look: -1 }). [eyes, brow, mouth, fx, more]
export const EMO = Object.fromEntries(Object.entries({
  calm: ['calm', 'flat', 'line'], happy: ['calm', 'up', 'smile'], joy: ['happy', 'up', 'grin'], laugh: ['cry', 'up', 'laugh'], laughcry: ['cry', 'worry', 'laugh', ['tear', 'spray']], smug: ['smug', 'one', 'smirk'], sly: ['smug', 'doubt', 'cat'], cheeky: ['wink', 'up', 'tongue'],
  proud: ['closed', 'high', 'smirk', 'shine'], evil: ['glare', 'fury', 'evil', 'gloom'], determined: ['glare', 'angry', 'line'], annoyed: ['half', 'low', 'side', 'vein'], angry: ['glare', 'angry', 'grit'], furious: ['glare', 'fury', 'yell', ['vein', 'flush', 'steam']], pout: ['calm', 'angry', 'pout', 'blush'],
  deadpan: ['bored', 'flat', 'line'], bored: ['bored', 'low', 'side'], doubt: ['half', 'doubt', 'side'], confused: ['dot', 'doubt', 'o', 'ask'], surprised: ['wide', 'high', 'o', 'bang'], shock: ['shock', 'high', 'gasp'], horror: ['blank', 'worry', 'gasp', 'gloom'], panic: ['shock', 'worry', 'yell', 'spray'], nervous: ['dot', 'worry', 'wavy', 'sweat'], scared: ['shock', 'worry', 'chatter', 'gloom'],
  sad: ['calm', 'worry', 'frown', 'tear'], teary: ['teary', 'worry', 'wavy'], sob: ['cry', 'worry', 'sob', 'tears'], pain: ['squint', 'worry', 'grit', 'tear'], disgust: ['half', 'doubt', 'ew', 'green'], shy: ['calm', 'worry', 'wavy', 'blush'], love: ['heart', 'up', 'grin', ['blush', 'hearts']], amazed: ['star', 'high', 'grin', 'shine'], dizzy: ['spiral', 'worry', 'wavy', 'stars'], ko: ['x', 'worry', 'tongue', 'stars'], twitch: ['twitch', 'doubt', 'grit', 'vein'], hungry: ['star', 'up', 'cat', 'drool'], sleep: ['closed', 'flat', 'o', 'bubble'],
}).map(([n, [eyes, brow, mouth, fx]]) => [n, { eyes, brow, mouth, ...(fx ? { fx } : {}) }]));
export const emo = (n, o = {}) => ({ ...EMO[n], ...o });
const NOBLINK = new Set(['happy', 'closed', 'squint', 'cry', 'shock', 'blank', 'star', 'heart', 'spiral', 'x', 'wink', 'twitch', 'dot']);
const MOOD = { smile: .8, grin: 1, laugh: 1, cat: .7, tongue: .7, smirk: .5, evil: 1, frown: -.8, grit: -1, yell: -1, sob: -1, ew: -.9, pout: -.6, wavy: -.5, chatter: -.9 };

const pose = (who, k) => ({ ...(typeof k.pose == 'string' ? POSE[k.pose](CAST[who].B) : k.pose || {}), tilt: 0, lean: 0, hx: 0, hy: 0, dx: 0, dy: 0, ...k });
const arc = (a, b, k, s, amt) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), o = mix(a, b, k); if (d < 45) return o; let nx = -dy / d, ny = dx / d; if (nx * s < 0 || (Math.abs(nx) < .2 && ny > 0)) { nx = -nx; ny = -ny; } const q = Math.sin(Math.PI * cl(k)) * d * amt; return [o[0] + nx * q, o[1] + ny * q]; };
function blend(a, b, K) { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) { if (q == 'face' || q == 'at' || q == 'pose') continue; const x = a[q], y = b[q];
  if (q == 'L' || q == 'R') { const s = q == 'L' ? -1 : 1; o[q] = {}; for (const r of new Set([...Object.keys(x || {}), ...Object.keys(y || {})])) o[q][r] = (r == 'e' || r == 'h') && x[r] && y[r] ? arc(x[r], y[r], r == 'e' ? K.elbow : K.hand, s, r == 'e' ? .08 : .17) : r == 'rot' && x[r] != null && y[r] != null ? lerp(x[r], y[r], K.wrist) : K.hand > .4 ? y[r] : x[r]; }
  else o[q] = mix(x, y, q == 'tilt' || q == 'hx' || q == 'hy' ? K.head : K.body); } return o; }
const find = (keys, t) => { let i = 0; while (i + 1 < keys.length && t >= keys[i + 1].at - .1) i++; return i; };
function solve(who, keys, t) { const i = find(keys, t), b = pose(who, keys[i]), a = i ? pose(who, keys[i - 1]) : b, u = t - keys[i].at, S = keys[i].soft, g = (d, f, z) => !i ? 1 : S ? ease((u - d) / S) : spring(u - d, f, z);
  const K = { body: g(0, 11, 8), head: g(.025, 12, 7.5), elbow: g(.02, 11, 8), hand: g(.05, 12.5, 7.2), wrist: g(.085, 13, 6) }, p = blend(a, b, K); return { i, a, b, u, K, p }; }

// keys: [{ at, pose, face, tilt, lean, hx, hy, dx, dy, paw, wag, ear, soft, still }]   talk: 0..1 now   vis: { vw, shut } from the word being said
export function act(who, keys, t, talk = 0, seed = 0, vis = null) { if (!Array.isArray(keys)) keys = [{ at: 0, ...keys }];
  const { i, a, b, u, K, p } = solve(who, keys, t), was = solve(who, keys, t - .07).p, live = keys[i].still ? 0 : 1, hard = i && !keys[i].soft;
  const pop = hard ? Math.exp(-7 * Math.max(0, u)) * Math.sin(16 * Math.max(0, u)) : 0, wind = hard && u < 0 ? Math.sin(Math.PI * (u + .1) / .1) : 0, br = Math.sin(t * 2.3 + seed);
  p.sy = 1 + .055 * pop * (keys[i].pop ?? 1) - .045 * wind + .006 * br; p.t = t + seed;
  const vx = p.dx - was.dx, step = i ? Math.abs(b.dx - a.dx) : 0; if (step > 30) p.dy -= Math.sin(Math.PI * cl(K.body)) * Math.min(44, step * .16); // a shift sideways is a little hop, leaning into it
  p.lean += cl(vx * .0011, -.1, .1); p.sw = cl((p.tilt - was.tilt) * 1.1 + (p.lean - was.lean) * .9 + vx * .002, -.24, .24) + .012 * Math.sin(t * 1.9 + seed); // hair and cloth drag
  const w = live * Math.tanh(2.6 * Math.sin(t * .95 + seed * 1.7)) / .99; p.lean += .016 * w; p.dx += 4 * w; p.tilt -= .014 * w; // weight from one leg to the other
  p.tilt += .014 * Math.sin(t * 1.7 + seed) + talk * .035 * Math.sin(t * 6.3 + seed); p.lean += .008 * Math.sin(t * 1.3 + seed); p.hy += br * 1.5 - talk * 7;
  if (p.L) { p.L = { ...p.L, h: [p.L.h[0] + 2 * Math.sin(t * 2 + seed) - talk * 2, p.L.h[1] + 2.5 * br - talk * 5] }; p.R = { ...p.R, h: [p.R.h[0] + 2 * Math.sin(t * 2.2 + seed + 1) + talk * 3, p.R.h[1] + 2.5 * br - talk * 9] }; }
  // face: switches just before the body moves and opens up over .16 s; eyes travel first, the head turns after them
  const A = a.face || {}, Bf = b.face || {}, f = { ...(!i || u > -.03 ? Bf : A) }, fm = i ? cl((u + .03) / .16) : 1; f.t = t + seed; if (i && u > -.03 && fm < 1) { f.fm = fm; f.from = A; }
  if (i) { const kl = ease((u + .1) / .11), kt = ease((u + .04) / .22); f.look = lerp(A.look || 0, Bf.look || 0, kl); f.lookY = lerp(A.lookY || 0, Bf.lookY || 0, kl); f.turn = lerp(A.turn || 0, Bf.turn || 0, kt); const d = Math.abs((Bf.turn || 0) - (A.turn || 0)); if (d > .25) { p.hy += 16 * d * Math.sin(Math.PI * kt); if (kt > .15 && kt < .6 && !NOBLINK.has(f.eyes)) f.blink = .7; } }
  const n = Math.floor(t * 1.15 + seed), dart = live && hash(n + seed) > .45 ? (hash(n * 3 + seed) - .5) * .5 : 0; f.look = cl((f.look || 0) + dart, -1.15, 1.15);
  const x = ((t * .37 + seed * .31) % 1) / .055; if (!NOBLINK.has(f.eyes) && !f.blink) { if (x < 1) f.blink = x < .22 ? .6 : x < .62 ? 1 : .5; if (i && Bf.eyes != A.eyes && u > -.07 && u <= -.03) f.blink = .8; }
  if (talk > .1 && !(talk > .4 && !vis?.shut && /yell|laugh|sob/.test(f.mouth))) { f.mood = f.mood ?? MOOD[f.mouth] ?? (f.brow == 'angry' || f.brow == 'fury' ? -.6 : 0); f.mouth = 'talk'; f.open = vis?.shut ? .06 : talk; f.vw = vis?.vw || 0; delete f.from; }
  p.face = f; return p; }
