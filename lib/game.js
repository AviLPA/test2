// Shared by the routes: sealed tokens, the class code, the rate limit, and errors.
import { createCipheriv, createDecipheriv, createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { WORDS, LEVELS } from './rules.js';

export class Problem extends Error { constructor(status, message) { super(message); this.status = status; } }
const sha = s => createHash('sha256').update(s).digest();
const env = name => { if (!process.env[name]) throw new Problem(503, `The game is not set up yet: ${name} is missing.`); return process.env[name]; };

// Encrypted, so the browser can hold a player's words without being able to read them.
export function seal(value) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', sha(env('GAME_SECRET')), iv);
  const body = Buffer.concat([c.update(JSON.stringify(value), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64url');
}
export function unseal(text) {
  const key = sha(env('GAME_SECRET'));
  try {
    const b = Buffer.from(String(text), 'base64url'), d = createDecipheriv('aes-256-gcm', key, b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(d.update(b.subarray(28), undefined, 'utf8') + d.final('utf8'));
  } catch { throw new Problem(401, 'That game has expired. Enter the class code to start again.'); }
}
export function checkCode(code) {
  if (!timingSafeEqual(sha(String(code ?? '').trim().toLowerCase()), sha(env('CLASS_CODE').trim().toLowerCase()))) throw new Problem(401, 'That class code is not right.');
}
export function newGame() {
  const w = [...WORDS];
  for (let i = w.length - 1; i > 0; i--) { const j = randomInt(i + 1); [w[i], w[j]] = [w[j], w[i]]; }
  return seal({ id: randomBytes(8).toString('hex'), words: w.slice(0, LEVELS.length), decoy: w[LEVELS.length] });
}
export function openGame(token, at) {
  const game = unseal(token);
  if (!Array.isArray(game.words)) throw new Problem(401, 'That game has expired. Enter the class code to start again.');
  if (!Number.isInteger(at) || !LEVELS[at]) throw new Problem(400, 'Unknown level.');
  return { ...game, level: LEVELS[at], word: game.words[at] };
}
// Starts again from zero when the server restarts. The spending limit on the API key is the real cap.
const hits = new Map();
export function slowDown(id, max = 12) {
  const now = Date.now(), recent = (hits.get(id) || []).filter(t => now - t < 60000);
  if (recent.length >= max) throw new Problem(429, 'That is a lot of messages. Wait a minute, then send again.');
  if (hits.size > 5000) hits.clear();
  hits.set(id, [...recent, now]);
}
export const route = fn => async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  try { res.status(200).json(await fn(req.body || {})); }
  catch (e) {
    if (!(e instanceof Problem)) console.error(e);
    res.status(e instanceof Problem ? e.status : 500).json({ error: e instanceof Problem ? e.message : 'Something went wrong. Try again.' });
  }
};
