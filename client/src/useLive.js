import { useEffect, useState } from "react";

export function useLive() {
  const [match, setMatch] = useState(null);
  const [balls, setBalls] = useState([]);
  const [status, setStatus] = useState("connecting");
  const [chats, setChats] = useState([]);

  useEffect(() => {
    let ws, timer, lastSeq, stopped = false;

    async function connect() {
      try {
        if (lastSeq === undefined) {
          const res = await fetch("/api/matches");
          if (!res.ok) throw new Error("Load failed");
          const m = (await res.json()).matches[0];
          if (stopped) return;
          setMatch(m);
          lastSeq = Math.max(0, m.lastSeq - 30); // pichhli 30 balls bhi
        }
        const protocol = location.protocol === "https:" ? "wss" : "ws";
        ws = new WebSocket(`${protocol}://${location.host}/ws?matchId=demo&since=${lastSeq}`);
        ws.onopen = () => {
  setStatus("live");
  fetch("/api/matches/demo/chat")
    .then((r) => r.json())
    .then((d) => setChats(d.messages))
    .catch(() => {});
};
        ws.onmessage = (event) => {
          const msg = JSON.parse(event.data);
          if (msg.type === "chat") setChats((old) => [...old, msg].slice(-30));
          if (msg.type === "ball") {
            lastSeq = msg.seq;
            setBalls((old) => [msg, ...old].slice(0, 30));
          }
          if (msg.type === "commentary") {
            setBalls((old) => old.map((b) => (b.seq === msg.seq ? { ...b, commentary: msg.text } : b)));
          }
        };
        ws.onclose = () => retry();
      } catch {
        retry();
      }
    }

    function retry() {
      if (stopped) return;
      setStatus("reconnecting");
      timer = setTimeout(connect, 2000);
    }

    connect();
    return () => { stopped = true; clearTimeout(timer); ws?.close(); };
  }, []);

  return { match, balls, chats, status };
}