# LUMENFALL v3 — trade the chart: 12 worlds · 9 ships · 120 sites · 12 anomalies · 20 contracts · 12 trade ports · 3 modes

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/yusufzmmz/space-exploration-entry/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/yusufzmmz/space-exploration-entry/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Burn fuel to go fast, or ride gravity for free — the flare clock decides what you can reach.

A top-down space exploration game for the make.fun bounty "Make the best space exploration game". Chart the Solenne system: 12 named worlds, 120 named sites, 9 named ships, 20 named contracts of five kinds (chart, deliver, salvage, reach, trade) with star scoring, and 3 modes. Solar flares sweep out from the star; hide in a world's shadow or dock at a station when the wave comes — shelter in open space and the flareline pays you, more for every wave in the streak. Slingshot around worlds for free speed. Scan sites, sell Helium-3, Ferrite and Xenocrystal at stations, buy upgrades.

Every port pays a different price: each of the 12 worlds wants one resource (double price) and is flooded with another (half price), so a route is a trade decision — the premium has to be worth the fuel burned to get there. Every flare wave that ends shifts what three ports want, so the best route after a flare is never the best route before it. A flare that catches a laden ship in open space shakes cargo loose, so hauling a full hold through a wave is a gamble. The trade board (T) lists all 12 ports' prices, the best deals right now, and the ledger of deals already made.

Beyond the sites, one named anomaly hides far out at every world — a fuel cache, a credit hoard, a hull patch, a chart that pushes the next flare back, a scanner overcharge. Finding one changes your next move: burn the fuel now, run the far contract, ride the hot scanner before it cools.

## How to play

- **WASD / arrows** — thrust (burns fuel)
- **SPACE** — brake
- **Q** — scan: reveals the nearest uncharted site in range (the hold caps what you keep — sell at stations to make room)
- **E** — dock at a station / undock (docking repairs the hull)
- **Click a world** — plot a route, autopilot flies to its standoff point
- **M** — contracts (20)
- **T** — trade board: all 12 ports' prices, best deals, trade ledger
- **P** — pause

## Modes

- **Campaign** — chart all 12 worlds before the 3rd flare
- **Free Roam** — no flares, just the chart and your fuel
- **Flare Rush** — 3:00 time trial, chart as many sites as you can

## Run it

```
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step, no network requests — every file is under `game/`.

Referral: `bnx8bqjv`

---

<sub>Entered on [make.fun](https://make.fun/?ref=bnx8bqjv&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
