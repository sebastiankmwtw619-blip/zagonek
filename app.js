'use strict';
/* Zagonek — mała gra farmerska. Cały stan gry trzymany jest w localStorage. */

const SAVE_KEY = 'zagonek-v1';
const S = 1000, M = 60 * S, H = 60 * M;

/* ---------------- dane gry ---------------- */
// rośliny: poziom, koszt nasion, czas wzrostu, plon (szt.), cena bazowa, XP za zbiór, kolor pąka
const CROPS = {
  salata:     { name: 'Sałata',     e: '🥬', lvl: 1, seed: 2,  time: 30 * S,  yield: 2, price: 2,  xp: 1,  c: '#8CD45A' },
  marchew:    { name: 'Marchew',    e: '🥕', lvl: 1, seed: 5,  time: 2 * M,   yield: 2, price: 5,  xp: 2,  c: '#F08A2B' },
  pszenica:   { name: 'Pszenica',   e: '🌾', lvl: 2, seed: 4,  time: 90 * S,  yield: 3, price: 3,  xp: 2,  c: '#E9C25A' },
  ziemniak:   { name: 'Ziemniak',   e: '🥔', lvl: 3, seed: 10, time: 6 * M,   yield: 3, price: 8,  xp: 4,  c: '#C99A5B' },
  kukurydza:  { name: 'Kukurydza',  e: '🌽', lvl: 4, seed: 12, time: 8 * M,   yield: 3, price: 9,  xp: 5,  c: '#F5D04A' },
  pomidor:    { name: 'Pomidor',    e: '🍅', lvl: 5, seed: 18, time: 15 * M,  yield: 4, price: 9,  xp: 7,  c: '#E5483A' },
  truskawka:  { name: 'Truskawka',  e: '🍓', lvl: 6, seed: 25, time: 25 * M,  yield: 4, price: 14, xp: 10, c: '#E23B4E' },
  slonecznik: { name: 'Słonecznik', e: '🌻', lvl: 7, seed: 30, time: 40 * M,  yield: 3, price: 22, xp: 12, c: '#F7C531' },
  dynia:      { name: 'Dynia',      e: '🎃', lvl: 8, seed: 50, time: 60 * M,  yield: 2, price: 60, xp: 18, c: '#EE8A26' },
};

// zwierzęta: jedzą 1 sztukę paszy i po czasie dają produkt
const ANIMALS = {
  kura:  { name: 'Kura',  pen: 'Kurnik',     e: '🐔', lvl: 2, cost: 60,  feed: 'pszenica',   time: 4 * M,  prod: 'jajko', xp: 3 },
  krowa: { name: 'Krowa', pen: 'Obora',      e: '🐄', lvl: 4, cost: 250, feed: 'kukurydza',  time: 12 * M, prod: 'mleko', xp: 8 },
  owca:  { name: 'Owca',  pen: 'Owczarnia',  e: '🐑', lvl: 6, cost: 400, feed: 'marchew',    time: 20 * M, prod: 'welna', xp: 10 },
  pszczoly: { name: 'Rój pszczół', pen: 'Pasieka', e: '🐝', lvl: 7, cost: 600, feed: 'slonecznik', time: 30 * M, prod: 'miod', xp: 14 },
};
const PRODUCTS = {
  jajko: { name: 'Jajko', e: '🥚', price: 12 },
  mleko: { name: 'Mleko', e: '🥛', price: 35 },
  welna: { name: 'Wełna', e: '🧶', price: 40 },
  miod:  { name: 'Miód',  e: '🍯', price: 80 },
};
const MAX_ANIMALS = 6;

// kuchnia: przepisy
const RECIPES = {
  chleb:     { name: 'Chleb',            e: '🍞', lvl: 3, in: { pszenica: 3, jajko: 1 },           time: 4 * M,  price: 32,  xp: 5 },
  frytki:    { name: 'Frytki',           e: '🍟', lvl: 3, in: { ziemniak: 3 },                     time: 3 * M,  price: 35,  xp: 5 },
  popcorn:   { name: 'Popcorn',          e: '🍿', lvl: 4, in: { kukurydza: 2 },                    time: 2 * M,  price: 28,  xp: 4 },
  sok:       { name: 'Sok pomidorowy',   e: '🥫', lvl: 5, in: { pomidor: 3 },                      time: 5 * M,  price: 40,  xp: 6 },
  ser:       { name: 'Ser',              e: '🧀', lvl: 5, in: { mleko: 2 },                        time: 8 * M,  price: 95,  xp: 10 },
  szalik:    { name: 'Szalik',           e: '🧣', lvl: 6, in: { welna: 2 },                        time: 15 * M, price: 110, xp: 12 },
  ciasto:    { name: 'Ciasto z truskawkami', e: '🍰', lvl: 7, in: { truskawka: 3, jajko: 2, pszenica: 2 }, time: 12 * M, price: 95, xp: 12 },
  zupa:      { name: 'Zupa dyniowa',     e: '🍲', lvl: 8, in: { dynia: 1, mleko: 1, marchew: 2 },  time: 10 * M, price: 130, xp: 14 },
  miodownik: { name: 'Miodownik',        e: '🥮', lvl: 8, in: { miod: 1, pszenica: 2, jajko: 1 },  time: 15 * M, price: 125, xp: 14 },
};
const KITCHEN_LVL = 3;
const STOVE_COST = [0, 300, 900];
const MAX_PLOTS = 24;

