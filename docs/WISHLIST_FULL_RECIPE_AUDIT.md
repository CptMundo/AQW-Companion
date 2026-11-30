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

## Massive class audit — batch 1 (2026-11-30)
53 distinct catalog names individually compared against AQWWiki item pages. Direct merge/purchase price or listed alternative acquisition method only; shop access and all deeper dependencies are not certified. Rare/seasonal flags are not current availability claims. Calendar 0 AC access and HeroPoint exchanges kept separate. Exact variants remain distinct. The BladeMaster catalog label maps to the verified BladeMaster (Class) (AC) page, not a different 0 AC variant. Existing source-reviewed modules retain precedence. No new runtime network requests or extension version change. Source transcription regression tests are not fresh source verification.

- Blaze Binder (Merge) — https://aqwwiki.wikidot.com/blaze-binder-merge — merge; Darkness Sigil ×1, Flame Sigil ×1
- Blood Ancient (Merge) — https://aqwwiki.wikidot.com/blood-ancient-merge — merge; Ancient Vitae ×1
- Chrono Assassin (Merge) — https://aqwwiki.wikidot.com/chrono-assassin-merge — merge; Saeculum Gem ×12
- Chunin (Merge) — https://aqwwiki.wikidot.com/chunin-merge — merge; Chunin Token ×300
- Cryomancer (Merge) — https://aqwwiki.wikidot.com/cryomancer-merge — merge; Glacera Ice Token ×84
- Necromancer (Merge) — https://aqwwiki.wikidot.com/necromancer-merge — merge; NUE Necronomicon ×1, Creature Shard ×1
- StoneCrusher (Merge) — https://aqwwiki.wikidot.com/stonecrusher-merge — merge; Earth's Song Token ×1, Shaman Armor ×1
- The Collector (Class) (Merge) — https://aqwwiki.wikidot.com/the-collector-class-merge — merge; Token of Collection ×90
- Royal Vampire Lord (Class) (Merge) — https://aqwwiki.wikidot.com/royal-vampire-lord-class-merge — merge; Blood Moon Token ×300
- Shadow Dragon Shinobi (Class) (Merge) — https://aqwwiki.wikidot.com/shadow-dragon-shinobi-class-merge — merge; Dragon Shinobi Token ×300
- ShadowScythe General (Class) (Merge) — https://aqwwiki.wikidot.com/shadowscythe-general-class-merge — merge; Shadow Shield ×100
- Ultra OmniKnight (Merge) — https://aqwwiki.wikidot.com/ultra-omniknight-merge — merge; Ultra OmniKnight Token ×300
- Vampire Lord (Class) (Merge) — https://aqwwiki.wikidot.com/vampire-lord-class-merge — merge; Blood Moon Token ×300
- Vindicator Of They (Merge) — https://aqwwiki.wikidot.com/vindicator-of-they-merge — merge; Token of Vindication ×90
- Timeless Chronomancer (Class) (Merge) — https://aqwwiki.wikidot.com/timeless-chronomancer-class-merge — merge; HeroPoint ×5
- Artifact Hunter (Class) (Merge) — https://aqwwiki.wikidot.com/artifact-hunter-class-merge — merge; Ancient Artifact ×100
- Classic Legion DoomKnight (Merge) (1) — https://aqwwiki.wikidot.com/classic-legion-doomknight-merge-1 — merge; Legion Token ×2000, Sepulchure's Legion Badge ×13
- Classic Legion DoomKnight (Merge) (2) — https://aqwwiki.wikidot.com/classic-legion-doomknight-merge-2 — merge; Dark Sepulchure's Badge ×100
- Legion DoomKnight (Class) (Merge) (1) — https://aqwwiki.wikidot.com/legion-doomknight-class-merge-1 — merge; Legion Token ×2000
- Legion DoomKnight (Class) (Merge) (2) — https://aqwwiki.wikidot.com/legion-doomknight-class-merge-2 — merge; Dark Sepulchure's Badge ×100
- Alpha Pirate (Class) — https://aqwwiki.wikidot.com/alpha-pirate-class — merge; Alpha Pirate Class Token ×1
- Alpha DOOMmega — https://aqwwiki.wikidot.com/alpha-doommega — quest-choice; Choose one eligible acquisition route — alternatives: Doom Merge / Wheel of Doom reward
- Chrono Chaorruptor — https://aqwwiki.wikidot.com/chrono-chaorruptor — quest-choice; Choose one eligible route; check entitlement or key access — alternatives: HeroPoints Merge / 2012 Timelock Key shop — 0 AC claim after access / ChronoCorruptor Shop — eligible 0 AC claim
- Chrono Commandant — https://aqwwiki.wikidot.com/chrono-commandant — quest-choice; Choose one eligible route; check entitlement or key access — alternatives: HeroPoints Merge / 2014 Timelock Key shop — 0 AC claim after access / 2014 Calendar — eligible 0 AC claim
- Chrono DataKnight — https://aqwwiki.wikidot.com/chrono-dataknight — quest-choice; Choose one eligible route; check entitlement or key access — alternatives: HeroPoints Merge / 2015 Timelock Key shop — 0 AC claim after access / 2015 Calendar — eligible 0 AC claim
- Chronomancer Prime — https://aqwwiki.wikidot.com/chronomancer-prime — quest-choice; Choose one eligible route; check entitlement or key access — alternatives: HeroPoints Merge / 2011 Timelock Key shop — 0 AC claim after access / AE Calendar Shop — eligible 0 AC claim
- Necrotic Chronomancer — https://aqwwiki.wikidot.com/necrotic-chronomancer — quest-choice; Choose one eligible route; check entitlement or key access — alternatives: HeroPoints Merge / 2021 Timelock Key shop — 0 AC claim after access / 2021 Calendar / Collector's Calendar — eligible 0 AC claim
- TimeKeeper — https://aqwwiki.wikidot.com/timekeeper — quest-choice; Choose one eligible route; check entitlement or key access — alternatives: HeroPoints Merge / 2013 Timelock Key shop — 0 AC claim after access / 2013 Calendar Shop — eligible 0 AC claim
- ShadowWeaver of Time — https://aqwwiki.wikidot.com/shadowweaver-of-time — quest-choice; Choose one eligible route; check entitlement or key access — alternatives: HeroPoints Merge / 2017 Timelock Key shop — 0 AC claim after access / 2017 Calendar / Shadow Stalker Set — eligible 0 AC claim
- Alpha Omega (Non-Legend) — https://aqwwiki.wikidot.com/alpha-omega-non-legend — purchase; Listed price: 1,000 AC
- ArchFiend (AC) — https://aqwwiki.wikidot.com/archfiend-ac — purchase; Listed price: 2,000 AC
- Classic Legion DoomKnight (AC) — https://aqwwiki.wikidot.com/classic-legion-doomknight-ac — purchase; Rare variant: listed historical exchange; check current availability before farming; Listed price: 2,000 AC
- Pyromancer (Class) (AC) — https://aqwwiki.wikidot.com/pyromancer-class-ac — purchase; Listed price: 2,000 AC
- SwordMaster (Class) (AC) — https://aqwwiki.wikidot.com/swordmaster-class-ac — purchase; Listed price: 2,000 AC
- SwordMaster Assassin (AC) — https://aqwwiki.wikidot.com/swordmaster-assassin-ac — purchase; Seasonal variant: check event availability before farming; Listed price: 2,000 AC
- BladeMaster (AC) — https://aqwwiki.wikidot.com/blademaster-class-ac — purchase; Rare variant: listed historical exchange; check current availability before farming; Listed price: 2,000 AC
- Arachnomancer (AC) — https://aqwwiki.wikidot.com/arachnomancer-ac — purchase; Listed price: 2,000 AC
- BeastMaster (AC) — https://aqwwiki.wikidot.com/beastmaster-ac — purchase; Listed price: 2,000 AC
- Darkblood StormKing (AC) — https://aqwwiki.wikidot.com/darkblood-stormking-ac — purchase; Listed price: 2,000 AC
- DeathKnight (Class) (AC) — https://aqwwiki.wikidot.com/deathknight-class-ac — purchase; Listed price: 2,000 AC
- Lycan (Class) (AC) — https://aqwwiki.wikidot.com/lycan-class-ac — purchase; Listed price: 2,000 AC
- Thief of Hours (AC) — https://aqwwiki.wikidot.com/thief-of-hours-ac — purchase; Listed price: 2,000 AC
- Troll Spellsmith (AC) — https://aqwwiki.wikidot.com/troll-spellsmith-ac — purchase; Listed price: 2,000 AC
- UndeadSlayer (AC) — https://aqwwiki.wikidot.com/undeadslayer-ac — purchase; Listed price: 2,000 AC
- Chaos Slayer Berserker (AC) — https://aqwwiki.wikidot.com/chaos-slayer-berserker-ac — purchase; Listed price: 2,000 AC
- Chaos Slayer Cleric (AC) — https://aqwwiki.wikidot.com/chaos-slayer-cleric-ac — purchase; Listed price: 2,000 AC
- Chaos Slayer Mystic (AC) — https://aqwwiki.wikidot.com/chaos-slayer-mystic-ac — purchase; Listed price: 2,000 AC
- Chaos Slayer Thief (AC) — https://aqwwiki.wikidot.com/chaos-slayer-thief-ac — purchase; Listed price: 2,000 AC
- Legion DoomKnight (Class) (AC) — https://aqwwiki.wikidot.com/legion-doomknight-class-ac — purchase; Seasonal variant: check event availability before farming; Listed price: 2,000 AC
- Lord Of Order (AC) — https://aqwwiki.wikidot.com/lord-of-order-ac — purchase; Rare variant: listed historical exchange; check current availability before farming; Listed price: 2,000 AC
- Northlands Monk (Class) (AC) — https://aqwwiki.wikidot.com/northlands-monk-class-ac — purchase; Rare variant: listed historical exchange; check current availability before farming; Listed price: 2,000 AC
- Abyssal Angel's Shadow (AC) — https://aqwwiki.wikidot.com/abyssal-angel-s-shadow-ac — purchase; Seasonal variant: check event availability before farming; Listed price: 2,000 AC
- Scarlet Sorceress (AC) — https://aqwwiki.wikidot.com/scarlet-sorceress-ac — purchase; Base equip level 10; Listed price: 2,000 AC

### Shop cross-checks
- Blood Ancient ×1 confirmed independently on item and shop: https://aqwwiki.wikidot.com/blood-ancient-merge-shop (catalog previously ×25).
- StoneCrusher final merge also costs 100,000 Gold and requires Brightoak Rank 10 and Defeat the Gaiazor; precursor purchases require 50,000 Gold each and Arcangrove/Mythsong Rank 10 respectively: https://aqwwiki.wikidot.com/stonecrusher-class-merge-shop.
- Necromancer shop access requires eyeCOM quests and Necro Tower Elevator: https://aqwwiki.wikidot.com/necromancer-class.
- Initial batch audit 72/256 (53 new). 599 ignored-ingredient alerts vs 589 previously: some arise from reviewed alternatives (HeroPoint, Treasure Potion) or incorrect compiled AC variant merge recipes (Alpha Omega, ArchFiend). Do not suppress these signals or claim full recursive coverage. Blood Ancient quantity discrepancy is intentional and independently cross-checked.

