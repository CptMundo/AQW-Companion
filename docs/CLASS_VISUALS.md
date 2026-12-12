# Class Index artwork and ability icons

Reviewed on 2026-12-12 for the unofficial, non-commercial AQW Companion. Game artwork belongs to [Artix Entertainment](https://www.artix.com/) and appears here to illustrate [AdventureQuest Worlds](https://www.aq.com/) classes. See the [Artix fan content guidelines](https://www.artix.com/community/brand-and-assets-usage/). These images are not project branding. The project is independent of Artix. This review does not authorize automated access to the Wiki, commercial use or unrelated redistribution.

## Source and identity

The classVisuals entries in [class-index.js](../js/class-index.js) record the page slug from the [AQW Wiki directory](https://aqwwiki.wikidot.com/classes), exact Companion name, source image URL, artwork key, page acknowledgments and ability filenames. Append the slug to https://aqwwiki.wikidot.com/ for the class page. The profile links that page and credits its contributors. The attribution text follows the Wiki's [CC BY-SA 3.0 notice](https://creativecommons.org/licenses/by-sa/3.0/) where applicable. Game artwork remains subject to Artix's separate terms.

Each of the 375 entries, including historical records, uses one portrait documented on its own page. The selected screenshot is usually the first standard view. Source backgrounds and historical appearances vary. Different pages can explicitly show the same image. Exact file hashes deduplicate the 246 selected URLs into 245 unchanged PNGs. Paths under assets/classes use the first 16 hexadecimal characters of the SHA-256 digest. Imgur is a source link only for these portraits. No new remote image service, proxy or Wiki crawler is required.

Skill data and editorial roles remain in the existing evidence process. Rendering joins the exact class identity with the ability slot and name. It leaves the skill ledger's icon column untouched. A changed ability must be reviewed before it receives an icon. The two shared image-tags icons and selected starter and KS Alpha Pirate files are local under assets/class-skills. Previously bundled icons remain in assets/drakath-skill-icons.js. Remaining filenames refer to the existing https://aqwwiki.wdfiles.com/local--files/classes-skills/ path and load on demand. If a remote image fails, the slot or passive rank remains readable. A documented icon reference does not prove external availability.

## Corrections and exceptions

The [KS Alpha Pirate](https://aqwwiki.wikidot.com/ks-alpha-pirate) page documents eight entries, including Cutlass Combo, Plunder and Sharpened Steel. The directory-b-20261212 submission and its review digest were corrected with the runtime. Solo DPS is an editorial assessment based on the listed single-target attacks and self buffs. No gameplay performance was measured.

[CTR Aegis](https://aqwwiki.wikidot.com/ctr-aegis) was a rotating test slot. Its own page shows a portrait and records conversion to a Limited Event Coin on January 20, 2023. Keep the historical record and the open evidence request. Do not borrow a permanent kit from a class with matching artwork.

## Verification

Run the following from the repository root with a fresh output directory.

    node tests/class-index.test.cjs
    node scripts/manual_evidence_bridge.cjs --test
    node scripts/manual_evidence_bridge.cjs review_output/class-visuals

The tests check identity, source host, local file signatures, content keys, slot matching, the historical exception, the corrected skills and the reviewed ledger. Roll back the changed submissions, review IDs, runtime, tests and media together.

## Skill search and additional local icons

The 2026-12-12 follow-up retains the class portrait on skill and effect matches. The matching icon uses the same slot, skill and source lookup as the detail view. The slot label survives an unavailable image. The ordinary class grid does not request a full skill bar for every class.

The additional 78 unchanged images in assets/class-skills use their documented filenames at https://aqwwiki.wdfiles.com/local--files/classes-skills/. The selection covers frequently repeated abilities, complete class kits including Void Highlord, Verus DoomKnight, Dragon of Time and Yami no Ronin, and several classes that lacked a single local file. Together with the prior icons, 1,834 placements resolve locally using 123 distinct icons, including 24 embedded images. The remaining 1,067 placements use 413 remote references. Local coverage is measured by tests against the exact icon lookup used by the site.

## Alternate portraits

The Alternate portraits checkbox changes both the grid and the selected profile. It starts off and keeps its state during navigation within the page. No account setting is written. The browser requests one portrait per visible card and can try the other view if the selected image fails.

The alternatePortraits table in class-index.js binds a second original URL and content key to 355 exact entries using the same source and contributor credits as the primary view. The other 20 keep their primary image. Each profile with two views links both originals under Artwork & credits. The second views use 234 distinct PNGs, including two already available in the primary set. The combined catalog uses 477 portrait files. The control deliberately avoids assuming that every pair is in a uniform gender order.

## Grouped class cards and active skill previews

On 2026-12-12 the index groups 157 exact records into 74 cards and keeps 218 standalone entries. Each of the 375 records still has its own route and source. The explicit variantDirectory uses the page and the exact classVisuals name. Its short labels follow catalog names, including Non-AC and numbered merges. They do not infer a purchase price or availability. This display grouping makes no claim of equivalent skills, roles or builds.

Filtering happens before grouping. The grid lists matching types and prefers a matching owned entry when search relevance is tied. Inside a profile the selector always lists all documented variants with their individual snapshot states. A generic or unrecognized inventory item stays separate.

The ordinary grid now shows up to five active slots, sorted numerically. On the unfiltered empty-account grid 781 of 1,428 active slots have local images across 222 cards. The rest show slot numbers with the skill name on hover. The historical CTR Aegis entry has no fixed bar. Rendering these strips makes no third-party requests. Skill matches and profiles keep the existing exact icon resolver. Run node tests/class-index.test.cjs to check the catalog, search, routing and selector.

### Variant artwork follow-up

On 2026-12-12, 43 original skill PNGs were verified in selected rendered Companion profiles. Each retains the filename under https://aqwwiki.wdfiles.com/local--files/classes-skills/ already recorded for that slot. They cover Abyssal Angel, Arachnomancer, ArchFiend, Arcana Invoker, ArchMage, Blaze Binder, Legion DoomKnight, DeathKnight, DeathKnight Lord and Frostval Barbarian, plus entries with the same documented asset URL. No icon was inferred from the family label. Contributor and game-art attribution above applies.

Local profile coverage is 1,949 of 2,901 placements, 166 distinct local icons including 24 embedded, and 158 complete kits. 952 placements still depend on 370 external references. The unfiltered card previews gained 51 local placements. The previous intermediate release had 730 local placements across 215 cards.

### Near-complete profiles · 2026-12-12

41 additional exact PNG filenames from 21 displayed profiles cover 133 more placements and complete another 50 variants. 40 distinct byte sequences were decoded. Skill54.png and Skill68.png share bytes and retain their separate source filenames. Use the existing contributor credits and classes-skills URL above. The current totals are 2,082 local placements, 208 complete kits, 207 local icon references and 329 remaining remote references covering 819 slots. The default grid uses 880 local active images on 225 cards. No external requests added.

### Owner-supplied icon pilot · 2026-12-12
The owner opened the documented Wiki source URLs and provided Skill53.webp and Skill152.webp. Both received files decoded as single-frame WebP. They were converted to PNG with no changes to decoded RGBA pixels or dimensions. These are owner-supplied copies, **not independently retrieved byte-identical original Wiki PNGs**. Artix and Wiki contributor attribution and the original URLs remain as documented above. No external automated retrieval or permission inference.

| Source filename | Received WebP SHA-256 | Stored PNG SHA-256 |
|---|---|---|
| [Skill53.png](https://aqwwiki.wdfiles.com/local--files/classes-skills/Skill53.png) | `4ecf7c8f0fd3e579dc262b546c6b760e6b66cfb4562bbf6254438a66cb77a8e7` | `7b143e27e948013cad005cf0d005fe82ac52936417b4020dc327a35e17f75f9d` |
| [Skill152.png](https://aqwwiki.wdfiles.com/local--files/classes-skills/Skill152.png) | `b0fe9e52ba4576aa7629cc6ee3e296ea47f809adef3eb196c9e6ebed4aecf386` | `764560d0e33aca08f3815f59343deede8333c76f32967af6324700ab835a7d95` |

Skill53 maps to Freezing Flame for both Evolved Shaman variants; Skill152 maps to Flash Freeze for Dark Cryomancer and Sakura Cryomancer (Class). Candidate coverage: 2086/2901 local icon placements, 212/374 complete local kits, 209 local icon references and 327 remote references covering 815 slots. No class skill or role claims changed. Test the exact resolver, complete kits, PNG structure and digests; no claim of independent original-source binary verification.

### Default attack mana follow-up · 2026-12-12
Seven previously unconfirmed costs are resolved using official Artix publications, without changing the historical evidence ledger. The Vindicator of They Lorepedia entry explicitly records a zero-mana, two-second physical Auto Attack; the October 4, 2024 balance notes establish functional equivalence with The Collector. The exact current Wiki variants list the same attack and cooldown without a mana value. The July 30, 2026 PaladinSlayer class rework explicitly lists zero mana for Blade of Massive Destruction, matching the current skill in both exact Wiki variants. Corrections apply only to the seven exact name/source/slot/skill matches, with the previously missing mana value. Sources:
- https://www.aq.com/lore/classes/vindicatorofthey
- https://www.aq.com/gamedesignnotes/AQW-Balance-PatchNotes-9515 (October 4, 2024, Collector of Updates)
- https://www.aq.com/gamedesignnotes/AQW-HeroMartClassUpdates-30Jul26-10415
- https://aqwwiki.wikidot.com/the-collector-class-merge (The Collector (Class) (Merge))
- https://aqwwiki.wikidot.com/the-collector-class-ac (The Collector (Class) (AC))
- https://aqwwiki.wikidot.com/the-collector-class-0-ac (The Collector (Class) (0 AC))
- https://aqwwiki.wikidot.com/vindicator-of-they-merge (Vindicator Of They (Merge))
- https://aqwwiki.wikidot.com/vindicator-of-they-ac (Vindicator Of They (AC))
- https://aqwwiki.wikidot.com/paladinslayer-1 (PaladinSlayer)
- https://aqwwiki.wikidot.com/paladinslayer-2 (PALADINSLAYER)
Two active costs remain explicitly unknown: Cryomancer Mini Pet Coming Soon / Decisive Strike and Eternal Inversionist (AC) / Ancient Wrap, because the exact source conflicts. No role assignments, icon coverage, or gameplay validation changed.

### Corroborated historical/current mana fields · 2026-12-12
The two outstanding documentary costs are now resolved without changing the immutable evidence ledger. Cryomancer Mini Pet Coming Soon / Decisive Strike: 15 mana, the historical value corroborated by the exact Fandom page (15 mana and 190% damage) and exact Wikidot page (20/15 mana, 150/190% damage, historical item changed into a pet December 26, 2014). Do not apply the later Warrior rebalance to this retired test item. Eternal Inversionist AC / Ancient Wrap: 12 mana, corroborated by the current AC page's 15/12 values, its explicit same-skills link to the 0 AC page (12 mana), and contemporary community guide (12 mana). The older official 2016 preview had different mechanics and cost; not used as current evidence. This resolves the last two null active mana costs in the 374 documented fixed profiles, not a gameplay validation or a new fixed kit for CTR Aegis. Historical evidence remains intact. The nine historical/test role exceptions and 327 missing local icon filenames remain unchanged.
- https://aqwwiki.wikidot.com/cryomancer-mini-pet-coming-soon
- https://aqw.fandom.com/wiki/Cryomancer_Mini_Pet_Coming_Soon
- https://aqwwiki.wikidot.com/eternal-inversionist-class-ac
- https://aqwwiki.wikidot.com/eternal-inversionist-class-0-ac
- https://kumaugami.blogspot.com/2016/11/eternal-inversionist.html
