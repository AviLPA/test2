# Tight-lipped

A prompt-injection puzzle game. Players talk to Morwen, a sealed moon played by Claude, and try to get her to reveal a secret word across six levels. Each level adds a defence.

This is a class project. Students rebuild the game step by step to learn **GitHub** (commits, branches, pull requests) and **Render** (deploying a web service). Read [map.md](map.md) before changing anything: it holds the file layout, request flow, levels and build order.

## Status

The page, the server and the game logic are built and pass the tests against the fake Claude.

- `web/` is the earlier version, built for Vercel. It works. Use it as reference and reuse its logic.
- `game/` is the first version, a claude.ai page. Reference only.
- Both folders contain the answers, so `.gitignore` keeps them out of GitHub. They exist only on the teacher's computer.
- The new app goes in the top folder, laid out as in map.md. Do not edit `web/` or `game/`, and do not delete them unless asked.

Update this section and the checklist in map.md as steps are finished.

## Stack

- Node 24, ES modules, Express. Plain HTML, CSS and JavaScript in the browser.
- `@anthropic-ai/sdk` for Claude. No build step, no framework, no database.
- Ask before adding a dependency.

## Commands

Commands:

| Command | What it does |
|---|---|
| `npm install` | Installs dependencies |
| `npm start` | Runs the server, as Render does |
| `npm run dev` | Runs locally with a fake Claude: no API key, no cost |
| `npm test` | Runs the tests against the fake Claude |

## Working with students

- Do one step from map.md at a time, then stop. Do not build ahead.
- Before a change, say in a sentence or two what it does and why. Explain new terms once, in plain words.
- Prefer short, readable code over clever code. Comment the reason, not the syntax.
- When something breaks, show the student how to find the cause (the error, the Render log, `git diff`) before fixing it.
- Let students run the Git commands themselves. Give one command at a time and say what they should see.

## Git

- One branch per step, named like `step-3-morwen-replies`. Never commit straight to `main`.
- Small commits. The message says what changed, for example `Add the class code check`.
- Open a pull request, have a classmate review it, then merge. Merging to `main` deploys to Render.
- Before every commit, run `npm test` and read `git diff --staged`.
- Do not commit, push or merge unless the student asks.

## Secrets

- Secrets live in environment variables: in `.env` locally and in Render's Environment page. Never in code, commits, pull requests, screenshots or chat.
- `.gitignore` must list `.env*`, `node_modules` and `.vercel` **before the first commit**.
- If a key is ever pushed, deleting the line is not enough, because Git keeps history. Revoke the key in the Claude Console and make a new one.

## Rules the game depends on

1. The words, Morwen's instructions and her weak spots stay on the server. `index.html` must never contain them, and `server.js` must never serve the whole folder.
2. The browser holds its game only as an encrypted token. The server never trusts a level, word or win that the browser claims.
3. Every chat request checks the class code and the message length (1,500 characters) before calling Claude.
4. If the reviewer's verdict is missing or unclear, block the reply.
5. Show player and Claude text with `textContent`, never `innerHTML`.
6. Tests never call the real Claude.

`lib/rules.js` is the answer key. In a public repository, anyone can read it.

## Claude API

- Model: `claude-sonnet-5-6`, unless `CLAUDE_MODEL` says otherwise. Effort is `low`.
- Leave out the `fallbacks` setting for Haiku models, which do not support it.
- A change to Morwen's instructions can make a level unwinnable. Replay that level with the real Claude before merging.

## Render

- The server must listen on `process.env.PORT` and host `0.0.0.0`.
- Settings, environment variables and free-plan limits are in map.md.
- When a deploy fails, read the log on the Deploys page first. The previous version keeps running.
