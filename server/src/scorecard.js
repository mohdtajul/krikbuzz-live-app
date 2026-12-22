// ek innings ki balls se poora score nikalta hai
export function inningsState(balls) {
  let runs = 0, wickets = 0, legal = 0, striker = 0, nonStriker = 1;

  for (const b of balls) {
    runs += b.runs;
    if (b.legal) legal++;

    if (b.wicket) {
      wickets++;
      striker = wickets + 1;                      // naya batter
    } else if (b.legal && b.runs % 2 === 1) {
      [striker, nonStriker] = [nonStriker, striker];
    }
    if (b.legal && legal % 6 === 0) {             // over khatam
      [striker, nonStriker] = [nonStriker, striker];
    }
  }

  return {
    runs, wickets, legal, striker,
    overs: `${Math.floor(legal / 6)}.${legal % 6}`,
    runRate: legal ? Number(((runs * 6) / legal).toFixed(2)) : 0,
  };
}