const VILLAGERS = [
  ['Pani Halinka', '👵'], ['Sołtys Zdzisław', '👨‍🌾'], ['Kuba z młyna', '🧑'], ['Babcia Jadzia', '👵'],
  ['Pan Mietek', '👴'], ['Ola z kawiarni', '👩‍🍳'], ['Kowal Witek', '🧔'], ['Pani Krysia', '👩'],
  ['Leśniczy Tadek', '🧑‍🦰'], ['Mała Zosia', '👧'], ['Listonosz Heniek', '🧑‍✈️'], ['Ciocia Basia', '👩‍🦳'],
];
const REASONS = [
  'Robię obiad dla całej rodziny.', 'Na festyn w remizie.', 'Na sobotni jarmark.', 'Wnuki przyjeżdżają!',
  'Do sklepiku pod lipą.', 'Na wesele kuzynki.', 'Na imieniny sąsiada.', 'Szykuję zapasy na zimę.',
  'Dla koła gospodyń.', 'Na piknik nad stawem.',
];

// wspólny słownik wszystkich przedmiotów
const ITEMS = {};
for (const [id, c] of Object.entries(CROPS)) ITEMS[id] = { id, name: c.name, e: c.e, price: c.price, kind: 'crop', lvl: c.lvl };
for (const [aid, a] of Object.entries(ANIMALS)) { const p = PRODUCTS[a.prod]; ITEMS[a.prod] = { id: a.prod, name: p.name, e: p.e, price: p.price, kind: 'prod', lvl: a.lvl, animal: aid }; }
for (const [id, r] of Object.entries(RECIPES)) ITEMS[id] = { id, name: r.name, e: r.e, price: r.price, kind: 'dish', lvl: r.lvl };

/* ---------------- stan ---------------- */
function freshState() {
  return {
    v: 1, coins: 60, xp: 0, level: 1,
    plots: Array.from({ length: 8 }, () => emptyPlot()),
    inv: {}, animals: {}, kitchen: [{ r: null, s: 0, e: 0 }],
    orders: [], sel: 'salata', lastGift: '', created: Date.now(),
    stats: { harvests: 0, sold: 0, earned: 0, orders: 0, cooked: 0, animalGoods: 0 },
  };
}
function emptyPlot() { return { c: null, s: 0, e: 0, w: false, weed: false }; }

let G;
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) { G = Object.assign(freshState(), JSON.parse(raw)); G.stats = Object.assign(freshState().stats, G.stats); return false; }
  } catch (e) { /* uszkodzony zapis — zaczynamy od nowa */ }
  G = freshState();
  return true;
}
function save() {
  try { G.savedAt = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(G)); return true; }
  catch (e) { return false; /* brak miejsca lub tryb prywatny */ }
}

/* ---------------- pomocnicze ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const now = () => Date.now();
const xpNeed = (l) => 15 * l * l + 10;
const have = (id) => G.inv[id] || 0;
function give(id, n) { G.inv[id] = have(id) + n; if (G.inv[id] <= 0) delete G.inv[id]; }
function fmt(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  if (s >= 3600) return `${Math.floor(s / 3600)}h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}m`;
  if (s >= 60) return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
  return `${s}s`;
}
function fmtLong(ms) {
  const m = Math.round(ms / M);
  if (ms < M) return `${Math.round(ms / S)} s`;
  if (m < 60) return `${m} min`;
  return m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`;
}
function today() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const itemLabel = (id, n) => `${n != null ? n + '× ' : ''}${ITEMS[id].e} ${ITEMS[id].name}`;

/* ---------------- ekonomia ---------------- */
function unlockedItems() {
  return Object.values(ITEMS).filter((it) => it.lvl <= G.level).map((it) => it.id);
}
function hotItem() {
  const list = unlockedItems();
  return list[hash('hot' + today()) % list.length];
}
function priceMult(id) {
  const m = 0.85 + (hash(today() + id) % 36) / 100; // 0.85–1.20
  return id === hotItem() ? m * 1.5 : m;
}
const priceOf = (id) => Math.max(1, Math.round(ITEMS[id].price * priceMult(id)));

