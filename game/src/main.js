// main.js — screens, input (mouse + keyboard), Mire's turn, screenshot staging.
import { byId } from './cards.js';
import { newDuel, playCard, endPlayerTurn, endFoeTurn, say } from './state.js';
import { chooseCard } from './ai.js';
import { render, cardEl, floater, shake } from './render.js';
import { sfx, toggleMute } from './sound.js';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || undefined;
let g = null, screen = 'title';
const wait = ms => new Promise(r => setTimeout(r, ms));

function show(name) {
  screen = name;
  for (const s of ['title', 'table', 'end'])
    $(s + '-screen').classList.toggle('hidden', s !== name && !(name === 'end' && s === 'table'));
  if (name === 'end') $('table-screen').classList.remove('hidden');
}
function start() {
  g = newDuel(seed);
  show('table'); render(g, onPlay); sfx.play();
}
function announce(ev) {
  if (!ev) return;
  if (ev.combo) { sfx.combo(); floater('✦ COMBO +2', 'combo', ev.side === 'foe'); }
  if (ev.dealt) { sfx.hit(); floater(`-${ev.dealt} ❤`, 'dmg', ev.side === 'you'); shake(ev.side === 'you' ? 'foe-bar' : 'you-bar'); }
  else if (ev.healed) { sfx.heal(); floater(`+${ev.healed} ❤`, 'heal', ev.side === 'foe'); }
  else if (ev.card.kind === 'shield') sfx.shield(); else sfx.play();
}
function onPlay(i) {
  if (!g || g.busy || g.turn !== 'you' || g.over) return;
  announce(playCard(g, 'you', i));
  render(g, onPlay);
  if (g.over) finish();
}
async function onEndTurn() {
  if (!g || g.busy || g.turn !== 'you' || g.over) return;
  g.busy = true; endPlayerTurn(g); render(g, onPlay);
  await wait(650);
  for (let guard = 0; guard < 10 && !g.over; guard++) {
    const i = chooseCard(g);
    if (i < 0) break;
    announce(playCard(g, 'foe', i));
    render(g, onPlay);
    await wait(800);
  }
  g.busy = false;
  if (g.over) { render(g, onPlay); finish(); return; }
  endFoeTurn(g); render(g, onPlay); sfx.play();
}
function finish() {
  const win = g.over === 'win';
  $('end-emoji').textContent = win ? '🏆' : '⚓';
  $('end-title').textContent = win ? 'VICTORY!' : 'THE HARBOR FALLS';
  $('end-title').className = win ? 'win' : 'loss';
  $('end-text').textContent = win
    ? `Captain Mire's hull breaks in round ${g.round}. The harbor is yours, Harborwarden!`
    : `Mire sinks you in round ${g.round} with ${g.foe.life} ❤ to spare. Shuffle up and take revenge.`;
  $('end-stats').innerHTML =
    `<div><b>${g.round}</b><span>rounds</span></div><div><b>${g.stats.played}</b><span>cards played</span></div>` +
    `<div><b>${g.stats.combos}</b><span>suit combos</span></div><div><b>${g.stats.damage}</b><span>damage dealt</span></div>` +
    `<div><b>${g.you.life} ❤</b><span>your life</span></div><div><b>${g.foe.life} ❤</b><span>Mire's life</span></div>`;
  show('end');
  (win ? sfx.win : sfx.loss)();
}

// Title fan: five hero cards, fanned.
['tempest', 'wildfire', 'undertow', 'briar', 'cyclone'].forEach((id, i) => {
  const el = cardEl(byId[id], { playable: true });
  el.style.transform = `rotate(${(i - 2) * 9}deg) translateY(${Math.abs(i - 2) * 14}px)`;
  $('title-fan').append(el);
});

$('start-btn').addEventListener('click', start);
$('again-btn').addEventListener('click', start);
$('end-btn').addEventListener('click', onEndTurn);
document.addEventListener('keydown', e => {
  if (e.key === 'm' || e.key === 'M') { floater(toggleMute() ? '🔇 muted' : '🔊 sound on', 'heal', false); return; }
  if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); start(); return; }
  if (screen === 'end' && (e.key === 'Enter' || e.key === 'r' || e.key === 'R')) { start(); return; }
  if (screen !== 'table' || !g) return;
  if (e.key >= '1' && e.key <= '8') onPlay(Number(e.key) - 1);
  else if (e.key === ' ' || e.key === 'Enter' || e.key === 'e' || e.key === 'E') { e.preventDefault(); onEndTurn(); }
  else if (e.key === 'r' || e.key === 'R') start();
});

// Screenshot staging (?shot=table|win|loss): a real mid-duel state, rendered live.
const shot = params.get('shot');
if (shot) document.body.classList.add('no-anim');
if (shot === 'table' || shot === 'win' || shot === 'loss') {
  g = newDuel(seed || 7);
  g.round = 4; g.you.life = 19; g.foe.life = 15; g.you.shield = 4; g.foe.shield = 2;
  g.you.energy = 5; g.you.maxEnergy = 6; g.foe.energy = 0; g.foe.maxEnergy = 6;
  g.you.hand = ['undertow', 'breaker', 'sap', 'spark', 'tailwind'].map(id => ({ ...byId[id] }));
  g.foe.hand = g.foe.hand.slice(0, 4);
  g.you.suitsThisTurn = { harbor: 1 };
  g.lastPlayed = { card: { ...byId['cannon'] }, side: 'foe' };
  g.intent = 'attack';
  say(g, 'Mire plays 🔥 Ember Cannon — 4 damage!'); say(g, '✦ Combo armed: one more ⚓ Harbor hits +2.');
  show('table'); render(g, onPlay);
  if (shot === 'win') { g.foe.life = 0; g.over = 'win'; g.stats = { played: 14, combos: 4, damage: 23 }; render(g, onPlay); finish(); }
  if (shot === 'loss') { g.you.life = 0; g.foe.life = 6; g.over = 'loss'; g.stats = { played: 11, combos: 2, damage: 14 }; render(g, onPlay); finish(); }
}
