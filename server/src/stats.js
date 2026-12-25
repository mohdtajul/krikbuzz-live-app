import { inningsState } from "./scorecard.js";

export function matchFacts(balls) {
  const innings = [1, 2].map((n) => {
    const list = balls.filter((b) => b.innings === n);
    if (!list.length) return null;
    const { runs, wickets, overs, runRate } = inningsState(list);
    const batters = {}, bowlers = {};

    for (const b of list) {
      const bat = (batters[b.batter] ??= { runs: 0, balls: 0, fours: 0, sixes: 0, out: false });
      const bowl = (bowlers[b.bowler] ??= { runsGiven: 0, wickets: 0 });
      if (!b.extra) {
        bat.runs += b.runs;
        bat.balls++;
        if (b.runs === 4) bat.fours++;
        if (b.runs === 6) bat.sixes++;
      }
      if (b.wicket) { bat.out = true; bowl.wickets++; }
      bowl.runsGiven += b.runs;
    }
    const [name, top] = Object.entries(batters).sort((a, b) => b[1].runs - a[1].runs)[0];
    return { innings: n, runs, wickets, overs, runRate,
      topScorer: { name, runs: top.runs }, batters, bowlers };
  }).filter(Boolean);

  return { teamBattingFirst: "Kanpur", teamBattingSecond: "Mumbai", maxOvers: 20, innings };
}