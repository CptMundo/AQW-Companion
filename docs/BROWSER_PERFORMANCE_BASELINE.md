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
