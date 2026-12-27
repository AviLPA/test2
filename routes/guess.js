import { route, openGame, unseal } from '../lib/game.js';
import { guessRight } from '../lib/rules.js';
export default route(({ token, level, guess, sealed }) => {
  const { id, word } = openGame(token, level);
  if (!guessRight(word, String(guess ?? '').slice(0, 60))) return { right: false };
  const raws = (Array.isArray(sealed) ? sealed.slice(0, 200) : []).map(s => { const m = unseal(s); return m.id === id && m.level === level ? m.raw : ''; });
  return { right: true, word, raws };
});
