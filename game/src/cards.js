// cards.js — the Harborbound deck: four suits, eighteen original cards.
// Suits are told apart by colour AND shape: harbor / ember / thorn / gale.
export const SUITS = {
  harbor:{ icon: '⚓', label: 'Harbor', color: '#2fb7ff', dark: '#0b4d7a' },
  ember: { icon: '🔥', label: 'Ember', color: '#ff7a3c', dark: '#7a2b0b' },
  thorn: { icon: '🌿', label: 'Thorn', color: '#4ade80', dark: '#14532d' },
  gale:  { icon: '🌀', label: 'Gale',  color: '#c084fc', dark: '#4c1d95' },
};

// kind: dmg | pierce (ignores shield) | shield | heal | drain | draw | surge
export const CARDS = [
  { id:'breaker',  name:'Breakwater', suit:'harbor',  cost:2, power:5, kind:'dmg',    art:'🌊', text:'Deal 5 damage.' },
  { id:'harbor-shark', name:'Harbor Shark',      suit:'harbor',  cost:1, power:3, kind:'drain',  art:'🦈', text:'Deal 3, heal 2.' },
  { id:'undertow', name:'Undertow',     suit:'harbor',  cost:3, power:7, kind:'pierce', art:'🐙', text:'Deal 7 through shield.' },
  { id:'shellwall',name:'Shell Wall',   suit:'harbor',  cost:1, power:6, kind:'shield', art:'🐚', text:'Gain 6 shield.' },
  { id:'harbor-bell',name:'Harbor Bell',    suit:'harbor',  cost:1, power:2, kind:'draw',   art:'🔔', text:'Draw 2 cards.' },
  { id:'spark',    name:'Spark Jab',    suit:'ember', cost:1, power:4, kind:'dmg',    art:'✨', text:'Deal 4 damage.' },
  { id:'cannon',   name:'Ember Cannon', suit:'ember', cost:3, power:8, kind:'dmg',    art:'💥', text:'Deal 8 damage.' },
  { id:'magma',    name:'Magma Heart',  suit:'ember', cost:2, power:4, kind:'heal',   art:'🌋', text:'Heal 4. Burn bright.' },
  { id:'flare',    name:'Signal Flare', suit:'ember', cost:0, power:1, kind:'surge',  art:'🎆', text:'Gain 1 harbor surge.' },
  { id:'wildfire', name:'Wildfire',     suit:'ember', cost:4, power:10,kind:'dmg',    art:'☄️', text:'Deal 10 damage.' },
  { id:'briar',    name:'Briar Guard',  suit:'thorn', cost:2, power:8, kind:'shield', art:'🌵', text:'Gain 8 shield.' },
  { id:'sap',      name:'Sap Draught',  suit:'thorn', cost:2, power:6, kind:'heal',   art:'🍯', text:'Heal 6 life.' },
  { id:'thornlash',name:'Thorn Lash',   suit:'thorn', cost:2, power:5, kind:'drain',  art:'🌹', text:'Deal 5, heal 3.' },
  { id:'seedling', name:'Seedling',     suit:'thorn', cost:1, power:3, kind:'shield', art:'🌱', text:'Gain 3 shield, draw 1.', draw:1 },
  { id:'gust',     name:'Cutting Gust', suit:'gale',  cost:1, power:3, kind:'pierce', art:'🍃', text:'Deal 3 through shield.' },
  { id:'cyclone',  name:'Cyclone',      suit:'gale',  cost:3, power:6, kind:'dmg',    art:'🌪️', text:'Deal 6, draw 1.', draw:1 },
  { id:'tailwind', name:'Tailwind',     suit:'gale',  cost:1, power:2, kind:'surge',  art:'⛵', text:'Gain 2 harbor surge.', energy:2 },
  { id:'tempest',  name:'Tempest Queen',suit:'gale',  cost:4, power:9, kind:'pierce', art:'👑', text:'Deal 9 through shield.' },
];
export const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));

// A 24-card deck both duelists draw from (same pool, own shuffle).
export const DECK_RECIPE = [
  'breaker','breaker','harbor-shark','undertow','shellwall','harbor-bell',
  'spark','spark','cannon','magma','flare','wildfire',
  'briar','sap','thornlash','seedling','seedling',
  'gust','gust','cyclone','tailwind','tempest','breaker','spark',
];
export function buildDeck(rng) {
  const deck = DECK_RECIPE.map(id => ({ ...byId[id] }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
