# Maze Car

A maze racing game built with React — drive a car through procedurally generated
mazes, solo or head-to-head against a second player!

## Play Now

🎮 **Play the game:** https://timothyoverton.github.io/maze-car/

## How to Play

1. Open the game in your browser (click the link above!)
2. Choose **1 Player** or **2 Players**
3. Drive with the arrow keys, WASD, or the on-screen buttons — accelerate, brake,
   and steer around the walls
4. Reach the checkered flag 🏁 to finish the level
5. In **2 Player** mode, Player 1 races first with **Arrow Keys**, then Player 2
   races the same maze with **W A S D** — whoever's faster wins the round
6. Your best times are saved to a leaderboard for each level — 🥇🥈🥉 for the top 3

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy

```bash
npm run deploy
```

Builds the app and pushes `dist/` to the `gh-pages` branch, which GitHub Pages
serves from.

## Notes for the Next Game

This one follows the same **React + Vite** setup as noughts-and-crosses.

- **Maze generation**: `src/mazeGenerator.js` uses a recursive-backtracker
  algorithm to carve a perfect maze (no loops, one path between any two cells),
  then converts the cell walls into a flat list of rectangles for rendering and
  collision.
- **Car physics**: `src/components/GameCanvas.jsx` runs its own
  `requestAnimationFrame` loop with simple arcade physics (acceleration,
  friction, turning) and axis-separated circle-vs-rect collision against the
  wall rectangles, so the car slides along walls instead of just stopping dead.
  Car position/rotation and the live timer are written straight to DOM
  attributes via refs rather than through React state, to keep 60fps updates
  from re-rendering the component tree.
- **Two-player mode**: both players race the *same* generated maze, one after
  the other (not simultaneously) — the maze is memoized on `[level, attempt]` in
  `App.jsx` so it doesn't regenerate between Player 1's and Player 2's turns.
  Each player's `GameCanvas` gets a distinct `key` so it fully remounts (fresh
  car position, fresh timer) without touching the maze itself.
- **Leaderboard**: `src/leaderboard.js` persists best times per level to
  `localStorage`, keyed by level index, capped at the top 5 entries.
- **Deploying to GitHub Pages**: same approach as noughts-and-crosses — the
  `gh-pages` npm package (`npm run deploy`) pushes the built `dist/` folder to a
  `gh-pages` branch, and GitHub Pages serves from that branch. No GitHub Actions
  workflow, for the same reason as before (token lacks `workflow` scope).
- `vite.config.js` sets `base: '/maze-car/'` only during production builds, and
  reads `server.port` from `process.env.PORT` (with `strictPort: true`) so it
  plays nicely with sandboxed preview tooling that assigns a specific port.
- **No Node/npm on this machine's normal PATH.** Same as last time — Node lives
  at `/tmp/node-v22.12.0-linux-x64/bin` and is added to `PATH` via
  `.claude/launch.json` + `.claude/run-dev.sh`. That `/tmp` install may not
  persist across machine restarts, so re-check this first thing next time.
- **GitHub token**: reused the same personal access token as noughts-and-crosses
  (`repo` scope, no `workflow` scope) — the user pasted it directly in chat
  again rather than it being read out of another repo's config, per the
  safety note left in noughts-and-crosses' README.
