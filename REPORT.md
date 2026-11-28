# TrueDeal Friday v1 verification report

Anchor:

> makefun anchor e782ebdb4699e2b641f32f0bcdfc733b209bf7b2 round 34341984

## Entry data

- 31 checked listings across Best Buy, Home Depot, Target, and Walmart.
- 17 categories: Accessories, Appliances, Automotive, Audio, Cameras, Computers, Fashion, Gaming, Heating & cooling, Home, Kitchen, Outdoor cooking, Outdoor power, Printers, Smart home, Tools, and Toys.
- Every listing has a direct retailer product URL, a retailer price source, a sale price, the displayed regular price, and a UTC check timestamp dated 2026-11-28.
- Discount percentage, dollar savings, verdict, average discount, and spotlight are computed in app code. Three listings calculate below 25% and are shown as WEAK.
- Spot checks matched the retailer pages: [Milwaukee M18 FUEL blower kit](https://www.homedepot.com/p/Milwaukee-M18-FUEL-120-MPH-500-CFM-18V-Brushless-Cordless-Battery-Powered-Leaf-Blower-with-Two-5-0Ah-Batteries-and-Charger-3017-20-48-59-1852B/331592714) $199/$569 → 65%, $370 saved; [Target Keurig K-Mini Mate](https://www.target.com/p/keurig-k-mini-mate-single-serve-k-cup-pod-coffee-maker/-/A-94469594) $49.99/$79.99 → 38%, $30 saved; [Best Buy Ooni Koda 2](https://www.bestbuy.com/product/ooni-koda-2-gas-powered-pizza-oven-slate-blue/CLXXWJ6L65/sku/13267811) $399.20/$499 → 20%, $99.80 saved; [Walmart DualSense controller](https://www.walmart.com/ip/Sony-PS5-DualSense-Wireless-Controller-Midnight-Black/18288610344) $54/$74.99 → 28%, $20.99 saved; [Best Buy HP OmniBook 3](https://www.bestbuy.com/product/hp-omnibook-3-16-2k-touchscreen-laptop-intel-core-5-320-2026-8gb-memory-512gb-storage-mica-silver/J3PPH5WSP8/sku/6681652) $479.99/$879.99 → 45%, $400 saved.

## Verification

- Required init command was run twice and returned “makefun init: git rev-parse: spawnSync git EPERM” both times. The existing repository state was verified: .makefun/freshness.json exists, and git log --oneline shows the anchor commit plus LICENSE: MIT. No third init attempt was made.
- main.ts, serve.ts, and vendor/makefun-frontend.ts match the starter files byte-for-byte. The vendor file was not edited.
- JavaScript and TypeScript syntax checks passed for app/main.js, app/views.js, app/data.js, tools/shot-trueddeal.mjs, and main.ts.
- app/ has 5 files, 1 directory, and 41,293 bytes. This is under the 993-file and 16 MiB caps.
- Grep found no http:// or https:// strings in index.html, main.js, views.js, or style.css; the only external URLs are retailer links in data.js. No fetch, XMLHttpRequest, WebSocket, CSS @import, or CSS url() loader was found.
- node serve.ts could not start: “Error: listen EPERM: operation not permitted 127.0.0.1:8080” (syscall: listen, address: 127.0.0.1, port: 8080). The starter server already binds to 127.0.0.1; browser capture was not attempted after this failure.
- The requested command mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts exited 1 with “DossierError: buildDossier: screenshots/ holds no image: the first is the cover”. out/dossier.json was not created. The dossier and screenshot checks therefore do not pass.
- Browser behavior and visual readability are NOT VERIFIED because the local server could not bind. The app has not been claimed visually verified.

## Screenshots

None captured. shots.json is []; screenshots/ contains no images. No placeholder or borrowed screenshot was used. The required three or four real screenshots and the dossier remain blocked by the local server EPERM error.

## Listings omitted

- The Best Buy Nautica portable speaker was marked sold out on the retailer page.
- A Walmart shower speaker listing showed an unusually high $159.99 reference price for a $16.99 third-party offer; it was excluded rather than treating that reference as a normal price.
- The Target Beats Solo 4 listing varied by color from $79.99 to $99.99, so it was excluded instead of choosing a variant price.
- The Best Buy laser-tag product page timed out during verification, so it was excluded.

No commits, pushes, submissions, or bundle commands were made.

## Muse verification — Sat 28 Nov 2026 ~10:03 WITA (after Codex session ended)

Codex's v1 was NOT verified in its session for one reason only: its sandbox could not bind a local server (EPERM on 127.0.0.1:8080). Muse checked outside the sandbox and found the cause: port 8080 was already in use by another project's server (Vice Cover Studio, gta6-cover-art-entry, pid 2424, started 09:31 WITA after a VM restart — NOT touched). The Codex sandbox EPERM was therefore a sandbox/port conflict, not a defect in this entry's code.

Muse fix, no code changed: served the site on port 8090 (`node serve.ts --port 8090`, 200 OK) and ran Codex's own script `tools/shot-trueddeal.mjs` with TRUEDEAL_URL=http://127.0.0.1:8090.

- Screenshots captured, all real renders, no external page requests observed:
  1-hero.jpg 1280x800, 116 KiB, 31 visible deal cards
  2-deal.jpg 1280x800, 65 KiB, detail view (0 list cards by design — it is a detail page)
  3-phone.jpg 390x844, 54 KiB, 31 visible deal cards
  4-filter.jpg 1280x800, 101 KiB, Tools + Home Depot filter, 3 visible deal cards
  All 4 are <= 256 KiB. shots.json updated by the script.
- Visual check by Muse of all 4 screenshots: hero is dense and readable (stats 31 deals / 42% avg / 4 retailers / 17 categories, spotlight Milwaukee 65% off, filters, 6 deal cards, no text cut off); detail view shows $199 / $569 / $370 saved / STRONG DEAL; phone view stacks cleanly; filter view counts match (3 Tools deals from Home Depot). Black Friday theme confirmed visually: black background, gold + red sale badges.
- Dossier: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` exited 0, out/dossier.json created (495 KiB). Caps: app/ 5 files / 41,293 bytes (<= 993 files, <= 16 MiB); screenshots 4 files, each <= 256 KiB. The local `out/` directory was deleted afterwards and is NOT part of the repo.
- Live price spot-check by Muse (browser, 2026-11-28 ~10:03 WITA): Home Depot Milwaukee M18 FUEL Blower page shows $199.00, $569.00, Save $370.00 (65%) — exactly matching the board. VERIFIED.
- Init inside Codex failed twice with "git rev-parse: spawnSync git EPERM" (sandbox). The anchor was already created by Muse before the Codex session (e782ebdb… round 34341984, freshness.json + 2-commit history verified) and Codex quoted it correctly in REPORT.md and its final message. No third init attempt was made by Codex; the anchor state is intact.

Status after Muse verification: v1 is VERIFIED (site + screenshots + dossier). No commit, push, submit, or bundle has been made yet — that step needs the user's go-ahead.
