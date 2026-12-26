import { useState } from "react";
import { api } from "./api.js";

export default function Chat({ chats, session }) {
  const [text, setText] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(e) {
    e.preventDefault();
    try {
      await api("/api/matches/demo/chat", { body: { text }, token: session.token });
      setText("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function ask(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await api("/api/matches/demo/ask", { body: { question }, token: session.token });
      setAnswer(data.answer);
    } catch (err) {
      setAnswer(err.message);
    }
    setBusy(false);
  }

  return (
    <>
      <section className="card">
        <h2>Ask the match</h2>
        <form onSubmit={ask}>
          <input value={question} onChange={(e) => setQuestion(e.target.value)}
            placeholder="Who is the top scorer?" aria-label="Question" maxLength={200} required />
          <button disabled={busy}>{busy ? "Thinking…" : "Ask"}</button>
        </form>
        <p role="status">{answer}</p>
      </section>

      <section className="card">
        <h2>Fan chat</h2>
        {chats.length === 0 && <p>No messages yet.</p>}
        {chats.map((c) => <p key={c.id}><strong>{c.name}:</strong> {c.text}</p>)}
        <form onSubmit={send}>
          <input value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Say something" aria-label="Chat message" maxLength={300} required />
          <button>Send</button>
        </form>
        {error && <p role="alert">{error}</p>}
      </section>
    </>
  );
}