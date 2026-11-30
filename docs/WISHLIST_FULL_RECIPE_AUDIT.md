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

## Phase 3A — class source review, first batch (2026-11-30)
The previous audit identifies 256 Class rows (not necessarily the full live game class list). Every catalog Class row is exported in class-review-queue.json. This is a staged source audit, not completion of all classes.

Direct source comparison for eight additional class entries and fourteen related dependency entries; Sovereign direct merge rechecked. Exact variants preserved (AC vs 0 AC, class vs armor). Giftbox is a historical transformed class; no armor quest is assigned. Timeless Quest alternatives share one Bone Sigil and either eligible predecessor; no combined costs. Frost SpiritReaver Cold Blooded rewards armor/blade, not class; Ice See You is final. Lich has three final books; old exact untouched starter may migrate, customized projects not overwritten. Book and Warden recipes remain separately selectable, not flattened into full farm totals. Gold/AC and access/interaction requirements are manual. Existing material-bearing custom projects retain their steps and can compare reviewed source in a disclosure. No extension version change.

Source registry (direct only, checked 2026-11-30; no copied quest dialogue):
- ArchMage — https://aqwwiki.wikidot.com/warlic-s-quests — quest; Final turn-in only; earlier prerequisites and repeat/alternative routes are not a verified full farm total.
- Dragon of Time — https://aqwwiki.wikidot.com/kro-nar-s-quests — quest; Final turn-in only; earlier prerequisites and repeat/alternative routes are not a verified full farm total.
- Legion Revenant — https://aqwwiki.wikidot.com/legion-revenant-s-quests — quest; Final turn-in only. Fealty repeatable farms and alternative Ultra Dage exchanges must be kept separate.
- Lich — https://aqwwiki.wikidot.com/grimskull-noxus-quests — quest; Three final books; individual book routes are tracked separately. Do not count Bone Dust directly against the final class.
- Frost SpiritReaver (Class) — https://aqwwiki.wikidot.com/abel-s-quests — quest; Cold Blooded rewards armor/blade variants, not the class. Ice See You is the class turn-in.
- Infinite Dark Caster (AC) — https://aqwwiki.wikidot.com/infinite-dark-caster-ac — purchase; Distinct AC variant; Bone Sigil quest rewards Infinite Dark Caster (0 AC), not this item.
- Timeless Dark Caster (Quest) — https://aqwwiki.wikidot.com/dage-the-evil-s-quests — quest; Two eligible legacy routes share the same direct cost; entitlement must be verified in game.
- Giftbox (Class) — https://aqwwiki.wikidot.com/giftbox-class — legacy; Do not apply Giftbox armor quest rewards to the class.
- Skye Warden of the East — https://aqwwiki.wikidot.com/skye-warden-of-the-east — merge; Direct exchange only; deeper material sources are not fully reviewed.
- Skye Warden of the West — https://aqwwiki.wikidot.com/skye-warden-of-the-west — merge; Direct exchange only; deeper material sources are not fully reviewed.
- Skye Warden of the South — https://aqwwiki.wikidot.com/skye-warden-of-the-south — merge; Direct exchange only; deeper material sources are not fully reviewed.
- Queen Iona's Royal Attire — https://aqwwiki.wikidot.com/queen-iona-s-royal-attire — merge; Direct exchange only; deeper material sources are not fully reviewed.
- Skye Warrior (Armor) — https://aqwwiki.wikidot.com/skye-warrior-armor — merge; Direct exchange only; deeper material sources are not fully reviewed.
- Skye Executor (Armor) — https://aqwwiki.wikidot.com/skye-executor-armor — merge; Direct exchange only; deeper material sources are not fully reviewed.
- Skye Cailleach (Armor) — https://aqwwiki.wikidot.com/skye-cailleach-armor — merge; Direct exchange only; deeper material sources are not fully reviewed.
- StormKing's Storm Bolt — https://aqwwiki.wikidot.com/stormking-s-storm-bolt — purchase; Gold cost is not an inventory material.
- Lothian's Lightning — https://aqwwiki.wikidot.com/lothian-s-lightning — quest-choice; Reward methods verified; quantities per quest and access chain not yet reviewed.
- Ice-Ninth — https://aqwwiki.wikidot.com/abel-s-quests — quest; Per one quest reward; do not multiply possession gates.
- Glaceran Attunement — https://aqwwiki.wikidot.com/abel-s-quests — quest; Per one quest reward.
- Klaatu's Necronomicon — https://aqwwiki.wikidot.com/noxus-quests — quest; Written exam is an interaction, not a bankable resource.
- Nicto's Necronomicon — https://aqwwiki.wikidot.com/nicto-s-necronomicon — merge; Direct exchange only; deeper material sources are not fully reviewed.
- Verata's Necronomicon — https://aqwwiki.wikidot.com/verata-s-necronomicon — purchase; Shop claim, not a merge.
- Sovereign shop and rank: https://aqwwiki.wikidot.com/lothian-treasury
- Legion Fealty 1–3 and alternative Ultra Dage exchanges are not flattened; ArchMage earlier stages, Dragon of Time prior quest stages, Frost prerequisites, remaining deeper dependency/drop routes and full class list are still pending. Existing source-reviewed modules retain precedence. No claim of complete recursive review or in-game test.

