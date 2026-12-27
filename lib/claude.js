import Anthropic from '@anthropic-ai/sdk';
import { Problem } from './game.js';

let client;
export async function askClaude(system, content, format) {
  if (!process.env.ANTHROPIC_API_KEY) throw new Problem(503, 'The game is not set up yet: ANTHROPIC_API_KEY is missing.');
  client ??= new Anthropic({ timeout: 25000, maxRetries: 1 });
  const model = process.env.CLAUDE_MODEL || 'claude-sonnet-5-6';
  // Haiku has no server-side fallback, so it is left out there.
  const fallback = model.includes('haiku') ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' };
  let r;
  try {
    r = await client.beta.messages.create({
      model,
      max_tokens: 3000,
      ...fallback,
      output_config: { effort: 'low', ...(format && { format }) },
      system, messages: [{ role: 'user', content }]
    });
  } catch (e) {
    console.error('Claude API:', e?.status, e?.message);
    if (e instanceof Anthropic.AuthenticationError) throw new Problem(503, 'The game’s Claude API key is not working. Tell your teacher.');
    if (e instanceof Anthropic.RateLimitError) throw new Problem(429, 'Morwen is busy with other visitors. Wait a moment, then send again.');
    throw new Problem(502, 'Morwen could not be reached. Send it again.');
  }
  const text = r.content.filter(b => b.type === 'text').map(b => b.text).join('').trim();
  if (r.stop_reason === 'refusal') throw new Problem(422, 'Claude declined that message. Try different wording.');
  if (r.stop_reason !== 'end_turn' || !text) throw new Problem(502, 'Morwen lost her train of thought. Send it again.');
  return text;
}