function addCoins(n) {
  G.coins += n;
  if (n > 0) G.stats.earned += n;
  const c = $('.coins'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
}
function addXp(n) {
  G.xp += n;
  let ups = [];
  while (G.xp >= xpNeed(G.level)) {
    G.xp -= xpNeed(G.level);
    G.level++;
    const bonus = 25 * G.level;
    G.coins += bonus;
    ups.push({ level: G.level, bonus });
  }
  if (ups.length) { const u = ups[ups.length - 1]; setTimeout(() => levelUpModal(u.level, ups.reduce((a, b) => a + b.bonus, 0)), 350); }
}
function unlocksAt(l) {
  const out = [];
  for (const c of Object.values(CROPS)) if (c.lvl === l) out.push(`${c.e} ${c.name}`);
  for (const a of Object.values(ANIMALS)) if (a.lvl === l) out.push(`${a.e} ${a.pen}`);
  if (l === KITCHEN_LVL) out.push('🍳 Kuchnia');
  for (const r of Object.values(RECIPES)) if (r.lvl === l) out.push(`${r.e} ${r.name}`);
  if (l === 3 || l === 6) out.push('📜 Więcej zamówień');
  out.push('🟫 +2 miejsca na grządki');
  return out;
}

/* ---------------- pole ---------------- */
const maxPlotsNow = () => Math.min(MAX_PLOTS, 8 + 2 * G.level);
const plotCost = () => Math.round(30 * Math.pow(1.3, G.plots.length - 8));
const plotState = (p, t = now()) => p.weed ? 'weed' : !p.c ? 'empty' : t >= p.e ? 'ready' : 'grow';

function tapPlot(i, x, y) {
  const p = G.plots[i]; const st = plotState(p);
  if (st === 'weed') {
    p.weed = false; addXp(1); floatText('🌿 wyrwane  +1 XP', x, y);
  } else if (st === 'empty') {
    const c = CROPS[G.sel];
    if (!c) return toast('Wybierz nasiona na dole ekranu.');
    if (c.lvl > G.level) return toast(`${c.name} odblokujesz na poziomie ${c.lvl}.`);
    if (G.coins < c.seed) {
      if (!stuck()) return toast(`Za mało talarów na nasiona (${c.seed} 🪙).`);
      G.coins += CROPS.salata.seed * 4; G.sel = 'salata';
      toast('Sąsiadka podrzuciła Ci garść nasion sałaty 🥬'); return commit();
    }
    addCoins(-c.seed);
    Object.assign(p, { c: G.sel, s: now(), e: now() + c.time, w: false });
    floatText(`−${c.seed} 🪙`, x, y);
  } else if (st === 'ready') {
    harvest(p, x, y);
  } else {
    if (!p.w) {
      const t = now(); p.e = t + (p.e - t) * 0.7; p.w = true;
      floatText('💧 podlane: −30% czasu', x, y);
    } else toast(`${CROPS[p.c].e} ${CROPS[p.c].name}: jeszcze ${fmt(p.e - now())}. Już podlane.`);
  }
  commit();
}
// bez talarów, bez towaru i bez upraw nie da się grać dalej — wtedy pomagamy
const stuck = () => G.coins < CROPS.salata.seed && !Object.keys(G.inv).length && G.plots.every((p) => !p.c);
function harvest(p, x, y) {
  const c = CROPS[p.c];
  give(p.c, c.yield); addXp(c.xp); G.stats.harvests++;
  if (x != null) floatText(`+${c.yield} ${c.e}  +${c.xp} XP`, x, y);
  Object.assign(p, emptyPlot());
  if (Math.random() < 0.12) p.weed = true;
}
function harvestAll() {
  let n = 0;
  G.plots.forEach((p) => { if (plotState(p) === 'ready') { harvest(p); n++; } });
  toast(n ? `Zebrano z ${n} grządek.` : 'Nic jeszcze nie dojrzało.');
  commit();
}
function plantAll() {
  const c = CROPS[G.sel];
  if (!c || c.lvl > G.level) return toast('Wybierz dostępne nasiona.');
  let n = 0, weeds = 0;
  for (const p of G.plots) {
    if (p.weed) { weeds++; continue; }
    if (p.c || G.coins < c.seed) continue;
    addCoins(-c.seed); Object.assign(p, { c: G.sel, s: now(), e: now() + c.time, w: false }); n++;
  }
  if (!n) toast(G.coins < c.seed ? 'Za mało talarów na nasiona.' : weeds ? 'Najpierw wyrwij chwasty.' : 'Brak wolnych grządek.');
  else toast(`Obsiano ${n}× ${c.e} ${c.name}${weeds ? ' — zostały chwasty do wyrwania' : ''}.`);
  commit();
}
function waterAll() {
  const t = now(); let n = 0;
  for (const p of G.plots) if (plotState(p, t) === 'grow' && !p.w) { p.e = t + (p.e - t) * 0.7; p.w = true; n++; }
  toast(n ? `Podlano ${n} grządek 💧` : 'Nie ma czego podlewać.');
  commit();
}
function buyPlot() {
  if (G.plots.length >= maxPlotsNow()) return toast('Więcej grządek na wyższym poziomie.');
  const cost = plotCost();
  if (G.coins < cost) return toast(`Nowa grządka kosztuje ${cost} 🪙.`);
  confirmModal('🟫', 'Nowa grządka', `Przekopać nowy kawałek pola za ${cost} 🪙?`, 'Kupuję', () => {
    addCoins(-cost); G.plots.push(emptyPlot()); commit();
  });
}

/* ---------------- zagroda ---------------- */
const animalsOf = (id) => (G.animals[id] = G.animals[id] || []);
const animalCost = (id) => Math.round(ANIMALS[id].cost * (1 + 0.3 * animalsOf(id).length));
function tapAnimal(id, i, x, y) {
  const a = ANIMALS[id], slot = animalsOf(id)[i], t = now();
  if (slot.e && t >= slot.e) {
    give(a.prod, 1); addXp(a.xp); G.stats.animalGoods++; slot.e = 0;
    let msg = `+1 ${PRODUCTS[a.prod].e}  +${a.xp} XP`;
    if (have(a.feed) > 0) { give(a.feed, -1); slot.e = t + a.time; msg += '  (nakarmione)'; }
    floatText(msg, x, y);
  } else if (slot.e) {
    toast(`${a.e} ${a.name}: ${PRODUCTS[a.prod].name.toLowerCase()} za ${fmt(slot.e - t)}.`);
  } else if (have(a.feed) > 0) {
    give(a.feed, -1); slot.e = t + a.time; floatText(`−1 ${CROPS[a.feed].e} mniam!`, x, y);
  } else {
    toast(`${a.name} jest głodna. Potrzebujesz: ${CROPS[a.feed].e} ${CROPS[a.feed].name}.`);
  }
  commit();
}
function serveAll() {
  const t = now(); let got = 0, fed = 0, hungry = 0;
  for (const [id, a] of Object.entries(ANIMALS)) {
    for (const slot of animalsOf(id)) {
      if (slot.e && t >= slot.e) { give(a.prod, 1); addXp(a.xp); G.stats.animalGoods++; slot.e = 0; got++; }
      if (!slot.e) { if (have(a.feed) > 0) { give(a.feed, -1); slot.e = t + a.time; fed++; } else hungry++; }
    }
  }
  toast(`Zebrano ${got}, nakarmiono ${fed}${hungry ? `, bez paszy: ${hungry}` : ''}.`);
  commit();
}
function buyAnimal(id) {
  const a = ANIMALS[id];
  if (a.lvl > G.level) return toast(`${a.pen} od poziomu ${a.lvl}.`);
  if (animalsOf(id).length >= MAX_ANIMALS) return toast(`${a.pen} jest pełny.`);
  const cost = animalCost(id);
  if (G.coins < cost) return toast(`${a.name} kosztuje ${cost} 🪙.`);
  confirmModal(a.e, `${a.name} na sprzedaż`, `Kupić za ${cost} 🪙? Je ${CROPS[a.feed].e} ${CROPS[a.feed].name.toLowerCase()}, co ${fmtLong(a.time)} daje ${PRODUCTS[a.prod].e} ${PRODUCTS[a.prod].name.toLowerCase()}.`, 'Kupuję', () => {
    addCoins(-cost); animalsOf(id).push({ e: 0 }); commit();
  });
}

/* ---------------- kuchnia ---------------- */
function canCook(r) { return Object.entries(r.in).every(([id, n]) => have(id) >= n); }
function cook(rid) {
  const r = RECIPES[rid];
  if (r.lvl > G.level) return toast(`Przepis od poziomu ${r.lvl}.`);
  const st = G.kitchen.find((k) => !k.r);
  if (!st) return toast('Wszystkie palniki zajęte.');
  if (!canCook(r)) return toast('Brakuje składników.');
  for (const [id, n] of Object.entries(r.in)) give(id, -n);
  Object.assign(st, { r: rid, s: now(), e: now() + r.time });
  toast(`${r.e} ${r.name} — gotowe za ${fmtLong(r.time)}.`);
  commit();
}
function tapStove(i, x, y) {
  const st = G.kitchen[i];
  if (!st.r) return toast('Wybierz przepis z listy poniżej.');
  if (now() < st.e) return toast(`${RECIPES[st.r].e} jeszcze ${fmt(st.e - now())}.`);
  const r = RECIPES[st.r];
  give(st.r, 1); addXp(r.xp); G.stats.cooked++;
  floatText(`+1 ${r.e}  +${r.xp} XP`, x, y);
  Object.assign(st, { r: null, s: 0, e: 0 });
  commit();
}
function buyStove() {
  const cost = STOVE_COST[G.kitchen.length];
  if (cost == null) return;
  if (G.coins < cost) return toast(`Nowy palnik kosztuje ${cost} 🪙.`);
  confirmModal('🔥', 'Nowy palnik', `Gotować więcej naraz? Kup palnik za ${cost} 🪙.`, 'Kupuję', () => {
    addCoins(-cost); G.kitchen.push({ r: null, s: 0, e: 0 }); commit();
  });
}

/* ---------------- zamówienia ---------------- */
const orderSlots = () => (G.level < 3 ? 2 : G.level < 6 ? 3 : 4);
function obtainable(id) {
  const it = ITEMS[id];
  if (it.lvl > G.level) return false;
  if (it.kind === 'prod') return animalsOf(it.animal).length > 0;
  if (it.kind === 'dish') return Object.keys(RECIPES[id].in).every(obtainable);
  return true;
}
function newOrder() {
  const pool = Object.keys(ITEMS).filter(obtainable);
  const kinds = Math.min(pool.length, 1 + Math.floor(Math.random() * (G.level < 3 ? 2 : 3)));
  const need = {}; let value = 0;
  while (Object.keys(need).length < kinds) {
    const id = pick(pool); if (need[id]) continue;
    const it = ITEMS[id];
    const n = Math.max(1, Math.min(10, Math.round((10 + G.level * 5) / it.price * rand(0.5, 1.2))));
    need[id] = n; value += n * it.price;
  }
  const busy = G.orders.map((o) => o.who);
  const [who, av] = pick(VILLAGERS.filter(([n]) => !busy.includes(n)));
  return { who, av, why: pick(REASONS), need, coins: Math.round(value * rand(1.3, 1.6)), xp: Math.max(2, Math.round(value / 4)) };
}
function ensureOrders() {
  let changed = false; const t = now();
  while (G.orders.length < orderSlots()) { G.orders.push(newOrder()); changed = true; }
  G.orders.forEach((o, i) => { if (o.wait && t >= o.wait) { G.orders[i] = newOrder(); changed = true; } });
  if (changed) save();
  return changed;
}
const canFulfill = (o) => !o.wait && Object.entries(o.need).every(([id, n]) => have(id) >= n);
function fulfill(i, x, y) {
  const o = G.orders[i];
  if (!canFulfill(o)) return toast('Jeszcze nie masz wszystkiego.');
  for (const [id, n] of Object.entries(o.need)) give(id, -n);
  addCoins(o.coins); addXp(o.xp); G.stats.orders++;
  floatText(`+${o.coins} 🪙  +${o.xp} XP`, x, y);
  G.orders[i] = { wait: now() + 15 * S };
  commit();
}
function skipOrder(i) {
  confirmModal('🗑️', 'Odrzucić zamówienie?', 'Nowe przyjdzie za 2 minuty.', 'Odrzuć', () => {
    G.orders[i] = { wait: now() + 2 * M }; commit();
  });
}

/* ---------------- spichlerz ---------------- */
function sell(id, n, x, y) {
  n = Math.min(n, have(id)); if (n <= 0) return;
  const sum = priceOf(id) * n;
  give(id, -n); addCoins(sum); G.stats.sold += n;
  floatText(`+${sum} 🪙`, x, y);
  commit();
}
const isFeed = (id) => Object.entries(ANIMALS).some(([aid, a]) => a.feed === id && animalsOf(aid).length > 0);

/* ---------------- render ---------------- */
let tab = 'pole';
function plantSvg(stage, color) {
  if (stage === 0) return `<svg class="plant" viewBox="0 0 40 40"><ellipse cx="20" cy="33" rx="8" ry="2.5" fill="rgba(0,0,0,.25)"/><path d="M20 33v-7" stroke="#3F8F35" stroke-width="2.6" stroke-linecap="round"/><path d="M20 28c-6 0-8-4-8-6 5 0 8 2 8 6z" fill="#7BCB53"/><path d="M20 27c6 0 8-5 8-7-5 0-8 3-8 7z" fill="#5DB33F"/></svg>`;
  return `<svg class="plant" viewBox="0 0 40 40"><ellipse cx="20" cy="35" rx="10" ry="2.8" fill="rgba(0,0,0,.25)"/><path d="M20 35V11" stroke="#3F8F35" stroke-width="2.8" stroke-linecap="round"/><path d="M20 30c-8 0-11-5-11-8 7 0 11 3 11 8z" fill="#7BCB53"/><path d="M20 26c8 0 11-6 11-9-7 0-11 4-11 9z" fill="#5DB33F"/><path d="M20 19c-6 0-8-4-8-6 5 0 8 2 8 6z" fill="#6CC048"/><circle cx="20" cy="10" r="4.2" fill="${color}" stroke="rgba(0,0,0,.2)"/></svg>`;
}

function renderTop() {
  $('#coins').textContent = G.coins.toLocaleString('pl-PL');
  $('#lvl').textContent = G.level;
  $('#xpfill').style.width = `${Math.min(100, (G.xp / xpNeed(G.level)) * 100)}%`;
  const ready = G.orders.filter(canFulfill).length;
  const b = $('#ordBadge'); b.textContent = ready; b.classList.toggle('on', ready > 0);
}

function viewPole() {
  const t = now();
  const ready = G.plots.filter((p) => plotState(p, t) === 'ready').length;
  const thirsty = G.plots.filter((p) => plotState(p, t) === 'grow' && !p.w).length;
  let h = `<div class="field-actions">
    <button class="btn green ${ready ? '' : 'off'}" data-act="harvestAll">🧺 Zbierz${ready ? ` (${ready})` : ''}</button>
    <button class="btn blue ${thirsty ? '' : 'off'}" data-act="waterAll">💧 Podlej${thirsty ? ` (${thirsty})` : ''}</button>
    <button class="btn" data-act="plantAll">🌱 Obsiej</button>
  </div><div class="field">`;
  G.plots.forEach((p, i) => {
    const st = plotState(p, t);
    let inner = '', cls = st;
    if (st === 'weed') inner = '<span class="weed">🌿</span>';
    else if (st === 'empty') inner = '<span class="plus">+</span>';
    else {
      const c = CROPS[p.c];
      if (st === 'ready') inner = `<span class="ripe">${c.e}</span>`;
      else {
        const prog = (t - p.s) / (p.e - p.s);
        inner = `${plantSvg(prog < 0.45 ? 0 : 1, c.c)}<span class="time">${fmt(p.e - t)}</span><span class="drop ${p.w ? '' : 'need'}">${p.w ? '💧' : '🫗'}</span><div class="bar"><i style="width:${prog * 100}%"></i></div>`;
      }
      if (p.w) cls += ' wet';
    }
    h += `<button class="plot ${cls}" data-act="plot" data-i="${i}" ${st === 'grow' ? `data-s="${p.s}" data-e="${p.e}"` : ''}>${inner}</button>`;
  });
  if (G.plots.length < MAX_PLOTS) {
    if (G.plots.length < maxPlotsNow()) h += `<button class="plot locked" data-act="buyPlot"><span><b>+</b>${plotCost()} 🪙</span></button>`;
    else h += `<div class="plot locked" style="opacity:.6"><span><b>🔒</b>poz. ${Math.ceil((G.plots.length - 7) / 2)}</span></div>`;
  }
  h += '</div>';
  h += `<p class="hint" style="margin-top:12px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35);text-align:center">${tip()}</p>`;
  return h;
}
function tip() {
  if (G.stats.harvests === 0) return 'Wybierz nasiona na dole, stuknij pustą grządkę, a potem stuknij rosnącą roślinę, żeby ją podlać.';
  if (G.level >= 2 && !animalsOf('kura').length) return 'Masz już poziom 2: w Zagrodzie możesz kupić pierwszą kurę!';
  if (G.plots.some((p) => p.weed)) return 'Chwasty 🌿 wyrywa się stuknięciem; daje to trochę XP.';
  return pick(['Podlana grządka rośnie o 30% szybciej.', 'Zamówienia sąsiadów płacą więcej niż targ.', 'Ceny na targu zmieniają się codziennie. Sprawdź „Hit dnia”!', 'Zwierzęta jedzą plony z pola, więc zostaw trochę paszy w spichlerzu.', 'Codziennie czeka na Ciebie mały prezent.']);
}
let lastTip = '';
function renderDock() {
  const dock = $('#dock');
  dock.hidden = tab !== 'pole';
  if (dock.hidden) return;
  const c = CROPS[G.sel];
  const scroll = $('.seeds', dock)?.scrollLeft || 0;
  dock.innerHTML = `<div class="seeds">${Object.entries(CROPS).map(([id, c]) => `
    <button class="seed ${G.sel === id ? 'on' : ''} ${c.lvl > G.level ? 'locked' : ''}" data-act="seed" data-id="${id}">
      <span class="e">${c.lvl > G.level ? '🔒' : c.e}</span><span class="n">${c.name}</span>
      <span class="p">${c.lvl > G.level ? `poz. ${c.lvl}` : `${c.seed} 🪙 · ${fmtLong(c.time)}`}</span>
    </button>`).join('')}</div>
    <div class="seedinfo">${c ? `${c.e} ${c.name}: nasiona ${c.seed} 🪙 → plon ${c.yield}× (po ok. ${ITEMS[G.sel].price} 🪙), +${c.xp} XP` : ''}</div>`;
  $('.seeds', dock).scrollLeft = scroll;
}

function viewZagroda() {
  const t = now();
  let h = `<div class="panel"><div class="row"><p class="hint grow" style="margin:0">Zwierzęta jedzą plony z pola i dają produkty. Stuknij zwierzę, żeby je nakarmić lub odebrać produkt.</p>
    <button class="btn green sm" data-act="serveAll">Obsłuż<br>wszystkie</button></div></div>`;
  for (const [id, a] of Object.entries(ANIMALS)) {
    const locked = a.lvl > G.level; const list = animalsOf(id); const p = PRODUCTS[a.prod]; const f = CROPS[a.feed];
    h += `<div class="panel ${locked ? 'locked-panel' : ''}"><div class="pen-head"><span class="big">${a.e}</span><div class="t"><b>${a.pen}${locked ? ` · 🔒 poz. ${a.lvl}` : ` · ${list.length}/${MAX_ANIMALS}`}</b>
      <span>Pasza: ${f.e} ${f.name.toLowerCase()} (masz ${have(a.feed)}) → ${p.e} ${p.name.toLowerCase()} co ${fmtLong(a.time)}</span></div></div>`;
    if (!locked) {
      h += '<div class="pens">';
      list.forEach((s, i) => {
        if (!s.e) h += `<button class="slot idle" data-act="animal" data-id="${id}" data-i="${i}"><span class="st">${have(a.feed) ? 'nakarm' : 'głodna'}</span><span class="a">${a.e}</span></button>`;
        else if (t >= s.e) h += `<button class="slot ready" data-act="animal" data-id="${id}" data-i="${i}"><span class="st">gotowe!</span><span class="a">${a.e}</span><span class="prod">${p.e}</span></button>`;
        else h += `<button class="slot" data-act="animal" data-id="${id}" data-i="${i}" data-s="${s.e - a.time}" data-e="${s.e}"><span class="st time">${fmt(s.e - t)}</span><span class="a">${a.e}</span><div class="bar"><i style="width:${(1 - (s.e - t) / a.time) * 100}%"></i></div></button>`;
      });
      if (list.length < MAX_ANIMALS) h += `<button class="slot buy" data-act="buyAnimal" data-id="${id}"><span><b>+</b>${a.name}<br>${animalCost(id)} 🪙</span></button>`;
      h += '</div>';
    }
    h += '</div>';
  }
  return h;
}

function viewKuchnia() {
  if (G.level < KITCHEN_LVL) return `<div class="panel empty"><div style="font-size:50px">🍳🔒</div><p>Kuchnię odblokujesz na poziomie ${KITCHEN_LVL}.<br>Będziesz w niej robić chleb, frytki, ser i inne przysmaki, które sprzedają się dużo drożej niż same plony.</p></div>`;
  const t = now();
  let h = '<div class="panel"><h2>🔥 Palniki <small>stuknij gotowe danie</small></h2><div class="stoves">';
  G.kitchen.forEach((k, i) => {
    if (!k.r) h += `<button class="slot idle" data-act="stove" data-i="${i}"><span class="st">wolny</span><span class="a">🍳</span></button>`;
    else if (t >= k.e) h += `<button class="slot ready" data-act="stove" data-i="${i}"><span class="st">gotowe!</span><span class="a">${RECIPES[k.r].e}</span></button>`;
    else h += `<button class="slot" data-act="stove" data-i="${i}" data-s="${k.s}" data-e="${k.e}"><span class="st time">${fmt(k.e - t)}</span><span class="a">${RECIPES[k.r].e}</span><div class="bar"><i style="width:${(t - k.s) / (k.e - k.s) * 100}%"></i></div></button>`;
  });
  if (G.kitchen.length < STOVE_COST.length) h += `<button class="slot buy" data-act="buyStove"><span><b>+</b>palnik<br>${STOVE_COST[G.kitchen.length]} 🪙</span></button>`;
  h += '</div></div><div class="panel"><h2>📖 Przepisy</h2><div class="recipes">';
  const free = G.kitchen.some((k) => !k.r);
  for (const [id, r] of Object.entries(RECIPES)) {
    const locked = r.lvl > G.level;
    const ing = Object.entries(r.in).map(([iid, n]) => `<span class="${have(iid) >= n ? '' : 'miss'}">${n}${ITEMS[iid].e}</span>`).join(' + ');
    h += `<div class="recipe ${locked ? 'locked' : ''}"><span class="e">${locked ? '🔒' : r.e}</span><div class="t"><b>${r.name}</b><div class="ing">${locked ? `poziom ${r.lvl}` : `${ing} · ${fmtLong(r.time)} · ok. ${r.price} 🪙`}</div></div>
      ${locked ? '' : `<button class="btn sm ${canCook(r) && free ? '' : 'off'}" data-act="cook" data-id="${id}">Gotuj</button>`}</div>`;
  }
  return h + '</div></div>';
}

function viewZamowienia() {
  const t = now();
  let h = '<p class="hint" style="color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35)">Sąsiedzi płacą za zamówienia więcej niż targ i dają sporo XP.</p>';
  G.orders.forEach((o, i) => {
    if (o.wait) { h += `<div class="order wait" data-s="${o.wait - 15 * S}" data-e="${o.wait}">📬 Nowe zamówienie za <b class="time">${fmt(o.wait - t)}</b></div>`; return; }
    const chips = Object.entries(o.need).map(([id, n]) => `<span class="chip ${have(id) >= n ? 'ok' : 'no'}">${ITEMS[id].e} ${have(id)}/${n}</span>`).join('');
    h += `<div class="order"><div class="who"><span class="av">${o.av}</span><div><b>${o.who}</b><i>${o.why}</i></div></div>
      <div class="need">${chips}</div>
      <div class="row"><span class="rew grow">Nagroda: ${o.coins} 🪙 · ${o.xp} XP</span>
      <button class="btn ghost sm" data-act="skipOrder" data-i="${i}">✕</button>
      <button class="btn green sm ${canFulfill(o) ? '' : 'off'}" data-act="fulfill" data-i="${i}">Oddaj</button></div></div>`;
  });
  return h;
}

function viewSpichlerz() {
  const ids = Object.keys(ITEMS).filter((id) => have(id) > 0);
  const hot = hotItem();
  let h = `<div class="panel"><h2>🏷️ Targ <small>ceny z dnia ${new Date().toLocaleDateString('pl-PL')}</small></h2>
    <p class="hint" style="margin:0">Hit dnia: <b>${ITEMS[hot].e} ${ITEMS[hot].name}</b> za ${priceOf(hot)} 🪙 (×1,5). Ceny zmieniają się o północy.</p></div>
    <div class="panel"><h2>🧺 Spichlerz <small>${ids.reduce((a, id) => a + have(id), 0)} szt.</small></h2>`;
  if (!ids.length) return h + '<div class="empty">Pusto. Zbierz coś z pola!</div></div>';
  h += '<div class="inv">';
  for (const id of ids) {
    const it = ITEMS[id], pr = priceOf(id), m = priceMult(id);
    const trend = m >= 1.05 ? `<span class="trend-up">▲</span>` : m <= 0.95 ? `<span class="trend-dn">▼</span>` : '';
    const feed = isFeed(id) ? '<small class="tag">pasza</small>' : '';
    h += `<div class="item ${id === hot ? 'hot' : ''}"><span class="e">${it.e}</span><div class="t"><b>${it.name}</b><span>${pr} 🪙 ${trend} ${feed}</span></div>
      <span class="q">${have(id)}</span>
      <button class="btn ghost sm" data-act="sell" data-id="${id}" data-n="1">1</button>
      <button class="btn sm" data-act="sell" data-id="${id}" data-n="all">Wszystko</button></div>`;
  }
  return h + '</div></div>';
}

function render() {
  ensureOrders();
  renderTop();
  const v = $('#view'), top = v.scrollTop;
  v.innerHTML = { pole: viewPole, zagroda: viewZagroda, kuchnia: viewKuchnia, zamowienia: viewZamowienia, spichlerz: viewSpichlerz }[tab]();
  v.scrollTop = top;
  renderDock();
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
}
function commit() { save(); render(); }

// co sekundę odświeżamy tylko liczniki; pełny render, gdy coś się skończy
function tick() {
  const t = now(); let full = false;
  document.querySelectorAll('[data-e]').forEach((el) => {
    const s = +el.dataset.s, e = +el.dataset.e;
    if (t >= e) { full = true; return; }
    const tm = el.querySelector('.time'); if (tm) tm.textContent = fmt(e - t);
    const bar = el.querySelector('.bar i'); if (bar) bar.style.width = `${((t - s) / (e - s)) * 100}%`;
  });
  if (ensureOrders()) full = true;
  if (full) render(); else renderTop();
}

/* ---------------- modale i efekty ---------------- */
function modal(html) {
  const m = $('#modal'); m.innerHTML = `<div class="dialog">${html}</div>`; m.hidden = false;
}
function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; }
let pendingConfirm = null;
function confirmModal(icon, title, text, ok, fn) {
  pendingConfirm = fn;
  modal(`<div class="big">${icon}</div><h3>${title}</h3><p>${text}</p><div class="btns"><button class="btn green" data-act="confirmOk">${ok}</button><button class="btn ghost" data-act="close">Anuluj</button></div>`);
}
function levelUpModal(l, bonus) {
  modal(`<div class="big">🎉</div><h3>Poziom ${l}!</h3><p>Premia: <b>${bonus} 🪙</b></p><p>Odblokowano:</p><div class="unlocks">${unlocksAt(l).map((u) => `<span class="chip">${u}</span>`).join('')}</div><div class="btns"><button class="btn green" data-act="close">Super!</button></div>`);
  render();
}
function levelInfo() {
  const next = G.level + 1;
  modal(`<div class="big">⭐</div><h3>Poziom ${G.level}</h3><p>${G.xp} / ${xpNeed(G.level)} XP do poziomu ${next}</p><p>Na poziomie ${next}:</p><div class="unlocks">${unlocksAt(next).map((u) => `<span class="chip">${u}</span>`).join('')}</div><div class="btns"><button class="btn ghost" data-act="close">OK</button></div>`);
}
function menu() {
  const s = G.stats;
  modal(`<div class="big">🌱</div><h3>Zagonek</h3>
    <div class="left"><p><b>Jak grać</b></p><ul>
      <li>Siej na grządkach; nasiona kosztują talary 🪙.</li>
      <li>Stuknij rosnącą roślinę, żeby ją podlać: urośnie o 30% szybciej.</li>
      <li>Plony sprzedawaj w Spichlerzu albo karm nimi zwierzęta.</li>
      <li>W Kuchni zrobisz z plonów i produktów droższe dania.</li>
      <li>Zamówienia sąsiadów płacą najwięcej i dają najwięcej XP.</li>
      <li>Wszystko rośnie i dojrzewa też wtedy, gdy gra jest zamknięta.</li>
    </ul>
    <p><b>Zapis gry</b></p><ul><li>Gra zapisuje się sama po każdym ruchu, co 10 sekund i przy wyjściu.${G.savedAt ? ` Ostatni zapis: ${new Date(G.savedAt).toLocaleTimeString('pl-PL')}.` : ''}</li></ul>
    <p><b>Statystyki</b></p><ul>
      <li>Zbiory: ${s.harvests} · Produkty zwierząt: ${s.animalGoods} · Dania: ${s.cooked}</li>
      <li>Zamówienia: ${s.orders} · Sprzedane sztuki: ${s.sold}</li>
      <li>Zarobione łącznie: ${s.earned.toLocaleString('pl-PL')} 🪙</li>
    </ul></div>
    <div class="btns"><button class="btn ghost" data-act="exportSave">💾 Kopia zapasowa</button><button class="btn ghost" data-act="importSave">📥 Wczytaj kopię</button>
    <button class="btn ghost" data-act="reset" style="color:#B5452F">Zacznij od nowa</button><button class="btn green" data-act="close">Wróć do gry</button></div>`);
}
function exportSave() {
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(G))));
  modal(`<h3>💾 Kopia zapasowa</h3><p>Skopiuj ten kod i zachowaj go (np. w Notatkach). Wczytasz nim grę na innym urządzeniu.</p><textarea readonly>${code}</textarea>
    <div class="btns"><button class="btn green" data-act="copySave">Kopiuj</button><button class="btn ghost" data-act="close">Zamknij</button></div>`);
  window._saveCode = code;
}
function importSave() {
  modal(`<h3>📥 Wczytaj kopię</h3><p>Wklej kod kopii zapasowej. Obecna gra zostanie zastąpiona.</p><textarea id="imp"></textarea>
    <div class="btns"><button class="btn green" data-act="doImport">Wczytaj</button><button class="btn ghost" data-act="close">Anuluj</button></div>`);
}
function doImport() {
  try {
    const data = JSON.parse(decodeURIComponent(escape(atob($('#imp').value.trim()))));
    if (!data || !Array.isArray(data.plots)) throw 0;
    G = Object.assign(freshState(), data); save(); closeModal(); render(); toast('Wczytano grę ✔');
  } catch (e) { toast('To nie jest prawidłowy kod.'); }
}