## Massive class audit — batch 2 (2026-11-30)
57 additional exact class names compared to item or shop listings. Direct exchange, one listed price, drop source or alternative method; full quest chains and deeper prerequisites not certified. Alternative branches remain informational. Where only the item page identifies a quest and turn-in is unresolved, leave the existing entry for later review. Shop listing is not live availability evidence. Three shop-only candidates (Ranger, Soul Cleaver, Silver Paladin) deferred pending exact-item alternative checks.
- Dragonslayer General (Class) (Merge) — https://aqwwiki.wikidot.com/dragonslayer-general-class-merge — merge; Enchanted Scale ×75, Dragon Claw ×100
- Dragon Shinobi (Class) (Merge) — https://aqwwiki.wikidot.com/dragon-shinobi-class-merge — merge; Dragon Shinobi Token ×300
- DragonSoul Shinobi (Class) — https://aqwwiki.wikidot.com/dragonsoul-shinobi-class — merge; Dragon Shinobi Token ×300
- Evolved Leprechaun (Merge) — https://aqwwiki.wikidot.com/evolved-leprechaun-merge — merge; Lucky Clover ×12, Rainbow Shard ×20, Golden Ticket ×2000
- Legion BladeMaster Assassin — https://aqwwiki.wikidot.com/legion-blademaster-assassin — merge; Legion Token ×5000, Obsidian Rock ×300
- Infinite Legion Dark Caster — https://aqwwiki.wikidot.com/infinite-legion-dark-caster — merge; Legion Token ×2000
- Legion Evolved Dark Caster (Class) — https://aqwwiki.wikidot.com/legion-evolved-dark-caster-class — merge; Legion Token ×2000
- Classic Exalted Soul Cleaver — https://aqwwiki.wikidot.com/classic-exalted-soul-cleaver — merge; Legion Token ×2000
- Dark Metal Necro — https://aqwwiki.wikidot.com/dark-metal-necro — merge; Dark Metal Ore ×200, Rock Token ×200, Metal Badge ×200
- Exalted Harbinger — https://aqwwiki.wikidot.com/exalted-harbinger — merge; Legion Token ×5000
- Blood Titan (Legend) — https://aqwwiki.wikidot.com/blood-titan-legend — merge; Blood Titan Token ×200
- Grunge Rocker — https://aqwwiki.wikidot.com/grunge-rocker — merge; Rock Token ×5, Metal Badge ×7
- Shadow Ripper (Class) — https://aqwwiki.wikidot.com/shadow-ripper-class — merge; Dark Metal Ore ×200, Rock Token ×200, Metal Badge ×200
- Shadow Rocker — https://aqwwiki.wikidot.com/shadow-rocker — merge; Rock Token ×7, Metal Badge ×5
- Unchained Rockstar — https://aqwwiki.wikidot.com/unchained-rockstar — merge; Dark Metal Ore ×200, Rock Token ×200, Metal Badge ×200
- Legendary Elemental Warrior — https://aqwwiki.wikidot.com/legendary-elemental-warrior — merge; Legendary Darkness Orb ×1, Legendary Earth Orb ×1, Legendary Energy Orb ×1, Legendary Fire Orb ×1, Legendary Ice Orb ×1, Legendary Light Orb ×1, Legendary Water Orb ×1, Legendary Wind Orb ×1
- Ultra Elemental Warrior — https://aqwwiki.wikidot.com/ultra-elemental-warrior — merge; Darkness Orb ×1, Earth Orb ×1, Energy Orb ×1, Fire Orb (Cape) ×1, Ice Orb (Cape) ×1, Light Orb ×1, Water Orb ×1, Wind Orb ×1
- Undead Goat — https://aqwwiki.wikidot.com/undead-goat — merge; Golden Goat Cheezburger ×1
- Undead Leperchaun (Legend) — https://aqwwiki.wikidot.com/undead-leperchaun-legend — merge; Gold Voucher 100k ×1
- Doom Metal Necro — https://aqwwiki.wikidot.com/johnny-trax-s-quest — quest; Darkness Sigil ×1, Arch DoomKnight ×1, Neverborn Ritual ×1, Bone Pick ×150, Doom Metal Ore ×200, Voiduminance Necrock-Morph Spell ×1, Rotting Ectoplasm ×100
- Legion SwordMaster Assassin — https://aqwwiki.wikidot.com/legion-swordmaster-assassin — quest-choice; Choose one eligible route — Seasonal merge: Legion Token ×5000, Obsidian Rock ×300 / Legacy Legion SwordMaster Assassin Class quest: 
- Dark Lord — https://aqwwiki.wikidot.com/dark-lord — quest-choice; Choose one eligible route — Murder Moon seasonal merge: Cyber Crystal ×66, S Ring ×15, Fifth Lord's Filtrinator ×15, Dark Helmet ×1, Dotty ×15, Gold Voucher 25k ×4 / Legacy Darkside Gear quest: 
- Frostval Barbarian (0 AC) — https://aqwwiki.wikidot.com/frostval-barbarian-0-ac — quest-choice; Choose eligible seasonal quest or chest claim — Unleash the Frostvale Barbarian: Sword Of Hope (Sword) ×1, Sassafras' War Helm ×1, Fur Tuft ×1, Icy Holly ×1, Glaceran Key ×1, Infernal Ice Heart ×1 / Eligible IceStorm Collection Chest claim: 
- Pirate — https://aqwwiki.wikidot.com/pirate — quest-choice; Choose one eligible acquisition route — Map Recovery quest:  / PirateShop — 0 AC:  / Seasonal Blazebeard exchange: Pirate Class Token ×1
- Overworld Chronomancer (AC) — https://aqwwiki.wikidot.com/overworld-chronomancer-ac — quest-choice; Choose an eligible entitlement or 2020 Timelock Key (Misc), listed at 6,000 AC — 2020 Calendar Shop — eligible claim:  / 2020 Collector's Calendar — eligible claim:  / 2020 Timelock Key shop — 0 AC claim: 
- Evolved Pumpkin Lord (Non-Legend) — https://aqwwiki.wikidot.com/evolved-pumpkin-lord-non-legend — purchase; Seasonal — confirm event availability; Listed price: 2,000 AC
- Immortal Dark Caster (Class) (AC) — https://aqwwiki.wikidot.com/immortal-dark-caster-class-ac — purchase; Listed price: 2,000 AC
- Antique Hunter (Class) (AC) — https://aqwwiki.wikidot.com/antique-hunter-class-ac — purchase; Seasonal — confirm event availability; Listed price: 2,000 AC
- Dark Harbinger (AC) — https://aqwwiki.wikidot.com/dark-harbinger-ac — purchase; Rare — original acquisition may no longer be available; Listed price: 2,000 AC
- Dark Ultra OmniNight (AC) — https://aqwwiki.wikidot.com/dark-ultra-omninight-ac — purchase; Seasonal — confirm event availability; Listed price: 2,000 AC
- Classic DoomKnight (AC) — https://aqwwiki.wikidot.com/classic-doomknight-ac — purchase; Membership required; Listed price: 2,000 AC
- Abyssal Angel (Legend) — https://aqwwiki.wikidot.com/abyssal-angel-legend — purchase; Membership required; Listed price: 200,000 Gold
- DoomKnight (AC) — https://aqwwiki.wikidot.com/class-shop — purchase; Membership required; Listed price: 2,000 AC
- Elemental Dracomancer (AC) — https://aqwwiki.wikidot.com/class-shop — purchase; Listed price: 2,000 AC
- Eternal Inversionist (Class) (AC) — https://aqwwiki.wikidot.com/class-shop — purchase; Listed price: 2,000 AC
- Glacial Berserker (Class) (AC) — https://aqwwiki.wikidot.com/class-shop — purchase; Listed price: 2,000 AC
- Horc Evader (AC) — https://aqwwiki.wikidot.com/class-shop — purchase; Listed price: 2,000 AC
- SkyGuard Grenadier (AC) — https://aqwwiki.wikidot.com/class-shop — purchase; Membership required; Listed price: 2,000 AC
- Oracle — https://aqwwiki.wikidot.com/oracle — purchase; Listed price: 0 AC
- Battle Bard — https://aqwwiki.wikidot.com/pvp-trophy-shop — purchase; Membership required; PvP-only class; Listed price: 0 AC
- Battle Healer — https://aqwwiki.wikidot.com/battle-healer — purchase; PvP-only class; Listed price: 0 AC
- No Class — https://aqwwiki.wikidot.com/pvp-trophy-shop — purchase; Listed price: 0 AC
- PvP Test - Bard — https://aqwwiki.wikidot.com/pvp-trophy-shop — purchase; Membership required; Rare — original acquisition may no longer be available; Listed price: 0 AC
- PvP Test - Healer — https://aqwwiki.wikidot.com/pvp-trophy-shop — purchase; Membership required; Listed price: 0 AC
- Warrior (Class) — https://aqwwiki.wikidot.com/warrior-class — purchase; Listed price: 0 AC
- Mage — https://aqwwiki.wikidot.com/mage — purchase; Listed price: 0 AC
- Healer — https://aqwwiki.wikidot.com/healer — purchase; Listed price: 0 AC
- Rogue — https://aqwwiki.wikidot.com/rogue — purchase; Listed price: 0 AC
- Ninja (Class) — https://aqwwiki.wikidot.com/ninja-class — purchase; Listed price: 0 AC
- Barber — https://aqwwiki.wikidot.com/barber — purchase; Listed price: 0 AC
- CardClasher (Class) — https://aqwwiki.wikidot.com/cardclasher-class — legacy; Eligible original Anything Goes Battleon Battlecards purchase; Claim for 0 AC
- Chaos Shaper (Class) — https://aqwwiki.wikidot.com/chaos-shaper-class — legacy; Eligible 15 Month Legend Shop; Claim for 0 AC
- Blood Sorceress — https://aqwwiki.wikidot.com/blood-sorceress — drop; Defeat Scarletta (Level 50); Base equip level 10
- Hobo Highlord (Class) — https://aqwwiki.wikidot.com/hobo-highlord-class — drop; Rare — original acquisition may no longer be available; Dropped by Pal 9001 (Monster)
- ProtoSartorium (Class) — https://aqwwiki.wikidot.com/protosartorium-class — drop; Dropped by ProtoSartorium (Monster)
- Pumpkin Lord — https://aqwwiki.wikidot.com/pumpkin-lord — drop; Membership required; Seasonal — confirm event availability; Dropped by Great Pumpkin King or StalkWalker
- Northlands Monk (Class) (Free Player) — https://aqwwiki.wikidot.com/northlands-monk-class-free-player — drop; Seasonal — confirm event availability; Dropped by FrozenSoul Queen (Level 50 or 100)


## Massive class audit — Batch 3 (2026-11-30)

20 previously unverified exact catalog rows from the Batch 2 CI queue. Expected registry coverage 149/256 (8 direct, 12 method additions); confirm against fresh full resolver audit. The prior exact Batch 2 head passed all four workflows. No merge or recursive farm certification.

