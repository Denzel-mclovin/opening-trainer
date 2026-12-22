# Opening Trainer

A spaced-repetition chess opening trainer (PWA) — install it on your phone.

- **Train** a starter repertoire (Italian, Ruy Lopez, QGD, Najdorf, Caro-Kann) plus an Italian focus section, with realistic off-book sidelines mixed in.
- **My Games**: import your [Lichess](https://lichess.org) games by username, then:
  - **Fix my gaps** — drills built from the exact positions where your games left your repertoire.
  - **Real lines faced** — the off-book moves opponents actually played against you, each with a sound reply found by Stockfish.
- **Engine** button: on-demand Stockfish eval + best move in any position, running in your browser.

Everything (games, progress) is stored on your device. No server, no account.

Built with [chess.js](https://github.com/jhlywa/chess.js) and [stockfish.js](https://github.com/nmrugg/stockfish.js).

## Hosting / updates
Static files served by GitHub Pages. The service worker is network-first for the page,
so pushing a new `index.html` means installed phones pick it up on next open.
