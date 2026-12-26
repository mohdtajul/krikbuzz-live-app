# Architecture

```mermaid
flowchart LR
  SIM[Ball simulator] --> DB[(MongoDB)]
  SIM --> HUB[WebSocket hub]
  HUB --> UI[React client]
  UI --> API[Express API]
  API --> DB
  API --> LLM[Groq]
  SIM --> LLM
```

## Data model
- User: email, name, passwordHash, role
- Ball: matchId, seq, game, innings, over, ball, batter, bowler, runs, extra, legal, wicket, score, commentary
- Prediction: matchId, game, userId, innings, over, bucket, points (unique per fan per over)
- Message: matchId, userId, name, text

## Reconnect
The client sends its last seq. The server queues live balls, sends missed balls from the DB, then the queue. `lastSeq` blocks duplicates.

## Stopping invented stats
Stats are computed in code. The model only sees these facts. Answers containing numbers not in the facts are rejected. This does not catch a correct number used wrongly.

## Trade-offs
- `ws` instead of Socket.IO: the contract needs a plain `/ws` endpoint.
- One server: simple, but no horizontal scaling.
- Commentary is batched per 6 balls to save quota, so lines arrive late.
- Chat rate limit is in memory and resets on restart.

## At 100,000 fans
The single Node process breaks first: it holds every socket and loops over all of them for each ball. Fix: multiple instances behind a load balancer, Redis pub/sub, and only one instance running the simulator.