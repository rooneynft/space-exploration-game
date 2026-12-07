[![Starlight Prospectors](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/rooneynft/space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/rooneynft/space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

# Starlight Prospectors

A space exploration game for the [Best Space Exploration Game](https://make.fun/bounty/best-space-exploration-game-20261204-1200) bounty on make.fun. You pilot the survey ship **Kestrel** across the Veyra star system: scan nine named planets, stations and sites, dock to harvest ore, ice, gas and ancient artifacts, sell your cargo at Haven Station, and bank **500 credits** to complete the expedition. Fuel makes every route a decision — thrust burns it, and the far planets pay best.

## How to play

- **Fly the Kestrel.** Thrust with W, steer with the mouse (or A/D), drift on inertia. Fuel burns while you thrust; run dry and you drift.
- **Scan.** Press Q to send out a scan pulse. Planets inside the ring are charted: their name, resource and yield appear on the map and in the discovery log.
- **Dock and harvest.** Fly close to a planet and press E. Ore, ice and gas go into the hold; artifacts (The Relic, Hollow Rock) pay 150 credits at once.
- **Sell at Haven Station.** Dock at home base to refuel to 100 and sell your cargo — ore, ice and gas are worth 2 credits a unit.
- **Mind the fuel.** Fuel canisters float along the routes (+25 each). A long hop to Nyx or Glacé costs real fuel, so plan the route — or get stranded and drift.
- **Complete the expedition.** Bank 500 credits and the mission ends in triumph. Your discoveries stay in the log.

## Controls

| Input | Action |
| --- | --- |
| W or &uarr; | Thrust |
| Mouse | Steer toward where it points |
| A / D or &larr; / &rarr; | Turn (without the mouse) |
| Q or Space | Scan |
| E | Dock and harvest |
| P or Esc | Pause / resume |
| Enter / click | Launch, restart, play again |

## The game

- A living star map: nine named bodies (Veskara, Nyx, Glacé, Ember, Mira, Talos Minor, The Relic, Hollow Rock, Haven Station), each with its own colour, rings, craters and resource — plus a parallax starfield, nebulae and a minimap.
- Real physics: thrust, drift and drag, so every burn is a commitment and every approach takes skill.
- A discovery log that records every scan, harvest and sale, and a banner that lands when an artifact is recovered.
- Synthesised sound effects (no audio files): a thrust hum, a scan ping, a discovery chime, a dock clunk and a mission fanfare.
- A fixed 60-steps-per-second simulation, so the game plays the same on any screen. The playfield is 1280x720 and scales to fit the window.
- Keyboard and mouse. A status line is read aloud for screen readers.

## Run it

```sh
node serve.ts
```

Then open <http://localhost:8080/game/index.html>. Screenshots for the entry are staged with `?shot=title|survey|discovery|complete`.
