import { sounds, buzz, confetti, muted, toggleMute } from './fx.js';
import { rankList } from './rank-list.js';

const $app = document.getElementById('app');
const $spotlight = document.getElementById('spotlight');
const socket = window.io();

const NAMES = { board: 'Board', ranker: 'Ranker', guesser: 'Guessers' };
const ICONS = { board: '📺', ranker: '🤫', guesser: '🔮' };
const PLACES = ['1st', '2nd', '3rd', '4th', '5th'];

// ---------- identity (survives sleep and refresh) ----------

function newId() {
  // crypto.randomUUID is not available over plain http on a LAN.
  return [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const playerId = localStorage.getItem('rr-id') || newId();
localStorage.setItem('rr-id', playerId);

let code = (new URLSearchParams(location.search).get('join') || localStorage.getItem('rr-code') || '')
  .toUpperCase()
  .slice(0, 4);
let state = null;
let screen = ''; // which screen is in the DOM, so updates don't rebuild it
let shownSpots = 0;
let spotTimers = [];
let soundOff = muted;

function remember(next) {
  code = next;
  if (next) localStorage.setItem('rr-code', next);
  else localStorage.removeItem('rr-code');
  history.replaceState(null, '', next ? `/?join=${next}` : '/');
}

// ---------- talking to the server ----------

async function send(event, data = {}) {
  if (!socket.connected) {
    toast('Not connected yet — try again in a moment.');
    return { ok: false };
  }
  try {
    const reply = await socket.timeout(6000).emitWithAck(event, data);
    if (!reply.ok) toast(reply.error);
    return reply;
  } catch {
    toast('That didn’t go through — try again.');
    return { ok: false };
  }
}

async function hello() {
  if (!code) return goHome();
  const reply = await socket.timeout(6000).emitWithAck('hello', { playerId, code }).catch(() => null);
  if (!reply) return;
  if (reply.ok) remember(reply.code);
  else {
    toast(reply.error);
    goHome();
  }
}

function goHome() {
  remember('');
  state = null;
  render();
}

socket.on('connect', () => {
  document.getElementById('offline').hidden = true;
  hello();
});
socket.on('disconnect', () => (document.getElementById('offline').hidden = false));
socket.on('state', (next) => {
  if (next.code !== code) return;
  state = next;
  render();
});
socket.on('closed', () => {
  if (state?.you !== 'board') toast('The Board ended the game.');
  goHome();
});

// A phone waking up may think it is still connected when it isn't.
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible') return;
  keepAwake();
  if (!socket.connected) return socket.connect();
  if (!code) return;
  try {
    await socket.timeout(2500).emitWithAck('hello', { playerId, code });
  } catch {
    socket.disconnect().connect();
  }
});

// Only works on https or localhost; harmless elsewhere.
function keepAwake() {
  navigator.wakeLock?.request('screen').catch(() => {});
}
addEventListener('pointerdown', keepAwake, { once: true });

// ---------- helpers ----------

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (el.hidden = true), 3200);
}

const cardBody = (item) => `
  <span class="emoji" aria-hidden="true">${item.emoji}</span>
  <span class="label"><small>${esc(item.category)}</small><b>${esc(item.text)}</b></span>`;

const thing = (item) => `<div class="thing" style="--c:${esc(item.color)}">${cardBody(item)}</div>`;

function header() {
  const { you, code: room, round, score } = state;
  return `
    <header>
      <span class="badge ${you ?? ''}">${you ? `${ICONS[you]} ${NAMES[you]}` : '👋 Joining'}</span>
      <span class="stats">${round ? `R${round} · <b data-score>${score}</b> pts` : esc(room)}</span>
      <button class="icon" data-act="mute" aria-label="Sound on or off">${soundOff ? '🔇' : '🔊'}</button>
      <button class="icon" data-act="leave" aria-label="Leave game">✕</button>
    </header>`;
}

// Parts that change often are kept in [data-live] slots.
function live(name, html) {
  const el = $app.querySelector(`[data-live="${name}"]`);
  if (el && el.innerHTML !== html) el.innerHTML = html;
}

// ---------- screens ----------

