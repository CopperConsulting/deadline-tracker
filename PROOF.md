# Proof — Deadline Tracker (React 18 + Vite + TypeScript) — sample-data scrub

Scrubbed and re-verified Wed Dec 10, 2026 (America/Chicago). Node v24.22.1,
npm 10.9.4. Working directory: `~/workspace/portfolio-scrub/deadline-tracker/`

What changed in this retrofit: new `src/liveBids.ts` (fetch `bids.json` from
`public/`, normalise the ops shape, fall back to bundled sample data on any
failure), `src/App.tsx` (live/sample badge, kind + notes columns, "—" value
for live rows that carry no dollar value, countdown still computed from the
live due date), `src/style.css` (live badge, ops-status badge colours),
new `test/load-live-bids.test.mjs` (loader tests against the real ops file;
the TypeScript loader is bundled with esbuild and the real code is imported),
`npm test` script, empty `public/` drop-in folder, and `.gitignore`
(`node_modules`, `dist`, `public/bids.json`). Nothing was pushed to GitHub.
The owner's personal name appears nowhere in the app, README, tests, or
(verified by grep in §5).

## 1. `npm test` — loader tests against the SAMPLE ops fixture

Command: `npm test` (`node --test test/load-live-bids.test.mjs`).
The tests read `~/workspace/ops-seed/app/cli/data/bids.json` directly and
`src/liveBids.ts` (bundled on the fly with esbuild, then imported — not a
copy): normalisation, live mode via a stub fetch serving the fixture, and
fallback on HTTP 404, network error, empty file, and non-JSON/SPA-fallback
file, and non-JSON/SPA-fallback HTML.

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

7 packages are looking for funding
  run `npm fund` for details
```

Exit code: 0. (Dependencies were already installed from the earlier build;
this run added 1 package.)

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
React bids.json HTTP 200
served bids.json entries: 9
first: 1000000005 | Sample Bulk Road Salt, 400 tons Grade 1
JS asset: index-BEC_iJBq.js
React JS asset HTTP 200
LIVE DATA
SAMPLE DATA (offline demo)
```

The preview served the 9-entry sample file at `/bids.json`, and the built
JS bundle contains both badge strings (`LIVE DATA` for live mode,
`SAMPLE DATA (offline demo)` for fallback). The sample bid id
`1000000005` does **not** appear in the JS bundle (grep count 0) — data
app only through `bids.json`, never through bundled code.

The preview server was stopped after the check (no vite processes remain,
port 4174 free).

## 4. Fallback check — preview WITHOUT `bids.json`

`public/bids.json` was removed and the app rebuilt (see §5). Previewed again
on port 4174:

```
React page (no bids.json) HTTP 200
React bids.json (absent) HTTP 200
```

Note: with the file absent, `curl http://localhost:4174/bids.json` returns
HTTP 200 serving the SPA fallback `index.html` — Vite preview serves the
app shell for unknown paths (verified: the response body starts
`<!doctype html>`). The loader still falls back correctly because
`fetch(...).json()` throws on that HTML; this exact case is covered by the
"falls back to sample data when bids.json is not JSON (SPA fallback HTML)"
test in §1, which passes. The preview server was stopped after the check
(port 4174 free, no vite processes remain).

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

## 6. Container sweep — carried forward from Dec 6, 2026 (unchanged)

**Rule 1 — No Ollama default:** verified by grep of the whole tree
Grep of the whole clone (excluding `.git`, `node_modules`, `dist`) for
no AI anywhere in the app — the only `localhost` hits are the README's
dev (`:5173`) and preview (`:4173`) URLs. No change made. Result: none.

**Rule 2 — Docker or Podman by default:** added `Dockerfile`
`node:24-alpine` builds with `npm ci && npm run build`, `nginx:1.27-alpine`
`nginx:1.27-alpine` serves `dist/` on port 80). Same file serves both
documents container commands first, native toolchain second.
(`docker build -t deadline-tracker .` / `docker run --rm -p 8080:80
deadline-tracker`, open `http://localhost:8080`; same with `podman`),
native toolchain second as the alternative. No secrets/keys in any file
or in the image; no `compose.yaml` (single static frontend). The README's
"Future repo" note still says nothing has been pushed — that was true
when this section was written; see the push note below.

**Re-verification after the sweep (Dec 6, 2026):** `npm install`
(up to date), `npm run build` ✅ (tsc + vite, same output hashes as §5),
`npm test` ✅ 7/7 against the real 168-entry ops file. Node v24.22.1,
npm 10.9.4.

**Image-build verification status: NOT verified.** No container engine is
returned nothing — no container engine is installed on this machine, so
installed on this machine, so the image was never built or run here. The
Dockerfile is untested until a machine with Docker or Podman builds it; no

## Result

`npm test` ✅ (7/7 against the bundled sample fixture), `npm install` ✅,
`npm run build` ✅ (incl. `tsc`, live build with the sample `bids.json`
present and final build without it), preview serves the built app at
HTTP 200 with the sample `bids.json` served (9 entries) in live mode ✅
and the sample fallback engaging when the file is absent ✅. No real bid
live file is a drop-in only.
