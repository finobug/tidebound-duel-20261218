// render.js — draws the table: both hands, life bars, energy, intent, log.
import { SUITS } from './cards.js';
import { INTENT_TEXT } from './state.js';
const $ = id => document.getElementById(id);

export function cardEl(card, { faceUp = true, playable = false, key = '', small = false } = {}) {
  const el = document.createElement('div');
  if (!faceUp) { el.className = 'card back'; el.innerHTML = '<div class="back-art">⚓</div><div class="back-name">HARBORBOUND</div>'; return el; }
  const s = SUITS[card.suit];
  el.className = 'card' + (playable ? ' playable' : ' dim') + (small ? ' small' : '');
  el.style.setProperty('--suit', s.color); el.style.setProperty('--suit-dark', s.dark);
  el.title = `${card.name} — ${card.text}`;
  el.innerHTML = `
    <div class="card-top"><span class="cost" title="harbor surge cost">${card.cost}</span>
      <span class="suit">${s.icon} ${s.label}</span>${key ? `<span class="key">${key}</span>` : ''}</div>
    <div class="card-art">${card.art}</div>
    <div class="card-name">${card.name}</div>
    <div class="card-power">${card.power}</div>
    <div class="card-text">${card.text}</div>`;
  return el;
}

export function render(g, onPlay) {
  const { you, foe } = g;
  $('foe-life').textContent = `${foe.life} ❤`;
  $('you-life').textContent = `${you.life} ❤`;
  $('foe-life-fill').style.width = (foe.life / foe.maxLife * 100) + '%';
  $('you-life-fill').style.width = (you.life / you.maxLife * 100) + '%';
  $('foe-shield').textContent = `🛡 ${foe.shield}`;
  $('you-shield').textContent = `🛡 ${you.shield}`;
  $('foe-energy').textContent = `⚡ ${foe.energy}/${foe.maxEnergy}`;
  $('you-energy').innerHTML = '⚡ ' + '●'.repeat(Math.max(0, you.energy)) +
    '○'.repeat(Math.max(0, you.maxEnergy - you.energy)) + ` ${you.energy}/${you.maxEnergy}`;
  $('foe-deck').textContent = `🂠 ${foe.deck.length}`;
  $('deck-count').textContent = `${you.deck.length} cards`;
  $('foe-intent').textContent = g.over ? '' : INTENT_TEXT[g.intent];
  $('round-label').textContent = `ROUND ${g.round}`;
  $('turn-label').textContent = g.over ? (g.over === 'win' ? '🏆 Victory!' : '💀 Defeat')
    : g.turn === 'you' ? '⚔ Your turn — play cards, then End turn' : '🦑 Mire is playing…';
  $('turn-label').className = g.turn === 'you' && !g.over ? 'your-turn' : '';
  const comboSuits = Object.entries(you.suitsThisTurn).filter(([, n]) => n >= 1)
    .map(([suit]) => `${SUITS[suit].icon} ${SUITS[suit].label}`).join(' · ');
  $('combo-meter').textContent = comboSuits ? `✦ Combo armed: ${comboSuits} (+2)` : '✦ Play 2 of a suit for a +2 combo';
  $('log').innerHTML = g.log.map((m, i) => `<div class="${i ? 'old' : ''}">${m}</div>`).join('');
  $('last-card').replaceChildren(g.lastPlayed
    ? cardEl(g.lastPlayed.card, { small: true }) : document.createTextNode('—'));
  $('last-card').classList.toggle('empty', !g.lastPlayed);

  const foeHand = $('foe-hand'); foeHand.replaceChildren();
  foe.hand.forEach(() => foeHand.append(cardEl(null, { faceUp: false })));
  if (!foe.hand.length) foeHand.innerHTML = '<div class="no-cards">Mire holds no cards</div>';

  const youHand = $('you-hand'); youHand.replaceChildren();
  you.hand.forEach((card, i) => {
    const ok = g.turn === 'you' && !g.busy && !g.over && card.cost <= you.energy;
    const el = cardEl(card, { playable: ok, key: String(i + 1) });
    el.style.animationDelay = (i * 60) + 'ms';
    if (ok) el.addEventListener('click', () => onPlay(i));
    youHand.append(el);
  });
  if (!you.hand.length) youHand.innerHTML = '<div class="no-cards">No cards — end your turn to draw</div>';
  $('end-btn').disabled = g.turn !== 'you' || g.busy || !!g.over;
}

export function floater(text, cls, nearTop) {
  const el = document.createElement('div');
  el.className = 'floater ' + cls; el.textContent = text;
  el.style.left = (42 + Math.random() * 16) + '%';
  el.style.top = nearTop ? '16%' : '72%';
  $('floaters').append(el);
  setTimeout(() => el.remove(), 1300);
}
export function shake(id) {
  const el = $(id); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
}
