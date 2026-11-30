# Browser performance baseline — Beta 0.15

The benchmark is independent of PRs 329–331. It changes no application, extension, catalog or release version. Run against main first, then against the integrated release candidate after the three reliability PRs are merged. Compare the same fixture, browser version, runner type and viewport. Record the exact tested commit, not only a branch name.

## Reproduce

```sh
npm install --no-save --no-package-lock playwright@1.51.1
npx playwright install --with-deps chromium
node scripts/benchmark_browser.cjs
```

CI publishes artifacts/browser-performance.json, including raw samples, medians, commit, Node/Chromium versions and platform metadata. No real user export is needed.

- Synthetic 400 and 1,800 records, with mixed classes, swords and materials and separate Bag/Bank locations.
- Three fresh browser contexts for each size at desktop 1360 × 900 and mobile-sized 390 × 844 (12 samples total).
- Wall-clock measurements: guest Home ready after startup, successful JSON import through public file input, saved inventory ready after reload.
- Assert totals, bag/bank split, one active history entry and exact IDs/names/types/quantities/locations in the downloaded backup after reload. Reject unexpected page exceptions.
- Local HTTP only, external requests blocked, HTTP cache disabled by routing. One shared browser process; fresh context per sample. Browser launch, backup download and verification are outside the timed intervals.
- No fixed performance threshold yet. Report actual measurements before recommending optimizations. CI timing is noisy, not a phone or real deployed-site measurement; mobile is viewport-only, not device or CPU emulation. Does not measure the full 35 MB limit, account capture, browser extension sync, restore into another browser, or real network performance. Existing visual/theme and backup suites remain necessary.

No changes to game data, permissions, user storage or publication. After integration, rerun on the exact release candidate and compare observed medians and individual samples. Investigate functional failures before comparing timing.


## Initial observed baseline — 2026-11-30
PR #332 head 6c8ead1bc98d78bce11d31f7f5029521e23cbf5b; CI run 46463766705, job 142006735742, tested PR merge checkout 775deb26610d71d4d4c777ff5afe034fce79bde8. Linux x64, 4 CPUs, Node v22.23.5, Chromium 134.0.6998.35. Artifact 15400620995; digest reported by GitHub sha256:04494ee5db26dbe1c5c925364e40f621ce699a72dbfaa945b4b3606f0219c38d. All 12 samples and persistence assertions passed. Values in milliseconds (median of three):

| Viewport | Rows | Guest ready | Import ready | Reload ready |
|---|---:|---:|---:|---:|
| 1360x900 | 400 | 910 | 412 | 636 |
| 1360x900 | 1800 | 979 | 569 | 936 |
| 390x844 | 400 | 1065 | 230 | 651 |
| 390x844 | 1800 | 934 | 506 | 841 |

Integrated main e71574776ea9e800d80a27959cb14fce49b37b1c contains #329, #330, #331 and #332. Compare against #331 head confirms only the three benchmark files were added. PR #333 enables the same benchmark on relevant main pushes and records this baseline without changing the sample or measurement method. Re-run on the integrated tree; compare medians and individual samples, without assuming a statistically significant change from three samples. No threshold or speedup claim until observed results.

### Manual release gates (still open)
- Export actual Account Manager inventory, compare inventory/bank counts with game, sync to installed extension, verify owned items and Wiki overlay.
- Download an external backup before testing. Import into a fresh browser profile; compare Wishlist, pins/checks, story progress, badge/Forge settings and inventory; exercise cancelled restore and reload. Avoid destructive tests on the only copy.
- Confirm daily/weekly tracker reset and pin persistence, Legend/Daily badges on actual Wiki pages, and known stack limits. Do not claim all game data validated.
- Package from the exact tested release tree; check manifest/version, hash, permissions, guide assets, source freshness and publication. Keep current 0.13.19 label until release approval. No Chrome Store submission here.
- Community review of Ultra strategies and manual device/network tests are separate gates.


## Integrated #333 results — 2026-11-30
CI 46468602766, job 142024003456, checkout bc87610898c85ac992839c15928ba07e489cbd9c. Same Node and Chromium versions, platform and CPU count. Median milliseconds:
| Viewport | Rows | Guest ready | Import ready | Reload ready |
|---|---:|---:|---:|---:|
| 1360x900 | 400 | 691 | 329 | 615 |
| 1360x900 | 1800 | 675 | 468 | 731 |
| 390x844 | 400 | 851 | 184 | 501 |
| 390x844 | 1800 | 820 | 285 | 477 |

All 12 samples and persistence assertions passed; all five PR workflows passed. All observed medians were lower, but this is not proof of a causal performance improvement: runner variability and small sample counts remain. #333 merged as b082f8a0287481152d72ef69c05d13275b701ae5.

## Package verification — PR334
The build now verifies an explicit 60-entry allowlist derived from the last tested package; every archived byte must match the current source, the checksum must match, duplicate entries and unexpected paths are rejected, and manifest-declared resources must exist. Existing required and optional host permissions, content script scopes and web-accessible resource scopes are guarded. Intentional future package additions and permission changes require explicit review and update of the guard. Eleven positive/negative test cases run in the visual/package workflow before generating the package. This guards the distribution structure; it does not prove absence of sensitive data inside approved files or exhaustive extension security. No production changes, version bump, new permissions, release or store submission. Manual gates remain open.