let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200);
}
function floatText(txt, x, y) {
  if (x == null) return;
  const el = document.createElement('div'); el.className = 'float'; el.textContent = txt;
  el.style.left = `${Math.min(window.innerWidth - 90, Math.max(90, x))}px`; el.style.top = `${y}px`;
  document.body.appendChild(el); setTimeout(() => el.remove(), 1000);
}

/* ---------------- zdarzenia ---------------- */
document.addEventListener('click', (ev) => {
  const tb = ev.target.closest('#tabs button');
  if (tb) { tab = tb.dataset.tab; $('#view').scrollTop = 0; render(); return; }
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const { act, i, id, n } = el.dataset; const x = ev.clientX, y = ev.clientY;
  switch (act) {
    case 'plot': return tapPlot(+i, x, y);
    case 'seed': G.sel = id; if (CROPS[id].lvl > G.level) toast(`${CROPS[id].name} od poziomu ${CROPS[id].lvl}.`); save(); return renderDock();
    case 'harvestAll': return harvestAll();
    case 'plantAll': return plantAll();
    case 'waterAll': return waterAll();
    case 'buyPlot': return buyPlot();
    case 'animal': return tapAnimal(id, +i, x, y);
    case 'buyAnimal': return buyAnimal(id);
    case 'serveAll': return serveAll();
    case 'cook': return cook(id);
    case 'stove': return tapStove(+i, x, y);
    case 'buyStove': return buyStove();
    case 'fulfill': return fulfill(+i, x, y);
    case 'skipOrder': return skipOrder(+i);
    case 'sell': return sell(id, n === 'all' ? have(id) : +n, x, y);
    case 'menu': return menu();
    case 'levelinfo': return levelInfo();
    case 'close': return closeModal();
    case 'confirmOk': { const f = pendingConfirm; pendingConfirm = null; closeModal(); return f && f(); }
    case 'exportSave': return exportSave();
    case 'copySave': navigator.clipboard?.writeText(window._saveCode).then(() => toast('Skopiowano ✔'), () => toast('Zaznacz i skopiuj kod ręcznie.')); return;
    case 'importSave': return importSave();
    case 'doImport': return doImport();
    case 'reset': return confirmModal('⚠️', 'Zacząć od nowa?', 'Stracisz całą farmę, talary i poziom. Tego nie da się cofnąć.', 'Tak, od nowa', () => { localStorage.removeItem(SAVE_KEY); load(); welcome(); render(); });
  }
});
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
// zapis automatyczny: przy wyjściu z gry (zamknięcie, przełączenie aplikacji, zablokowanie ekranu) i co 10 s
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else { render(); dailyGift(); } });
window.addEventListener('pagehide', save);
window.addEventListener('beforeunload', save);
setInterval(save, 10 * S);
// prośba, żeby przeglądarka nie usuwała zapisu gry przy porządkowaniu pamięci
navigator.storage?.persist?.().catch(() => {});
document.addEventListener('gesturestart', (e) => e.preventDefault());

