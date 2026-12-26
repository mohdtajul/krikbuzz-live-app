import Ball from "./models/Ball.js";
import { inningsState } from "./scorecard.js";

const names = (p) => Array.from({ length: 11 }, (_, i) => `${p} Player ${i + 1}`);
const TEAMS = [names("Kanpur"), names("Mumbai")];

function nextBall(gameBalls, game) {
    let innings = gameBalls.at(-1)?.innings ?? 1;
    let current = gameBalls.filter((b) => b.innings === innings);
    const first = inningsState(gameBalls.filter((b) => b.innings === 1));
    let s = inningsState(current);

    const chased = innings === 2 && s.runs > first.runs;
    if (s.wickets === 10 || s.legal === 120 || chased) {
        if (innings === 1) innings = 2;
        else { innings = 1; game++; }                  // match khatam, naya loop
        s = inningsState([]);
    }

    const over = Math.floor(s.legal / 6) + 1;
    const r = Math.random();
    const extra = r < 0.03 ? "wide" : r < 0.05 ? "noball" : null;
    const wicket = !extra && Math.random() < 0.05;
    const options = [0, 0, 0, 1, 1, 1, 1, 2, 2, 3, 4, 4, 6];
    const runs = extra ? 1 : wicket ? 0 : options[Math.floor(Math.random() * options.length)];

    return {
        matchId: "demo", game, innings, over,
        ball: (s.legal % 6) + 1,
        batter: TEAMS[innings - 1][s.striker],
        bowler: TEAMS[2 - innings][6 + ((over - 1) % 5)],
        runs, extra, legal: !extra, wicket,
    };
}

export async function startSimulator(onBall = () => { }) {
    const last = await Ball.findOne({ matchId: "demo" }).sort({ seq: -1 }).lean();
    let seq = last?.seq ?? 0;
    let game = last?.game ?? 1;
    let balls = await Ball.find({ matchId: "demo", game }).sort({ seq: 1 }).lean();

    async function tick() {
        try {
            const data = nextBall(balls, game);
            const list = balls.filter((b) => b.game === data.game && b.innings === data.innings);
            const { runs, wickets, overs, runRate } = inningsState([...list, data]);
            const saved = (await Ball.create({
                ...data, seq: seq + 1, score: { runs, wickets, overs, runRate },
            })).toObject();
            if (saved.game !== game) {
                game = saved.game;
                balls = [];
                await Ball.deleteMany({ matchId: "demo", game: { $lt: game - 5 } }); // sirf haal ke games rakho
            }
            seq = saved.seq;
            balls.push(saved);
            onBall(saved);                               // yahan baad mein WebSocket judega
        } catch (err) {
            console.error("Simulator:", err.message);
        }
        setTimeout(tick, 2000);                        // 3 sec limit ke andar
    }
    tick();
}