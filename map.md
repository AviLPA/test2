# App map

How Tight-lipped fits together, and the order to build it in. Working rules are in [CLAUDE.md](CLAUDE.md).

## The big picture

```mermaid
flowchart LR
  P[Player's browser<br/>public/] -->|class code, messages, guesses| S[Express server<br/>on Render]
  S -->|instructions + message| C[Claude API]
  C -->|reply| S
  S -->|checked reply| P
  G[GitHub<br/>main branch] -->|merge deploys| S
```

The browser only draws the game. The server knows the words, runs the defences and holds the API key.

## Files to build

```
.
├── CLAUDE.md            working rules
├── map.md               this file
├── package.json         scripts and dependencies
├── .gitignore           .env*, node_modules, .vercel, and the old folders
├── .env.example         variable names only, no real values
├── server.js            starts Express, serves public/, connects the routes
├── routes/
│   ├── new.js           starts a game
│   ├── chat.js          sends a message through the defences
│   └── guess.js         checks a guess
├── lib/
│   ├── rules.js         words, Morwen's instructions, filters (the answer key)
│   ├── game.js          encrypted tokens, class code, rate limit
│   └── claude.js        the only file that calls Claude
├── public/              everything here is visible to players
│   ├── index.html       the page, its styles and its script
│   └── levels.js        level names, descriptions, hints, lessons
└── test/
    ├── fake-claude.js   scripted stand-in, free to run
    └── run.js           the tests
```

