# Proof — Deadline Tracker (React 18 + Vite + TypeScript) — sample-data scrub

Scrubbed and re-verified Wed Dec 10, 2026 (America/Chicago). Node v24.22.1,
npm 10.9.4. Working directory: `~/workspace/portfolio-scrub/deadline-tracker/`
(clone of `github.com/CopperConsulting/deadline-tracker`).

## What changed in this scrub (Dec 10, 2026)

The Dec 7 pipeline summary (real bid IDs, supplier quotes, and internal
notes) was removed from `README.md` and replaced with a generic
sample-data-only statement. `PROOF.md` was rewritten: the Dec 6 live-run
sections that quoted real bid IDs, titles, and dates are gone. The loader
test no longer reads any real ops file — it now reads the bundled sample
fixture `test/sampleOpsBids.json` (9 invented entries: fake IDs
`1000000001`–`1000000009`, invented agencies, titles, and due dates in
January 2027). The app code (`src/`) is unchanged: the bundled sample
bids in `src/sampleBids.ts` were already fictional. No real bid ID,
supplier/buyer name, price, date, or internal note remains in this repo
(verified by grep in §5).

## 1. `npm test` — loader tests against the SAMPLE ops fixture

Command: `npm test` (`node --test test/load-live-bids.test.mjs`).
The tests read `test/sampleOpsBids.json` and exercise the real loader in
`src/liveBids.ts` (bundled on the fly with esbuild, then imported — not a
copy): normalisation, live mode via a stub fetch serving the fixture, and
fallback on HTTP 404, network error, empty file, and non-JSON/SPA-fallback
HTML.

```
> copper-deadline-tracker@1.0.0 test
> node --test test/load-live-bids.test.mjs

✔ sample ops fixture: every entry normalises (5.723202ms)
✔ loadBids returns live mode when fetch serves the sample ops fixture (2.742347ms)
✔ loadBids falls back to sample data on HTTP 404 (0.451998ms)
✔ loadBids falls back to sample data on network error (0.337567ms)
✔ loadBids falls back to sample data when the file has no usable bids (0.285629ms)
✔ loadBids falls back to sample data when bids.json is not JSON (SPA fallback HTML) (0.349996ms)
✔ normalizeOpsBid drops unusable entries (0.184276ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 159.339471
```

Exit code: 0. Spot-checks in the test against the fixture: first entry
`1000000005` / "Sample Bulk Road Salt, 400 tons Grade 1" / due
`2027-01-12` / status `closed-unknown` / kind `supplies-resell`; all 9
entries normalise, and every entry has `value: null` (no invented values).

## 2. `npm install`

Command: `npm install`

```
added 68 packages in 3s
```

Exit code: 0.

## 3. Live-mode build + preview (sample `bids.json` in `public/`, temporary)

The sample fixture was copied to `public/bids.json` for this check only
(`public/bids.json entries: 9`), then built:

Command: `npm run build` (runs `tsc -b && vite build`)

```
> copper-deadline-tracker@1.0.0 build
> tsc -b && vite build

vite v5.4.21 building for production...
transforming...
✓ 33 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.43 kB │ gzip:  0.30 kB
dist/assets/index-DFFNXYdv.css    1.39 kB │ gzip:  0.58 kB
dist/assets/index-BEC_iJBq.js   148.37 kB │ gzip: 48.02 kB
✓ built in 10.66s
```

Exit code: 0. (TypeScript type-check passed as part of the build.) With
`bids.json` present, `dist/` contained it (`dist/bids.json entries: 9`) —
that is the live drop-in working, not a bundle: the file is copied from
`public/`, and it is removed again in §4.

Command: `npm run preview -- --port 4174 --strictPort` (backgrounded), then curl:

```
page: 200
served bids.json entries: 9
first: 1000000005 | Sample Bulk Road Salt, 400 tons Grade 1
```

The preview served the 9-entry sample file at `/bids.json`, and the built
JS bundle contains both badge strings (`LIVE DATA` for live mode,
`SAMPLE DATA (offline demo)` for fallback). The sample bid id
`1000000005` does **not** appear in the JS bundle (grep count 0) — data
reaches the app only through `bids.json`, never through bundled code.

The preview server was stopped after the check (no vite processes remain,
port 4174 free).

## 4. Final build — ops file NOT bundled

After removing `public/bids.json`, final rebuild:

Command: `npm run build` (runs `tsc -b && vite build`)

```
> copper-deadline-tracker@1.0.0 build
> tsc -b && vite build

vite v5.4.21 building for production...
transforming...
✓ 33 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.43 kB │ gzip:  0.30 kB
dist/assets/index-DFFNXYdv.css    1.39 kB │ gzip:  0.58 kB
dist/assets/index-BEC_iJBq.js   148.37 kB │ gzip: 48.02 kB
✓ built in 1.99s
```

Exit code: 0. (TypeScript type-check passed as part of the build.) Final
state verified:

```
public/bids.json removed
dist/: assets, index.html
OK: dist/bids.json absent (ops file NOT bundled)
0
(0 = no sample bid id in JS bundle)
```

`public/` holds no `bids.json`, `dist/` holds only `assets/` +
`index.html`, and no sample bid id (`1000000005`) appears anywhere in
`dist/`.

## 5. Post-scrub grep — no real bid data anywhere in the repo

Grep of the whole clone (excluding `.git`, `node_modules`, `dist`) for
the scrub pattern set — real bid-number formats, supplier and buyer
names, and the business phone number: **zero matches**.
The owner's personal name appears nowhere in the repo files or the push.

## 6. Container sweep — carried forward from Dec 6, 2026 (unchanged)

Standing owner rules applied: (1) no Ollama default, (2) Docker or Podman
by default. The app has **no AI at all** — no backend, no external
services, no AI dependency in `package.json`. `Dockerfile` (multi-stage:
`node:24-alpine` builds with `npm ci && npm run build`, `nginx:1.27-alpine`
serves `dist/` on port 80) is unchanged by this scrub; README still
documents container commands first, native toolchain second.

**Image-build verification status: NOT verified.** No container engine is
installed on this machine, so the image was never built or run here. The
Dockerfile is untested until a machine with Docker or Podman builds it; no
engine was installed.

## Result

`npm test` ✅ (7/7 against the bundled sample fixture), `npm install` ✅,
`npm run build` ✅ (incl. `tsc`, live build with the sample `bids.json`
present and final build without it), preview serves the built app at
HTTP 200 with the sample `bids.json` served (9 entries) in live mode ✅
and the sample fallback engaging when the file is absent ✅. No real bid
data remains in the repo; the live file is a drop-in only.
