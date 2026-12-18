// ai.js — Captain Mire: greedy, readable, and follows her telegraphed intent.
export function chooseCard(g) {
  const f = g.foe, you = g.you;
  const playable = f.hand.map((c, i) => ({ c, i })).filter(x => x.c.cost <= f.energy);
  if (!playable.length) return -1;
  const score = ({ c }) => {
    let s = c.power - c.cost * 0.6;
    if ((c.kind === 'dmg' || c.kind === 'pierce' || c.kind === 'drain')) {
      const through = c.kind === 'pierce' ? c.power : Math.max(0, c.power - you.shield);
      if (through >= you.life) s += 100;                    // take the kill
      s += through * 1.2;
    }
    if (c.kind === 'heal' || c.kind === 'drain') s += f.life <= 10 ? 7 : f.life <= 15 ? 2 : -4;
    if (c.kind === 'shield') s += g.intent === 'guard' ? 6 : you.hand.some(h => h.power >= 8) ? 3 : 0;
    if (c.kind === 'draw') s += f.hand.length <= 3 ? 5 : 1;
    if (c.kind === 'surge') s += f.hand.some(h => h.cost > f.energy && h.power >= 7) ? 6 : -2;
    if (f.suitsThisTurn[c.suit]) s += 2.5;                  // chase the combo
    return s;
  };
  playable.sort((a, b) => score(b) - score(a));
  return score(playable[0]) > -3 ? playable[0].i : -1;
}
