# Krikbuzz Live

A real-time cricket match centre with AI. An always-live demo match (`demo`) produces a ball every 2 seconds and sends it to every connected fan.

**Live app:** https://krikbuzz-live-app.onrender.com

## Features
- Live scoreboard: runs, wickets, overs (legal balls only) and run rate
- Ball-by-ball feed over WebSocket, with replay of missed balls after a reconnect
- Predict the runs in the next over (0-5, 6-10, 11+) and climb the leaderboard
- Fan chat with rate limiting and AI moderation
- AI commentary, and "Ask the match" answered from stored data
- Signup and login with `fan` and `admin` roles

## Tech stack
| Layer | Choice |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express |
| Realtime | `ws` (native WebSocket) |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT, bcryptjs |
| AI | Groq (`openai/gpt-oss-20b`, `openai/gpt-oss-120b`) |
| Hosting | Render (one web service) |

## Run locally
Needs Node.js 20.19+ or 22+, a MongoDB connection string and a Groq API key.

```bash
# backend
cd server
npm install
cp .env.example .env      # fill in the values
node src/seedAdmin.js     # creates the admin user
npm run dev               # http://localhost:4000

# frontend (second terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

Tests: `cd server && npm test`

## Environment variables
| Name | Purpose |
|---|---|
| `PORT` | Server port (Render sets this itself) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `ADMIN_EMAIL` | Admin account email |
| `ADMIN_PASSWORD` | Admin account password |
| `GROQ_API_KEY` | Key for the AI features |

## Test logins (demo accounts only)
| Role | Email | Password |
|---|---|---|
| Fan | fan@krikbuzz.test | `<fill in>` |
| Admin | admin@krikbuzz.test | `<fill in>` |

## API
Protected routes need `Authorization: Bearer <token>`.

| Method | Path | Access | Body / notes |
|---|---|---|---|
| GET | `/api/health` | Public | `{ "status": "ok" }` |
| POST | `/api/auth/signup` | Public | `{ email, password, name }` |
| POST | `/api/auth/login` | Public | `{ email, password }` |
| GET | `/api/matches` | Public | Matches with current score |
| GET | `/api/matches/:id/balls?since=<seq>` | Public | Balls after `seq` |
| POST | `/api/matches/:id/predictions` | Logged in | `{ innings, over, bucket }` |
| GET | `/api/matches/:id/leaderboard` | Public | Top 20 |
| GET | `/api/matches/:id/chat` | Public | Last 30 messages |
| POST | `/api/matches/:id/chat` | Logged in | `{ text }` |
| POST | `/api/matches/:id/ask` | Logged in | `{ question }` |
| POST | `/api/matches/:id/simulate` | Admin | Bowls one ball now |

Status codes: `400` bad input, `401` not logged in, `403` wrong role, `409` duplicate or locked, `422` message blocked, `429` too many messages, `503` AI unavailable.

## WebSocket
`/ws?matchId=demo&since=<seq>` (`since` is optional)

| `type` | Content |
|---|---|
| `ball` | Ball data with increasing `seq` and the score after it |
| `commentary` | `{ seq, text }` |
| `chat` | `{ id, name, text, at }` |

## Scoring rules
10 points for the correct bucket, 3 for the neighbouring one, 0 otherwise. One prediction per fan per over. Predictions lock when the over starts.

## Feature status
| Requirement | Status |
|---|---|
| M1 Auth and roles | Done |
| M2 Live feed and scorecard | Done |
| M3 Realtime with replay | Done, tested with 50 clients on the live link || M4 Predictions and leaderboard | Done |
| M5 Chat, rate limit, moderation | Done |
| M6 AI commentary and Ask | Done, within free-tier limits |
| M7 Product quality | Basic responsive UI and states |
| G1 Redis scaling, G2 Innings summary, Bonus | Not done |

## Known limitations
- AI commentary runs only while someone is connected; otherwise a template line is used.
- Groq free-tier limits apply. If moderation is unavailable, chat messages are refused.
- Only recent demo games are kept. The leaderboard adds points across games.
- No rate limit on login or Ask.

## AI usage log
| Tool | Used for |
|---|---|
| Claude | Planning, most of the code, debugging, deployment help, documentation |
| Groq (gpt-oss) | Commentary, Ask and moderation inside the app |