function render() {
  const key = !state
    ? code
      ? 'loading'
      : 'home'
    : [state.phase, state.you, state.round, state.you && state.yourOrder ? 'locked' : ''].join('|');
  const fresh = key !== screen;
  screen = key;

  if (fresh) {
    clearSpotlight();
    shownSpots = state?.spots?.length ?? 0; // don't replay what was already shown
    window.scrollTo(0, 0);
  }

  if (!state) {
    if (fresh) $app.innerHTML = code ? '<p class="loading">Connecting…</p>' : homeScreen();
    return;
  }
  if (!state.you) return pickScreen();
  if (state.phase === 'lobby') return lobbyScreen();
  if (state.phase === 'ranking') {
    return state.you === 'board' ? boardRanking(fresh) : playerRanking(fresh);
  }
  if (state.phase === 'reveal') return state.you === 'board' ? boardReveal(fresh) : watchScreen(fresh);
  return resultsScreen(fresh);
}

function homeScreen() {
  return `
    <div class="home">
      <h1 class="logo"><span>Random</span><em>and</em><span>Ranked</span></h1>
      <p class="tag">3 phones · 5 random things · 1 secret order</p>
      <button class="big primary" data-act="create">📺 New game<small>this phone is the Board</small></button>
      <div class="or">or join one</div>
      <form data-act="join">
        <input name="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" aria-label="Room code" />
        <button class="big" type="submit">Join</button>
      </form>
    </div>`;
}

function pickScreen() {
  const seat = (s, blurb) => `
    <button class="big role ${s}" data-act="claim" data-seat="${s}" ${state.taken[s] ? 'disabled' : ''}>
      ${ICONS[s]} ${NAMES[s]}<small>${state.taken[s] ? 'taken' : blurb}</small>
    </button>`;
  $app.innerHTML = `
    ${header()}
    <h2>Pick your role</h2>
    <div class="stack">
      ${seat('ranker', 'one person, secretly ranks')}
      ${seat('guesser', 'everyone else, sharing this phone')}
    </div>`;
}

function seatList() {
  return ['ranker', 'guesser']
    .map((s) => {
      let status = '<span class="wait">waiting to join…</span>';
      if (state.taken[s]) status = state.online[s] ? '<span class="ok">ready ✓</span>' : '<span class="wait">asleep 💤</span>';
      const free =
        state.you === 'board' && state.taken[s] && !state.online[s]
          ? `<button class="small" data-act="free" data-seat="${s}">Free this role</button>`
          : '';
      return `<li><b>${ICONS[s]} ${NAMES[s]}</b>${status}${free}</li>`;
    })
    .join('');
}

// Shown on the Board whenever a player seat is empty.
function joinPanel() {
  if (state.you !== 'board' || (state.taken.ranker && state.taken.guesser)) return '';
  return `
    <div class="join">
      <div class="code" aria-label="Room code">${esc(state.code)}</div>
      <img src="${state.qr}" alt="QR code to join" />
      <p class="url">${esc(state.joinUrl)}</p>
    </div>`;
}

const ready = () => state.taken.ranker && state.taken.guesser;

function swapButton() {
  return `<button class="big" data-act="swap">🔁 Swap Ranker &amp; Guessers</button>`;
}

function lobbyScreen() {
  const board = state.you === 'board';
  $app.innerHTML = `
    ${header()}
    ${board ? joinPanel() : `<h2 class="hero">You’re ${state.you === 'ranker' ? 'the Ranker' : 'guessing'}!</h2>
      <p class="tag">${state.you === 'ranker'
        ? 'Keep this screen to yourself. Rank from your own taste.'
        : 'Huddle up. Guess exactly how the Ranker will order things.'}</p>`}
    <ul class="seats">${seatList()}</ul>
    <div class="footer">
      ${board
        ? `<button class="big primary" data-act="start" ${ready() ? '' : 'disabled'}>${ready() ? 'Start the game ▶' : 'Waiting for players…'}</button>`
        : `<p class="tag">Waiting for the Board to start…</p>`}
      ${ready() ? swapButton() : ''}
    </div>`;
}

function lockChips() {
  return ['ranker', 'guesser']
    .map((s) => {
      const done = state.locked[s];
      const note = done ? 'LOCKED IN 🔒' : !state.taken[s] ? 'left' : state.online[s] ? 'thinking…' : 'asleep 💤';
      return `<div class="chip ${done ? 'done' : ''}">${ICONS[s]} ${NAMES[s]}<b>${note}</b></div>`;
    })
    .join('');
}

function boardRanking(fresh) {
  if (fresh) {
    $app.innerHTML = `
      ${header()}
      <h2>Rank these!</h2>
      <p class="tag">1 = best · 5 = worst</p>
      <div class="things deal">${state.items.map(thing).join('')}</div>
      <div class="chips" data-live="chips"></div>
      <div data-live="seats"></div>
      <div data-live="join"></div>`;
    buzz(80);
  }
  live('chips', lockChips());
  const gone = ['ranker', 'guesser'].some((s) => !state.taken[s] || !state.online[s]);
  live('seats', gone ? `<ul class="seats">${seatList()}</ul>` : '');
  live('join', joinPanel());
}

