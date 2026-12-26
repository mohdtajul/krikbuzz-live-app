import { useEffect, useState } from "react";
import { api } from "./api.js";

export default function Predict({ session, innings, over, onLogout }) {
  const [note, setNote] = useState("");
  const [board, setBoard] = useState([]);
  const target = over < 20 ? { innings, over: over + 1 } : innings === 1 ? { innings: 2, over: 1 } : null;

  useEffect(() => {
    const load = () =>
      api("/api/matches/demo/leaderboard").then((d) => setBoard(d.leaderboard)).catch(() => {});
    load();
    const id = setInterval(load, 10000);
    return () => clearInterval(id);
  }, []);

  async function predict(bucket) {
    try {
      await api("/api/matches/demo/predictions", { body: { ...target, bucket }, token: session.token });
      setNote(`Saved: over ${target.over}, ${bucket} runs`);
    } catch (err) {
      if (err.status === 401) return onLogout();
      setNote(err.message);
    }
  }

  return (
    <section className="card">
      <p>Hi {session.user.name} <button onClick={onLogout}>Log out</button></p>
      {target ? (
        <>
          <h2>Runs in over {target.over}?</h2>
          {["0-5", "6-10", "11+"].map((b) => <button key={b} onClick={() => predict(b)}>{b}</button>)}
        </>
      ) : <p>No over left to predict.</p>}
      <p role="status">{note}</p>
      <h2>Leaderboard</h2>
      {board.length === 0 && <p>No points yet.</p>}
      <ol>{board.map((r, i) => <li key={i}>{r.name}: {r.points}</li>)}</ol>
    </section>
  );
}