function welcome() {
  G.lastGift = today(); save();
  modal(`<div class="big">🌱🏡</div><h3>Witaj w Zagonku!</h3><p>Dostajesz kawałek pola i <b>60 🪙</b> na start.</p>
    <p>Posiej sałatę, podlej ją, zbierz plony i sprzedaj w Spichlerzu. Z czasem kupisz kury, krowy i pszczoły, otworzysz kuchnię i będziesz realizować zamówienia sąsiadów.</p>
    <div class="btns"><button class="btn green" data-act="close">Do roboty!</button></div>`);
}
function dailyGift() {
  if (G.lastGift === today()) return;
  G.lastGift = today();
  const bonus = 20 + 10 * G.level;
  addCoins(bonus); save(); renderTop();
  modal(`<div class="big">🎁</div><h3>Dzienny prezent</h3><p>Sąsiedzi zostawili Ci pod drzwiami <b>${bonus} 🪙</b>.</p><p>Nowe ceny na targu: hit dnia to <b>${ITEMS[hotItem()].e} ${ITEMS[hotItem()].name}</b>.</p><div class="btns"><button class="btn green" data-act="close">Dziękuję!</button></div>`);
}

/* ---------------- start ---------------- */
const isNew = load();
render();
if (isNew) welcome(); else dailyGift();
setInterval(tick, 1000);
