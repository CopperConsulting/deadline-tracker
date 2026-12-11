# Deadline Tracker — React Business Tool

A bid deadline tracker built by **Copper Consulting Agency** (Baton Rouge, LA)
as a **business tool first, portfolio piece second**. It is the agency's
day-to-day tracker for the real bidding workflow: which bids are due soon,
which are past due, and which need attention first. Built and tested locally;
**not deployed**. It never submits a bid anywhere.

### Data status — Dec 10, 2026 (sample data only)

This repo ships **sample data only**. An earlier Dec 7 pipeline summary
(real bid IDs, supplier quotes, and internal notes) was removed on
Dec 10, 2026 and replaced with invented sample data: the bundled sample
bids (`src/sampleBids.ts`, 8 illustrative bids) and the loader-test
fixture (`test/sampleOpsBids.json`, 9 illustrative entries) are fictional
by design. No real bid, supplier, price, or date appears in this repo.
Live mode still works the same way — drop an ops-format `bids.json` into
`public/` at runtime (see "Going live" below) — but no live file is
bundled, committed, or shipped here.

## Live data vs sample data

At startup the app fetches `bids.json` from its public directory:

- **Live mode** — if `bids.json` is present and parses as the ops bid file,
  the tracker shows those entries with a visible
  **"LIVE DATA — N bids"** badge.
- **Sample mode (offline demo)** — if the file is missing, unreachable, or
  unusable, the tracker falls back to the bundled sample data
  (`src/sampleBids.ts`, 8 illustrative bids) with a visible
  **"SAMPLE DATA (offline demo)"** badge. Sample bids are illustrative only —
  not real opportunities, clients, or past work.

### Going live

Copy the synced ops bid file into this app's public folder as `bids.json`:

```bash
cp ~/workspace/ops-seed/app/cli/data/bids.json ~/workspace/portfolio/react/public/bids.json
npm run build
npm run preview
```

The ops file is a JSON array of entries, each
`{ agency, due (RFC3339), file, id, kind, notes, status, title, optional priority }`.
The loader (`src/liveBids.ts`) normalises each entry: the due date is taken
from the RFC3339 date part, the ops status (`target`, `open`, `no-go`,
`sub-only`, `closed-unknown`) is shown as-is, and kind/notes are shown in the
table. The ops file has no dollar value, so live rows show "—" for value —
no value is ever invented.

**The ops file is NOT bundled.** `public/bids.json` is git-ignored
(`.gitignore`), it is not part of the source, and the production `dist/`
built without it contains no live bid data (verified in PROOF.md). Remove
`public/bids.json` to return to sample mode.

## Portal coverage (honest)

| Portal | How its bids reach this tracker |
| --- | --- |
| LaPAC (public, no login) | Live-capable: LaPAC bids in the synced ops `bids.json` are shown in live mode. |
| BidNet Direct (login required) | Login-gated: the app does **not** log in or fetch from BidNet. Its bids appear only if they are included in an imported ops `bids.json`. |
| BidExpress (login required) | Login-gated: same as BidNet — via an imported ops `bids.json` only; the app never logs in. |
| Source Louisiana / SupplierOne (login required) | Login-gated: same — via an imported ops `bids.json` only; the app never logs in. |

In short: the tracker reads bids from one file, `public/bids.json`. Whatever
portal a bid came from, it reaches the tracker through that synced ops file —
never through a portal login from this app.

## What it does

- Lists bids in a table (ID, title + notes, agency, status, due date, countdown, kind, value).
- Shows a **days-until-due countdown** for each bid (e.g. "5 days left",
  "Due today", "Past due by 2 days"), colour-coded by urgency.
- Filters by agency and status.
- Keyword search across bid ID, title, agency, and kind.
- Results are sorted soonest-due first.
- Live/sample badge, so it is always clear whether the rows are real.

## Tech

- React 18 + Vite 5 + TypeScript
- No backend, no external services, no login, no bid submission

## How to run it (container-first)

Docker and Podman use the same `Dockerfile` — no secrets, no keys, no
backend. The image builds the app and serves the static output with nginx
on port 80 inside the container, mapped to port 8080 on your machine.

```bash
cd portfolio/react
docker build -t deadline-tracker .
docker run --rm -p 8080:80 deadline-tracker
# open http://localhost:8080
```

With Podman instead:

```bash
podman build -t deadline-tracker .
podman run --rm -p 8080:80 deadline-tracker
# open http://localhost:8080
```

To serve live data in the container, drop the synced ops file into
`public/bids.json` before building (see "Going live" above) — the build
copies `public/` into the image. Without it, the container serves the
sample-data fallback, same as the native build.

## How to run it (native, alternative)

If you prefer the native toolchain instead of a container:

```bash
cd portfolio/react
npm install
npm run dev        # dev server, default http://localhost:5173
```

## How to build it (native, alternative)

```bash
cd portfolio/react
npm run build      # tsc + vite build, outputs to dist/
npm run preview    # serves the production build, default http://localhost:4173
```

## Tests

```bash
npm test           # node:test loader tests against the bundled sample ops fixture (9 entries)
```

## Proof

See [PROOF.md](./PROOF.md) for the actual terminal output of `npm test`
(loader tests against the bundled sample fixture), `npm install`, `npm run build`,
and the `curl` checks against the preview server — both with a sample
`bids.json` dropped into `public/` (live mode, 9 sample bids served) and without
it (sample fallback).

## Repo

Published to GitHub under the Copper Consulting organization (never a
personal account): `github.com/CopperConsulting/deadline-tracker` — its
own per-language repo. The hub repo linking all portfolio products is
`github.com/CopperConsulting/portfolio`.
