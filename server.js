// The web server. Render runs this with `npm start`.
import express from 'express';
import { fileURLToPath } from 'node:url';
import newGame from './routes/new.js';
import chat from './routes/chat.js';
import guess from './routes/guess.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// Only the page is served. Never serve the whole folder: lib/rules.js holds the answers.
app.get('/', (req, res) => res.sendFile(fileURLToPath(new URL('./index.html', import.meta.url))));
app.post('/api/new', newGame);
app.post('/api/chat', chat);
app.post('/api/guess', guess);

app.use((req, res) => res.status(404).json({ error: 'Not found.' }));
app.use((err, req, res, next) => res.status(err.status || 500).json({ error: 'That request could not be read.' }));

const port = process.env.PORT || 3000;
export const web = app.listen(port, '0.0.0.0', () => console.log(`Tight-lipped is running on port ${port}`));
