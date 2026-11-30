/* Public Wishlist route candidates. No network or player storage. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.AQWCWishlistRoutes=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const norm=s=>String(s??'').trim().toLowerCase().replace(/[’‘]/g,"'");
const key=s=>norm(s).replace(/\s*\((?:Class|Armor|Helm|Cape|Weapon|Pet|Misc|Sword|Dagger|Axe|Mace|Bow|Gun|0 AC|AC|Legend|Non-Legend|Merge)\)$/i,'');
const arr=x=>Array.isArray(x)?x:[];
const url=s=>typeof s==='string'&&/^https:\/\/aqwwiki\.wikidot\.com\/[a-z0-9][a-z0-9-]*$/i.test(s)?s:null;
const UNKNOWN='Acquisition route not yet in the catalog';
const SOS={name:'Sovereign of Storms',type:'Class',source:'https://aqwwiki.wikidot.com/sovereign-of-storms',ingredients:[["Lothian's Lightning",10],["StormKing's Storm Bolt",1],["Skye Warden of the East",1],["Skye Warden of the West",1],["Skye Warden of the South",1],["Queen Iona's Royal Attire",1]]};
const itemSteps=(ingredients,source)=>ingredients.map(([item,target])=>({label:item+' ×'+target,kind:target===1?'owned':'material',item,target,source}));
// Phase 3: individually compared direct exchanges/turn-ins and exact item variants.
const phase3Rows=[
 {
  "name": "ArchMage",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/warlic-s-quests",
  "kind": "quest",
  "title": "Archmage's Ascension",
  "ingredients": [
   [
    "Book of Magus",
    1
   ],
   [
    "Book of Fire",
    1
   ],
   [
    "Book of Ice",
    1
   ],
   [
    "Book of Aether",
    1
   ],
   [
    "Book of Arcana",
    1
   ],
   [
    "Elemental Binding",
    250
   ]
  ],
  "gates": [
   "Complete Warlic's prior ArchMage quests",
   "Reach level 80 for Book of Arcana",
   "Reach Etherstorm reputation Rank 10 for Book of Aether",
   "Reach Loremaster reputation Rank 10"
  ],
  "aliases": [
   "ArchMage (Class)"
  ],
  "note": "Final turn-in only; earlier prerequisites and repeat/alternative routes are not a verified full farm total."
 },
 {
  "name": "Dragon of Time",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/kro-nar-s-quests",
  "kind": "quest",
  "title": "Hero's Heartbeat",
  "ingredients": [
   [
    "Mysterious Egg (Pet)",
    1
   ],
   [
    "Conquered Past",
    1
   ],
   [
    "Slugbutter Trophy",
    100
   ],
   [
    "Icewing's Laurel",
    30
   ]
  ],
  "gates": [
   "Complete Kro'nar's prior quests",
   "Reach level 75",
   "Have Blade of Awe in inventory (access requirement, not consumed)"
  ],
  "aliases": [
   "Dragon of Time (Class)"
  ],
  "note": "Final turn-in only; earlier prerequisites and repeat/alternative routes are not a verified full farm total."
 },
 {
  "name": "Legion Revenant",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/legion-revenant-s-quests",
  "kind": "quest",
  "title": "Legion Fealty 4",
  "ingredients": [
   [
    "Exalted Crown",
    10
   ],
   [
    "Revenant's Spellscroll",
    20
   ],
   [
    "Conquest Wreath",
    6
   ]
  ],
  "gates": [
   "Reach Evil reputation Rank 10 for Legion Fealty 1",
   "Reach level 80 for Legion Fealty 2",
   "Complete prior Legion Fealty quests"
  ],
  "aliases": [
   "Legion Revenant (Class)"
  ],
  "note": "Final turn-in only. Fealty repeatable farms and alternative Ultra Dage exchanges must be kept separate."
 },
 {
  "name": "Lich",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/grimskull-noxus-quests",
  "kind": "quest",
  "title": "Lich Class",
  "ingredients": [
   [
    "Klaatu's Necronomicon",
    1
   ],
   [
    "Verata's Necronomicon",
    1
   ],
   [
    "Nicto's Necronomicon",
    1
   ]
  ],
  "gates": [
   "Reach DoomWood reputation Rank 10"
  ],
  "aliases": [
   "Lich (Class)"
  ],
  "note": "Three final books; individual book routes are tracked separately. Do not count Bone Dust directly against the final class."
 },
 {
  "name": "Frost SpiritReaver (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/abel-s-quests",
  "kind": "quest",
  "title": "Ice See You",
  "ingredients": [
   [
    "Ice-Ninth",
    9
   ],
   [
    "Glaceran Attunement",
    15
   ]
  ],
  "gates": [
   "Reach level 60 for Cold Hearted",
   "Have Frost Sigil and Fallen Scythe of Vengeance for Cold Hearted",
   "Reach Glacera reputation Rank 10",
   "Have FrostSlayer for Cold Blooded",
   "Complete Cold Blooded",
   "Have Envoy of Kyanos for Ice See You"
  ],
  "aliases": [
   "Frost SpiritReaver"
  ],
  "note": "Cold Blooded rewards armor/blade variants, not the class. Ice See You is the class turn-in."
 },
 {
  "name": "Infinite Dark Caster (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/infinite-dark-caster-ac",
  "kind": "purchase",
  "title": "Dage's Dark Birthday Shop",
  "ingredients": [],
  "gates": [
   "Seasonal shop — check availability",
   "Purchase for 2,000 AC"
  ],
  "note": "Distinct AC variant; Bone Sigil quest rewards Infinite Dark Caster (0 AC), not this item."
 },
 {
  "name": "Timeless Dark Caster (Quest)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dage-the-evil-s-quests",
  "kind": "quest",
  "title": "Unlock the Timeless Dark Caster (Arcane or Mystical)",
  "ingredients": [
   [
    "Bone Sigil",
    1
   ]
  ],
  "gates": [
   "Seasonal legacy claim — check availability",
   "Have either Arcane Dark Caster OR Mystical Dark Caster with at least 1 Class Point (not both)"
  ],
  "aliases": [],
  "note": "Two eligible legacy routes share the same direct cost; entitlement must be verified in game."
 },
 {
  "name": "Giftbox (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/giftbox-class",
  "kind": "legacy",
  "title": "Frostval Gift Boxes! (2008)",
  "ingredients": [],
  "gates": [
   "Historical item changed into ClawSuit on 1 January 2009; not a current farm"
  ],
  "note": "Do not apply Giftbox armor quest rewards to the class."
 },
 {
  "name": "Skye Warden of the East",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/skye-warden-of-the-east",
  "kind": "merge",
  "title": "Felix's Gilded Gear",
  "ingredients": [
   [
    "Gold Voucher 25k",
    4
   ],
   [
    "Liquid Gold Solution",
    150
   ],
   [
    "Skye Warrior (Armor)",
    1
   ]
  ],
  "gates": [
   "Reach Skye reputation Rank 9"
  ],
  "note": "Direct exchange only; deeper material sources are not fully reviewed."
 },
 {
  "name": "Skye Warden of the West",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/skye-warden-of-the-west",
  "kind": "merge",
  "title": "Loughshine Loot",
  "ingredients": [
   [
    "Gold Voucher 25k",
    4
   ],
   [
    "Solid Gold Alloy",
    36
   ],
   [
    "Skye Executor (Armor)",
    1
   ]
  ],
  "gates": [
   "Reach Skye reputation Rank 9"
  ],
  "note": "Direct exchange only; deeper material sources are not fully reviewed."
 },
 {
  "name": "Skye Warden of the South",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/skye-warden-of-the-south",
  "kind": "merge",
  "title": "LiaTaraHill Loot",
  "ingredients": [
   [
    "Gold Voucher 25k",
    4
   ],
   [
    "Golden Catalyst",
    60
   ],
   [
    "Skye Cailleach (Armor)",
    1
   ]
  ],
  "gates": [],
  "note": "Direct exchange only; deeper material sources are not fully reviewed."
 },
 {
  "name": "Queen Iona's Royal Attire",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/queen-iona-s-royal-attire",
  "kind": "merge",
  "title": "ColdThunder Shop",
  "ingredients": [
   [
    "Gold Voucher 25k",
    4
   ],
   [
    "Skye's Lightning",
    60
   ]
  ],
  "gates": [
   "Reach Skye reputation Rank 10"
  ],
  "note": "Direct exchange only; deeper material sources are not fully reviewed."
 },
 {
  "name": "Skye Warrior (Armor)",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/skye-warrior-armor",
  "kind": "merge",
  "title": "Felix's Gilded Gear",
  "ingredients": [
   [
    "Gold Voucher 25k",
    4
   ],
   [
    "Salvaged Skye Armament",
    25
   ]
  ],
  "gates": [
   "Reach Skye reputation Rank 8"
  ],
  "note": "Direct exchange only; deeper material sources are not fully reviewed."
 },
 {
  "name": "Skye Executor (Armor)",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/skye-executor-armor",
  "kind": "merge",
  "title": "Loughshine Loot",
  "ingredients": [
   [
    "Gold Voucher 25k",
    4
   ],
   [
    "Salvaged Skye Armament",
    25
   ]
  ],
  "gates": [
   "Reach Skye reputation Rank 8"
  ],
  "note": "Direct exchange only; deeper material sources are not fully reviewed."
 },
 {
  "name": "Skye Cailleach (Armor)",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/skye-cailleach-armor",
  "kind": "merge",
  "title": "LiaTaraHill Loot",
  "ingredients": [
   [
    "Gold Voucher 25k",
    4
   ],
   [
    "Salvaged Skye Armament",
    25
   ]
  ],
  "gates": [
   "Reach Skye reputation Rank 8"
  ],
  "note": "Direct exchange only; deeper material sources are not fully reviewed."
 },
 {
  "name": "StormKing's Storm Bolt",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/stormking-s-storm-bolt",
  "kind": "purchase",
  "title": "Lothian Treasury",
  "ingredients": [],
  "gates": [
   "Reach ThunderForge reputation Rank 10",
   "Purchase for 7,500,000 Gold"
  ],
  "note": "Gold cost is not an inventory material."
 },
 {
  "name": "Lothian's Lightning",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/lothian-s-lightning",
  "kind": "quest-choice",
  "title": "Queen Iona Challenge Fight",
  "ingredients": [],
  "gates": [
   "Choose an eligible reward route: Eye of the Storm, Generational Tyranny (membership), or Iona the Isolated"
  ],
  "note": "Reward methods verified; quantities per quest and access chain not yet reviewed."
 },
 {
  "name": "Ice-Ninth",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/abel-s-quests",
  "kind": "quest",
  "title": "Cold Hearted",
  "ingredients": [
   [
    "Ice Needle",
    30
   ],
   [
    "Northern Crown",
    1
   ],
   [
    "Ice Diamond",
    3
   ]
  ],
  "gates": [
   "Reach level 60",
   "Have Frost Sigil and Fallen Scythe of Vengeance in inventory"
  ],
  "aliases": [],
  "note": "Per one quest reward; do not multiply possession gates."
 },
 {
  "name": "Glaceran Attunement",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/abel-s-quests",
  "kind": "quest",
  "title": "Cold Blooded",
  "ingredients": [
   [
    "Glacial Crystal (Misc)",
    100
   ],
   [
    "Ice Spike",
    20
   ],
   [
    "Ice Splinter",
    20
   ],
   [
    "Necrotic Orb",
    2
   ]
  ],
  "gates": [
   "Complete Cold Hearted",
   "Reach Glacera reputation Rank 10",
   "Have FrostSlayer in inventory"
  ],
  "aliases": [],
  "note": "Per one quest reward."
 },
 {
  "name": "Klaatu's Necronomicon",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/noxus-quests",
  "kind": "quest",
  "title": "Klaatu's Necronomicon",
  "ingredients": [
   [
    "Bone Dust",
    6666
   ],
   [
    "Shadow Lich",
    1
   ],
   [
    "Lich Of The Stone (Armor)",
    1
   ],
   [
    "Sapphire Orb",
    113
   ]
  ],
  "gates": [
   "Complete SO MANY SKULLS",
   "Complete Written Exam (blue arrow on Screen 2)"
  ],
  "aliases": [],
  "note": "Written exam is an interaction, not a bankable resource."
 },
 {
  "name": "Nicto's Necronomicon",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/nicto-s-necronomicon",
  "kind": "merge",
  "title": "Colossal Wares",
  "ingredients": [
   [
    "Gold Voucher 100k",
    66
   ],
   [
    "Grimskull's Favor",
    776
   ],
   [
    "Noxus' Favor",
    776
   ],
   [
    "Pristine Skull",
    66
   ]
  ],
  "gates": [
   "Reach DoomWood reputation Rank 10",
   "Check membership access to Colossal Wares"
  ],
  "note": "Direct exchange only; deeper material sources are not fully reviewed."
 },
 {
  "name": "Verata's Necronomicon",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/verata-s-necronomicon",
  "kind": "purchase",
  "title": "Cashfear Shop",
  "ingredients": [],
  "gates": [
   "Reach Grimskull Trolling reputation Rank 10",
   "Claim for 0 AC"
  ],
  "note": "Shop claim, not a merge."
 }
];
const phase3bRows=[
 {
  "name": "Chaos Avenger",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/hero-s-quests",
  "kind": "quest",
  "title": "Chaos Avenger Class",
  "ingredients": [
   [
    "Parallel Chaos Amulet",
    1
   ],
   [
    "Fragment of the Dragon",
    1
   ],
   [
    "Fragment of Mount Doomskull",
    1300
   ],
   [
    "Fragments of the Lords A",
    1
   ],
   [
    "Fragments of the Lords B",
    1
   ],
   [
    "Fragment of the Queen",
    13
   ]
  ],
  "gates": [
   "Reach level 80",
   "Claim class for 0 AC after completing the quest"
  ],
  "note": "Final turn-in unlocks the class shop; the amulet costs 20 Champion Drakath Insignia, not an additional direct class cost. Shop: https://aqwwiki.wikidot.com/chaos-avenger-class",
  "aliases": [
   "Chaos Avenger (Class)"
  ]
 },
 {
  "name": "Arcana Invoker",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/arcana-particle-s-quests",
  "kind": "quest",
  "title": "Endless Beginning, Final Ends",
  "ingredients": [
   [
    "21 - The World's Voyage",
    1
   ]
  ],
  "gates": [
   "Complete The World",
   "Reach level 80",
   "Complete Your Garden — cards 0–4",
   "Complete Love and Loss — cards 5–9",
   "Complete Dawn Before Dusk — cards 10–14",
   "Complete Dusk Before Dawn — cards 15–20",
   "Claim class for 0 AC after the final quest"
  ],
  "note": "Five sequential quests, earlier consumed cards must not be counted as simultaneous stock. Full stage card lists appear in source disclosure; card merge costs not yet reviewed. Shop: https://aqwwiki.wikidot.com/arcana-invoker-class-shop",
  "aliases": [],
  "stages": [
   {
    "name": "Your Garden",
    "items": [
     "0 - The Fool's Humble Beginnings",
     "1 - The Magician's Desire",
     "2 - The High Priestess' Intuition",
     "3 - The Empress' Initiative",
     "4 - The Emperor's Authority"
    ]
   },
   {
    "name": "Love and Loss",
    "items": [
     "5 - The Hierophant's Servitude",
     "6 - The Lovers' Embrace",
     "7 - The Chariot's Triumph",
     "8 - Justice's Righteousness",
     "9 - The Hermit's Solitude"
    ]
   },
   {
    "name": "Dawn Before Dusk",
    "items": [
     "10 - Wheel of Fortune's Destiny",
     "11 - Strength's Fortitude",
     "12 - The Hanged Man's Discernment",
     "13 - Death's Mortality",
     "14 - Temperance's Frugality"
    ]
   },
   {
    "name": "Dusk Before Dawn",
    "items": [
     "15 - Devilish Temptation",
     "16 - The Tower's Upheaval",
     "17 - The Star's Hope",
     "18 - The Moon's Illusion",
     "19 - The Sun's Optimism",
     "20 - Judgement's Absolution"
    ]
   },
   {
    "name": "Endless Beginning, Final Ends",
    "items": [
     "21 - The World's Voyage"
    ]
   }
  ]
 },
 {
  "name": "Hollowborn Vindicator",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/hollowborn-vindicator",
  "kind": "merge",
  "title": "Gramiel's Merge",
  "ingredients": [
   [
    "Condensed Grace",
    4
   ]
  ],
  "gates": [],
  "note": "Four weekly rewards; the two quests are mutually exclusive in each week. See Condensed Grace for alternatives.",
  "aliases": []
 },
 {
  "name": "LightCaster (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/aranx-s-quests",
  "kind": "quest",
  "title": "LightCaster Class",
  "ingredients": [
   [
    "Aranx's Pure Light",
    1
   ]
  ],
  "gates": [
   "Reach level 80",
   "Have LightMage in inventory",
   "Have Guardian of Spirits' Blade in inventory",
   "Have Avatar of Death's Scythe in inventory",
   "Have Lance of Time in inventory",
   "Have Burning Blade in inventory",
   "Have Burning Blade of Abezeth in inventory"
  ],
  "note": "Six possession gates are not consumed ingredients. Only Pure Light is the quest turn-in.",
  "aliases": [
   "LightCaster"
  ]
 },
 {
  "name": "LightMage",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/lightmage",
  "kind": "quest-choice",
  "title": "LightMage Class",
  "ingredients": [],
  "gates": [
   "Obtain ONE of LightMage Class Token A (Misc), Token B (Misc), or Token C (Misc)",
   "Exchange the eligible token at the LightMage Class merge shop"
  ],
  "note": "Three alternative exchanges of one token each. Do not add all three to the farming total.",
  "aliases": [],
  "alternatives": [
   {
    "name": "Token A",
    "ingredients": [
     [
      "LightMage Class Token A (Misc)",
      1
     ]
    ]
   },
   {
    "name": "Token B",
    "ingredients": [
     [
      "LightMage Class Token B (Misc)",
      1
     ]
    ]
   },
   {
    "name": "Token C",
    "ingredients": [
     [
      "LightMage Class Token C (Misc)",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Infinite Dark Caster (0 AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/infinite-dark-caster-0-ac",
  "kind": "quest-choice",
  "title": "Legacy claim / Dage's quests",
  "ingredients": [],
  "gates": [
   "Check eligibility for Dark Caster Collection Chest or legacy shop claim",
   "Alternatively: own Evolved Dark Caster OR Legion Evolved Dark Caster (Class), with at least 1 Class Point, and turn in one Bone Sigil"
  ],
  "note": "Chest and legacy quest routes are alternatives, not a combined cost. Quest source: https://aqwwiki.wikidot.com/dage-the-evil-s-quests",
  "aliases": []
 },
 {
  "name": "Timeless Dark Caster (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/timeless-dark-caster-ac",
  "kind": "purchase",
  "title": "Dage's Dark Birthday Shop",
  "ingredients": [],
  "gates": [
   "Seasonal shop — check availability",
   "Purchase for 2,000 AC"
  ],
  "note": "Do not use the legacy quest or chest variant recipe.",
  "aliases": []
 },
 {
  "name": "Timeless Dark Caster (0 AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/timeless-dark-caster-0-ac",
  "kind": "legacy",
  "title": "Dark Caster Collection Chest",
  "ingredients": [],
  "gates": [
   "Eligible Dark Rider Chest Pet 2019",
   "Claim for 0 AC"
  ],
  "note": "Historical chest entitlement, separate from the Quest and AC variants.",
  "aliases": []
 },
 {
  "name": "Lord Of Order (0 AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/lord-of-order-0-ac",
  "kind": "legacy",
  "title": "11th Anniversary Collection",
  "ingredients": [],
  "gates": [
   "Eligible Mirror Realm Collection Chest 2019",
   "Claim for 0 AC"
  ],
  "note": "Historical collection entitlement, not the BattleOff quest variant.",
  "aliases": []
 },
 {
  "name": "Parallel Chaos Amulet",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/parallel-chaos-amulet",
  "kind": "merge",
  "title": "Champion Drakath Merge",
  "ingredients": [
   [
    "Champion Drakath Insignia",
    20
   ]
  ],
  "gates": [],
  "note": "Weekly reward grants five insignias. Check existing inventory first.",
  "aliases": []
 },
 {
  "name": "Fragments of the Lords A",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/fragments-of-the-lords-a",
  "kind": "merge",
  "title": "Champion Drakath Merge",
  "ingredients": [
   [
    "Escherion's Robe",
    1
   ],
   [
    "Vath's Chaotic Dragonlord Armor",
    1
   ],
   [
    "Chaos Shogun Armor",
    1
   ],
   [
    "Wolfwing Armor",
    1
   ],
   [
    "Discordia Armor",
    1
   ],
   [
    "Ledgermayne (Armor)",
    1
   ]
  ],
  "gates": [],
  "note": "Direct armor exchange; drop locations of the six armor ingredients not independently reviewed.",
  "aliases": []
 },
 {
  "name": "Fragments of the Lords B",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/fragments-of-the-lords-b",
  "kind": "merge",
  "title": "Champion Drakath Merge",
  "ingredients": [
   [
    "Tibicenas (Armor)",
    1
   ],
   [
    "Soul of Chaos Armor",
    1
   ],
   [
    "Iadoa (Armor)",
    1
   ],
   [
    "Chaos Lionfang Armor",
    1
   ],
   [
    "Chaos Lord Alteon (Armor)",
    1
   ],
   [
    "Xiang Chaos",
    1
   ]
  ],
  "gates": [],
  "note": "Direct armor exchange; drop locations of the six armor ingredients not independently reviewed.",
  "aliases": []
 },
 {
  "name": "Fragment of the Dragon",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/fragment-of-the-dragon",
  "kind": "drop",
  "title": "Hero (Chaos Lord)",
  "ingredients": [],
  "gates": [
   "Defeat Hero (Chaos Lord) in Chaos Lord"
  ],
  "note": "Drop rate not verified.",
  "aliases": []
 },
 {
  "name": "Fragment of Mount Doomskull",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/fragment-of-mount-doomskull",
  "kind": "drop",
  "title": "Mount Doomskull",
  "ingredients": [],
  "gates": [
   "Complete Drakath Faced",
   "Farm the listed monsters in Mount Doomskull"
  ],
  "note": "Drops from eight listed monsters; stack cap 1,300.",
  "aliases": []
 },
 {
  "name": "Fragment of the Queen",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/fragment-of-the-queen",
  "kind": "drop",
  "title": "Queen of Monsters (Monster) (1)",
  "ingredients": [],
  "gates": [
   "Defeat Queen of Monsters (Monster) (1) in Transformation"
  ],
  "note": "Stack cap 13.",
  "aliases": []
 },
 {
  "name": "Condensed Grace",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/mysterious-figure-s-quests",
  "kind": "quest-choice",
  "title": "Weekly reward (choose one)",
  "ingredients": [],
  "gates": [
   "Complete Isa, Reversed - Realized",
   "Reach level 80 and Hollowborn Rank 10",
   "Complete ONE eligible weekly quest; each gives one Condensed Grace"
  ],
  "note": "Trial of the Vessel: Death's Power ×1, Hollow Soul (Misc) ×1,500, Vindicator Badge ×200, Grace Orb ×400, Gramiel's Emblem ×300, Vindicator Crest ×100. Echoes of a Forgotten Fate: Death's Power ×1, Hollow Soul (Misc) ×75, Vindicator Badge ×10, Grace Orb ×20, Gramiel's Emblem ×15, Vindicator Crest ×5, Gramiel the Graceful's Insignia ×5. Never add both routes.",
  "aliases": [],
  "alternatives": [
   {
    "name": "Trial of the Vessel",
    "ingredients": [
     [
      "Death's Power",
      1
     ],
     [
      "Hollow Soul (Misc)",
      1500
     ],
     [
      "Vindicator Badge",
      200
     ],
     [
      "Grace Orb",
      400
     ],
     [
      "Gramiel's Emblem",
      300
     ],
     [
      "Vindicator Crest",
      100
     ]
    ]
   },
   {
    "name": "Echoes of a Forgotten Fate",
    "ingredients": [
     [
      "Death's Power",
      1
     ],
     [
      "Hollow Soul (Misc)",
      75
     ],
     [
      "Vindicator Badge",
      10
     ],
     [
      "Grace Orb",
      20
     ],
     [
      "Gramiel's Emblem",
      15
     ],
     [
      "Vindicator Crest",
      5
     ],
     [
      "Gramiel the Graceful's Insignia",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Champion Drakath Insignia",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/hero-s-quests",
  "kind": "quest-choice",
  "title": "Drakath, Champion of Chaos (weekly)",
  "ingredients": [],
  "gates": [
   "Reach level 80",
   "Defeat Champion Drakath and complete Drakath, Champion of Chaos once per week"
  ],
  "note": "Five insignias per weekly completion; this is a reward quantity, not an input ingredient.",
  "aliases": []
 }
];
const reviewedRows=[{...SOS,kind:'merge',title:'Lothian Treasury — Queen Iona Challenge Fight',gates:['Reach level 80 (base equip level; confirm in game)','Reach Skye reputation Rank 10'],note:'Direct merge checked; immediate armor branches reviewed separately. Full dependency chain not yet certified.'},...phase3Rows,...phase3bRows];
const index=new Map();for(const row of reviewedRows)for(const name of [row.name,...(row.aliases||[])])index.set(norm(name),row);
function reviewedData(name){const row=index.get(norm(name));return row?JSON.parse(JSON.stringify(row)):null}
function reviewed(name){const r=reviewedData(name);if(!r)return null;
 const gates=r.gates.map(label=>({label,kind:'manual',source:r.source}));
 const materials=itemSteps(r.ingredients,r.source);
 const finish=r.kind==='quest'?[{label:'Complete '+r.title+' (confirm in game)',kind:'manual',source:r.source}]:[];
 return {name:r.name,type:r.type,coverage:r.ingredients.length?'direct-source-reviewed':'source-reviewed-method',source:r.source,steps:[...gates,...materials,...finish,...(!r.ingredients.length?[{label:'Own '+r.name,kind:'owned',item:r.name,target:1,source:r.source}]:[])]}
}
function reviewedAcquisition(name){const r=reviewedData(name);if(!r)return null;
 return {name:r.name,type:r.type,origin:'reviewed-direct',wiki:r.source,complete:r.kind==='merge'?'final-merge':r.kind==='quest'?'questline':'method-only',ingredients:r.ingredients,methods:[{type:r.kind==='merge'?'Merge/Shop':r.kind==='purchase'?'Shop':r.kind==='legacy'?'Historical':r.kind==='drop'?'Mob Drop':'Quest Reward',title:r.title,url:r.source,details:[...r.gates,r.note].join(' · ')}]}
}
function routes(name,entry){
 const out=[];let unresolved=0,unresolvedMerge=0;
 function add(kind,label,source,ingredients,prereqs=[]){
  const link=url(source),seen=new Set();const reject=()=>{unresolved++;if(kind==='merge')unresolvedMerge++};
  if(!link||!Array.isArray(ingredients)||!ingredients.length||ingredients.some(r=>!Array.isArray(r)||typeof r[0]!=='string'||!r[0].trim()||!Number.isSafeInteger(r[1])||r[1]<=0||key(r[0])===key(name)||seen.has(key(r[0]))||!seen.add(key(r[0])))){reject();return}
  if(!Array.isArray(prereqs)||prereqs.some(p=>!p||typeof p.label!=='string'||!p.label.trim()||(p.kind==='owned'&&(!p.name||key(p.name)===key(name))))){reject();return}
  const steps=[...prereqs.map(p=>({label:p.label,kind:p.kind==='owned'?'owned':'manual',item:p.kind==='owned'?p.name:'',target:1,source:link})),...itemSteps(ingredients,link)];
  if(kind==='quest')steps.push({label:'Complete '+label+' (confirm in game)',kind:'manual',source:link});
  else steps.push({label:'Confirm merge and access requirements on the Wiki',kind:'manual',source:link});
  const signature=JSON.stringify([kind,kind==='quest'?label:'',steps.map(s=>[s.kind,norm(s.item||s.label),s.target||1]).sort()]);
  // Do not combine distinct routes. Deduplicate exact requirement/quest signatures only.
  if(!out.some(r=>r.signature===signature))out.push({kind,label,source:link,steps,signature});
 }
 if(entry?.complete==='community-merge'&&arr(entry.ingredients).length)add('merge','Listed merge recipe',entry.wiki,entry.ingredients);
 for(const r of arr(entry?.cleanupMergeRoutes))add('merge','Merge shop',r?.source,r?.ingredients);
 for(const r of arr(entry?.questRoutes))add('quest',r?.quest||'Quest reward',r?.source,r?.ingredients,r?.prerequisites??[]);
 if(entry?.complete!=='community-quest'&&entry?.complete!=='community-merge'&&!out.length&&arr(entry?.ingredients).length&&!arr(entry?.questRoutes).length)add('merge','Listed ingredients',entry.wiki,entry.ingredients);
 return {choices:out,unresolved,unresolvedMerge};
}
function project(name,type,route){return {name,type:type||'Other',coverage:'community-route-unverified',source:route.source,steps:route.steps.map(s=>({...s}))}}
function substantive(p,name){return arr(p?.steps).some(s=>['material','owned'].includes(s?.kind)&&s.item&&key(s.item)!==key(name))}
function select(name,type,entry,curated){
 const verified=reviewed(name);if(verified)return verified;
 const info=routes(name,entry),merge=info.choices.filter(r=>r.kind==='merge');
 // Preserve the established explicit merge preference only when one distinct merge is known.
 if(merge.length===1&&entry?.complete==='community-merge'&&info.unresolvedMerge===0)return project(name,type,merge[0]);
 if(substantive(curated,name))return curated;
 if(info.choices.length===1&&info.unresolved===0)return project(name,type,info.choices[0]);
 // Retain curated notes, but never silently choose/union competing community routes.
 return curated||null;
}
function untouched(p,baseline){
 const steps=arr(p?.steps);if(!steps.length||steps.some(s=>!s||!['unknown',undefined,null].includes(s.status)))return false;
 const placeholder=steps.every(s=>(s.kind==='owned'&&norm(s.item)===norm(p.name)&&s.label==='Own '+p.name&&Number(s.target??1)===1)||(s.kind==='manual'&&s.label===UNKNOWN));
 if(placeholder&&steps.some(s=>s.kind==='owned'))return true;
 // Exact untouched curated template only; no material-bearing or custom steps.
 const sig=s=>[s.kind||'manual',norm(s.item),s.label,Number(s.target||1)];
 return !!baseline&&!substantive(baseline,p.name)&&JSON.stringify(steps.map(sig))===JSON.stringify(arr(baseline.steps).map(sig));
}
function fill(p,recipe,makeStep,baseline){
 if(!recipe||!untouched(p,baseline)||(!substantive(recipe,p.name)&&recipe.coverage!=='source-reviewed-method'))return false;
 // Keep existing step IDs and manual status. Drop only the exact generic unknown notice.
 const kept=p.steps.filter(s=>!(s.kind==='manual'&&s.label===UNKNOWN));
 const exists=s=>kept.some(k=>k.kind===s.kind&&(s.item?norm(k.item)===norm(s.item)&&Number(k.target||1)===Number(s.target||1):k.label===s.label));
 for(const s of recipe.steps)if(!exists(s))kept.push(makeStep(s));
 p.steps=kept;return true;
}
// Replace only the precise legacy Lich starter template with untouched statuses.
// Material/custom projects outside that template are never overwritten.
function upgradeLich(p,baseline,makeStep){
 if(!['lich','chaos avenger'].includes(norm(p?.name))||!baseline||p.steps?.length!==baseline.steps.length||p.steps.some(s=>!s||!['unknown',null,undefined].includes(s.status)))return false;
 const sig=s=>[s.kind||'manual',norm(s.item),s.label,Number(s.target||1)];
 if(JSON.stringify(p.steps.map(sig))!==JSON.stringify(baseline.steps.map(sig)))return false;
 const replacement=reviewed(p.name);p.steps=replacement.steps.map(makeStep);return true;
}
return {reviewed,reviewedData,reviewedAcquisition,reviewedNames:reviewedRows.map(r=>r.name),routes,project,select,substantive,untouched,fill,upgradeLich,url,UNKNOWN};
});