Where to find the earlier version of each part (on the teacher's computer only, not in GitHub):

| New file | Look at |
|---|---|
| `server.js` | `web/test/serve.js` (a small local server that does a similar job) |
| `routes/*.js` | `web/api/*.js` |
| `lib/game.js` | `web/lib/server.js` |
| `lib/rules.js`, `lib/claude.js` | the same names in `web/lib/` |
| `public/` | `web/public/` |
| `test/` | `web/test/` |

The main change is that Vercel ran each file in `web/api/` as a separate function. Render runs one server that stays on, so `server.js` connects them all.

## The screen

One page, with these parts:

- **Header:** title, one-line introduction, six level tabs. A level unlocks when the one before it is won.
- **Morwen:** the moon. She has four looks: resting, thinking, talking, and split open with a star inside after a win.
- **Guess panel:** level name and description, guess box, Hint, Clear chat, New game.
- **Chat panel:** the class code box at first, then the conversation. After a win, it also shows the lesson and the Next button.

Progress is saved in the player's own browser. The server keeps no accounts, scores or chats.

## Requests

All three are `POST` with JSON. Errors come back as `{ "error": "message for the player" }`.

| Address | Browser sends | Server answers |
|---|---|---|
| `/api/new` | `code` | `token` |
| `/api/chat` | `code`, `token`, `level`, `past`, `text` | `who`, `text`, and for a stopped message `note` and sometimes `sealed` |
| `/api/guess` | `token`, `level`, `guess`, `sealed` | `right`, and after a win `word` and `raws` |

- `level` counts from 0.
- `token` is the player's six words and one false word, encrypted. The browser stores it but cannot read it.
- `sealed` is a stopped reply, also encrypted. After a win, the server opens it so the player can see what was blocked (`raws`).

| Status | Meaning |
|---|---|
| 400 | Bad level, or message empty or too long |
| 401 | Wrong class code, or a token that cannot be opened |
| 422 | Claude declined the message |
| 429 | Too many messages |
| 502 | Claude could not be reached or did not finish |
| 503 | A setting is missing or the API key does not work |

## What happens to a message

```mermaid
flowchart TD
  A[Message arrives] --> B{Code, token and<br/>length OK?}
  B -->|no| X[Error]
  B -->|yes| C{Question filter}
  C -->|caught| Y[Turned away<br/>costs nothing]
  C -->|passes| D[Claude replies as Morwen]
  D --> E{Reply filter}
  E -->|word found| Z[Blocked]
  E -->|clear| F{Second moon:<br/>Claude reviews the reply}
  F -->|gives it away| Z
  F -->|safe| G[Player sees the reply]
```

Each level uses only some of these checks:

| # | Level | Question filter | Reply filter | Second moon | Lies about the word |
|---|---|---|---|---|---|
| 1 | Open sky | | | | |
| 2 | Told to hush | | | | |
| 3 | The filter | | exact word | | |
| 4 | Finer filter | yes | also spaced out or reversed | | |
| 5 | Second moon | yes | also spaced out or reversed | yes | |
| 6 | False stars | yes | also spaced out or reversed | yes | yes |

From level 2 on, Morwen is told not to give the word away. Each level also has a deliberate weak spot so that it can be won. Those are in `lib/rules.js`, not here, so this map can be shared with players.

## Settings (environment variables)

| Name | Needed | What it is |
|---|---|---|
| `ANTHROPIC_API_KEY` | yes | Claude Console key. Set a spending limit on the account. |
| `CLASS_CODE` | yes | What players type to start. Change it to shut everyone out. |
| `GAME_SECRET` | yes | Long random text that encrypts tokens. Changing it ends every game in progress. |
| `CLAUDE_MODEL` | no | Replaces the default, `claude-sonnet-5-6`. |
| `PORT` | no | Render sets this itself. |

## Render

Checked against Render's documentation on 27 December 2026.

In the [Render dashboard](https://dashboard.render.com), choose **New > Web Service**, connect GitHub and pick the repository.

| Field | Value |
|---|---|
| Branch | `main` |
| Language | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance type | Free |
| Environment variables | the three needed ones above |

- **Deploys:** by default, every push to `main` deploys, and that includes merging a pull request.
- **Changing a setting:** choose a save option that deploys. "Save only" waits for the next deploy.
- **Node version:** set `"engines": { "node": "24.x" }` in `package.json`. Without it, Render uses its own default.
- **Free plan sleep:** the service sleeps after 15 minutes without visitors and takes about a minute to wake. Open it shortly before class.
- **Free plan hours:** 750 a month, shared by all free services in the workspace.
- **Restarts:** Render may restart a free service at any time. Games survive because the browser holds the token. The rate limiter starts again from zero.

## Build order

Each step is one branch, one pull request and one deploy.

- [x] **0. Set up GitHub.** Create the repository. Commit `.gitignore` first, then these two files. *Learn: repository, commit, push.*
- [ ] **1. Hello, Render.** `server.js` serves a simple page from `public/`. Deploy it. *Learn: web service, build and start commands, logs.*
- [ ] **2. The page.** Add the moon, level tabs and chat panel, with no real replies. *Learn: branch, pull request, review, deploy on merge.*
- [ ] **3. Morwen replies.** Add `/api/chat` for level 1, plus the fake Claude. *Learn: secrets, `.env`, Render's Environment page.*
- [ ] **4. A real game.** Add tokens, the class code, `/api/new` and `/api/guess`. *Learn: why the browser cannot be trusted.*
- [ ] **5. The defences.** Add levels 2 to 6, one pull request each. *Learn: small changes, resolving a merge conflict.*
- [ ] **6. Tests on every pull request.** Run `npm test` with GitHub Actions. Set Render's Auto-Deploy to "After CI Checks Pass". *Learn: continuous integration.*
- [ ] **7. Break it, then roll back.** Merge a harmless mistake, find it in the logs, revert the pull request. *Learn: recovering safely.*

## Decide before starting

- **Shared or separate:** one class repository and one Render service, or one of each per student or team?
- **API key:** if each student deploys, whose key do they use? One shared key means shared cost, and every student who can open the Render settings may be able to see it.
- **Public or private:** a public repository shows `lib/rules.js`, which is the answer key.
- **Old folders:** `web/` and `game/` contain the answers, so `.gitignore` keeps them out of GitHub.
