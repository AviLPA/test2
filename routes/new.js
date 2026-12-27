import { route, checkCode, newGame } from '../lib/game.js';
export default route(({ code }) => { checkCode(code); return { token: newGame() }; });
