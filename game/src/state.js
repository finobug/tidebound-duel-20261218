// state.js — duel state and rules: turns, harbor surge, suit combos, win/lose.
import { buildDeck, SUITS } from './cards.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const fighter = (rng) => ({
  life: 26, maxLife: 26, shield: 0, energy: 3, maxEnergy: 3,
  hand: [], deck: buildDeck(rng), discard: [], suitsThisTurn: {},
});

export function newDuel(seed = Date.now()) {
  const rng = makeRng(seed);
  const g = {
    rng, round: 1, turn: 'you', over: null, busy: false,
    you: fighter(rng), foe: fighter(rng),
    lastPlayed: null, log: [], stats: { played: 0, combos: 0, damage: 0 },
    intent: 'attack',
  };
  draw(g.you, 5); draw(g.foe, 5);
  g.intent = planIntent(g);
  say(g, 'The harbor bell rings. Your move, Harborwarden.');
  return g;
}
export function say(g, msg) { g.log = [msg, ...g.log].slice(0, 3); }
export function draw(f, n) {
  for (let i = 0; i < n; i++) {
    if (!f.deck.length) { f.deck = f.discard.splice(0).reverse(); }
    if (f.deck.length && f.hand.length < 8) f.hand.push(f.deck.pop());
  }
}
// Mire telegraphs her plan so the player can counter it (shield vs attack, race vs heal).
export function planIntent(g) {
  const f = g.foe;
  if (f.life <= 8 && f.hand.some(c => c.kind === 'heal' || c.kind === 'drain')) return 'heal';
  if (g.you.hand.some(c => c.power >= 8) && f.shield < 4 &&
      f.hand.some(c => c.kind === 'shield')) return 'guard';
  return 'attack';
}
export const INTENT_TEXT = {
  attack: '👁 intent: ATTACK ⚔', guard: '👁 intent: GUARD 🛡', heal: '👁 intent: MEND 💚',
};

// Play hand[index] for side ('you'|'foe'). Returns an event for animation/sound.
export function playCard(g, side, index) {
  const me = g[side], foe = g[side === 'you' ? 'foe' : 'you'];
  const card = me.hand[index];
  if (!card || card.cost > me.energy || g.over) return null;
  me.hand.splice(index, 1);
  me.energy -= card.cost;
  me.discard.push(card);
  g.lastPlayed = { card, side };
  // Suit combo: the 2nd+ card of a suit in one turn is +2 stronger.
  const seen = me.suitsThisTurn[card.suit] || 0;
  me.suitsThisTurn[card.suit] = seen + 1;
  const combo = seen >= 1 && ['dmg','pierce','shield','heal','drain'].includes(card.kind);
  const power = card.power + (combo ? 2 : 0);
  if (side === 'you') { g.stats.played++; if (combo) g.stats.combos++; }
  let dealt = 0, healed = 0;
  const hit = (amount, pierce) => {
    let rest = amount;
    if (!pierce) { const absorbed = Math.min(foe.shield, rest); foe.shield -= absorbed; rest -= absorbed; }
    foe.life = Math.max(0, foe.life - rest); dealt = rest;
    if (side === 'you') g.stats.damage += rest;
  };
  if (card.kind === 'dmg') hit(power, false);
  else if (card.kind === 'pierce') hit(power, true);
  else if (card.kind === 'drain') { hit(power, false); healed = Math.min(me.maxLife - me.life, 2 + (combo ? 1 : 0)); me.life += healed; }
  else if (card.kind === 'shield') me.shield += power;
  else if (card.kind === 'heal') { healed = Math.min(me.maxLife - me.life, power); me.life += healed; }
  else if (card.kind === 'draw') draw(me, power);
  else if (card.kind === 'surge') me.energy += card.energy || power;
  if (card.draw) draw(me, card.draw);
  const who = side === 'you' ? 'You play' : 'Mire plays';
  say(g, `${who} ${SUITS[card.suit].icon} ${card.name}${combo ? ' ✦ COMBO +2!' : ''}` +
    (dealt ? ` — ${dealt} damage!` : healed ? ` — +${healed} ❤` : '.'));
  if (foe.life <= 0) g.over = side === 'you' ? 'win' : 'loss';
  return { card, side, combo, dealt, healed };
}

export function beginTurn(g, side) {
  const f = g[side];
  f.maxEnergy = Math.min(8, 2 + g.round);       // surge grows: 3,4,5,…8
  f.energy = f.maxEnergy;
  f.suitsThisTurn = {};
  draw(f, 1);
  g.turn = side;
  if (side === 'you') { g.intent = planIntent(g); say(g, `Round ${g.round} — your harbor surge is ${f.energy}.`); }
}
export function endPlayerTurn(g) { beginTurn(g, 'foe'); }
export function endFoeTurn(g) { g.round++; beginTurn(g, 'you'); }