| Class | Reviewed route / quantities | Source |
|---|---|---|
| Classic Paladin (Class) | Rank 10 Healer Medal ×1, Rank 10 Warrior Medal ×1; Good alignment and member item | https://aqwwiki.wikidot.com/classic-paladin-shop |
| Dark Caster (Class) | Legion Token ×200, Tasty Cookie ×1; Classic Dark Caster possession gate and reward choice | https://aqwwiki.wikidot.com/dage-the-evil-s-quests |
| Enforcer | ProtoSartorium Parts ×1; prior quests | https://aqwwiki.wikidot.com/taravya-s-quests |
| Grim Necromancer (Class) | Grim Skull (Misc) ×50; armor possession and prior quests | https://aqwwiki.wikidot.com/sally-s-quests |
| HighSeas Commander | Enchanted Token ×50; Enchanted Pirate possession and prior quests | https://aqwwiki.wikidot.com/elissa-keelhaul-s-quests |
| SkyCharged Grenadier | Charged Grenade ×50; Evolved Grenadier armor possession and prior quests | https://aqwwiki.wikidot.com/captain-stratos-quests |
| Mystical Dark Caster | Arcane Class Token ×1; legacy access | https://aqwwiki.wikidot.com/mystical-dark-caster |
| Great Thief | HeroPoint ×10, promotional entitlement; historical quest not an additional cost | https://aqwwiki.wikidot.com/great-thief |
| Empyrean Chronomancer | Alternative HeroPoint ×5 merge or eligible 0 AC claim; do not force both | https://aqwwiki.wikidot.com/empyrean-chronomancer |
| King's Echo | 0 AC shop after quest; four possession gates, level 80, Good Rank 10, prior story | https://aqwwiki.wikidot.com/queen-victoria-alteon-s-quests ; https://aqwwiki.wikidot.com/alteon-s-gear |
| Evolved Shaman (AC) | 2,000 AC | https://aqwwiki.wikidot.com/evolved-shaman-ac |
| Acolyte | Member, 0 AC | https://aqwwiki.wikidot.com/acolyte |
| Warlord | Member, 0 AC | https://aqwwiki.wikidot.com/warlord |
| Sorcerer | Member, 0 AC | https://aqwwiki.wikidot.com/arcana-s-shop |
| ChronoCommander | 2014 Calendar entitlement, 0 AC | https://aqwwiki.wikidot.com/chronocommander |
| ChronoCorruptor | Original shop entitlement, 0 AC | https://aqwwiki.wikidot.com/chronocorruptor |
| TimeKiller | 2013 Calendar entitlement, 0 AC | https://aqwwiki.wikidot.com/timekiller |
| Chronomancer | Original calendar shop entitlement, 0 AC | https://aqwwiki.wikidot.com/chronomancer |
| Dark Master of Moglins | Eligible Book of Lore shop claim | https://aqwwiki.wikidot.com/dark-master-of-moglins |
| Master of Moglins (Class) (2) | 2018 Kickstarter entitlement, 0 AC | https://aqwwiki.wikidot.com/master-of-moglins-class-2 |

King's Echo: quest lists no consumed turn-in; inventory prerequisites intentionally modeled as manual gates, not material totals. Enforcer: current Wiki lists one part; older official guide lists five and old drop acquisition; official balance update confirms changed method (https://www.aq.com/gamedesignnotes/aqw-classbalance-patchnotes-8927). Current quantity still needs live confirmation. Empyrean: separate choices remain informational. PaladinSlayer, Ranger, Silver Paladin, Soul Cleaver and other variants with unresolved alternatives remain pending. New regression checks verify transcription, runtime, exact names, alternate route not forced and possession gates. No extension version change. Review unresolved candidate mismatches before merge.


## 2026-11-30 — Batch 4: all 256 class catalog records
Added the 107 remaining exact class names from Batch 2's machine-generated queue (after Batch 3's 20 additions). Includes historical and test entries, AC and member variants, entitlement claims, source-listed direct recipes and quest/shop alternatives. No live account or complete recursive dependency certification. Preserve existing curated guidance and the eight-stage Verus DoomKnight quest dependency tracker; exclude its canonical ownership target from direct material comparisons for the (Class) alias.

Exact tested head `f8047fd472f10b229ea162c2a2901005dcefef6a`, Wishlist resolver audit run 46337608990, artifact 15340073371: 256 class records, 68 direct-source-match and 188 method-source-reviewed, zero direct-source-mismatch or unverified. Raw catalog discrepancy flags remain visible: 23 known-ingredients-not-in-checklist, 5 checklist-differs-from-all-catalog-candidates, 6 multiple-candidate-routes, 1 ownership-only (overlapping counts). These are not 35 failed class tests. Quantities in five direct conflicts were rechecked against item pages: Blood Ancient (Merge) 1 Ancient Vitae; Blood Titan (Legend) 200 Blood Titan Token; DragonSoul Shinobi (Class) 300 Dragon Shinobi Token; Exalted Harbinger 5,000 Legion Token; Legion Evolved Dark Caster (Class) 2,000 Legion Token. The last two variant examples illustrate why armor and class names must not be collapsed.

Follow-up: alternative acquisition details visible as informational text, not combined checklist totals. Pirate Map Recovery requires 5 Map Fragment (Elissa Keelhaul's Quests); MechaJouster quest requires Jouster armor possession and 1 Energy Orb (Gerrick's Quest), separate from 30 Treasure Potion exchange; PaladinSlayer Gear merge uses both named halves, requires historical pack entitlement. LightMage three token exchanges are alternatives. Giftbox (Class) is historical, not the armor giftbox quests. AC purchases must not inherit different merge/quest variants. Naval Commander (Class) 0 AC shop requires Legendary Naval Commander possession; compiled Kaiju Corsair Chest quest remains an unconfirmed candidate (source redirect loop), not a required material list. Do not conceal raw discrepancy flags or claim every route/live availability verified. Final head must pass CI before merge; preserve stacked PR order.


## 2026-11-30 — Equipment batch 1 and full category coverage

Merged PRs #291–#295 sequentially into main; exact final tested content at merge SHA 2b8b419e59ef031d9cf908f63003e428b2801934. Latest #295 audit artifact 15340792831 (SHA-256 a5b9bd89fb7c91af8fa1c058dce410b413d32dc9f173a69f18b5cfafe110529d) shows 256 Class records (68 direct + 188 methods) **and 25 additional records under the plural classes category**. Correct queue predicate to include both; 281 raw class-category records, not necessarily distinct playable classes. The extra 25 remain pending exact identity/source review (several old Non-AC labels now have 0 AC Wiki listings; do not infer equivalence). No blanket change to inventory identities.

Equipment batch 1: four Daimyo pet merge recipes, Golden Daimyo Armor quest, three individually selected Puppy Saddle quest rewards, Daimyo purchase (620 Gold, member), Sin of Revontheus (Sword) direct exchange (5 Nulgath Insignia). Sources: https://aqwwiki.wikidot.com/light-merge ; https://aqwwiki.wikidot.com/artix-s-quests ; https://aqwwiki.wikidot.com/daimyo-pet ; https://aqwwiki.wikidot.com/armored-daimyo-battlepet ; https://aqwwiki.wikidot.com/sin-of-revontheus-sword . Daimyo possession gate for saddle quest is separate from consumed merge inputs. Each saddle is an alternative reward, not three simultaneous rewards. Verify member and quest access in game; no full recursive farm certification.

