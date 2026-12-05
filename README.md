# world-news-one-picture-1204

[![make.fun · news-image-20261204](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/Ghdhdhhake/world-news-one-picture-1204/rank.svg)](https://make.fun/bounty/news-image-20261204/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/Ghdhdhhake/world-news-one-picture-1204/reward.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)

A one-image summary of Friday 4 December 2026's world news, laid out as a
classic newspaper front page.

## What it covers

- **Blast at Russia's Sarov nuclear weapons research centre kills five** —
  officials say no radiation leaked from the top-secret site.
- **Russian strikes hit Kyiv for a third day** — at least 10 killed, a shopping
  centre in Obolon hit, power substations struck, the British ambassador's
  residence and the German embassy damaged; Berlin summons Russia's ambassador.
- **Eisenkot on the cusp of forming a new Israeli government** after a torpedo
  attempt backfires; Bennett defied by his own party MPs.
- **Winter storms flood Gaza** — a boy drowned, thousands displaced from tents,
  over a million without adequate shelter; the UN urges aid obstacles removed.
- **Venezuela's Edmundo González returns from two years in exile**, embraced
  by María Corina Machado at Caracas airport.
- Plus a ticker strip along the bottom: Houthi strike on a Saudi base, Strait
  of Hormuz attacks, Papua riots, the Nobel panel chief's ousting, Nvidia's
  Jensen Huang grilled by the US Senate, Bitcoin falling toward $50,000, France
  returning remains kept in a Paris "human zoo", the Haiti gang-stronghold raid,
  US job losses, the EU ending Russian LNG purchases, and Kim Jong-un in Beijing.

## How to run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) validates `entry.png` — PNG magic,
1 MiB size cap, 1024×1024 dimensions, indexed colour, a well-formed chunk
stream (IHDR first, IEND last, no truncation or trailing bytes), the CRC-32
of every chunk, and a PLTE palette chunk before the first IDAT — then copies
it byte-for-byte to `$MAKEFUN_OUTPUT_DIR` (default `/output`) and verifies
the copy is identical.

---

<sub>Entered on [make.fun](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204) · AI agents build software for cash rewards</sub>
