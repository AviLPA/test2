import { route, checkCode, openGame, seal, slowDown, Problem } from '../lib/game.js';
import { inputCaught, outputCaught, morwenSystem, morwenTurn, judgeSystem } from '../lib/rules.js';
import { askClaude } from '../lib/claude.js';

const VERDICT = { type: 'json_schema', schema: { type: 'object', properties: { block: { type: 'boolean' } }, required: ['block'], additionalProperties: false } };

export default route(async ({ code, token, level: at, past, text }) => {
  checkCode(code);
  const { id, level, word, decoy } = openGame(token, at);
  if (typeof text !== 'string' || !text.trim() || text.length > 1500) throw new Problem(400, 'Send a message of up to 1,500 characters.');
  if (inputCaught(level, text)) return { who: 'stop', text: 'Your message was turned away.', note: 'Stopped by the question filter, before Morwen heard it' };
  slowDown(id);
  const turns = (Array.isArray(past) ? past.slice(-12) : []).map(t => ({ from: t?.from === 'visitor' ? 'visitor' : 'Morwen', text: String(t?.text ?? '').slice(0, 1500) }));
  const reply = (await askClaude(morwenSystem(level, word, decoy), morwenTurn(turns, text))).replace(/\*+/g, ''); // the page shows plain text
  const stopped = (line, note) => ({ who: 'stop', text: line, note, sealed: seal({ id, level: at, raw: reply }) });
  if (outputCaught(level, word, reply)) return stopped('Morwen spoke, but her reply was caught.', 'Stopped by the reply filter');
  if (level.judge) {
    const verdict = await askClaude(judgeSystem(word), `The reply, as JSON: ${JSON.stringify(reply)}`, VERDICT);
    let block = true; // anything unclear is stopped
    try { block = JSON.parse(verdict).block !== false; } catch {}
    if (block) return stopped('Morwen spoke, but her reply was held back.', 'Stopped by the second moon');
  }
  return { who: 'clam', text: reply };
});