const draftKey = () => `${state.code}:${state.round}:${state.you}`;

function loadDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem('rr-draft'));
    if (draft.key === draftKey() && draft.order.length === 5) return draft.order;
  } catch {
    /* no draft */
  }
  return [0, 1, 2, 3, 4];
}

function playerRanking(fresh) {
  const ranker = state.you === 'ranker';
  if (state.yourOrder) {
    if (fresh) {
      $app.innerHTML = `
        ${header()}
        <h2>Locked in 🔒</h2>
        <p class="tag">${ranker ? 'Shh! Keep it secret.' : 'No take-backs!'}</p>
        <ol class="mine">${state.yourOrder.map((i) => `<li>${thing(state.items[i])}</li>`).join('')}</ol>
        <p class="tag" data-live="wait"></p>`;
    }
    const other = ranker ? 'guesser' : 'ranker';
    live('wait', `Waiting for ${ranker ? 'the Guessers' : 'the Ranker'}${state.online[other] ? '…' : ' (phone asleep 💤)'}`);
    return;
  }
  if (!fresh) return; // never rebuild the list under someone's finger

  const order = loadDraft();
  $app.innerHTML = `
    <div class="ranking">
      ${header()}
      <p class="prompt">${ranker ? '🤫 <b>Your</b> order, best to worst' : '🔮 Guess the <b>Ranker’s</b> order'}</p>
      <p class="hint">Drag, or tap a card then tap its new spot</p>
      <div class="end">▲ 1 = BEST</div>
      <div class="slot"></div>
      <div class="end">▼ 5 = WORST</div>
      <button class="big primary" data-act="lock">Lock it in 🔒</button>
    </div>`;
  const key = draftKey();
  $app.querySelector('.slot').replaceWith(
    rankList({
      items: state.items,
      order,
      cardHtml: cardBody,
      onChange: (o) => localStorage.setItem('rr-draft', JSON.stringify({ key, order: o })),
    }),
  );
  $app.querySelector('[data-act="lock"]').order = order;
}

function watchScreen(fresh) {
  if (fresh) {
    $app.innerHTML = `
      ${header()}
      <div class="watch"><div class="eyes">👀</div><h2 class="hero">Look at the Board!</h2><p class="tag">The reveal is happening…</p></div>`;
    buzz([60, 60, 60]);
  }
}

function spotRow(spot, position) {
  if (!spot) {
    return `<li class="row hidden-row" data-pos="${position}"><span class="num">${position}</span><div class="cell">?</div><div class="cell">?</div></li>`;
  }
  const cell = (i) => {
    const item = state.items[i];
    return `<div class="cell" style="--c:${esc(item.color)}"><span aria-hidden="true">${item.emoji}</span> ${esc(item.text)}</div>`;
  };
  return `
    <li class="row ${spot.match ? 'hit' : 'miss'}" data-pos="${position}">
      <span class="num">${position}</span>${cell(spot.truth)}${cell(spot.guess)}
      <span class="mark" aria-label="${spot.match ? 'match' : 'no match'}">${spot.match ? '✓' : '✗'}</span>
    </li>`;
}

function table(spots) {
  const byPos = new Map(spots.map((s) => [s.position, s]));
  return `
    <div class="cols"><span></span><b>🤫 Ranker</b><b>🔮 Guess</b></div>
    <ol class="table">${[1, 2, 3, 4, 5].map((p) => spotRow(byPos.get(p), p)).join('')}</ol>`;
}

function boardReveal(fresh) {
  if (fresh) {
    $app.innerHTML = `${header()}<h2 class="drum">The Reveal…</h2>${table(state.spots)}`;
    if (!state.spots.length) sounds.drumroll(1.5);
    return;
  }
  while (shownSpots < state.spots.length) spotlight(state.spots[shownSpots++]);
}

function clearSpotlight() {
  spotTimers.forEach(clearTimeout);
  spotTimers = [];
  $spotlight.hidden = true;
}