21 existing Light Merge weapon/material recipes cross-checked against the actual shop rows. Independent evidence transcription added to audit; narrow Spirit Orb -> Spirit Orb (Misc) comparison alias only when the source evidence explicitly names the misc variant; not a runtime inventory change, never treats Spirit Orb (Pet) as the material. Keep raw catalog candidate diffs intact. Bright Blade of Destiny excluded from new evidence because its item page specifies Blade of Destiny (2) and shop link resolves to numbered page with fetch redirect failure. Do not treat unnumbered and numbered blades as proven equivalent in inventory. Other previously flagged candidate differences (Drakath possession gates, Elders' Blood spelling, Sin of Revontheus sword vs pet) require separate review. No extension changes or new version. Regressions for runtime checklists, precise category matching, reward choices and alias isolation. Scope of new PR is first equipment batch plus accurate audit denominator; 25 class records remain.


## 2026-11-30 — Final 25 class-category variants
Stacked on #296 (head 34e269d4d5978377487e601ec89f66bcd1020f88; all four CI workflows passed). Add exact 25 previously unverified names from artifact 15358845227, including legacy Non-AC labels, extra (Class) suffixes, and AC/Non-Legend variants. Current Wiki source guidance uses the current listed variant, not an assertion of item-ID equivalence or historical price continuity. No inventory alias or catalog mutation. 23 purchase methods, one historic test class, one direct merge (DeathKnight Lord (Class) (Merge): Shadow Skull ×30, Bonecastle Merge). CTR Aegis became Limited Event Coin on 2023-01-20; do not suggest a live farm. DeathKnight Lord AC (1) historical 1,600 AC discount, AC (2) 2,000 AC. Unlucky Leperchaun historical rare 2,000 AC; Drakel Warlord non-member purchase 2,000 AC; do not confuse with 500 medal member version. Rank 10 reputation variants use current source listed 0 AC pricing; old Non-AC title retained with explicit identity limitation. Source URLs stored per row; no live game or recursive farm certification. Tests check all 25 resolved runtime checklists and plural-category report inclusion. Expected 281/281 raw class category records, pending full artifact validation. Extension user reports an error; screenshot text unavailable in current context, no symptom-specific repair attempted. #296 extension foundation and package checks passed, which does not rule out an installed-client issue. Obtain exact error message, installed version, and failing action; investigate separately, do not clear storage/uninstall. No extension version change.


## 2026-11-30 — Equipment batch 2: Doom Merge and Destiny
After independent #298 hotfix merged into main (19ac0249f8163366bc37c7ac9ee0f9093dd44c45), user confirmed Opera 0.13.19 Full Sync 2,674 records, 5/5 progress sections, 75 matched badges. No further extension edits in this PR. #296 and #297 remain open and green; this branch is stacked on #297 at d127c1045e75ada1e8c7b351c437684deb5eafac. Integrate #296 and #297 in order and recheck combined CI against hotfix before merging this batch.

28 direct acquisition recipes: all 25 rows of Doom Merge (1) (18 weapons, 3 pets, 4 currencies), Legion Daimyo Armor, Obsidian Light of Destiny and Void Light of Destiny. Sources: https://aqwwiki.wikidot.com/doom-merge-1 (Vayle, Necropolis); https://aqwwiki.wikidot.com/artix-s-quests ; https://aqwwiki.wikidot.com/stellaria-s-quests ; https://aqwwiki.wikidot.com/oblivion-s-quests . Doom Merge material exchanges are one valid route, not unique farming paths. Membership and Daimyo birthday-shop gate retained. Obsidian accepts either AC or non-AC Blinding Edge; Void accepts BLoD or ALoD, each with identical turn-ins. Possession requirements separated from consumed materials. Direct source transcriptions and fixture regression checks, no recursive farm or live shop access certification. Bright Blade of Destiny numbered variant, Sin of the Abyss sword/pet identity, Drakath possession and Elder's Blood aliases remain pending; do not blanket normalize. No version change. 


## 2026-11-30 — Equipment batch 3: Doom Merge (2), Vayle and SDKA
Stacked on #299 exact head 58f0d0a9f00f3113a2442a498ce7aa83e1de484e; #299 now 4/4 CI success. 68 registry entries: 54 named sword exchanges, seven axe/gauntlet-section exchanges, six direct Vayle quest turn-ins, and one random-reward acquisition method (Doom Aura). Source shop https://aqwwiki.wikidot.com/doom-merge-2 (two sword tables and axe/gauntlet table); Unidentified 65 and 66 excluded pending item identity review; remaining shop tabs still pending. Source confirms a direct exchange for each listed item, not that wheel drops or other routes are unavailable; individual item pages and historical availability not fully checked. Vayle source https://aqwwiki.wikidot.com/vayle-s-quests (current direct turn-ins and prerequisites): all three weapon kits, Dark Daimyo Armor, Experimental Dark Item and Sepulchure's DoomKnight Armor. Dark Daimyo uses Heart of Darkness, current Legion Daimyo quest uses Souls of the Destroyed. SDKA requires one Pinpoint quest, not all six. Prior quest completion is not a consumed weapon kit. Doom Aura is a random quest reward, not a guaranteed 10-piece exchange; seven routes from https://aqwwiki.wikidot.com/doom-aura and https://aqwwiki.wikidot.com/shadowscythe-follower-s-quests , including pet-owner-only Gravelyn's Loyal Retainer. Alternatives displayed but not summed or forced into the checklist. No recursive farming certification, no live access assertion, no extension changes. Regression compares actual resolved quantities to the source transcription, not independent source retrieval. Raw flags remain visible. Do not merge without owner approval; reconcile with #298 main hotfix before final integration.


## 2026-11-30 — Equipment batch 4: Doom daggers and Nation quests
Stacked on #300 (775ebd8e664abf316068cb16fc7574409bda044d; all four CI workflows successful). 89 new exact-name records: 53 direct Doom Merge (2) dagger-table exchanges, 20 selectable Juggernaut Items of Nulgath rewards, 16 random-reward Betrayal Blade sword/pet methods. Sources https://aqwwiki.wikidot.com/doom-merge-2 (lines 343–397), https://aqwwiki.wikidot.com/nulgath-s-quests (363–399, 500–604), https://aqwwiki.wikidot.com/bamboozle-s-quests (243–249, 343–406). Quest materials shown per attempt for random rewards; no fixed total or guaranteed reward. Juggernaut contract is possession gate and each completion yields one chosen reward; rare Shadow Overfiend Blade (Quest) excluded pending availability verification. The 8th sword uses exact catalog label without (Sword); pet identity kept separate. Other alternate sources not certified. No extension edits, no version change. Baseline artifact 15361128326 contained 48,624 raw records, 207 direct matches + 221 method-reviewed, 48,196 unverified; 582 unverified with missing/candidate disagreement/resolver-error flags, 11,436 unverified with candidate recipes. Estimates: 8–12 additional targeted batches at roughly 50–75 priority records per batch (conditional on grouping and complexity), over 100 batches at current manual rates for candidate coverage; favor automated source-by-shop/quest comparison and exception review. Counts are overlapping raw audit signals, not demonstrated defects. Random-reward records intentionally retain raw missing-material flags but should be classified as reviewed methods after CI. No merge authorization. Reconcile stacked branches with main hotfix prior to integration.


## 2026-11-30 — Equipment batch 5: priority Nation and GrandMaster routes
Stacked on #301 (3bd95ebf62c0c8155d25865cfdb5131d8accd213; four CI workflows successful). Baseline artifact 15363180780, 566 unverified priority rows with missing ingredients, candidate discrepancies, or resolver errors. This batch targets 71 named entries from that queue, rather than unrelated cosmetic shop tables. 10 direct quest turn-in recipes and 61 method/alternative/historical rows. Exact audit counts to be checked from new artifact, not inferred from registry size.

Source transcriptions:
- https://aqwwiki.wikidot.com/swindle-bilk-s-quests lines 247–415, 499–532: Supplies to spin The Wheel of Chance (level 10; one Relic of Chaos per attempt) and The Assistant (one War-Torn Memorabilia). Different reward pools; do not assume all items are guaranteed. Bag of Dirt is listed as guaranteed in both. Return Policy / Bonus Deal list three Receipt of Swindle per completion, and a separately chosen reward. Bonus Deal requires To Go Hut. Preserve exact raw catalog names for Unidentified reward nicknames and ambiguous Other category; no blanket identity aliases.
- https://aqwwiki.wikidot.com/bamboozle-s-quests lines 243–277, 343–506: conditional paid-pet routes, guaranteed Diamond Exchange contract (15 diamonds and 1 Dark Makai Sigil), Relic of Chaos via Tainted Core, Twin Blade via non-member voucher and rune, Totem via Refreshing Deal (3 per completion). Owner and Dragonslayer Reward requirements apply to these pet quests, not every possible farm. Wiki contract item page https://aqwwiki.wikidot.com/the-contract-of-nulgath identifies Unidentified 13 (The Contract of Nulgath). Separate raw catalog row Unidentified 13 still pending; no inventory ID equivalence asserted.
- https://aqwwiki.wikidot.com/galanoth-s-quests lines 2635–2792: 15 GrandMaster items, random rewards from respective medal, SoulSucking Enemy, Dragon Summoner and Flame Dragon quests. One-attempt ingredients only; quest prerequisites in notes. Final Flame Dragon reward list includes entire set, but each desired reward is not guaranteed.
- https://aqwwiki.wikidot.com/nulgath-s-quests lines 934–1185: three CyberFiend reward choices (identical AC/Legend turn-ins), six Combat Style direct recipes, and rare historical Dark Dual Manslayer of Taro method. Explicitly distinguish Contract of Nulgath as a listed turn-in for Combat Style/CyberFiend vs a possession gate for Juggernaut (lines 558–576). Historical Dark Dual Manslayer not asserted available. Check in game for full access, inventory names and availability; other quest versions and full recursive farming not certified.

71 fixture regression checks; quantities compared with transcribed data, not independent live Wiki fetching during CI. Existing raw discrepancy flags remain visible; reviewing a method is not proof that every alternate route or inventory identity is correct. No extension/version edits; preserve hotfix #298 on main. No merge authorization. Next focus on remaining priority groups (Noxus, Aquella, Galanoth, Artix, Dage, miscellaneous/badge categorization), use fresh audit queue to avoid counting already reviewed entries twice.


## 2026-11-30 — Equipment batch 6: priority war rewards, Destiny and Legion
Stacked on #302 (39a733b8ba59ead95ad969708ed3f54dc91d65d0; four workflows green). Baseline artifact 15363745698: 495 unverified priority rows. Added 69 exact-name records (10 direct recipes, 59 acquisition methods). All selected from priority queue; final coverage requires exact-head artifact comparison. Sources:
- https://aqwwiki.wikidot.com/noxus-quests lines 478–698, 725–782: nine records; split Light/Honor/Justice medal reward pools. Noxus' Favor has a guaranteed mega-medal route and a random normal-medal route.
- https://aqwwiki.wikidot.com/gravelyn-s-quests lines 519–570, 722–746, 798–887, 1533–1777, 2446–2487: nineteen records; separate Shadowflame weapon, helm/cape and armor reward pools; Shadow Shield daily yields; conditional Gravelyn's Blessing access; Northpointe VI turn-in; seasonal Evil Defender Badge is a misc item, not character achievement.
- https://aqwwiki.wikidot.com/artix-s-quests lines 408–628, 908–935, 1458–1501, 3176–3216, 4551–4650, 5423–5643: eighteen records; rare Pal 9001 rewards not asserted currently obtainable; Blinding Scythe fragment quest guarantees one Blinding Aura, other five routes random; exact misc Get Your Blinding Light of Destiny has original turn-in and free reclaim after completion. Do not overwrite structured BLoD weapon tracker.
- https://aqwwiki.wikidot.com/dage-the-evil-s-quests lines 421–505, 804–865, 946–966, 1413–1506, 1968–2011, 3230–3288, 3386–3484: seven records; separate two Blademaster Sword Scroll paths, four Meditation variants, selected Legion Token routes (not fastest-farm certification), variable/guaranteed yields.
- https://aqwwiki.wikidot.com/ai-no-miko-s-quests lines 760–969, 1374–1631, 2859–2872: sixteen records; seasonal emblems, random envelopes and Shadow Ronin rewards, selected Dragon Shinobi Token route.
Aquella quest page and Lord Brentan & Princess Victoria quest page returned redirect loops; Aquella's nine rows remain unverified. Gravelyn provides one confirmed Shadow War route; no assertion that all NPC alternatives are verified. Per-attempt ingredients are not fixed acquisition totals. No recursive dependency or current availability certification. Regression checks compare implementation with source transcription. No extension/version change; no merge authorization. Before merge, reconcile stacked branches with #298 hotfix in main.


## 2026-11-30 — Equipment batch 7: Nation and daily routes
Stacked on #303 (9718ad1368458771a8361170fb65be54c9f52062; all four workflows green). Baseline artifact 15365160982: 426 unverified priority rows, 300 direct matches, 357 method reviewed. Added 57 exact-name rows (26 direct turn-ins, 31 method/alternative/historical records). All targeted from priority queue; expected 369 remaining, verify from fresh exact-head artifact.
Sources:
- https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests lines 244–582: 14 records, owner-gated pet quest, Roulette random rewards, direct fighting blade/weapon/cape exchanges.
- https://aqwwiki.wikidot.com/enchanted-nulgath-nation-house-s-quests lines 405–506: five rows, choice of Leery Contract reward, guaranteed house from Void Destroyer Diamond Quest. Owner gate applies to this NPC route only.
- https://aqwwiki.wikidot.com/mini-king-klunk-s-quests lines 241–279: two selectable pet rewards; source flags quest giver as no longer obtainable; no claim of universal current access. Crystal Phoenix Blade possession gate, not consumed.
- https://aqwwiki.wikidot.com/raask-s-quests lines 241–393: 12 random equipment routes; Mega Defender Medals list repeats Crown rather than naming Wrap Runes, so don't infer Wrap Runes there.
- https://aqwwiki.wikidot.com/daily-quest-board-s-quests lines 245–305, 360–467, 551–748, 834–940, 1035–1083: 15 records including six Doom metals, Elders' Blood spelling, token daily limits, random scroll, Unidentified 13, historical Burn it Down. https://aqwwiki.wikidot.com/braeus-quests lines 243–425 and https://aqwwiki.wikidot.com/void-aura confirm five Void Aura quests, base 5–7 repeatable and 50/100 daily, conditional member/armor gates; only repeatable quests listed as periodically boosted, no current boost claim.
- https://aqwwiki.wikidot.com/nulgath-s-quests lines 644–657, 725–739, 1728–1786, 2383–2453: nine rows; rare quests marked historical, Empowered Charged Oblivion Blade has identical turn-ins for either pet variant; https://aqwwiki.wikidot.com/sword-of-nulgath confirms Sword of Nulgath is pet. No blanket alias to Unidentified 13 or Elder's Blood. Selected routes not exhaustive, no recursive farming or live access certification.
57 regression checks against source transcription. No extension/version changes. No merge authorization; reconcile stacked branches with main hotfix before integrating. Next priority clusters: Beleen, Twilly, Valencia, Aquella if accessible, Empress Ai No Miko and outstanding Galanoth routes.


## 2026-11-30 — Equipment batch 8: Awe and festival quest routes
Stacked on #304 (5387c828da6415e8f378cae5e2c6f0eb670473c4; 4/4 CI passed). Baseline artifact 15364087550: 369 unverified priority records; 326 direct matches and 388 method-reviewed. Selected 53 exact priority names, 8 direct turn-ins and 45 methods. Sources inspected:
- https://aqwwiki.wikidot.com/twilly-s-quests lines 1067–1127, 1494–1632: 14 records, historic Black Friday War random rewards split between keychip and device pools; Rage Medal temporary input and rare reward share display name, do not create circular ingredient.
- https://aqwwiki.wikidot.com/beleen-s-quests lines 305–388, 992–1115, 1228–1285, 1697–1955: 10 records; selected guaranteed currency yields, seasonal Carnaval sequential quests, selectable Sparkles and random Festa da Ferocious. Descriptive route labels used where exact quest title not transcribed.
- https://aqwwiki.wikidot.com/valencia-s-quests lines 548–556, 683–742, 818–1280: eight direct recipes; Aura of Awe member quest, seven fragment recipes under eligible pass variants, distinct later relic quantities.
- https://aqwwiki.wikidot.com/empress-ai-no-miko-s-quests lines 530–616, 642–797: four entries, variable blessing yield and silk reward pools, Kanmu Heishi guarantees one of each silk.
- https://aqwwiki.wikidot.com/aquella-s-quests lines 284–498: nine entries, source accessible again, Water Drop guaranteed per selected quest, equipment random; cleanup routes explicitly listed.
- https://aqwwiki.wikidot.com/neighbeleen-s-quests lines 241–518: eight tickets; one-time story quests vs post-story grouped turn-ins, three separate groups; Magic Meadow or seasonal Magic MeaDerp.
Selected source-confirmed routes are not exhaustive. Current in-game availability, full dependency chains, temporary vs permanent inventory IDs and alternate route coverage are not certified. 53 regression fixtures compare runtime to transcription. No extension or version changes. Await CI and artifact; no merge authorization. Reconcile stacked branches with main #298 before merge.


## 2026-11-30 — Equipment batch 9: battlefield and crafting routes
PRs #296, #297, #299–#305 merged in dependency order into main, final merge 509ca7ba6495896724fb119133683e1d9180255d. Last tested audit files verified identical on main and the 0.13.19 sync fix preserved. Baseline artifact 15364908782: 316 unverified priority rows, 334 direct and 433 method-reviewed. This independent branch is based on merged main. Added 37 exact priority names, seven direct turn-ins and 30 methods.
Sources inspected:
- https://aqwwiki.wikidot.com/athon-s-quests lines 359–521: 11 Battlefield rewards, random quest offers before Quetzal's power exhausted, separate random/selectable rewards and membership/rare tags.
- https://aqwwiki.wikidot.com/brentan-s-quests lines 243–299, 525–640: nine rows, guaranteed Good Defender Badge yields and selectable Feast War rewards.
- https://aqwwiki.wikidot.com/legion-weaponscrafter-s-quest lines 241–293: seven random weapon rewards; quest giver no longer obtainable, owner-only. Alternate Undead Weaponscrafter source not independently reviewed.
- https://aqwwiki.wikidot.com/cysero-s-quests lines 1242–1301, 1585–1694, 2387–2413, 3358–3424: five rows, rare Artifact dailies, Deadmoor dailies and Mad Weaponsmith ownership, Soulflare quest item, Temporal Sock Fiber outputs.
- https://aqwwiki.wikidot.com/warlic-s-quests lines 1191–1235, 3248–3295, 4956–5011: five entries, guaranteed vs random Mystic materials, historical Chaorrupted Gem, Steel Ingot membership yields.
Rustclaw and Regina Vile pages returned redirect loops; deferred. Fowl Victory Character Page Badge is an achievement, not a normal inventory item; Rocket on your Back has same-label quest input and reward; both left pending for correct identity/ownership handling. Selected sources not exhaustive; no live game verification. Tests compare transcriptions with resolved routes. Expected priority remaining 279, pending exact-head artifact. No extension or version edits. New PR not merged.

## Priority equipment batch 10 — selected war and elemental quest methods (2026-11-30)

Baseline PR #306 exact head 90a01a803087e3f5ba20856f360d554e882bd401, artifact 15368361023: 279 priority unverified, 341 direct, 463 method, 281 classes; all four workflows successful. This batch adds 30 exact-name priority method records, no direct recipes. Expected 249 remaining priority, 493 methods pending exact-head report.

- Flintfang (6): https://aqwwiki.wikidot.com/flintfang-s-quests lines 391–451; rare Midnight War access and two separate random pools.
- Abel (5): https://aqwwiki.wikidot.com/abel-s-quests lines 513–659, 690–749; Cryostorm cosmetics only in normal basic and member advanced random pools; two guaranteed war currency variants.
- Galanoth (6): https://aqwwiki.wikidot.com/galanoth-s-quests lines 514–607, 610–948, 1173–1245, 2906–2971, 3679–3734; daily trophy gates, alternate guaranteed scales/embers, random seams/fang and conditional claw yields.
- Aria (5): https://aqwwiki.wikidot.com/aria-s-quests lines 2793–2968; story-specific random rewards, level 60 chain gate, member equipment distinction. Descriptive quest labels, not exact titles; repeatability not established.
- Hs'Sakar (4): https://aqwwiki.wikidot.com/hs-sakar-s-quests lines 437–504; Dr'Rader (4): https://aqwwiki.wikidot.com/dr-rader-s-quests lines 476–544; two eligible turn-ins yield 6 (member) or 3 of each alignment-specific token. Shared inputs not summed across alternatives.

Bonnie Blood and Bryce Platinum quest pages returned redirect loops; no new records counted from those sources. Rustclaw/Regina Vile unresolved from previous batch. Selected methods only, not comprehensive acquisition alternatives, in-game access or recursive dependency certification. Runtime regression fixtures test transcription and avoid fixed checklists for random or alternative rewards. No extension changes. 

## Priority equipment batch 11 — Paragon, souls, Hollowborn and arena (2026-11-30)

Baseline PR #307 head 5af28a8d01812f8f2dd215d8c9556f645b625a55, all 4 workflows successful. Artifact 15368517059 digest locally verified 582648a68c252e0779614c50ac9c2b2036cc6d5ff81cfca5173a176976e57e67. 249 priority unverified. 23 exact priority names with selected method routes, expected 226 priority and 516 method reviewed, 341 direct unchanged, pending exact-head audit.

Sources inspected:
- https://aqwwiki.wikidot.com/hollowborn-paragon-quest-pet-s-quests lines 241–353: four items; rare owner-only access, 8/10 soul inputs for random equipment, two guaranteed Hollow Soul variants.
- https://aqwwiki.wikidot.com/death-s-quests lines 243–303,425–480: four items; alternative dragon exchanges; Soul Hunter awards 250,000 or 500,000 of each of the three counters, not additive inputs.
- https://aqwwiki.wikidot.com/virgil-s-quests lines 487–744: four currencies, separate story and war medal routes, no repeatability assumption.
- https://aqwwiki.wikidot.com/lae-s-quests lines 277–372,1493–1551,1776–1823,2041–2098: four items. Hollowborn Oblivion Blade three alternatives, voucher and swords possession gates, 350 vs 100 Fresh Soul. Three other currencies with standard/Legend yields.
- https://aqwwiki.wikidot.com/carnage-s-quests lines 243–281: three random weapons, guaranteed backbone not confused with random rewards.
- https://aqwwiki.wikidot.com/the-ogre-s-quests lines 247–503: four tokens, quest-specific level gates, random amounts, member Graveclaw monster.

Verick's ID quest lines 402–424 has identical objective and output label; defer identity resolution. Underworld Pirate Caster pet and Legion Pirate Caster merge quest pages both redirected unsuccessfully; five rows deferred. No full alternative or recursive dependency certification. Fixtures test source transcription and runtime, not live game. No extension changes.

## Priority equipment batch 12 — Seraphic War, festival and Coliseum (2026-11-30)

Baseline PR #308 exact head 850371acf186af288c165281a4212d04467321b7, 4/4 CI success. Artifact 15367963900 SHA-256 verified locally: 4beba8c9ed5acb821363ee7c01b95d5d458cf7b3a22e15aa47b29396a11d43af. Exact queue 226 priority unverified, 341 direct, 516 methods, 47,767 unverified. All 14 distinct names matched the baseline priority queue. Expected 212 priority, 530 methods, 341 direct, 47,753 unverified, pending exact-head report.

- https://aqwwiki.wikidot.com/j6-s-quests lines 336–399, 952–1070: two war reward methods (one random weapon), historical Nulgath's Bounty. Blood Token includes a distinct Caelgar route.
- https://aqwwiki.wikidot.com/caelgar-s-quests lines 241–387: two additional distinct items; guaranteed token vs random weapon; prerequisite and historical war meter gates.
- https://aqwwiki.wikidot.com/loremaster-maya-s-quests lines 795–983, 1435–1515: three historical methods; removed Chaos War Medal quests, rare Ravenbreak Ridge routes, standard/Legend token costs.
- https://aqwwiki.wikidot.com/shorinzan-s-quests lines 241–513: three currencies across eight sequential story quests; not independent repeatable farms.
- https://aqwwiki.wikidot.com/keelia-s-quests lines 243–404: three weekly laurel tiers; level 25–49, 50–74 and 75+; 10/15/20 per eligible quest; Legend variants separate and same yield.

Phione quest page redirect loop; individual pages https://aqwwiki.wikidot.com/anti-au-crystals, https://aqwwiki.wikidot.com/crystallized-crowbar, https://aqwwiki.wikidot.com/enchanted-gauntlet-leather confirm acquisition names but not quest costs. Three items remain pending rather than mark those costs verified. Selected routes only, no recursive chain or live access certification. Tests compare runtime to transcribed evidence. No extension changes.

## Priority equipment batch 13 — seasonal, dragon and Nation quest routes (2026-11-30)

Baseline PR #309 exact head f45d42ce4804ed15a80e3c8892e7604c31bf91a4, all four CI workflows successful. Artifact 15368979270 SHA-256 verified locally: bec87b2cb290944305f72c12be09c74fe060bd83e25fccd3168a6fbf1670c10e. Exact queue: 212 priority unverified, 341 direct, 530 methods, 47,753 unverified, 48,624 total. All 19 distinct names matched baseline priority rows. One direct recipe (Twisted Monkey Paw), 18 reviewed methods; expected 193 priority, 342 direct, 548 methods, 47,734 unverified pending exact-head CI report.

Sources directly inspected:
- https://aqwwiki.wikidot.com/aurelio-voltaire-s-quests lines 2260–2315, 2746–2902, 3963–4014 (3 names): 13 distinct quest objectives, one-time boss reward, standard and member variant yields; seasonal access not assumed.
- https://aqwwiki.wikidot.com/robert-parker-s-quests lines 241–272 (3 names): three same-labelled objectives from distinct monsters, random rewards, Robert Hat member reward. Aggregate quantity only in descriptive method, not fixed inventory checklist.
- https://aqwwiki.wikidot.com/lady-celestia-s-quests lines 555–689, 787–836 (3 names): separate sigil and bone yields, level 50 for the Nerites route.
- https://aqwwiki.wikidot.com/zhoom-s-quests lines 780–832, 1056–1108 (2 names): distinct Anqa quests, random vs guaranteed Memory.
- https://aqwwiki.wikidot.com/jadzia-s-quests lines 243–449, 661–721 (2 names): sequential access and level 70 gate, variable Blood From the Void quantities.
- https://aqwwiki.wikidot.com/a-mysterious-stranger-s-quests lines 415–475, 952–1007 (2 names): different standard/member exchanges and yields.
- https://aqwwiki.wikidot.com/dirtlicker-s-quests lines 556–589 (2 names): ArchToken XI possession gate, both currencies guaranteed in selected exchange, extra reagents random; Deleuze alternative not reviewed.
- https://aqwwiki.wikidot.com/baoyu-lin-s-quests lines 317–415 (2 names): seasonal sequence and previous quest gates.

Selected routes only, not all alternative sources, live access, or full dependency trees. Tests compare source transcription and runtime. No extension changes. Prior deferred identity and redirect cases remain pending.

## Priority equipment batch 14 — fishing, war and sequential quests (2026-11-30)

Baseline #310 head 3b78ed0f9324a66f0936e4ecfe44c52891b0b346, all four workflows successful; artifact 15370156101 locally SHA-256 verified 4aebeb712d23e2aab0a39d525a4b19e7e0392c534f9407e8b4be4e3da77f324f. Queue 193 priority, 342 direct, 548 methods, 47,734 unverified, 48,624 total. 12 exact names in baseline priority queue: one direct, 11 methods, expected 181 priority, 343 direct, 559 methods, 47,722 unverified pending exact-head report.

Sources directly inspected:
- https://aqwwiki.wikidot.com/tara-s-quests lines 913–936,1901–1958: Bioluminessence 10 Algal Bloom; alternate standard/member Citrinitas yields.
- https://aqwwiki.wikidot.com/safiria-s-quests lines 560–618,737–824: rare historical Blood Moon quests point to Barnabus; random Rubies variants. Barnabus page opened but exact current costs not reviewed; Rayne alternative not certified.
- https://aqwwiki.wikidot.com/aeneas-and-sibyl-s-quests lines 511–740,744–828: four selected later Psyche routes with base and random bonuses separate; Compass Stone four map arrows and one Scorned Knight share objective label but are distinct sources.
- https://aqwwiki.wikidot.com/twiggu-s-quests lines 241–291: seasonal sequential Fwog Egg and Cyber Crystal rewards; no repeatability assertion, Hammer Wateru alternative not reviewed.
- https://aqwwiki.wikidot.com/zorbak-s-quests lines 305–404: historical Ebilbuck five alternative 50-input quests. Dragonbone Key lines 648–669 deferred because objective and reward label coincide.
- https://aqwwiki.wikidot.com/yue-huang-s-quests lines 348–410: three sequential Etokoun Residue rewards; descriptive labels.
- https://aqwwiki.wikidot.com/faith-s-quests lines 243–388: four Fishin' Chips quests, daily and membership gates, random Treasure Chest bonus.

Selected methods only; no certification of all alternatives, full chains or live access. Regression fixtures test runtime versus transcription. No extension changes.

## Priority equipment batch 15 — Evolved Nulgath and gemstone methods (2026-11-30)

Baseline #311 head ed95832d1881fcf76932667e0e9c3ec1809661c8, 4/4 workflows passed. Artifact 15371502836 SHA-256 verified locally bac5d025adb0df62cd0cae8bf4d29266c35dfc29c35481367f458c875a64794c. 48,624 catalog rows; 181 priority unverified, 343 direct, 559 methods, 47,722 unverified. 11 exact baseline priority names added as reviewed methods, expected 170 priority, 343 direct, 570 methods pending new report.

Sources directly inspected:
- https://aqwwiki.wikidot.com/evolved-blood-orb-s-quests lines 241–341; https://aqwwiki.wikidot.com/evolved-hex-orb-s-quests lines 241–340; https://aqwwiki.wikidot.com/evolved-shadow-orb-s-quests lines 241–344: three alternate paths per armor, distinct class rank or possession gates, shared coin and orb access not consumed. Linked item names for numbered reagents.
- https://aqwwiki.wikidot.com/evolved-warlord-orb-s-quest lines 241–274: two random weapons from same quest, owner-only rare access, guaranteed Bag of Dirt. Other Warlord Orb page redirected unsuccessfully.
- https://aqwwiki.wikidot.com/fiendish-storm-orb-s-quests lines 243–307: two chosen weapons, two access variants and three identical inputs.
- https://aqwwiki.wikidot.com/klunk-s-quests lines 265–348: rare random Vamp Blade, standard/Legend alternatives.
- https://aqwwiki.wikidot.com/nulgath-s-minions-quests lines 241–318: historical Drudgen exchanges, membership and voucher access; no current availability claim.
- https://aqwwiki.wikidot.com/gemstone-of-nulgath-s-quests lines 281–424: five random gemstone routes, distinct hammer gates.
- https://aqwwiki.wikidot.com/bamboozle-s-quests lines 516–785: eleven sequential one-voidstone rewards with explicit once-only restrictions for Mana Crystal, Songstone and Time Quartz.

Brute Cutters, Cutlass of the Dead, Spear of Hail and Staff of Hail returned redirect loops; A Blade too Cold to Hold item page did not establish full quest inputs. Leave pending. Selected routes only; full dependency chains, alternative sources and live access not certified. Regression fixtures test runtime against transcription, not live Wiki. No extension changes.

## Priority equipment batch 16 — endgame currencies and gated quest rewards (2026-11-30)

Baseline #312 head 2ee05f10b01bd4e0fe09ea3173e9c56f0383e113, all four CI workflows passed. Artifact 15372316013 SHA-256 locally verified 79dc122681a5c25b247c52ef0988d790f07754934e65a21ac6ea1b62b6ec2714; 170 priority unverified, 343 direct and 570 method rows per previous checkpoint. 13 distinct names present in exact baseline queue, all selected method routes. Expected 157 priority, 583 method, 343 direct pending exact-head report.

Sources inspected:
- https://aqwwiki.wikidot.com/axeros-quests lines 241–324 and https://aqwwiki.wikidot.com/dage-s-quests lines 243–270: four Bone Sigil routes, 1/3/5/15 guaranteed, separate War Horror gate.
- https://aqwwiki.wikidot.com/darkon-s-quests lines 475–554: three Receipt routes with random cosmetic bonuses separate.
- https://aqwwiki.wikidot.com/dr-neelo-s-quests lines 241–282, https://aqwwiki.wikidot.com/l-dia-s-quests lines 241–288, https://aqwwiki.wikidot.com/hel-fo-s-quests lines 241–287: four Hollowborn currencies, separate guaranteed yields.
- https://aqwwiki.wikidot.com/fiend-token lines 241–267: 100,000 Gold purchase; selected quest alternatives https://aqwwiki.wikidot.com/tendurrr-the-assistant-s-quests lines 314–354, https://aqwwiki.wikidot.com/oblivion-s-quests lines 549–579, https://aqwwiki.wikidot.com/bounty-hunter-blade-pet-s-quests lines 241–289, https://aqwwiki.wikidot.com/ceremonial-void-blade-of-nulgath-s-quests lines 241–289. Choice of 10 vs random rewards; owner and membership restrictions. Other alternatives not certified.
- https://aqwwiki.wikidot.com/kyron-s-quests lines 565–680: rare historical Akriloth's Scale, 10 guaranteed with separate random bonus.
- https://aqwwiki.wikidot.com/arcane-paragon-pet-npc-s-quests lines 245–373: four Arcane Class Token routes, separate armor access and fourth AC token cost.
- https://aqwwiki.wikidot.com/paragon-pet-s-quests lines 241–304: two Thanatos rewards, random, rare pet access.
- https://aqwwiki.wikidot.com/adam1a1-s-quests lines 241–333: two currencies and three sequential quests.

Hollow Essence deferred: Shadowslayer D page lines 255–267 uses identical objective/reward label, identity not resolved. Angelina Rayder page redirect loop, Ancient Sigil deferred. Selected methods only; no live availability, fastest route or recursive chain certification. Tests compare runtime with transcription, not fresh Wiki fetch. No extension changes.

## Priority equipment batch 17 — quest currencies (2026-11-30)

Baseline #313 exact head 814a6213bde5bbc0e2e8985cb6d99b089446f8ec; 4/4 CI passed. Artifact 15372393375 downloaded and locally SHA-256 verified f6d074b2967cb86bcbfeed8b0b901a1a714c6082852c4f5179c25e1118cac000. Exact queue: 48,624 rows, 343 direct-source-match, 583 method-source-reviewed, 47,698 unverified, 157 priority unverified (same three finding predicates). Eight exact names from that queue, all selected methods. Expected 149 priority, 591 methods, 343 direct, 47,690 unverified pending exact-head artifact.

Sources inspected:
- https://aqwwiki.wikidot.com/aleister-s-quests lines 377–439: Black Flame of Maleno, Argyria and Legend, variable random yields.
- https://aqwwiki.wikidot.com/captain-stratos-quests lines 605–679: Charged Grenade, 4 vs 10 guaranteed, Gladius and some Jelly gate, descriptive quest labels; Evolved Grenadier gate belongs to armor reward.
- https://aqwwiki.wikidot.com/kotaro-s-quests lines 294–389: Credits, two routes disabled after Get a Ticket.
- https://aqwwiki.wikidot.com/ptahmun-s-quests lines 702–749: Crystal of Hatoth, selected once-only Human Guardian scouting reward; separate once-per-login pedestal objective shares output label, not converted into inventory ingredient.
- https://aqwwiki.wikidot.com/madra-s-quests lines 778–840: Darkblood War Medal, 5 or 10 rewards; explicit Items Required says 2 mega medallions while narrative says 5; flag for in-game confirmation.
- https://aqwwiki.wikidot.com/stellaria-s-quests lines 714–810, 838–903: five selected Deadtech War Medal routes with progression and one-time gates; not exhaustive.
- https://aqwwiki.wikidot.com/draden-s-quests lines 241–301: two Phoenix Gate Token routes, member variant has different ingredients.
- https://aqwwiki.wikidot.com/kervaal-s-quests lines 755–912: Pirate Mage Token, six alternatives, Pirate Booty XV possession gate and member variants.

Scope: selected source-transcribed methods, not all alternatives, full dependency trees or live availability. Regression fixtures check runtime against transcribed evidence. No extension changes. No merge.

## Expanded priority batch 18 — selected quest currencies (2026-11-30)

Baseline #314 head 2913768d2a8df23fb54d8c2745143a7282f53624, all four CI workflows success. Artifact 15373534049 SHA-256 locally confirmed a18a10ca7c823c3920322dbbaf1c5b7cc08fe13615e9f025071719b62ad49106. Baseline 149 priority, 343 direct, 591 method. 31 selected priority records (1 direct, 30 methods), projected 118 priority, 344 direct, 621 method pending new artifact. Do not treat count as all possible methods verified.

Source evidence inspected directly this turn (all URLs under https://aqwwiki.wikidot.com/; titles may be descriptive where exact quest names were not retrieved):
- dedara-s-quests 339–408 (Lorekeeper Token); loremaster-anka-s-quests 394–658 (Chaotic Bookmark); lorentz-s-quests 250–319 and syrrus-quests 1252–1326 (Frozen Tower Merge Token).
- general-phyrz-s-quests 404–552 and high-adept-caustus-quests 278–332 (Forge Token guaranteed base plus random bonus); issik-the-vile-s-quests 554–609, yorumi-eienyuki-s-quests 559–614 (Good/Evil Soul); commander-rand-s-quests 756–798 (Legion Defender Medal).
- general-hun-gar-s-quests 241–354; bido-s-quests 340–406; vulcar-s-quest 241–268 (Soul Sand, level 65); voltabolt-s-quests 241–308; sally-s-quests 375–425; wraith-s-quests 821–924; vordred-s-quests 496–547.
- khaollater-s-quests 248–294 (only unambiguous first route); clara-s-quests 465–586; gole-den-s-quests 243–290; bro-nez-ty-tanium-s-quests 241–290; gardenquest-announcer-s-quests 241–364; lolosia-s-quests 254–299; x-dir-s-quests 1054–1114 (24 member, 12 standard).
- mirror-drakath-s-quests 480–594 (two selected routes; omit contradictory variants); moonwrath-s-quests 253–289; kylokos-quests 725–765; holothurian-s-quests 273–345; iamus-quests 271–380 (two Linen and two Glowstone routes); inevitabilis-quests 253–287; lady-elodie-clere-s-quests 253–289; juvania-s-quests 603–644; elissa-keelhaul-s-quests 478–529.

Quality exclusions: Guard's Key and Key to Valhalla share objective/output labels; defer identity resolution. Bachius page redirect loop. Defend Castle appears as minigame link, not an inventory reward; defer structural fix. Chaos Defender Badge: omit Grimspawn Blade variant (narrative 10 vs explicit 7). Dungeon Token: omit Paladin Totem (3 vs 5) and Shadow Serpent Scythe/Fang discrepancies rather than assuming. Remaining selected routes are not full dependency chains or independently tested in live game. Tests verify runtime and transcription; no extension changes, no merge.

## Priority batch 19 — endgame recipes and quest currencies (2026-11-30)

Baseline #315 head 72503b31ad17ee68937d1cdadd7df6d8a8ec4b08; four workflows successful. Artifact 15374746281 SHA-256 locally verified 1dd92f8415b07e38df35515ead887d4a68e93832468c870263f37bfb2ebbb856. Exact queue: 48,624 rows, 344 direct-source-match, 621 method-source-reviewed, 47,659 unverified, 118 priority unverified. 15 exact baseline priority names, three direct and 12 methods. Projected 103 priority, 347 direct, 633 methods, 47,644 unverified pending exact-head artifact.

Sources directly inspected (all under https://aqwwiki.wikidot.com/):
- captain-rhubarb-s-quests 243–335: Dark Corsair random rewards from two seasonal quests.
- arctikiller-s-quests 651–730: Fame Token 1 or 5; Super Death prerequisite.
- blizzy-s-quests 1289–1395: Grief Medal four yields, previous quest and historical war gates, final quest once only.
- iaste-s-quests 241–373: Militia Merit; four rank-10 routes and separately listed recruitment quest.
- skew-s-quests 495–537: Nation Defender Medal 5 standard or 3 mega badges, one medal.
- mysterious-johnson-s-quests 317–379: three Odd Coin routes; explicit count of one teddy.
- realm-gem-quests 241–381: shared limit of one quest per day, sequential unlocks.
- hero-s-quests 299–441: Reality Shard five methods; Drakath the Eternal has two equipment possession requirements, five consumed ingredients. Do not add the equipment to the material checklist.
- crulon-s-quests 390–552,1368–1414: selected later Unseen Essence methods, two Meresankh gem variants.
- vokun-s-quests 241–349: four Unitas Fragment methods.
- kairos-quests 797–886: three Tachyon Core Piece random pools, blue weapon route requires orange weapon.
- sin-of-the-abyss 243–258: exact Sin of Revontheus (Sword) identity, level 95 equip requirement.
- void-crystal-b 243–254 and void-highlord-merge-shop 264–267: two Elders' Blood, exact linked name, item and shop agree.

Deferred: Mercury Elixir has identical objective/output label; Galanoth birthday, Mog O'Rahilly, Jackery Tombstone and Darkon's Debris page redirect failures; HypeFiend merge page 404. Selected methods only, not exhaustive alternatives, live availability, or recursive chains. Regression fixtures compare runtime to source transcription. No extension changes or merge.

### Batch 19 follow-up — resolver precedence and possession regression (2026-11-30)
Original #316 head f5861c5f4e6745bcbc7befccc65bc022a1ea1691: 3/4 CI; Wishlist full resolver audit failed run 46413661384, job 141830755380. The authoritative recipe-integrity module precedes wishlist-routes; Drakath's two possession steps were counted as consumed inputs in the audit, and two merge ingredient labels differed from linked Wiki identities. Reopened Hero's Quests (lines 412–429), Sin of the Abyss (243–253), Void Crystal B (243–250). Keep the two owned/trackable gates, mark them requirementKind=possess in guidanceRecipe, and report them separately as possessionSteps in the audit. Update authoritative recipe ingredient labels to Sin of Revontheus (Sword) and Elders' Blood. Existing stock normalization supports both aliases; no migration of customized saved steps attempted. New regressions assert both five consumed inputs and two retained owned gates; exact-head CI pending. No merge.


### Priority Batch 20 — 2026-11-30
Baseline: corrected Batch 19 audit on 17b76efa73f11696f506f4447c283d65dfe00f05, workflow 46420010985, artifact 15378660862 (SHA256 c5ee6db34e5bef192d98ac897c6faeec5cbffa73eb2140c10ebc8154f7d57b6e): 347 direct, 633 method, 47,644 unverified, 103 priority, zero direct mismatch. Batch 20 adds nine priority rows (one direct merge, eight quest methods). Expected 348 direct, 641 method, 47,635 unverified, 94 priority pending exact-head audit. Sources individually inspected:
- Divina Voluntas — https://aqwwiki.wikidot.com/aranx-s-quests lines 2589–2637: regular 1, daily 5; horns differ.
- Pristine Skull — https://aqwwiki.wikidot.com/grimskull-noxus-quests lines 301–350: 15 Colossal Vordred's Skull per turn-in; standard 1, Legend 2. Rare badge route not certified.
- Skye's Lightning — https://aqwwiki.wikidot.com/felix-taylor-s-quests lines 566–621: 15 Frozen Bolt; standard 1, historical badge 3.
- ShadowFlame War Medal — https://aqwwiki.wikidot.com/drakath-s-quests lines 915–1026: 5 Shadow Medal => 1, 3 Mega Shadow Medal => 2, Goldun + 30 Minion Quelled => 10. Separate prerequisites.
- Scroll of Cure Petrification — https://aqwwiki.wikidot.com/scroll-of-cure-petrification lines 241–254: 1 Basilisk's Scale + 1 Scroll of Magic Inversion.
- Village's Grace — https://aqwwiki.wikidot.com/yiren-s-quests lines 243–293: random reward, no guaranteed yield.
- Yang's Favor — https://aqwwiki.wikidot.com/yang-s-quests lines 241–363: five separate methods.
- Sobekemsaph's Hieroglyph — https://aqwwiki.wikidot.com/djeba-s-quests lines 241–290: two methods, different objectives.
- Thronekeeper's Rune — https://aqwwiki.wikidot.com/richard-vaughn-s-quests lines 450–498: standard 1, Legend 2, one Black Armorial Fleur.
Deferred Bright Blade of Destiny because Blade of Destiny (2) identity remains ambiguous; Rand, Black Voucher and Shi Wa Lam redirects did not establish reliable new routes. No invented recipes, no merge, no extension change. Batch 19 also received narrowly scoped legacy alias sync fixes and regression tests, preserving saved IDs/status. No live-game verification.

## Priority Batch 21 (2026-11-30)
Baseline #317 head 14a333c68e68733950f992e4588830bb489cee63, 4/4 workflows successful; #316 corrected head 54e85d9f918ca153d9c9e55061a57268f44fbd53 8/8 successful. Artifact 15377739711 SHA256 locally verified 82d8613e1b7d1296c5cd73a8bbe8f5a3c285d4bed9a8f257c9cfb72e1a0a8ec9. Baseline: 348 direct, 641 methods, 47,635 unverified, 94 priority. Ten exact priority names checked; expected 84 priority, 651 methods, 348 direct pending exact-head audit.
Sources directly inspected under https://aqwwiki.wikidot.com/: victoria-alteon-s-quests 721–782; cinazool-s-quests 244–321 (first route omitted due to 5 vs 1 Corporate Shill discrepancy); samba-s-quests 663–769; astero-s-quests 254–290; dusk-s-quests 244–292; grimskull-s-quests 241–305; batista-s-quests 862–956; lady-nialla-granville-s-quests 241–283; trissa-surehunter-s-quests 241–344 (four selected routes; additional Antler Fragment route deferred); dr-song-rivale-s-quests 684–732,933–951.
Deferred: Jagger redirect loop; Soggy Note objective/output and Rocket on your Back click objective/output share labels, do not assume inventory ingredient. Rogath TheWicked narrative disagrees with explicit quantities and reward rare; leave pending. Other alternatives, current live availability and recursive dependencies not certified.
Closeout proposal: 1–2 further rounds for accessible high-impact sources, then explicit unresolved queue split by missing sources, ambiguous identities, badge/noninventory artifacts, contradictions. Never mark these verified just to reach zero. The wider 47,635 unverified catalog records are not the priority queue. No merge or extension changes.

## Priority Batch 22 — closeout source review (2026-11-30)

Baseline #318 head 847c3c55ce640b127b7530353f34341de066eac4, 4/4 CI passed. Artifact 15379391788 SHA256 locally verified 883cce34240182242bdcf03fe313e720db7b57d9d0a6af1d057cb0b4f06c23e8. Exact catalog 48,624; 348 direct-source-match, 651 method-source-reviewed, 47,625 unverified, 84 priority. Nine exact priority names, one direct merge and eight selected method entries (38 alternatives, not 38 distinct items). Expected 75 priority, 349 direct, 659 methods, 47,616 unverified pending exact-head report.

Directly inspected evidence, https://aqwwiki.wikidot.com/:
- mia-s-quests 391–454: Love Hurts (Sword), two member routes, first Good rank 9.
- yue-huang-s-quests 243–345: Lunar Fragment, four sequential guaranteed rewards.
- arlen-s-quests 241–615: Sword and Scroll Badge, 14 separate quests, individual stated levels; no implied level where absent.
- yulgar-s-quests 908–1021: Venomous Rose, five sequential rewards.
- darkness-quests 241–304: Shadowscythe Templar, choice of one reward, 6 Life Energy or 6 Arcane Energy.
- benet-s-quests 269–360 and rowan-s-quests 315–332: Ruby Focus Stone, three member routes; exact spelling "Lighting Bolt" from explicit item list.
- constantin-s-quests 492–581 and saros-quests 241–299: Sapphires (1), random rewards, separate membership and historical war gate.
- aelfred-s-quests 440–471, bealu-s-quests 441–475, rinnan-s-quests 443–476: Stories of the Forest, three faction farming quests, 3 Stolen Storybook each.
- the-seekers-of-chaos-ac 243–249: two unnumbered merge inputs, interpreted as one each; linked Northpointe Dye Shop returned redirect loop, so no independent shop corroboration.

Deferred this round: Verick's ID click objective/output share label (carnage-s-quests 402–425); synder-s-quests, nhia-s-quests, undead-pierced-helm, zombie-guardian, rest-in-war, flaming-toxic-top-hat-mask returned redirect loop; undead-egghead returned 502. Do not infer quantities from catalog or claim all remaining cases inspected. No live-game checks. No merge, no extension changes. Next: final priority closeout with unresolved queue, no forced verification.

## Priority Batch 23 — event and owner-only quest rewards (2026-11-30)

Baseline #319 head 26f9300778f45b24da888802e014068b6ba4a7c9, 4/4 workflows passed. Artifact 15382725432 verified locally SHA256 9f9c4dd0945565c88757760739a90d61c9929f1c9359aad7853e7c88b7202d3e. Exact report: 48,624 rows, 349 direct, 659 methods, 47,616 unverified, 75 priority. Ten exact priority entries reviewed (one direct turn-in and nine selected methods); expected 350 direct, 668 methods, 47,606 unverified and 65 priority pending exact-head report.

Sources directly inspected:
- https://aqwwiki.wikidot.com/blank-reflection-s-quests lines 745–846: Non-Melt Ice, three variants, random rewards and distinct membership/Dragonlord gate.
- https://aqwwiki.wikidot.com/conn-s-quests lines 396–417,505–553: Opal Focus Stone two listed rewards, explicit ingredient lists.
- https://aqwwiki.wikidot.com/pyralis-quests lines 543–635: Phedra Feather guaranteed base 1 plus possible 3, two routes; Ultra Tyndarius does not list the item.
- https://aqwwiki.wikidot.com/yoshino-s-quests lines 241–318: Limited Event Coin daily 2, monthly 5, rare proofs and session restriction.
- https://aqwwiki.wikidot.com/bright-paragon-pet-s-quests lines 241–358: Legion Token Pile random, separate guaranteed 20/50 Legion Tokens.
- https://aqwwiki.wikidot.com/quinton-s-quest lines 241–266: Time Piece 2 for training 20 knights; selected route only.
- https://aqwwiki.wikidot.com/dread-pirate-king-skull-s-quest lines 241–269: Eternal Skull Pirate Helm, owner gate and two objectives.
- https://aqwwiki.wikidot.com/bonefire-warlord-s-wolf-pet-s-quest lines 241–269 and https://aqwwiki.wikidot.com/bonefire-wolf-pet-s-quest lines 241–270: Legion Retreat, one slain gladiator each, separate owner gates and badge.
- https://aqwwiki.wikidot.com/nulgath-s-prize-quest-s-quest lines 241–302: Nulgath Larvae's Prize, five Dark Makai objectives, AC/0 AC pet owner variants.
- https://aqwwiki.wikidot.com/platinum-twilly-s-gift-pet-s-quest lines 241–269: Golden Item of Digital Awesomeness, one unnumbered Lore's Champion Seal, level 50, once-only.

Failed source access: ae-25-s-quests, akiba-guard-s-quests, goblin-forest-warrior-pet-s-quest, goblin-wolf-rider-pet-s-quest, pirate-king-skull-s-quest, chronin-s-quest, sir-timey-s-quests, sir-wimey-s-quests redirect; sora-to-hoshi-s-quests initial page opened but targeted retrieval timed out. No verified new entries from failed sources. Selected routes do not certify all alternatives or live access. User wants review completed before merge; 65 projected remaining not all inspected or resolved, no merge yet. No extension changes.

### Batch 23 supplement (2026-11-30)
Four additional exact baseline priority entries checked after opening PR #320:
- https://aqwwiki.wikidot.com/q-jadzia-q-s-quests lines 427–482: Abyssal Fang, Boredom Eating 1 / Legend 2, same three objectives, Adimonde's Invitation gate.
- https://aqwwiki.wikidot.com/skoll-hook-s-quests lines 241–291: Blood Testament Trophy random from 5 Lycan Pirate Medal or 3 Mega Lycan Pirate Medal; seasonal; Regina alternative not certified.
- https://aqwwiki.wikidot.com/battle-omgzilla-s-quests lines 241–248,372–393: Kaiju Slayer Staff, random reward, owner and membership gate; regular OMGZilla page redirects.
- https://aqwwiki.wikidot.com/nulgath-s-temporary-quests lines 241–277 and https://aqwwiki.wikidot.com/arcane-orb-s-quests lines 283–312: Void of Nulgath (Rare), two removed historical quests; no current availability claim.
Repeated Sora to Hoshi targeted open timed out. Final Batch 23 totals supersede initial ten-entry projection: 14 entries, 1 direct and 13 methods (including historical). Expected 350 direct, 672 methods, 47,602 unverified, 61 priority and 1,022 reviewed pending exact-head artifact. No merge or extension changes. Continue to review/classify remaining priority rows before merge.

## Batch 24 — 2026-11-30 — Five malformed merge candidates
Baseline exact-head #320 artifact 15382761471 SHA256 a9d96d56d680dea15c1c1167f97b5919c82ac3d3d14044b40e91edde7082f9f5: 48,624 total, 350 direct matches, 672 reviewed methods, 47,602 unverified, 61 priority. Five exact priority rows reviewed. Expected 355 direct, 672 methods, 47,597 unverified, 56 priority; pending exact-head CI/artifact.

- A Blade too Cold to Hold: https://aqwwiki.wikidot.com/a-blade-too-cold-to-hold lines 241–248, Ice Ten 2 + Dark Ice 10.
- Spear of Hail: https://aqwwiki.wikidot.com/spear-of-hail lines 241–250, Perpetual Ice 1 + Ice Ten 10 + Dark Ice 30.
- Staff of Hail: https://aqwwiki.wikidot.com/staff-of-hail lines 241–249, Dark Ice 20 + Ice Ten 5.
- Cutlass of the Dead: https://aqwwiki.wikidot.com/cutlass-of-the-dead lines 241–246, Zombie Skull 1 + Zombie Toes 25.
- Brute Cutters: https://aqwwiki.wikidot.com/horc-war-shop lines 252–254, Gold Victory Totem 1 + Iron Victory Totem 10 + Bones of the Mountain Victory Totem 10. Explicit shop row preferred; item page https://aqwwiki.wikidot.com/brute-cutters lines 246–249 contradicts this by repeating Gold Victory Totem. Conflict retained in runtime notes; verify in game.

Icy Cache Merge and Zombie Merge Shop redirected; four item pages explicitly name ingredients; linked monster names are drop sources, not inputs. Ancient Sigil item page redirected, not certified. No full dependency or live-game certification. Stack Alerts PR #321 is independent in purpose but stacked after #320; this batch is stacked on #321. No merge until closeout and confirmed CI.

## Batch 25 — 2026-11-30 — final pre-merge review
Six exact priority entries: Anti-Au Crystals and Enchanted Gauntlet Leather (Phione quests, https://aqwwiki.wikidot.com/phione-s-quests, lines 330–359 and 538–625; random vs guaranteed rewards, Legend choice and separate story/access gates); Bronze, Silver, Gold Arena Coin and VIP Coin (https://aqwwiki.wikidot.com/bryce-platinum-s-quests lines 243–318, 367–538, 566–596; Arena Line rare, VIP pseudo-rare; https://aqwwiki.wikidot.com/vip-coin lines 241–260 confirms access restriction and 100 cap). Three Arena Coin item pages unavailable; historical routes verified from quest page only. Crystallized Crowbar objective/output identity remains ambiguous, not verified. Expected 355 direct, 678 selected methods, 47,591 unverified, 50 priority; pending exact-head artifact. Remaining priority rows are not certified. User requests merge after this last review, not completion of all remaining 50.

Stack Alerts: previous 25 source caps rechecked; 16 new exact Wiki item caps (41 total). Dage the Evil, Champion Drakath, Avatar Tyndarius, Darkon, King Drago insignias 1,000 each; Roentgenium of Nulgath 25; Trace of Chaos 130; Revenant's Spellscroll 20; Exalted Crown 11; Conquest Wreath 7; Loyal Spirit Orb and Bright Aura 10,000 each; Dark Spirit Orb 65,000; Barium of Doom 4; Arcana's Debris 80; VIP Coin 100. Source URLs in registry. No inferred caps. Existing 90% near threshold and separate Bank/Bag behavior unchanged. Cache revision 142, boundary fixtures. No exhaustive catalog cap claim.

## Batch 26 — 2026-11-30 — zombie and pirate priority review
Exact prior artifact 15383218809: 48,624 total, 355 direct, 678 method, 49 priority unverified (corrects earlier estimate of 50). Four direct recipes and ten method reviews, expected 359 direct, 688 method and 35 priority pending exact-head CI/artifact.

- Rest In War: https://aqwwiki.wikidot.com/rest-in-war lines 241–245: Zombie Nose 2, Zombie Toes 60.
- Undead Egghead: https://aqwwiki.wikidot.com/undead-egghead lines 241–245: Zombie Nose 3, Zombie Toes 45.
- Undead Pierced Helm: https://aqwwiki.wikidot.com/undead-pierced-helm lines 241–246: Zombie Nose 5, Zombie Toes 15, Zombie Skull 1.
- Zombie Guardian: https://aqwwiki.wikidot.com/zombie-guardian lines 241–248: Legend, Zombie Skull 3, Zombie Nose 10, Zombie Toes 20. Linked monster names are drop sources, not ingredients.
- Five Pirate Caster items: https://aqwwiki.wikidot.com/underworld-pirate-caster-s-pet-s-quest lines 252–276 and https://aqwwiki.wikidot.com/legion-pirate-caster-s-merge-quest lines 241–282. Random rewards, separate AC/Merge pet gates, Cerberus Conquered 1; pseudo-rare. No pet consumed.
- Five Vampirate items: https://aqwwiki.wikidot.com/bonnie-blood-s-quests lines 384–443 and https://aqwwiki.wikidot.com/regina-vile-s-quests lines 243–300. Rare historical random rewards, HUGE Full Moon Bounty 3 per route, Black Veil Courier Service prerequisite. Individual armor page redirects; quest pages are evidence for methods only.

Stack caps: 41 -> 53; new exact item-source limits Shadow Shield 500, Lothian's Lightning 100, Void Remnant 500, A Whisper 2000, Flame-Forged Metal 500, Brilliant Aura 10000, Cinders of a Champion 100, Prismatic Seams 2000, Enchanted Scale 250, Undead Essence 1000, Bone Dust 10000, Undead Energy 10000. URLs in registry; five existing Nulgath caps independently rechecked unchanged. No guessed or temporary-objective caps. Cache revision 143. No live game or full dependency certification.

## Batch 27 — 2026-11-30 — priority closeout
Baseline exact PR327 artifact 15391128575, all 15 workflows passed, 35 priority unverified. Reviewed 26 item records: 2 direct merges and 24 selected acquisition methods; additionally 7 source-reviewed non-item dispositions in audit only (5 character page badges and 2 links incorrectly interpreted as rewards). The new non-item status does not assert an inventory recipe and does not remove structural findings. Expected 2 priority unverified pending exact-head artifact; no full catalog or in-game certification.

Direct: Darkon's Debris 66 Halo Horns Bang — https://aqwwiki.wikidot.com/darkon-s-merge lines 316–318, three inputs at 1 each, excludes dangling x1/self input; Flaming Toxic Top Hat + Mask — https://aqwwiki.wikidot.com/legendary-naval-top-hats lines 319–320, 1 hat + 1 mask, Legend.

Selected methods and explicit source URLs are recorded in equipmentBatch27. Same-name temporary objectives (Crystallized Crowbar, Dragonbone Key, Guard's Key, Hollow Essence, Key to Valhalla, Mercury Elixir, Rocket on your Back, Verick's ID) do not require owning the permanent reward. Lucky Clover special reward list says 3 versus dialogue 2; retained conflict. Love Locked Token, Mayhem Key Fragment, Presents for Nastasia, Shi Wa Lam's Blessing: selected source-confirmed stages only, not full enumeration or interchangeable routes. Non-item audit classification: Battle Babysitter, Drakath's Epic Armor, Fowl Victory, Frost Defanged, Golden Laurel character page badges; Defend Castle mini-game and Lost Celebration Items quest link are not reward items. No badge ownership checklist added.

Two deferred identities: HypeFiend's Locks + Eyemask (Merge) original page 404; possible renamed FiendFan's Locks + Eyemask listed in rare Casparilla's Merge (Expensive Material 10, Cured Frogdrake Skin 5, Casparilla's Approval 6, Red 'Are you sure this is Dye' Dye 10) https://aqwwiki.wikidot.com/casparilla-s-merge, but no exact rename evidence retrieved; leave unverified. Soggy Note disambiguation https://aqwwiki.wikidot.com/soggy-note lists (1) and (2); Quibble's quest https://aqwwiki.wikidot.com/quibble-s-quests lines 908–923 grants Soggy Note (1), not generic name; (2) redirect unavailable. Do not silently alias variants. No new stack caps added in this batch; 53 in PR327. No merge requested yet.
