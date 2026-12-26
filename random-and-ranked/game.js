// Game rules and state. No networking in here.
//
// The golden rule lives in viewFor(): it builds what ONE phone is allowed to
// see. The ranker's order only goes into a view once it has been revealed.

import { randomInt } from 'node:crypto';

export const SEATS = ['board', 'ranker', 'guesser'];
export const ITEMS_PER_ROUND = 5;
export const PERFECT_BONUS = 2;

export function scoreRound(ranking, guess) {
  const matches = ranking.filter((item, i) => guess[i] === item).length;
  const bonus = matches === ITEMS_PER_ROUND ? PERFECT_BONUS : 0;
  return { matches, bonus, points: matches + bonus };
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Picks five unused things, spread over as many categories as possible.
// Returns null when fewer than five are left.
export function deal(categories, used) {
  const pools = shuffle(categories)
    .map((c) => ({
      category: c.name,
      emoji: c.emoji,
      color: c.color,
      left: shuffle([...new Set(c.things)].filter((t) => !used.has(t))),
    }))
    .filter((p) => p.left.length);

  const items = [];
  const picked = new Set();
  while (items.length < ITEMS_PER_ROUND) {
    let added = false;
    for (const pool of pools) {
      if (items.length === ITEMS_PER_ROUND) break;
      let text = pool.left.pop();
      while (text !== undefined && picked.has(text)) text = pool.left.pop();
      if (text === undefined) continue;
      picked.add(text);
      items.push({ text, category: pool.category, emoji: pool.emoji, color: pool.color });
      added = true;
    }
    if (!added) return null;
  }
  for (const item of items) used.add(item.text);
  return shuffle(items);
}

const isOrder = (order) =>
  Array.isArray(order) &&
  order.length === ITEMS_PER_ROUND &&
  new Set(order).size === ITEMS_PER_ROUND &&
  order.every((n) => Number.isInteger(n) && n >= 0 && n < ITEMS_PER_ROUND);

export class GameError extends Error {}

export class Room {
  constructor(code, categories) {
    this.code = code;
    this.categories = categories;
    this.seats = { board: null, ranker: null, guesser: null }; // player ids
    this.phase = 'lobby'; // lobby -> ranking -> reveal -> results -> ranking ...
    this.round = 0;
    this.items = [];
    this.used = new Set();
    this.orders = { ranker: null, guesser: null }; // arrays of item indexes
    this.revealed = 0; // spots shown so far, counting from 5th place up
    this.result = null;
    this.score = 0;
    this.swaps = 0;
    this.outOfThings = false;
  }

  seatOf(playerId) {
    return SEATS.find((s) => this.seats[s] === playerId) ?? null;
  }

  claim(playerId, seat) {
    if (!SEATS.includes(seat)) throw new GameError('No such role.');
    if (this.seats[seat] === playerId) return;
    if (this.seats[seat]) throw new GameError('That role is already taken.');
    const current = this.seatOf(playerId);
    if (current) {
      if (this.phase !== 'lobby' || current === 'board') {
        throw new GameError('This phone already has a role.');
      }
      this.seats[current] = null;
    }
    this.seats[seat] = playerId;
  }

  // Frees a player seat. Anything that seat had locked in is thrown away, so a
  // newcomer can never be shown someone else's secret order.
  release(seat) {
    if (seat !== 'ranker' && seat !== 'guesser') return;
    this.seats[seat] = null;
    if (this.phase === 'ranking') this.orders[seat] = null;
  }

  requireAllSeats() {
    if (!SEATS.every((s) => this.seats[s])) throw new GameError('All three roles must be filled.');
  }

  startRound() {
    if (this.phase !== 'lobby' && this.phase !== 'results') {
      throw new GameError('A round is already being played.');
    }
    this.requireAllSeats();
    const items = deal(this.categories, this.used);
    if (!items) {
      this.outOfThings = true;
      throw new GameError('You’ve used every thing on the list! Start a new game.');
    }
    this.items = items;
    this.round += 1;
    this.orders = { ranker: null, guesser: null };
    this.revealed = 0;
    this.result = null;
    this.phase = 'ranking';
  }

  lock(playerId, round, order) {
    const seat = this.seatOf(playerId);
    if (seat !== 'ranker' && seat !== 'guesser') throw new GameError('This phone doesn’t rank.');
    if (round !== this.round) throw new GameError('That round is over.');
    if (this.orders[seat]) return; // a resend after a dropped connection
    if (this.phase !== 'ranking') throw new GameError('That round is over.');
    if (!isOrder(order)) throw new GameError('That ranking doesn’t look right.');
    this.orders[seat] = [...order];
    if (this.orders.ranker && this.orders.guesser) this.phase = 'reveal';
  }

  revealNext() {
    if (this.phase !== 'reveal' || this.revealed >= ITEMS_PER_ROUND) return;
    this.revealed += 1;
  }

  finishReveal() {
    if (this.phase !== 'reveal' || this.revealed < ITEMS_PER_ROUND) return;
    this.result = scoreRound(this.orders.ranker, this.orders.guesser);
    this.score += this.result.points;
    this.phase = 'results';
  }

  // `seen` is the swap count the tapping phone was looking at, so two people
  // tapping "swap" at once swaps only once.
  swap(seen) {
    if (this.phase !== 'lobby' && this.phase !== 'results') {
      throw new GameError('Swap roles between rounds.');
    }
    if (seen !== this.swaps) return;
    const { ranker, guesser } = this.seats;
    this.seats.ranker = guesser;
    this.seats.guesser = ranker;
    this.swaps += 1;
    // Last round's result stays on screen; the orders aren't needed any more.
  }

  spot(position) {
    const { ranker, guesser } = this.orders;
    return {
      position: position + 1,
      truth: ranker[position],
      guess: guesser[position],
      match: ranker[position] === guesser[position],
    };
  }

  viewFor(playerId) {
    const you = this.seatOf(playerId);
    const view = {
      code: this.code,
      phase: this.phase,
      round: this.round,
      score: this.score,
      swaps: this.swaps,
      outOfThings: this.outOfThings,
      you,
      taken: Object.fromEntries(SEATS.map((s) => [s, Boolean(this.seats[s])])),
    };
    if (!you || this.phase === 'lobby') return view;

    view.items = this.items;
    view.locked = {
      ranker: Boolean(this.orders.ranker) || this.phase !== 'ranking',
      guesser: Boolean(this.orders.guesser) || this.phase !== 'ranking',
    };

    // A player may see their own locked order again (for example after a
    // refresh). Never the other one.
    if (this.phase === 'ranking' && you !== 'board') view.yourOrder = this.orders[you];

    // During the reveal only the Board gets spots, and only the ones already
    // shown, so nobody can peek ahead.
    if (this.phase === 'reveal' && you === 'board') {
      view.spots = [];
      for (let i = 0; i < this.revealed; i++) view.spots.push(this.spot(ITEMS_PER_ROUND - 1 - i));
    }

    if (this.phase === 'results') {
      view.spots = [4, 3, 2, 1, 0].map((p) => this.spot(p));
      view.result = this.result;
    }
    return view;
  }
}