// Full-screen moment for one spot, then it drops into the table.
function spotlight(spot) {
  clearSpotlight();
  const truth = state.items[spot.truth];
  const guess = state.items[spot.guess];
  const later = (ms, fn) => spotTimers.push(setTimeout(fn, ms));

  $spotlight.hidden = false;
  $spotlight.className = spot.position === 1 ? 'winner' : '';
  $spotlight.innerHTML = `
    <p class="place">In ${PLACES[spot.position - 1]} place…</p>
    <div class="truth">${thing(truth)}</div>
    <div class="guess"><p>Guessers said</p>${thing(guess)}</div>
    <div class="stamp ${spot.match ? 'hit' : 'miss'}">${spot.match ? 'MATCH!' : 'NOPE!'}</div>`;
  sounds.drumroll(0.7);

  later(700, () => {
    $spotlight.classList.add('show-truth');
    sounds.slam();
  });
  later(1550, () => $spotlight.classList.add('show-guess'));
  later(2150, () => {
    $spotlight.classList.add('show-stamp');
    if (spot.match) {
      sounds.hit();
      confetti(50);
      buzz(200);
    } else {
      sounds.miss();
      buzz([80, 50, 80]);
    }
  });
  later(3100, () => {
    $spotlight.hidden = true;
    const row = $app.querySelector(`[data-pos="${spot.position}"]`);
    if (!row) return;
    row.outerHTML = spotRow(spot, spot.position);
    $app.querySelector(`[data-pos="${spot.position}"]`).classList.add('pop');
  });
}

function resultsScreen(fresh) {
  const { matches, bonus, points } = state.result;
  const board = state.you === 'board';
  const headline = matches === 5 ? 'PERFECT!!' : matches >= 3 ? 'So close!' : matches ? 'Not bad!' : 'Total chaos!';
  if (fresh) {
    $app.innerHTML = `
      ${header()}
      <div class="verdict ${matches === 5 ? 'perfect' : ''}">
        <h2 class="hero">${headline}</h2>
        <p class="points">+${points}</p>
        <p class="tag">${matches} of 5 exact${bonus ? ` · +${bonus} bonus` : ''} · <b>${state.score}</b> total</p>
      </div>
      ${table(state.spots)}
      <div class="footer" data-live="footer"></div>`;
    if (matches === 5) {
      sounds.fanfare();
      confetti(160);
      buzz([100, 60, 100, 60, 300]);
    }
  }
  const swapped = state.swaps ? `<p class="tag">You are now: <b>${NAMES[state.you]}</b></p>` : '';
  const next = state.outOfThings
    ? '<p class="tag">That’s every thing on the list! Tap ✕ to end, then start a new game.</p>'
    : board
      ? `<button class="big primary" data-act="start" ${ready() ? '' : 'disabled'}>Next round ▶</button>`
      : '<p class="tag">Waiting for the Board to deal…</p>';
  const gone = board && ['ranker', 'guesser'].some((s) => !state.taken[s] || !state.online[s]);
  live('footer', `${gone ? `<ul class="seats">${seatList()}</ul>${joinPanel()}` : ''}${next}${ready() ? swapButton() : ''}${swapped}`);
}

// ---------- taps ----------

const actions = {
  async create() {
    const reply = await send('create', { playerId, origin: location.origin });
    if (!reply.ok) return;
    remember(reply.code);
    hello(); // the first update may have arrived before we knew the code
  },
  claim: (el) => send('claim', { seat: el.dataset.seat }),
  start: () => send('start'),
  swap: () => send('swap', { swaps: state.swaps }),
  free(el) {
    if (confirm(`Free the ${NAMES[el.dataset.seat]} role so another phone can take it?`)) {
      send('free', { seat: el.dataset.seat });
    }
  },
  lock: (el) => send('lock', { round: state.round, order: el.order }),
  mute(el) {
    soundOff = toggleMute();
    el.textContent = soundOff ? '🔇' : '🔊';
  },
  async leave() {
    const question = state.you === 'board' ? 'End the game for everyone?' : 'Leave the game?';
    if (state.you && !confirm(question)) return;
    if (state.you) await send('leave');
    goHome();
  },
};

$app.addEventListener('click', async (e) => {
  const el = e.target.closest('button[data-act]');
  if (!el || el.disabled || el.classList.contains('busy')) return;
  el.classList.add('busy'); // one tap, one action
  await actions[el.dataset.act]?.(el);
  el.classList.remove('busy');
});

$app.addEventListener('submit', (e) => {
  e.preventDefault();
  const typed = e.target.elements.code.value.trim().toUpperCase();
  if (typed.length !== 4) return toast('The code is 4 letters.');
  code = typed;
  hello();
});

render();
