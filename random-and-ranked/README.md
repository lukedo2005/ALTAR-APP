# 🎲 Random and Ranked

A party game for three phones in one room. One person secretly ranks five
random things; everyone else guesses the exact order.

## Run it

You need [Node.js](https://nodejs.org) 18 or newer, and a computer on the same
Wi-Fi as the phones.

```sh
cd random-and-ranked
npm install
npm start
```

It prints an address such as `http://192.168.1.23:3000`. Use a different port
with `PORT=4000 npm start`.

## Play

1. **Phone 1 (Board):** open the address, tap **New game**. Set this phone's
   screen to stay on (auto-lock "Never"), and put it where everyone can see.
2. **Phones 2 and 3:** scan the QR code, or open the address and type the
   4-letter code. One takes **Ranker**, the other **Guessers**.
3. Tap **Start**. Rank from 1 (best) to 5 (worst): drag the cards, or tap a card
   and then tap where it goes. Lock in.
4. Watch the Board reveal from 5th to 1st.

**Scoring:** 1 point per exact spot, plus 2 bonus points for all five. The
running score is shared: it adds up every round's guesses, whoever holds the
guessing phone.

**Good to know**

- A phone that sleeps or refreshes comes back in the same role.
- If a phone is gone for good, the Board shows **Free this role** so another
  phone can take it.
- **Swap Ranker & Guessers** works from any phone between rounds.
- The reveal pauses if the Board phone is asleep.
- Restarting the server ends all games.

## Change the things

Edit [`things.js`](things.js) (225 things in five categories), then restart the
server. No thing repeats within a game.

## If a phone can't connect

- Check it is on the same Wi-Fi, not mobile data or a "guest" network (guest
  networks often stop devices seeing each other).
- Allow Node through the computer's firewall when asked.
- Type the address with `http://`, not `https://`.

## Test and settings

`npm test` plays full rounds with three simulated phones and checks that the
ranking is never sent early.

| Variable     | Default | Meaning                                        |
| ------------ | ------- | ---------------------------------------------- |
| `PORT`       | `3000`  | Port to listen on                              |
| `REVEAL_MS`  | `3600`  | Time per revealed spot (keep at 3200 or more)  |
| `PUBLIC_URL` | (auto)  | Address to put in the QR code                  |

To try it alone on one computer, use three separate browsers or private windows.
Tabs in the same browser count as the same phone.
