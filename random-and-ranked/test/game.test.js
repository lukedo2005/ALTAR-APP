import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { io as connect } from 'socket.io-client';
import { createGameServer } from '../server.js';
import { Room, deal, scoreRound } from '../game.js';
import categories from '../things.js';

test('content: 200+ short, unique things', () => {
  const all = categories.flatMap((c) => c.things);
  assert.ok(all.length >= 200, `only ${all.length}`);
  assert.equal(new Set(all).size, all.length, 'duplicate thing');
  assert.deepEqual(all.filter((t) => t.length > 45), [], 'too long for a phone');
});

test('dealing mixes categories and never repeats', () => {
  const used = new Set();
  const seen = [];
  let items;
  while ((items = deal(categories, used))) {
    assert.equal(new Set(items.map((i) => i.category)).size, Math.min(5, categories.length));
    seen.push(...items.map((i) => i.text));
    if (seen.length >= 200) break;
  }
  assert.equal(new Set(seen).size, seen.length);
});

test('dealing stops cleanly when the list runs out', () => {
  const tiny = [{ name: 'A', things: ['1', '2', '3', '4', '5', '6', '7'] }];
  const used = new Set();
  assert.equal(deal(tiny, used).length, 5);
  assert.equal(deal(tiny, used), null);
});

test('scoring', () => {
  assert.equal(scoreRound([0, 1, 2, 3, 4], [0, 1, 2, 3, 4]).points, 7);
  assert.equal(scoreRound([0, 1, 2, 3, 4], [0, 1, 2, 4, 3]).points, 3);
  assert.equal(scoreRound([0, 1, 2, 3, 4], [4, 3, 0, 1, 2]).points, 0);
});

test('a freed seat throws away its secret order', () => {
  const room = new Room('ABCD', categories);
  room.claim('b', 'board');
  room.claim('r', 'ranker');
  room.claim('g', 'guesser');
  room.startRound();
  room.lock('r', 1, [4, 3, 2, 1, 0]);
  room.release('ranker');
  room.claim('newcomer', 'ranker');
  assert.equal(room.viewFor('newcomer').yourOrder, null);
});

test('full rounds over sockets, with no leaks and rejoin', async (t) => {
  const game = createGameServer({ revealMs: 40 });
  game.server.listen(0);
  await once(game.server, 'listening');
  const url = `http://localhost:${game.server.address().port}`;
  const phones = [];
  t.after(() => {
    phones.forEach((p) => p.socket.close());
    game.io.close();
  });

  async function phone(playerId) {
    const socket = connect(url, { transports: ['websocket'], forceNew: true });
    const p = { playerId, socket, log: [], closed: false };
    socket.on('state', (s) => p.log.push(s));
    socket.on('closed', () => (p.closed = true));
    p.send = (event, data = {}) => socket.timeout(2000).emitWithAck(event, data);
    p.until = async (check) => {
      for (let i = 0; i < 200; i++) {
        const last = p.log.at(-1);
        if (last && check(last)) return last;
        await new Promise((r) => setTimeout(r, 10));
      }
      throw new Error(`${playerId} never got there: ${JSON.stringify(p.log.at(-1))}`);
    };
    phones.push(p);
    await once(socket, 'connect');
    return p;
  }

  const board = await phone('board-0123456789abcdef');
  const ranker = await phone('ranker-0123456789abcdef');
  const guesser = await phone('guesser-0123456789abcdef');

  const { code } = await board.send('create', { playerId: board.playerId });
  assert.match(code, /^[A-Z]{4}$/);
  const lobby = await board.until((s) => s.qr);
  assert.doesNotMatch(lobby.joinUrl, /localhost|127\.0/, 'QR must work from another phone');

  for (const p of [ranker, guesser]) await p.send('hello', { playerId: p.playerId, code: code.toLowerCase() });
  assert.equal((await ranker.send('claim', { seat: 'ranker' })).ok, true);
  assert.equal((await guesser.send('claim', { seat: 'ranker' })).ok, false, 'seat already taken');
  assert.equal((await board.send('start')).ok, false, 'cannot start with an empty seat');
  await guesser.send('claim', { seat: 'guesser' });
  assert.equal((await ranker.send('start')).ok, false, 'only the Board starts');
  await board.send('start');
  await ranker.until((s) => s.phase === 'ranking');

  const secret = [3, 1, 4, 0, 2];
  assert.equal((await ranker.send('lock', { round: 1, order: [0, 0, 1, 2, 3] })).ok, false);
  assert.equal((await board.send('lock', { round: 1, order: secret })).ok, false);
  await ranker.send('lock', { round: 1, order: secret });
  const waiting = await board.until((s) => s.locked?.ranker);
  assert.equal(waiting.locked.guesser, false);
  for (const p of [board, guesser]) {
    assert.ok(!JSON.stringify(p.log).includes(JSON.stringify(secret)), 'ranking leaked');
    assert.ok(p.log.every((s) => !s.spots && !s.yourOrder));
  }

  // The ranker's phone refreshes: same id, new connection.
  ranker.socket.close();
  await board.until((s) => s.online.ranker === false);
  const again = await phone(ranker.playerId);
  await again.send('hello', { playerId: again.playerId, code });
  const back = await again.until((s) => s.you === 'ranker');
  assert.deepEqual(back.yourOrder, secret);

  const guess = [3, 1, 4, 2, 0]; // three exact
  await guesser.send('lock', { round: 1, order: guess });
  const done = await board.until((s) => s.phase === 'results');
  assert.equal(done.result.points, 3);
  assert.equal(done.score, 3);
  assert.deepEqual(done.spots.map((s) => s.position), [5, 4, 3, 2, 1]);

  // The Board saw one new spot at a time; players saw none until the end.
  const steps = board.log.filter((s) => s.phase === 'reveal').map((s) => s.spots.length);
  assert.deepEqual([...new Set(steps)], [0, 1, 2, 3, 4, 5]);
  for (const p of [guesser, again]) {
    assert.ok(p.log.every((s) => s.phase === 'results' || !s.spots), 'player saw the reveal early');
  }

  // Swap (two taps at once count once), then a second, perfect round.
  await Promise.all([again.send('swap', { swaps: 0 }), guesser.send('swap', { swaps: 0 })]);
  await guesser.until((s) => s.you === 'ranker');
  await again.until((s) => s.you === 'guesser');
  await board.send('start');
  const two = await board.until((s) => s.phase === 'ranking' && s.round === 2);
  const first = new Set(waiting.items.map((i) => i.text));
  assert.ok(two.items.every((i) => !first.has(i.text)), 'repeated thing');
  assert.equal((await guesser.send('lock', { round: 1, order: secret })).ok, false, 'stale round');
  await guesser.send('lock', { round: 2, order: secret });
  await again.send('lock', { round: 2, order: secret });
  const end = await board.until((s) => s.phase === 'results' && s.round === 2);
  assert.equal(end.result.points, 7);
  assert.equal(end.score, 10);

  // Junk doesn't crash anything; the Board leaving ends the game.
  board.socket.emit('lock', null);
  board.socket.emit('claim');
  await board.send('leave');
  await new Promise((r) => setTimeout(r, 50));
  assert.ok(guesser.closed && again.closed);
  assert.equal(game.rooms.size, 0);
});
