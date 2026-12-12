# Class Index decisions

Review snapshot 12 December 2026. Website only. No new account fields, storage keys, external API calls or automated gameplay. The existing Wishlist handler persists a goal only when a player clicks Add. Session comparisons, experimental loadouts and personal ratings are transient.

## Collection and goals

The denominator is the known visual catalog. Missing classes means none of the exact variants is owned in the loaded snapshot. Missing versions can include a sibling of an owned item. Untyped, unlinked and ambiguous labels must not be used as proof of ownership. Without a full inventory, progress is unknown. AC denotes a catalog flag or AC edition and is not a purchase price. Filters use explicit catalog flags and selected documented routes. They do not certify present availability.

Six direct merge checklists were checked against their AQW Wiki pages. Check access independently. No recursive recipe expansion or allocation across goals. The materials filter requires a complete match on every listed stock line. Bank stock may still need to be moved. See [ArchFiend](https://aqwwiki.wikidot.com/archfiend-0-ac), [Void Highlord](https://aqwwiki.wikidot.com/void-highlord-class), [StoneCrusher](https://aqwwiki.wikidot.com/stonecrusher-merge), [Brightoak gate](https://aqwwiki.wikidot.com/stonecrusher-class-merge-shop), [Cryomancer](https://aqwwiki.wikidot.com/cryomancer-merge), [Pyromancer](https://aqwwiki.wikidot.com/pyromancer-class-merge) and [Blaze Binder](https://aqwwiki.wikidot.com/blaze-binder-merge). Remaining classes can use a supported exact recipe or an explicit manual goal. Each profile links its acquisition source.

Recommendations combine eligible missing classes with active Wishlist equipment and other goals. Equal-weight material fractions cap at 100% for each line. Pinned goals, covered stock, wishlist membership, role gaps, manually confirmed requirements and matching dated announcements are explained in the UI. Neither reputation ranks nor event availability are inferred. Ranking weights are product heuristics and do not estimate time to farm.

## Builds and comparisons

Source binding uses the reviewed canonical profile or an exact workbook name. Ambiguous variants cannot inherit recommendations. General examples use the existing approved class activities and provenance. Group examples are linked four-slot workbook rows for a specific encounter. They are not a replacement for restrictions or guide review. The two guides themselves remain unchanged. Forge badges reflect manual status only and missing marks do not imply locked. The PvP view supports an editable personal plan with a link to [Artix's guide](https://www.aq.com/lore/guides/pvpguide). No verified PvP presets have been imported. Difficulty notes describe mechanics documented on the linked class pages.

## Ranking evidence

Group and Ultra ratings use the existing [Simplified guide workbook](https://docs.google.com/spreadsheets/d/1yytxo6x0XlvbTIYLLD6TCEF_v1EKV59e_N-gas9Fi8Y/edit) per fight and role. Scores from 5 through 0 correspond to S+, S, A, B, C and D. No rating means unranked. Farming uses the ordered list in [Batata-Sofi's public test of 11 May 2026](https://www.reddit.com/r/AQW/comments/1t9rbjh/day_4_of_testing_farming_classes_arcana_invoker/), a static weapon with 51% boost and no potions. Companion assigns bands to positions 1, 2–3, 4–6 and 7–10. Ambiguous editions and inconsistent placement claims are not generalized to other classes. Tests are historical. No universal ranking, game testing or community sign-off is claimed. Solo and PvP remain unranked without comparable evidence. Players can grade any exact entry for the current session.

## Checks

Run node tests/class-index.test.cjs and node scripts/review_ux_matrix.cjs with Playwright installed. The latter uses synthetic inventory and blocks third-party requests. Revert the index, markup, CSS, script pin and tests together.