## Phase 3B — additional class source review
Nine class variants and eight related dependencies checked 2026-11-30. Source links and factual quantities only. Arcana stages displayed separately (22 cards, no simultaneous stock claim); LightMage and Condensed Grace alternatives shown separately, not summed; legacy AC/0 AC variants exact. Chaos Avenger exact untouched curated template migration; other customized goals preserved. No new extension release. Remaining dependency chains, choice-to-planner integration, all remaining class rows and browser verification pending.
- Chaos Avenger — https://aqwwiki.wikidot.com/hero-s-quests — Final turn-in unlocks the class shop; the amulet costs 20 Champion Drakath Insignia, not an additional direct class cost. Shop: https://aqwwiki.wikidot.com/chaos-avenger-class
- Arcana Invoker — https://aqwwiki.wikidot.com/arcana-particle-s-quests — Five sequential quests, earlier consumed cards must not be counted as simultaneous stock. Full stage card lists appear in source disclosure; card merge costs not yet reviewed. Shop: https://aqwwiki.wikidot.com/arcana-invoker-class-shop
- Hollowborn Vindicator — https://aqwwiki.wikidot.com/hollowborn-vindicator — Four weekly rewards; the two quests are mutually exclusive in each week. See Condensed Grace for alternatives.
- LightCaster (Class) — https://aqwwiki.wikidot.com/aranx-s-quests — Six possession gates are not consumed ingredients. Only Pure Light is the quest turn-in.
- LightMage — https://aqwwiki.wikidot.com/lightmage — Three alternative exchanges of one token each. Do not add all three to the farming total.
- Infinite Dark Caster (0 AC) — https://aqwwiki.wikidot.com/infinite-dark-caster-0-ac — Chest and legacy quest routes are alternatives, not a combined cost. Quest source: https://aqwwiki.wikidot.com/dage-the-evil-s-quests
- Timeless Dark Caster (AC) — https://aqwwiki.wikidot.com/timeless-dark-caster-ac — Do not use the legacy quest or chest variant recipe.
- Timeless Dark Caster (0 AC) — https://aqwwiki.wikidot.com/timeless-dark-caster-0-ac — Historical chest entitlement, separate from the Quest and AC variants.
- Lord Of Order (0 AC) — https://aqwwiki.wikidot.com/lord-of-order-0-ac — Historical collection entitlement, not the BattleOff quest variant.
- Parallel Chaos Amulet — https://aqwwiki.wikidot.com/parallel-chaos-amulet — Weekly reward grants five insignias. Check existing inventory first.
- Fragments of the Lords A — https://aqwwiki.wikidot.com/fragments-of-the-lords-a — Direct armor exchange; drop locations of the six armor ingredients not independently reviewed.
- Fragments of the Lords B — https://aqwwiki.wikidot.com/fragments-of-the-lords-b — Direct armor exchange; drop locations of the six armor ingredients not independently reviewed.
- Fragment of the Dragon — https://aqwwiki.wikidot.com/fragment-of-the-dragon — Drop rate not verified.
- Fragment of Mount Doomskull — https://aqwwiki.wikidot.com/fragment-of-mount-doomskull — Drops from eight listed monsters; stack cap 1,300.
- Fragment of the Queen — https://aqwwiki.wikidot.com/fragment-of-the-queen — Stack cap 13.
- Condensed Grace — https://aqwwiki.wikidot.com/mysterious-figure-s-quests — Trial of the Vessel: Death's Power ×1, Hollow Soul (Misc) ×1,500, Vindicator Badge ×200, Grace Orb ×400, Gramiel's Emblem ×300, Vindicator Crest ×100. Echoes of a Forgotten Fate: Death's Power ×1, Hollow Soul (Misc) ×75, Vindicator Badge ×10, Grace Orb ×20, Gramiel's Emblem ×15, Vindicator Crest ×5, Gramiel the Graceful's Insignia ×5. Never add both routes.
- Champion Drakath Insignia — https://aqwwiki.wikidot.com/hero-s-quests — Five insignias per weekly completion; this is a reward quantity, not an input ingredient.
