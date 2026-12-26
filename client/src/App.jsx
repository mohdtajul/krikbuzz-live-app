import { useLive } from "./useLive.js";
import { useState } from "react";
import Auth from "./Auth.jsx";
import Predict from "./Predict.jsx";
import Chat from "./Chat.jsx";

export default function App() {
    const { match, balls, chats, status } = useLive();
    const [session, setSession] = useState(() => JSON.parse(localStorage.getItem("session")));
    const save = (s) => {
        localStorage.setItem("session", JSON.stringify(s));
        setSession(s);
    };
    if (!match) return <main><p role="status">Loading match… ({status})</p></main>;

    const latest = balls.find((b) => b.score);
    const score = latest?.score ?? match;
    const innings = latest?.innings ?? match.innings;

    return (
        <main>
            <header className="card">
                <p>{match.name} · Innings {innings} · <strong>{status}</strong></p>
                <h1 aria-live="polite">{score.runs}/{score.wickets}</h1>
                <p>Overs {score.overs} · Run rate {score.runRate}</p>
            </header>
            {!session ? <Auth onLogin={save} /> : latest && (
                <Predict session={session} innings={innings} over={latest.over} onLogout={() => save(null)} />
            )}
            {session && <Chat chats={chats} session={session} />}
            <h2>Ball by ball</h2>
            {balls.length === 0 && <p>Waiting for the first ball…</p>}
            <ul>
                {balls.map((b) => (
                    <li key={b.seq} className="card">
                        <strong>{b.over}.{b.ball}</strong> · {b.wicket ? "W" : b.extra ?? `${b.runs} run`}
                        <div>{b.commentary ?? `${b.bowler} to ${b.batter}`}</div>
                    </li>
                ))}
            </ul>
        </main>
    );
}