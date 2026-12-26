let bowlNow = null;
export const simulateBall = () => bowlNow?.();

export async function startSimulator(onBall = () => {}) {
  const last = await Ball.findOne({ matchId: "demo" }).sort({ seq: -1 }).lean();
  let seq = last?.seq ?? 0;
  let game = last?.game ?? 1;
  let balls = await Ball.find({ matchId: "demo", game }).sort({ seq: 1 }).lean();
  let queue = Promise.resolve();

  async function bowl() {
    const data = nextBall(balls, game);
    const list = balls.filter((b) => b.game === data.game && b.innings === data.innings);
    const { runs, wickets, overs, runRate } = inningsState([...list, data]);
    const saved = (await Ball.create({
      ...data, seq: seq + 1, score: { runs, wickets, overs, runRate },
    })).toObject();
    if (saved.game !== game) {
      game = saved.game;
      balls = [];
      await Ball.deleteMany({ matchId: "demo", game: { $lt: game - 5 } });
    }
    seq = saved.seq;
    balls.push(saved);
    onBall(saved);
    return saved;
  }

  // ek time par ek hi ball, warna do balls ko same seq mil sakta hai
  bowlNow = () => {
    const result = queue.then(bowl);
    queue = result.catch(() => {});
    return result;
  };

  async function loop() {
    try {
      await bowlNow();
    } catch (err) {
      console.error("Simulator:", err.message);
    }
    setTimeout(loop, 2000);
  }
  loop();
}