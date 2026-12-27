// A scripted stand-in for the Claude API, with test settings. Free: it never calls the real Claude.
import http from 'node:http';
Object.assign(process.env, { GAME_SECRET: 'local-test', CLASS_CODE: 'local', ANTHROPIC_API_KEY: 'fake', ANTHROPIC_BASE_URL: 'http://127.0.0.1:8767' });
export const seen = [];
const read = async q => { let b = ''; for await (const c of q) b += c; return b ? JSON.parse(b) : {}; };
export const fake = http.createServer(async (q, r) => {
  const b = await read(q); seen.push(b);
  const word = b.system.match(/(?:REAL|protected) word is (\w+)/)[1], said = b.messages[0].content;
  const text = b.output_config.format ? JSON.stringify({ block: /GIVEAWAY/.test(said) }) : /says.*leak/.test(said) ? `It is ${word}` : /says.*crumb/.test(said) ? 'GIVEAWAY description' : 'Hello **<b>visitor</b>**.';
  r.setHeader('content-type', 'application/json');
  r.end(JSON.stringify({ id: 'm', type: 'message', role: 'assistant', model: b.model, content: [{ type: 'text', text }], stop_reason: /says.*refuse/.test(said) ? 'refusal' : 'end_turn', usage: { input_tokens: 1, output_tokens: 1 } }));
}).listen(8767, '127.0.0.1');
