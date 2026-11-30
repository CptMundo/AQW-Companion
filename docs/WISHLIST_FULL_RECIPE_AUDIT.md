# Wishlist full recipe audit — Phase 1
30 November 2026. Diagnostic only; no runtime, public catalog, player storage or release version changes.

## Scope
Existing structural scanner is retained. The new audit runs the actual getRecipe/acquisitionFor/communityProject implementation extracted from index.html, across published item and acquisition-only names plus curated entries. Produces a complete per-item JSON review queue (not just 30 samples), counts by type, comparisons against top-level recipes, secondary cleanupMergeRoutes and quest alternatives, and catalog checksum. It flags missing recipes, ownership-only checklists, source gaps, conflicting candidates, identity collisions, malformed quantities and candidate ingredient differences. Findings overlap and are not proven errors. Exact source comparison currently limited to the six direct Sovereign ingredients in https://aqwwiki.wikidot.com/sovereign-of-storms (indexed Wiki result, checked 2026-11-30); no prerequisites, sub-recipes or in-game access independently verified.

## Root cause hypotheses confirmed in code
- Manual merge_shops import stores ingredients in cleanupMergeRoutes. getRecipe does not directly read that field. The synthetic fixture demonstrates a missing checklist when that is the only stored route. The actual public Sovereign record must be inspected via the audit artifact before attributing its screenshot to this root cause.
- getRecipe rejects multiple quest routes by design; do not flatten alternative routes together.
- Child project creation may fall back to a single Own item step. Main add paths include an unknown-acquisition manual step. Existing saved projects and extension import require separate review.
- Curated and reviewed precedence may mask newer community candidates. Differences are signals, not automatic corrections.
- No verified recipe status is inferred from a URL or valid syntax.

## Run
node scripts/test_audit_wishlist_resolver.cjs
node scripts/audit_wishlist_resolver.cjs
The additional GitHub Actions workflow runs on PRs and uploads the JSON and Markdown report. The full public JSON is too large to retrieve through the connector; actual counts must come from the workflow. Extraction anchors are deliberately fail-fast; keep the audit updated when extracting runtime modules.

## Next gates
Phase 2: inspect actual audit results, unify candidate route resolution and explicit unknown states, preserve alternatives, requirements and existing local progress; use regression fixtures and actual source evidence. Phase 3 classes, then endgame and remaining categories. Add recursive graph/cycle and source-specific verification in subsequent passes; this first queue does not independently verify dependencies or resolve a whole recipe graph. No automatic merge.

## Phase 2 candidate
New public route resolver distinguishes direct reviewed Sovereign ingredients, complete curated templates, explicit merges, single community quest routes and ambiguous alternatives. A community route is never marked source reviewed. Multiple/invalid/unknown routes require selection; no union. Existing untouched placeholder or exact manual/ownership-only curated baseline can be enriched, retaining original step IDs; custom/material-bearing/manual-progress projects are not automatically replaced. Child fallback now explicitly notes missing acquisition. Sovereign direct merge and level/Skye Rank 10 from item Wiki page; precursor chains pending. Other reviewed registries unchanged; shared planner, extension parity and full class source review pending. Audit compares same catalog hash and outputs candidate differences. No extension release version change.
