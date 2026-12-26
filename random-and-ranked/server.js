import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { randomInt } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import express from 'express';
import QRCode from 'qrcode';
import { Server } from 'socket.io';
import { Room, GameError } from './game.js';
import categories from './things.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O
const IDLE_LIMIT_MS = 6 * 60 * 60 * 1000;

// Wi-Fi addresses first; virtual adapters (Docker, VPNs, VMs) last.
export function lanAddresses() {
  const found = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const net of list ?? []) {
      if (net.family !== 'IPv4' || net.internal || net.address.startsWith('169.254.')) continue;
      let rank = /^192\.168\./.test(net.address) ? 0 : /^10\./.test(net.address) ? 1 : 2;
      if (/docker|veth|^br-|vmnet|vbox|virtual|vethernet|utun|tun|tap|wsl/i.test(name)) rank += 10;
      found.push({ address: net.address, rank });
    }
  }
  return found.sort((a, b) => a.rank - b.rank).map((f) => f.address);
}

export function createGameServer({
  things = categories,
  revealMs = Number(process.env.REVEAL_MS) || 3600,
  publicUrl = process.env.PUBLIC_URL,
} = {}) {
  const app = express();
  app.use(express.static(path.join(here, 'public')));
  for (const font of ['lilita-one', 'nunito']) {
    const dir = path.dirname(require.resolve(`@fontsource/${font}/package.json`));
    app.use(`/fonts/${font}`, express.static(dir));
  }

  const server = http.createServer(app);
  const io = new Server(server, { maxHttpBufferSize: 4096 });
  const rooms = new Map(); // code -> Room

  // The address other phones should open. If the Board was opened as
  // "localhost", swap in this computer's Wi-Fi address.
  function joinUrl(room) {
    let base = publicUrl || room.origin;
    const port = server.address()?.port;
    const local = !base || /\/\/(localhost|127\.|0\.0\.0\.0|\[::1?\])/.test(base);
    if (!publicUrl && local) base = `http://${lanAddresses()[0] ?? 'localhost'}:${port}`;
    return `${base.replace(/\/$/, '')}/?join=${room.code}`;
  }

  const socketsIn = (code) =>
    [...(io.sockets.adapter.rooms.get(code) ?? [])].map((id) => io.sockets.sockets.get(id));

  function broadcast(room) {
    const sockets = socketsIn(room.code);
    const online = {};
    for (const seat of ['board', 'ranker', 'guesser']) {
      online[seat] = sockets.some((s) => s.data.playerId === room.seats[seat]);
    }
    for (const socket of sockets) {
      const view = room.viewFor(socket.data.playerId);
      view.online = online;
      if (view.you === 'board') {
        view.joinUrl = joinUrl(room);
        view.qr = room.qr;
      }
      socket.emit('state', view);
    }
    pace(room, online.board);
  }

  // Drives the reveal, one step per tick. It waits if the Board is asleep, so
  // the big moment isn't missed.
  function pace(room, boardOnline) {
    if (room.phase !== 'reveal' || !boardOnline) {
      clearTimeout(room.timer);
      room.timer = null;
      return;
    }
    if (room.timer) return;
    const wait = room.revealed === 0 ? revealMs * 0.7 : revealMs;
    room.timer = setTimeout(() => {
      room.timer = null;
      if (room.revealed < 5) room.revealNext();
      else room.finishReveal();
      broadcast(room);
    }, wait);
  }

  function destroy(room) {
    clearTimeout(room.timer);
    rooms.delete(room.code);
    io.to(room.code).emit('closed');
    io.in(room.code).socketsLeave(room.code);
  }

  function newCode() {
    let code;
    do {
      code = Array.from({ length: 4 }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join('');
    } while (rooms.has(code));
    return code;
  }

  function enter(socket, room) {
    for (const joined of socket.rooms) {
      if (joined !== socket.id && joined !== room.code) {
        socket.leave(joined);
        if (rooms.has(joined)) broadcast(rooms.get(joined));
      }
    }
    socket.data.code = room.code;
    socket.join(room.code);
  }

  io.on('connection', (socket) => {
    // Every message gets a reply: { ok: true } or { ok: false, error }.
    function on(event, handler) {
      socket.on(event, async (payload, ack) => {
        const reply = typeof ack === 'function' ? ack : () => {};
        try {
          const data = payload && typeof payload === 'object' ? payload : {};
          reply({ ok: true, ...(await handler(data)) });
        } catch (err) {
          if (!(err instanceof GameError)) console.error(err);
          reply({ ok: false, error: err instanceof GameError ? err.message : 'Something went wrong.' });
        }
      });
    }

    function identify(playerId) {
      if (typeof playerId !== 'string' || playerId.length < 16 || playerId.length > 64) {
        throw new GameError('Please reload the page.');
      }
      socket.data.playerId = playerId;
    }

    function currentRoom() {
      const room = rooms.get(socket.data.code);
      if (!room) throw new GameError('That game has ended.');
      room.touched = Date.now();
      return room;
    }

    function requireBoard(room) {
      if (room.seatOf(socket.data.playerId) !== 'board') {
        throw new GameError('Only the Board can do that.');
      }
    }

    on('create', async ({ playerId, origin }) => {
      identify(playerId);
      const room = new Room(newCode(), things);
      room.origin = /^https?:\/\/[^\s/]+$/.test(origin) ? origin : null;
      room.touched = Date.now();
      rooms.set(room.code, room);
      room.qr = await QRCode.toDataURL(joinUrl(room), { margin: 1, width: 480 });
      room.claim(playerId, 'board');
      enter(socket, room);
      broadcast(room);
      return { code: room.code };
    });

    // Used to join a game and to come back after a sleep or a refresh.
    on('hello', ({ playerId, code }) => {
      identify(playerId);
      const room = rooms.get(String(code ?? '').toUpperCase());
      if (!room) throw new GameError('No game with that code.');
      room.touched = Date.now();
      enter(socket, room);
      broadcast(room);
      return { code: room.code };
    });

    on('claim', ({ seat }) => {
      const room = currentRoom();
      if (seat === 'board') throw new GameError('This game already has a Board.');
      room.claim(socket.data.playerId, seat);
      broadcast(room);
    });

    on('start', () => {
      const room = currentRoom();
      requireBoard(room);
      try {
        room.startRound();
      } finally {
        broadcast(room);
      }
    });

    on('lock', ({ round, order }) => {
      const room = currentRoom();
      room.lock(socket.data.playerId, round, order);
      broadcast(room);
    });

    on('swap', ({ swaps }) => {
      const room = currentRoom();
      if (!room.seatOf(socket.data.playerId)) throw new GameError('Join a role first.');
      room.swap(swaps);
      broadcast(room);
    });

    // The Board can free up a seat (dead battery, someone went home).
    on('free', ({ seat }) => {
      const room = currentRoom();
      requireBoard(room);
      room.release(seat);
      broadcast(room);
    });

    // Leaving as the Board ends the game for everyone.
    on('leave', () => {
      const room = currentRoom();
      const seat = room.seatOf(socket.data.playerId);
      if (seat === 'board') return destroy(room);
      room.release(seat);
      socket.leave(room.code);
      socket.data.code = null;
      broadcast(room);
    });

    socket.on('disconnect', () => {
      const room = rooms.get(socket.data.code);
      if (room) broadcast(room);
    });
  });

  const sweeper = setInterval(() => {
    for (const room of rooms.values()) {
      if (Date.now() - room.touched > IDLE_LIMIT_MS && !socketsIn(room.code).length) destroy(room);
    }
  }, 60_000);
  sweeper.unref();

  server.on('close', () => {
    clearInterval(sweeper);
    for (const room of rooms.values()) clearTimeout(room.timer);
  });

  return { app, io, server, rooms };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const port = Number(process.env.PORT) || 3000;
  const { server } = createGameServer();
  server.on('error', (err) => {
    if (err.code !== 'EADDRINUSE') throw err;
    console.error(`Port ${port} is busy. Try:  PORT=3001 npm start`);
    process.exit(1);
  });
  server.listen(port, '0.0.0.0', () => {
    const [main, ...others] = lanAddresses();
    console.log('\n🎲  Random and Ranked is running!\n');
    if (main) {
      console.log(`    Open this on your phones (same Wi-Fi):  http://${main}:${port}`);
      for (const ip of others) console.log(`    If that doesn't work, try:              http://${ip}:${port}`);
    } else {
      console.log('    No network found. Connect to Wi-Fi and restart.');
    }
    console.log(`    On this computer:                       http://localhost:${port}\n`);
  });
}
