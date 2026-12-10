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
// Massive class audit, batch 1. Direct item-page prices/quantities, not full chain certification.
const massiveBatch1=[
 {
  "name": "Blaze Binder (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/blaze-binder-merge",
  "kind": "merge",
  "title": "Blaze Binder Rep Class",
  "ingredients": [
   [
    "Darkness Sigil",
    1
   ],
   [
    "Flame Sigil",
    1
   ]
  ],
  "gates": [],
  "note": "Class row in Blaze Binder Rep Class shop has no direct rank requirement; do not confuse with Rank 10 Embersea armor row. Sigil prerequisites not yet reviewed. Shop: https://aqwwiki.wikidot.com/blaze-binder-rep-class",
  "checked": "2026-11-30"
 },
 {
  "name": "Blood Ancient (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/blood-ancient-merge",
  "kind": "merge",
  "title": "Blood Ancient Merge (Shop)",
  "ingredients": [
   [
    "Ancient Vitae",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Item and shop both confirm Ancient Vitae ×1, not the catalog's ×25. Membership required. Source: https://aqwwiki.wikidot.com/blood-ancient-merge-shop",
  "checked": "2026-11-30"
 },
 {
  "name": "Chrono Assassin (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chrono-assassin-merge",
  "kind": "merge",
  "title": "Tachyon Merge",
  "ingredients": [
   [
    "Saeculum Gem",
    12
   ]
  ],
  "gates": [
   "Membership required to access Deep Portalspace"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chunin (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chunin-merge",
  "kind": "merge",
  "title": "Chunin Shop",
  "ingredients": [
   [
    "Chunin Token",
    300
   ]
  ],
  "gates": [
   "Rare variant: listed historical exchange; check current availability before farming"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Cryomancer (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/cryomancer-merge",
  "kind": "merge",
  "title": "Cryomancer Class",
  "ingredients": [
   [
    "Glacera Ice Token",
    84
   ]
  ],
  "gates": [],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Necromancer (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/necromancer-merge",
  "kind": "merge",
  "title": "Necromancer Class",
  "ingredients": [
   [
    "NUE Necronomicon",
    1
   ],
   [
    "Creature Shard",
    1
   ]
  ],
  "gates": [
   "Complete eyeCOM's Quests",
   "Complete Necro Tower Elevator"
  ],
  "note": "Shop confirms access gates and both ingredients: https://aqwwiki.wikidot.com/necromancer-class",
  "checked": "2026-11-30"
 },
 {
  "name": "StoneCrusher (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/stonecrusher-merge",
  "kind": "merge",
  "title": "Stonecrusher Class Merge Shop",
  "ingredients": [
   [
    "Earth's Song Token",
    1
   ],
   [
    "Shaman Armor",
    1
   ]
  ],
  "gates": [
   "Complete Defeat the Gaiazor to access shop",
   "Reach Brightoak reputation Rank 10",
   "Pay 100,000 Gold for final merge"
  ],
  "note": "Shop confirms final exchange plus 100,000 Gold. Shaman Armor requires Rank 10 Arcangrove and 50,000 Gold; Earth's Song Token requires Rank 10 Mythsong and 50,000 Gold, if not already owned. Source: https://aqwwiki.wikidot.com/stonecrusher-class-merge-shop",
  "checked": "2026-11-30"
 },
 {
  "name": "The Collector (Class) (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/the-collector-class-merge",
  "kind": "merge",
  "title": "Collector Token Merge",
  "ingredients": [
   [
    "Token of Collection",
    90
   ]
  ],
  "gates": [],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Royal Vampire Lord (Class) (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/royal-vampire-lord-class-merge",
  "kind": "merge",
  "title": "Vampire Lord Merge",
  "ingredients": [
   [
    "Blood Moon Token",
    300
   ]
  ],
  "gates": [
   "Rare variant: listed historical exchange; check current availability before farming"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Shadow Dragon Shinobi (Class) (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/shadow-dragon-shinobi-class-merge",
  "kind": "merge",
  "title": "Shadow Dragon Shinobi Merge",
  "ingredients": [
   [
    "Dragon Shinobi Token",
    300
   ]
  ],
  "gates": [
   "Seasonal variant: check event availability before farming"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "ShadowScythe General (Class) (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/shadowscythe-general-class-merge",
  "kind": "merge",
  "title": "ShadowScythe General Merge",
  "ingredients": [
   [
    "Shadow Shield",
    100
   ]
  ],
  "gates": [],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ultra OmniKnight (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/ultra-omniknight-merge",
  "kind": "merge",
  "title": "13th Anniversary Merge",
  "ingredients": [
   [
    "Ultra OmniKnight Token",
    300
   ]
  ],
  "gates": [
   "Rare variant: listed historical exchange; check current availability before farming"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Vampire Lord (Class) (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/vampire-lord-class-merge",
  "kind": "merge",
  "title": "Vampire Lord Merge",
  "ingredients": [
   [
    "Blood Moon Token",
    300
   ]
  ],
  "gates": [
   "Seasonal variant: check event availability before farming"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Vindicator Of They (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/vindicator-of-they-merge",
  "kind": "merge",
  "title": "Vindicator Token Merge",
  "ingredients": [
   [
    "Token of Vindication",
    90
   ]
  ],
  "gates": [
   "Rare variant: listed historical exchange; check current availability before farming"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Timeless Chronomancer (Class) (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/timeless-chronomancer-class-merge",
  "kind": "merge",
  "title": "HeroPoints Merge",
  "ingredients": [
   [
    "HeroPoint",
    5
   ]
  ],
  "gates": [
   "Check eligibility and HeroPoint availability"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Artifact Hunter (Class) (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/artifact-hunter-class-merge",
  "kind": "merge",
  "title": "Artifact Hunter Merge",
  "ingredients": [
   [
    "Ancient Artifact",
    100
   ]
  ],
  "gates": [
   "Rare variant: listed historical exchange; check current availability before farming"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic Legion DoomKnight (Merge) (1)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-legion-doomknight-merge-1",
  "kind": "merge",
  "title": "Undead Legion Merge",
  "ingredients": [
   [
    "Legion Token",
    2000
   ],
   [
    "Sepulchure's Legion Badge",
    13
   ]
  ],
  "gates": [
   "Rare variant: listed historical exchange; check current availability before farming"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic Legion DoomKnight (Merge) (2)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-legion-doomknight-merge-2",
  "kind": "merge",
  "title": "Legion DoomKnight Merge",
  "ingredients": [
   [
    "Dark Sepulchure's Badge",
    100
   ]
  ],
  "gates": [
   "Rare variant: listed historical exchange; check current availability before farming"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion DoomKnight (Class) (Merge) (1)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/legion-doomknight-class-merge-1",
  "kind": "merge",
  "title": "Dark Birthday Token Merge",
  "ingredients": [
   [
    "Legion Token",
    2000
   ]
  ],
  "gates": [
   "Seasonal variant: check event availability before farming"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion DoomKnight (Class) (Merge) (2)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/legion-doomknight-class-merge-2",
  "kind": "merge",
  "title": "Legion DoomKnight Merge",
  "ingredients": [
   [
    "Dark Sepulchure's Badge",
    100
   ]
  ],
  "gates": [
   "Rare variant: listed historical exchange; check current availability before farming"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Alpha Pirate (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/alpha-pirate-class",
  "kind": "merge",
  "title": "Blazebeard Merge",
  "ingredients": [
   [
    "Alpha Pirate Class Token",
    1
   ]
  ],
  "gates": [
   "Legacy token no longer obtainable through original method; check eligibility",
   "Seasonal shop — check availability"
  ],
  "note": "Direct exchange confirmed on item page. Precursor acquisition and shop access beyond listed gates still require review.",
  "checked": "2026-11-30"
 },
 {
  "name": "Alpha DOOMmega",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/alpha-doommega",
  "kind": "quest-choice",
  "title": "Doom Merge or Wheel of Doom",
  "ingredients": [],
  "gates": [
   "Choose one eligible acquisition route"
  ],
  "note": "Merge and wheel reward are alternatives, not additive; historical Destiny routes are rare.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Doom Merge",
    "ingredients": [
     [
      "Treasure Potion",
      30
     ]
    ]
   },
   {
    "name": "Wheel of Doom reward",
    "ingredients": []
   }
  ]
 },
 {
  "name": "Chrono Chaorruptor",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chrono-chaorruptor",
  "kind": "quest-choice",
  "title": "HeroMart / Book of Lore",
  "ingredients": [],
  "gates": [
   "Choose one eligible route; check entitlement or key access"
  ],
  "note": "Item page lists 0 AC claim and 5 HeroPoint exchange. Key acquisition costs and legacy access are not certified here; no combined cost.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "HeroPoints Merge",
    "ingredients": [
     [
      "HeroPoint",
      5
     ]
    ]
   },
   {
    "name": "2012 Timelock Key shop — 0 AC claim after access",
    "ingredients": []
   },
   {
    "name": "ChronoCorruptor Shop — eligible 0 AC claim",
    "ingredients": []
   }
  ]
 },
 {
  "name": "Chrono Commandant",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chrono-commandant",
  "kind": "quest-choice",
  "title": "HeroMart / Book of Lore",
  "ingredients": [],
  "gates": [
   "Choose one eligible route; check entitlement or key access"
  ],
  "note": "Item page lists 0 AC claim and 5 HeroPoint exchange. Key acquisition costs and legacy access are not certified here; no combined cost.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "HeroPoints Merge",
    "ingredients": [
     [
      "HeroPoint",
      5
     ]
    ]
   },
   {
    "name": "2014 Timelock Key shop — 0 AC claim after access",
    "ingredients": []
   },
   {
    "name": "2014 Calendar — eligible 0 AC claim",
    "ingredients": []
   }
  ]
 },
 {
  "name": "Chrono DataKnight",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chrono-dataknight",
  "kind": "quest-choice",
  "title": "HeroMart / Book of Lore",
  "ingredients": [],
  "gates": [
   "Choose one eligible route; check entitlement or key access"
  ],
  "note": "Item page lists 0 AC claim and 5 HeroPoint exchange. Key acquisition costs and legacy access are not certified here; no combined cost.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "HeroPoints Merge",
    "ingredients": [
     [
      "HeroPoint",
      5
     ]
    ]
   },
   {
    "name": "2015 Timelock Key shop — 0 AC claim after access",
    "ingredients": []
   },
   {
    "name": "2015 Calendar — eligible 0 AC claim",
    "ingredients": []
   }
  ]
 },
 {
  "name": "Chronomancer Prime",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chronomancer-prime",
  "kind": "quest-choice",
  "title": "HeroMart / Book of Lore",
  "ingredients": [],
  "gates": [
   "Choose one eligible route; check entitlement or key access"
  ],
  "note": "Item page lists 0 AC claim and 5 HeroPoint exchange. Key acquisition costs and legacy access are not certified here; no combined cost.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "HeroPoints Merge",
    "ingredients": [
     [
      "HeroPoint",
      5
     ]
    ]
   },
   {
    "name": "2011 Timelock Key shop — 0 AC claim after access",
    "ingredients": []
   },
   {
    "name": "AE Calendar Shop — eligible 0 AC claim",
    "ingredients": []
   }
  ]
 },
 {
  "name": "Necrotic Chronomancer",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/necrotic-chronomancer",
  "kind": "quest-choice",
  "title": "HeroMart / Book of Lore",
  "ingredients": [],
  "gates": [
   "Choose one eligible route; check entitlement or key access"
  ],
  "note": "Item page lists 0 AC claim and 5 HeroPoint exchange. Key acquisition costs and legacy access are not certified here; no combined cost.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "HeroPoints Merge",
    "ingredients": [
     [
      "HeroPoint",
      5
     ]
    ]
   },
   {
    "name": "2021 Timelock Key shop — 0 AC claim after access",
    "ingredients": []
   },
   {
    "name": "2021 Calendar / Collector's Calendar — eligible 0 AC claim",
    "ingredients": []
   }
  ]
 },
 {
  "name": "TimeKeeper",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/timekeeper",
  "kind": "quest-choice",
  "title": "HeroMart / Book of Lore",
  "ingredients": [],
  "gates": [
   "Choose one eligible route; check entitlement or key access"
  ],
  "note": "Item page lists 0 AC claim and 5 HeroPoint exchange. Key acquisition costs and legacy access are not certified here; no combined cost.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "HeroPoints Merge",
    "ingredients": [
     [
      "HeroPoint",
      5
     ]
    ]
   },
   {
    "name": "2013 Timelock Key shop — 0 AC claim after access",
    "ingredients": []
   },
   {
    "name": "2013 Calendar Shop — eligible 0 AC claim",
    "ingredients": []
   }
  ]
 },
 {
  "name": "ShadowWeaver of Time",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/shadowweaver-of-time",
  "kind": "quest-choice",
  "title": "HeroMart / Book of Lore",
  "ingredients": [],
  "gates": [
   "Choose one eligible route; check entitlement or key access"
  ],
  "note": "Item page lists 0 AC claim and 5 HeroPoint exchange. Key acquisition costs and legacy access are not certified here; no combined cost.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "HeroPoints Merge",
    "ingredients": [
     [
      "HeroPoint",
      5
     ]
    ]
   },
   {
    "name": "2017 Timelock Key shop — 0 AC claim after access",
    "ingredients": []
   },
   {
    "name": "2017 Calendar / Shadow Stalker Set — eligible 0 AC claim",
    "ingredients": []
   }
  ]
 },
 {
  "name": "Alpha Omega (Non-Legend)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/alpha-omega-non-legend",
  "kind": "purchase",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 1,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "ArchFiend (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/archfiend-ac",
  "kind": "purchase",
  "title": "ArchFiend Class",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic Legion DoomKnight (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-legion-doomknight-ac",
  "kind": "purchase",
  "title": "Featured Item Showcase",
  "ingredients": [],
  "gates": [
   "Rare variant: listed historical exchange; check current availability before farming",
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Pyromancer (Class) (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/pyromancer-class-ac",
  "kind": "purchase",
  "title": "Class Shop / Pyromancer Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "SwordMaster (Class) (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/swordmaster-class-ac",
  "kind": "purchase",
  "title": "Class Shop / Undead Legion Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "SwordMaster Assassin (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/swordmaster-assassin-ac",
  "kind": "purchase",
  "title": "Dage's Dark Birthday Shop",
  "ingredients": [],
  "gates": [
   "Seasonal variant: check event availability before farming",
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "BladeMaster (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/blademaster-class-ac",
  "kind": "purchase",
  "title": "Dage's Dark Birthday Shop",
  "ingredients": [],
  "gates": [
   "Rare variant: listed historical exchange; check current availability before farming",
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Arachnomancer (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/arachnomancer-ac",
  "kind": "purchase",
  "title": "Class Shop / Arachnomancer Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "BeastMaster (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/beastmaster-ac",
  "kind": "purchase",
  "title": "Class Shop / BeastMaster AC Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Darkblood StormKing (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/darkblood-stormking-ac",
  "kind": "purchase",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "DeathKnight (Class) (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/deathknight-class-ac",
  "kind": "purchase",
  "title": "Class Shop / Artix's Doomwood Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Lycan (Class) (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/lycan-class-ac",
  "kind": "purchase",
  "title": "Listed AC shops",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Thief of Hours (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/thief-of-hours-ac",
  "kind": "purchase",
  "title": "Class Shop / The Span Rep Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Troll Spellsmith (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/troll-spellsmith-ac",
  "kind": "purchase",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "UndeadSlayer (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/undeadslayer-ac",
  "kind": "purchase",
  "title": "Class Shop / Doomwood Rep",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaos Slayer Berserker (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chaos-slayer-berserker-ac",
  "kind": "purchase",
  "title": "Listed AC shops",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaos Slayer Cleric (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chaos-slayer-cleric-ac",
  "kind": "purchase",
  "title": "Listed AC shops",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaos Slayer Mystic (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chaos-slayer-mystic-ac",
  "kind": "purchase",
  "title": "Listed AC shops",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaos Slayer Thief (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chaos-slayer-thief-ac",
  "kind": "purchase",
  "title": "Listed AC shops",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion DoomKnight (Class) (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/legion-doomknight-class-ac",
  "kind": "purchase",
  "title": "Dage's Dark Birthday Shop",
  "ingredients": [],
  "gates": [
   "Seasonal variant: check event availability before farming",
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Lord Of Order (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/lord-of-order-ac",
  "kind": "purchase",
  "title": "Quibble Coinbiter's Forty-Seventh Shop",
  "ingredients": [],
  "gates": [
   "Rare variant: listed historical exchange; check current availability before farming",
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Northlands Monk (Class) (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/northlands-monk-class-ac",
  "kind": "purchase",
  "title": "Quibble Coinbiter's Forty-Eighth Shop",
  "ingredients": [],
  "gates": [
   "Rare variant: listed historical exchange; check current availability before farming",
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Abyssal Angel's Shadow (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/abyssal-angel-s-shadow-ac",
  "kind": "purchase",
  "title": "Black Friday Shop",
  "ingredients": [],
  "gates": [
   "Seasonal variant: check event availability before farming",
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Scarlet Sorceress (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/scarlet-sorceress-ac",
  "kind": "purchase",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Base equip level 10",
   "Listed price: 2,000 AC"
  ],
  "note": "Exact AC variant; no ingredient recipe inferred. Check shop access and current availability.",
  "checked": "2026-11-30"
 }
];
// Massive audit batch 2 — item/shop source facts, direct scope only.
const massiveBatch2=[
 {
  "name": "Dragonslayer General (Class) (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dragonslayer-general-class-merge",
  "kind": "merge",
  "title": "Dragonslayer General Class",
  "ingredients": [
   [
    "Enchanted Scale",
    75
   ],
   [
    "Dragon Claw",
    100
   ]
  ],
  "gates": [],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dragon Shinobi (Class) (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dragon-shinobi-class-merge",
  "kind": "merge",
  "title": "Dragon Shinobi Merge",
  "ingredients": [
   [
    "Dragon Shinobi Token",
    300
   ]
  ],
  "gates": [
   "Rare — original acquisition may no longer be available"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "DragonSoul Shinobi (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dragonsoul-shinobi-class",
  "kind": "merge",
  "title": "DragonSoul Shinobi (Shop)",
  "ingredients": [
   [
    "Dragon Shinobi Token",
    300
   ]
  ],
  "gates": [],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Evolved Leprechaun (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/evolved-leprechaun-merge",
  "kind": "merge",
  "title": "Lucky Day Shamrock Fair Merge Shop",
  "ingredients": [
   [
    "Lucky Clover",
    12
   ],
   [
    "Rainbow Shard",
    20
   ],
   [
    "Golden Ticket",
    2000
   ]
  ],
  "gates": [
   "Seasonal — confirm event availability"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion BladeMaster Assassin",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/legion-blademaster-assassin",
  "kind": "merge",
  "title": "Undead Legion Merge",
  "ingredients": [
   [
    "Legion Token",
    5000
   ],
   [
    "Obsidian Rock",
    300
   ]
  ],
  "gates": [
   "Rare — original acquisition may no longer be available"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Infinite Legion Dark Caster",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/infinite-legion-dark-caster",
  "kind": "merge",
  "title": "Undead Legion Merge",
  "ingredients": [
   [
    "Legion Token",
    2000
   ]
  ],
  "gates": [],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion Evolved Dark Caster (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/legion-evolved-dark-caster-class",
  "kind": "merge",
  "title": "Undead Legion Merge",
  "ingredients": [
   [
    "Legion Token",
    2000
   ]
  ],
  "gates": [
   "Rare — original acquisition may no longer be available"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic Exalted Soul Cleaver",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-exalted-soul-cleaver",
  "kind": "merge",
  "title": "Undead Legion Merge",
  "ingredients": [
   [
    "Legion Token",
    2000
   ]
  ],
  "gates": [
   "Rare — original acquisition may no longer be available"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Metal Necro",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dark-metal-necro",
  "kind": "merge",
  "title": "Event Merge Shop",
  "ingredients": [
   [
    "Dark Metal Ore",
    200
   ],
   [
    "Rock Token",
    200
   ],
   [
    "Metal Badge",
    200
   ]
  ],
  "gates": [
   "Rare — original acquisition may no longer be available",
   "Base equip level 60"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Exalted Harbinger",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/exalted-harbinger",
  "kind": "merge",
  "title": "Dark Birthday Token Merge",
  "ingredients": [
   [
    "Legion Token",
    5000
   ]
  ],
  "gates": [
   "Seasonal — confirm event availability"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Blood Titan (Legend)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/blood-titan-legend",
  "kind": "merge",
  "title": "Blood Titan Merge",
  "ingredients": [
   [
    "Blood Titan Token",
    200
   ]
  ],
  "gates": [
   "Membership required",
   "Base equip level 50"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Grunge Rocker",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/grunge-rocker",
  "kind": "merge",
  "title": "Event Merge Shop",
  "ingredients": [
   [
    "Rock Token",
    5
   ],
   [
    "Metal Badge",
    7
   ]
  ],
  "gates": [
   "Rare — original acquisition may no longer be available",
   "Base equip level 20"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Shadow Ripper (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/shadow-ripper-class",
  "kind": "merge",
  "title": "Breaking Benjamin Class Merge",
  "ingredients": [
   [
    "Dark Metal Ore",
    200
   ],
   [
    "Rock Token",
    200
   ],
   [
    "Metal Badge",
    200
   ]
  ],
  "gates": [
   "Rare — original acquisition may no longer be available",
   "Base equip level 60"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Shadow Rocker",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/shadow-rocker",
  "kind": "merge",
  "title": "Breaking Benjamin Class Merge",
  "ingredients": [
   [
    "Rock Token",
    7
   ],
   [
    "Metal Badge",
    5
   ]
  ],
  "gates": [
   "Rare — original acquisition may no longer be available",
   "Base equip level 20"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Unchained Rockstar",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/unchained-rockstar",
  "kind": "merge",
  "title": "Event Merge Shop",
  "ingredients": [
   [
    "Dark Metal Ore",
    200
   ],
   [
    "Rock Token",
    200
   ],
   [
    "Metal Badge",
    200
   ]
  ],
  "gates": [
   "Rare — original acquisition may no longer be available",
   "Base equip level 60"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legendary Elemental Warrior",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/legendary-elemental-warrior",
  "kind": "merge",
  "title": "Legendary Elemental Class",
  "ingredients": [
   [
    "Legendary Darkness Orb",
    1
   ],
   [
    "Legendary Earth Orb",
    1
   ],
   [
    "Legendary Energy Orb",
    1
   ],
   [
    "Legendary Fire Orb",
    1
   ],
   [
    "Legendary Ice Orb",
    1
   ],
   [
    "Legendary Light Orb",
    1
   ],
   [
    "Legendary Water Orb",
    1
   ],
   [
    "Legendary Wind Orb",
    1
   ]
  ],
  "gates": [
   "Legendary orb requirements"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ultra Elemental Warrior",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/ultra-elemental-warrior",
  "kind": "merge",
  "title": "Ultra Elemental Class",
  "ingredients": [
   [
    "Darkness Orb",
    1
   ],
   [
    "Earth Orb",
    1
   ],
   [
    "Energy Orb",
    1
   ],
   [
    "Fire Orb (Cape)",
    1
   ],
   [
    "Ice Orb (Cape)",
    1
   ],
   [
    "Light Orb",
    1
   ],
   [
    "Water Orb",
    1
   ],
   [
    "Wind Orb",
    1
   ]
  ],
  "gates": [],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Undead Goat",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/undead-goat",
  "kind": "merge",
  "title": "Undead Goat Merge",
  "ingredients": [
   [
    "Golden Goat Cheezburger",
    1
   ]
  ],
  "gates": [
   "Rare — original acquisition may no longer be available"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Undead Leperchaun (Legend)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/undead-leperchaun-legend",
  "kind": "merge",
  "title": "Dark Carnival Merge",
  "ingredients": [
   [
    "Gold Voucher 100k",
    1
   ]
  ],
  "gates": [
   "Membership required",
   "Friday the 13th / Lucky Day crossover"
  ],
  "note": "Direct exchange verified on the item page. Deeper ingredients and other shop gates are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Doom Metal Necro",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/johnny-trax-s-quest",
  "kind": "quest",
  "title": "Doom Metal Necro Class",
  "ingredients": [
   [
    "Darkness Sigil",
    1
   ],
   [
    "Arch DoomKnight",
    1
   ],
   [
    "Neverborn Ritual",
    1
   ],
   [
    "Bone Pick",
    150
   ],
   [
    "Doom Metal Ore",
    200
   ],
   [
    "Voiduminance Necrock-Morph Spell",
    1
   ],
   [
    "Rotting Ectoplasm",
    100
   ]
  ],
  "gates": [
   "Reach level 60",
   "Have Neo Metal Necro Rank 10 in inventory",
   "Reach Mythsong Rank 10"
  ],
  "note": "Final quest turn-in; Neo Metal Necro is a possession gate, not consumed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion SwordMaster Assassin",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/legion-swordmaster-assassin",
  "kind": "quest-choice",
  "title": "Curiosities / Dark Birthday Token Merge",
  "ingredients": [],
  "gates": [
   "Choose one eligible route"
  ],
  "note": "Legacy quest requirements not fully transcribed; no combined total.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Seasonal merge",
    "ingredients": [
     [
      "Legion Token",
      5000
     ],
     [
      "Obsidian Rock",
      300
     ]
    ]
   },
   {
    "name": "Legacy Legion SwordMaster Assassin Class quest",
    "ingredients": []
   }
  ]
 },
 {
  "name": "Dark Lord",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dark-lord",
  "kind": "quest-choice",
  "title": "Curiosities / Murder Moon Merge",
  "ingredients": [],
  "gates": [
   "Choose one eligible route"
  ],
  "note": "Legacy quest requirements not fully transcribed; seasonal exchange verified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Murder Moon seasonal merge",
    "ingredients": [
     [
      "Cyber Crystal",
      66
     ],
     [
      "S Ring",
      15
     ],
     [
      "Fifth Lord's Filtrinator",
      15
     ],
     [
      "Dark Helmet",
      1
     ],
     [
      "Dotty",
      15
     ],
     [
      "Gold Voucher 25k",
      4
     ]
    ]
   },
   {
    "name": "Legacy Darkside Gear quest",
    "ingredients": []
   }
  ]
 },
 {
  "name": "Frostval Barbarian (0 AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/frostval-barbarian-0-ac",
  "kind": "quest-choice",
  "title": "Frostvale / IceStorm Collection",
  "ingredients": [],
  "gates": [
   "Choose eligible seasonal quest or chest claim"
  ],
  "note": "Quest ingredients: https://aqwwiki.wikidot.com/robina-blizzy-s-quests. Do not sum chest and quest.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Unleash the Frostvale Barbarian",
    "ingredients": [
     [
      "Sword Of Hope (Sword)",
      1
     ],
     [
      "Sassafras' War Helm",
      1
     ],
     [
      "Fur Tuft",
      1
     ],
     [
      "Icy Holly",
      1
     ],
     [
      "Glaceran Key",
      1
     ],
     [
      "Infernal Ice Heart",
      1
     ]
    ]
   },
   {
    "name": "Eligible IceStorm Collection Chest claim",
    "ingredients": []
   }
  ]
 },
 {
  "name": "Pirate",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/pirate",
  "kind": "quest-choice",
  "title": "Lolosia / Blazebeard Merge",
  "ingredients": [],
  "gates": [
   "Choose one eligible acquisition route"
  ],
  "note": "Map Recovery turn-in verified at Elissa Keelhaul’s Quests (https://aqwwiki.wikidot.com/elissa-keelhaul-s-quests); alternatives are not additive.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Map Recovery quest",
    "ingredients": [["Map Fragment",5]]
   },
   {
    "name": "PirateShop — 0 AC",
    "ingredients": []
   },
   {
    "name": "Seasonal Blazebeard exchange",
    "ingredients": [
     [
      "Pirate Class Token",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Overworld Chronomancer (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/overworld-chronomancer-ac",
  "kind": "quest-choice",
  "title": "Book of Lore / HeroMart",
  "ingredients": [],
  "gates": [
   "Choose an eligible entitlement or 2020 Timelock Key (Misc), listed at 6,000 AC"
  ],
  "note": "Key cost source: https://aqwwiki.wikidot.com/2020-timelock-key-misc. No HeroPoint exchange inferred.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "2020 Calendar Shop — eligible claim",
    "ingredients": []
   },
   {
    "name": "2020 Collector's Calendar — eligible claim",
    "ingredients": []
   },
   {
    "name": "2020 Timelock Key shop — 0 AC claim",
    "ingredients": []
   }
  ]
 },
 {
  "name": "Evolved Pumpkin Lord (Non-Legend)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/evolved-pumpkin-lord-non-legend",
  "kind": "purchase",
  "title": "Mogloween AC Shop",
  "ingredients": [],
  "gates": [
   "Seasonal — confirm event availability",
   "Listed price: 2,000 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Immortal Dark Caster (Class) (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/immortal-dark-caster-class-ac",
  "kind": "purchase",
  "title": "Listed AC shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Antique Hunter (Class) (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/antique-hunter-class-ac",
  "kind": "purchase",
  "title": "Black Friday Shop",
  "ingredients": [],
  "gates": [
   "Seasonal — confirm event availability",
   "Listed price: 2,000 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Harbinger (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dark-harbinger-ac",
  "kind": "purchase",
  "title": "Featured Item Showcase (March 2018)",
  "ingredients": [],
  "gates": [
   "Rare — original acquisition may no longer be available",
   "Listed price: 2,000 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Ultra OmniNight (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dark-ultra-omninight-ac",
  "kind": "purchase",
  "title": "Black Friday Shop",
  "ingredients": [],
  "gates": [
   "Seasonal — confirm event availability",
   "Listed price: 2,000 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic DoomKnight (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-doomknight-ac",
  "kind": "purchase",
  "title": "Classic DoomKnight Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Listed price: 2,000 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Abyssal Angel (Legend)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/abyssal-angel-legend",
  "kind": "purchase",
  "title": "Abyssal Angel Class",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Listed price: 200,000 Gold"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "DoomKnight (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/class-shop",
  "kind": "purchase",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Listed price: 2,000 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Elemental Dracomancer (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/class-shop",
  "kind": "purchase",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Eternal Inversionist (Class) (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/class-shop",
  "kind": "purchase",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Glacial Berserker (Class) (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/class-shop",
  "kind": "purchase",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Horc Evader (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/class-shop",
  "kind": "purchase",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "SkyGuard Grenadier (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/class-shop",
  "kind": "purchase",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Listed price: 2,000 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Oracle",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/oracle",
  "kind": "purchase",
  "title": "Oracle Class / Class Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 0 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Battle Bard",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/pvp-trophy-shop",
  "kind": "purchase",
  "title": "PvP Trophy Shop / DoomWood Arena Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "PvP-only class",
   "Listed price: 0 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Battle Healer",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/battle-healer",
  "kind": "purchase",
  "title": "PvP Trophy Shop / DoomWood Arena Shop",
  "ingredients": [],
  "gates": [
   "PvP-only class",
   "Listed price: 0 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "No Class",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/pvp-trophy-shop",
  "kind": "purchase",
  "title": "PvP Trophy Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 0 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "PvP Test - Bard",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/pvp-trophy-shop",
  "kind": "purchase",
  "title": "PvP Trophy Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Rare — original acquisition may no longer be available",
   "Listed price: 0 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "PvP Test - Healer",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/pvp-trophy-shop",
  "kind": "purchase",
  "title": "PvP Trophy Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Listed price: 0 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Warrior (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/warrior-class",
  "kind": "purchase",
  "title": "Thok's Shop / Character Creation",
  "ingredients": [],
  "gates": [
   "Listed price: 0 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Mage",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/mage",
  "kind": "purchase",
  "title": "Arcana's Shop / Character Creation",
  "ingredients": [],
  "gates": [
   "Listed price: 0 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Healer",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/healer",
  "kind": "purchase",
  "title": "Juvania's Shop / Character Creation",
  "ingredients": [],
  "gates": [
   "Listed price: 0 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Rogue",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/rogue",
  "kind": "purchase",
  "title": "Metrea's Shop / Character Creation",
  "ingredients": [],
  "gates": [
   "Listed price: 0 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ninja (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/ninja-class",
  "kind": "purchase",
  "title": "Mazumi's Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 0 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Barber",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/barber",
  "kind": "purchase",
  "title": "Barber Class / Bev's Wig Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 0 AC"
  ],
  "note": "Listed shop price only; verify access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "CardClasher (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/cardclasher-class",
  "kind": "legacy",
  "title": "Book of Lore",
  "ingredients": [],
  "gates": [
   "Eligible original Anything Goes Battleon Battlecards purchase",
   "Claim for 0 AC"
  ],
  "note": "Original promotional entitlement no longer obtainable through the original route.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaos Shaper (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chaos-shaper-class",
  "kind": "legacy",
  "title": "15 Month Legend Shop",
  "ingredients": [],
  "gates": [
   "Eligible 15 Month Legend Shop",
   "Claim for 0 AC"
  ],
  "note": "Account entitlement; no material recipe.",
  "checked": "2026-11-30"
 },
 {
  "name": "Blood Sorceress",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/blood-sorceress",
  "kind": "drop",
  "title": "Tower of Mirrors",
  "ingredients": [],
  "gates": [
   "Defeat Scarletta (Level 50)",
   "Base equip level 10"
  ],
  "note": "Listed drop source; drop rate and access not independently confirmed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Hobo Highlord (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/hobo-highlord-class",
  "kind": "drop",
  "title": "Pal 9001 (Location)",
  "ingredients": [],
  "gates": [
   "Rare — original acquisition may no longer be available",
   "Dropped by Pal 9001 (Monster)"
  ],
  "note": "Listed drop source; drop rate and access not independently confirmed.",
  "checked": "2026-11-30"
 },
 {
  "name": "ProtoSartorium (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/protosartorium-class",
  "kind": "drop",
  "title": "Dwakel Crash Site",
  "ingredients": [],
  "gates": [
   "Dropped by ProtoSartorium (Monster)"
  ],
  "note": "Listed drop source; drop rate and access not independently confirmed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Pumpkin Lord",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/pumpkin-lord",
  "kind": "drop",
  "title": "Candy Corn Farm / Mystcroft",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Seasonal — confirm event availability",
   "Dropped by Great Pumpkin King or StalkWalker"
  ],
  "note": "Listed drop source; drop rate and access not independently confirmed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Northlands Monk (Class) (Free Player)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/northlands-monk-class-free-player",
  "kind": "drop",
  "title": "Frozensoul Queen",
  "ingredients": [],
  "gates": [
   "Seasonal — confirm event availability",
   "Dropped by FrozenSoul Queen (Level 50 or 100)"
  ],
  "note": "Listed drop source; drop rate and access not independently confirmed.",
  "checked": "2026-11-30"
 }
];
// Massive class review batch 3: exact direct exchanges and separately identified acquisition methods.
const massiveBatch3=[
 {
  "name": "Classic Paladin (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-paladin-shop",
  "kind": "merge",
  "title": "Classic Paladin (Shop)",
  "ingredients": [
   [
    "Rank 10 Healer Medal",
    1
   ],
   [
    "Rank 10 Warrior Medal",
    1
   ]
  ],
  "gates": [
   "Aligned with Good",
   "Membership required",
   "Listed price: 0 AC"
  ],
  "note": "Direct turn-in only; earlier dependencies and live access not fully verified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Caster (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dage-the-evil-s-quests",
  "kind": "quest",
  "title": "Obtain the Dark Caster Class",
  "ingredients": [
   [
    "Legion Token",
    200
   ],
   [
    "Tasty Cookie",
    1
   ]
  ],
  "gates": [
   "Have Classic Dark Caster in inventory",
   "Choose Dark Caster (Class) as quest reward",
   "Legacy prerequisite — original acquisition may no longer be available"
  ],
  "note": "Direct turn-in only; earlier dependencies and live access not fully verified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Enforcer",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/taravya-s-quests",
  "kind": "quest",
  "title": "ProtoSartorium Parts",
  "ingredients": [
   [
    "ProtoSartorium Parts",
    1
   ]
  ],
  "gates": [
   "Complete Taravya's prior quests through Mithril Man Batteries"
  ],
  "note": "Current Wiki quest lists one part and Enforcer reward; older official guide lists five parts and a different acquisition. Confirm in game.",
  "checked": "2026-11-30"
 },
 {
  "name": "Grim Necromancer (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/sally-s-quests",
  "kind": "quest",
  "title": "One Small Step",
  "ingredients": [
   [
    "Grim Skull (Misc)",
    50
   ]
  ],
  "gates": [
   "Have Grim Necromancer (Armor) in inventory",
   "Complete previous GrimTea quests through Big Mean Meanie Pants"
  ],
  "note": "Direct turn-in only; earlier dependencies and live access not fully verified.",
  "checked": "2026-11-30"
 },
 {
  "name": "HighSeas Commander",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/elissa-keelhaul-s-quests",
  "kind": "quest",
  "title": "The Next Step",
  "ingredients": [
   [
    "Enchanted Token",
    50
   ]
  ],
  "gates": [
   "Complete The Captain Wants a Word",
   "Have Enchanted Pirate in inventory"
  ],
  "note": "Direct turn-in only; earlier dependencies and live access not fully verified.",
  "checked": "2026-11-30"
 },
 {
  "name": "SkyCharged Grenadier",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/captain-stratos-quests",
  "kind": "quest",
  "title": "Shocking Excitement",
  "ingredients": [
   [
    "Charged Grenade",
    50
   ]
  ],
  "gates": [
   "Complete Gladius and some Jelly",
   "Have Evolved Grenadier armor in inventory"
  ],
  "note": "Direct turn-in only; earlier dependencies and live access not fully verified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Mystical Dark Caster",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/mystical-dark-caster",
  "kind": "merge",
  "title": "Arcane Caster Merge",
  "ingredients": [
   [
    "Arcane Class Token",
    1
   ]
  ],
  "gates": [
   "Eligible legacy item required to earn Arcane Class Token"
  ],
  "note": "Direct merge checked; access depends on a historical prerequisite. See Arcane Class Token quest alternatives.",
  "checked": "2026-11-30"
 },
 {
  "name": "Great Thief",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/great-thief",
  "kind": "merge",
  "title": "HeroPoints Merge",
  "ingredients": [
   [
    "HeroPoint",
    10
   ]
  ],
  "gates": [
   "HeroPoints require eligible promotional entitlement"
  ],
  "note": "Direct merge checked; historical Spend Ten HeroPoints quest also listed as rare, not an additional requirement.",
  "checked": "2026-11-30"
 },
 {
  "name": "Empyrean Chronomancer",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/empyrean-chronomancer",
  "kind": "quest-choice",
  "title": "HeroPoints Merge / calendar and key shops",
  "ingredients": [],
  "gates": [
   "Choose one eligible acquisition route"
  ],
  "note": "Do not sum alternative routes; calendar/key claim is listed at 0 AC and the merge costs five HeroPoints.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "HeroPoints Merge",
    "ingredients": [
     [
      "HeroPoint",
      5
     ]
    ]
   },
   {
    "name": "Eligible 2018 Calendar or 2018 Timelock Key shop claim",
    "ingredients": []
   },
   {
    "name": "Immortal Chronomancer (Shop) — confirm eligibility",
    "ingredients": []
   }
  ]
 },
 {
  "name": "King's Echo",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/queen-victoria-alteon-s-quests",
  "kind": "purchase",
  "title": "Alteon's Gear — Termina Temple",
  "ingredients": [],
  "gates": [
   "Reach level 80",
   "Reach Good reputation Rank 10",
   "Complete Tell-Tale Heart",
   "Have Alteon's Reforged Armor in inventory",
   "Have King Alteon's Crown in inventory",
   "Have Royal Dragon Sword in inventory",
   "Have Alden's Mace in inventory",
   "Complete Echo of the King",
   "Claim King's Echo from Alteon's Gear for 0 AC"
  ],
  "note": "Equipment is a possession gate, not a consumed recipe. Shop cross-check: https://aqwwiki.wikidot.com/alteon-s-gear .",
  "checked": "2026-11-30"
 },
 {
  "name": "Evolved Shaman (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/evolved-shaman-ac",
  "kind": "purchase",
  "title": "Arcangrove Rep Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Listed purchase; verify current access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Acolyte",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/acolyte",
  "kind": "purchase",
  "title": "Juvania's Shop / Upgrade Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Listed price: 0 AC"
  ],
  "note": "Listed purchase; verify current access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Warlord",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/warlord",
  "kind": "purchase",
  "title": "Thok's Shop / Upgrade Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Listed price: 0 AC"
  ],
  "note": "Listed purchase; verify current access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sorcerer",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/arcana-s-shop",
  "kind": "purchase",
  "title": "Arcana's Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Listed price: 0 AC"
  ],
  "note": "Listed purchase; verify current access and availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "ChronoCommander",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chronocommander",
  "kind": "legacy",
  "title": "2014 Calendar — Book of Lore",
  "ingredients": [],
  "gates": [
   "Eligible 2014 Calendar entitlement",
   "Claim for 0 AC"
  ],
  "note": "Original account entitlement; not a free farm or proof of current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "ChronoCorruptor",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chronocorruptor",
  "kind": "legacy",
  "title": "ChronoCorruptor Shop — Book of Lore",
  "ingredients": [],
  "gates": [
   "Eligible ChronoCorruptor Shop entitlement",
   "Claim for 0 AC"
  ],
  "note": "Original account entitlement; not a free farm or proof of current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "TimeKiller",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/timekiller",
  "kind": "legacy",
  "title": "2013 Calendar Shop — Book of Lore",
  "ingredients": [],
  "gates": [
   "Eligible 2013 Calendar entitlement",
   "Claim for 0 AC"
  ],
  "note": "Original account entitlement; not a free farm or proof of current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chronomancer",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chronomancer",
  "kind": "legacy",
  "title": "AE Calendar Shop — Book of Lore",
  "ingredients": [],
  "gates": [
   "Eligible AE Calendar Shop entitlement",
   "Claim for 0 AC"
  ],
  "note": "Original account entitlement; not a free farm or proof of current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Master of Moglins",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dark-master-of-moglins",
  "kind": "legacy",
  "title": "12 Moglins Set / Master of Moglins Class — Book of Lore",
  "ingredients": [],
  "gates": [
   "Eligible Book of Lore shop entitlement",
   "Claim for 0 AC"
  ],
  "note": "Original account entitlement; not a free farm or proof of current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Master of Moglins (Class) (2)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/master-of-moglins-class-2",
  "kind": "legacy",
  "title": "Master of Moglins Class — Book of Lore",
  "ingredients": [],
  "gates": [
   "Eligible 2018 Moglin Kickstarter entitlement",
   "Claim for 0 AC"
  ],
  "note": "Original account entitlement; not a free farm or proof of current availability.",
  "checked": "2026-11-30"
 }
];
const massiveBatch4=[
 {
  "name": "Arcane Dark Caster",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/arcane-dark-caster",
  "kind": "purchase",
  "title": "March Rares 2016",
  "ingredients": [],
  "gates": [
   "Rare historical shop",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Bard (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/bard-class",
  "kind": "purchase",
  "title": "Bard Class Shop",
  "ingredients": [],
  "gates": [
   "Mythsong Rank 4",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "BattleMage (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/battlemage-class",
  "kind": "purchase",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "BattleMage of Love",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/battlemage-of-love",
  "kind": "purchase",
  "title": "June Rare Gear",
  "ingredients": [],
  "gates": [
   "Rare historical shop",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Beast Warrior",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/beast-warrior",
  "kind": "purchase",
  "title": "Legend Only",
  "ingredients": [],
  "gates": [
   "Membership required; base equip level 5",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Berserker",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/berserker",
  "kind": "purchase",
  "title": "Thok's Shop / Upgrade Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Beta Berserker",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/beta-berserker",
  "kind": "legacy",
  "title": "Beta Shop",
  "ingredients": [],
  "gates": [
   "Original beta entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "BladeMaster Assassin",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/blademaster-assassin",
  "kind": "purchase",
  "title": "Black Friday",
  "ingredients": [],
  "gates": [
   "Rare historical shop",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaos Avenger Member Preview",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chaos-avenger-member-preview",
  "kind": "legacy",
  "title": "Featured Gear Shop (October 2021)",
  "ingredients": [],
  "gates": [
   "Historical member preview; not the live farm",
   "Listed price: 10,000 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaos Champion Prime (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chaos-champion-prime-shop",
  "kind": "purchase",
  "title": "Chaos Champion Prime Shop",
  "ingredients": [],
  "gates": [
   "Own Prime Chaos Orb (Cape) to access the shop",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chrono DragonKnight (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chrono-dragonknight-class",
  "kind": "legacy",
  "title": "2015 Calendar Shop",
  "ingredients": [],
  "gates": [
   "Eligible 2015 Calendar entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic Alpha Pirate",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-alpha-pirate",
  "kind": "legacy",
  "title": "Historical class listing",
  "ingredients": [],
  "gates": [
   "Wiki lists no current acquisition; do not assume obtainable"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic Barber",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-barber",
  "kind": "purchase",
  "title": "Training Hall Class Armors",
  "ingredients": [],
  "gates": [
   "Rare historical shop",
   "Listed price: 15,000 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic Defender (1)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-defender-1",
  "kind": "legacy",
  "title": "Star Captain Shop",
  "ingredients": [],
  "gates": [
   "Eligible Star Captain entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic Defender (2)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-defender-2",
  "kind": "legacy",
  "title": "Guardian Shop",
  "ingredients": [],
  "gates": [
   "Eligible Guardian entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic Defender (3)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-defender-3",
  "kind": "legacy",
  "title": "DragonLord Shop",
  "ingredients": [],
  "gates": [
   "Eligible Dragon Amulet entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Defender (1)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/defender-1",
  "kind": "legacy",
  "title": "Star Captain Shop",
  "ingredients": [],
  "gates": [
   "Eligible Star Captain entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Defender (2)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/defender-2",
  "kind": "legacy",
  "title": "Guardian Shop",
  "ingredients": [],
  "gates": [
   "Eligible Guardian entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Defender (3)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/defender-3",
  "kind": "legacy",
  "title": "DragonLord Shop",
  "ingredients": [],
  "gates": [
   "Eligible Dragon Amulet entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic Dragonlord",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-dragonlord",
  "kind": "legacy",
  "title": "DragonLord Shop",
  "ingredients": [],
  "gates": [
   "Eligible Dragon Amulet entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic Guardian",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-guardian",
  "kind": "legacy",
  "title": "Guardian Shop",
  "ingredients": [],
  "gates": [
   "Eligible Guardian entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic Pirate (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-pirate-class",
  "kind": "drop",
  "title": "Kuro",
  "ingredients": [],
  "gates": [
   "Listed seasonal drop; confirm event availability"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic Soul Cleaver",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-soul-cleaver",
  "kind": "purchase",
  "title": "Undead Legion Shop / Legion Champion",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "ClawSuit",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/clawsuit",
  "kind": "legacy",
  "title": "Historical class listing",
  "ingredients": [],
  "gates": [
   "Rare member class; no current acquisition listed"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Continuum Chronomancer (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/continuum-chronomancer-class",
  "kind": "legacy",
  "title": "2022 Calendar Shop / Collector",
  "ingredients": [],
  "gates": [
   "Eligible 2022 calendar entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Corrupted Chronomancer (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/corrupted-chronomancer-class",
  "kind": "legacy",
  "title": "2019 Calendar / Collector / Hourglass Pets",
  "ingredients": [],
  "gates": [
   "Eligible 2019 calendar or associated entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Cryomancer Mini Pet Coming Soon",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/cryomancer-mini-pet-coming-soon",
  "kind": "legacy",
  "title": "Dark Ice CryoMancer",
  "ingredients": [],
  "gates": [
   "Historical placeholder subsequently changed to a pet; not an ordinary class farm",
   "Listed price: 0 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Daimon (Legend)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/daimon-legend",
  "kind": "purchase",
  "title": "Ziri's Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark BattleMage (Legend)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dark-battlemage-legend",
  "kind": "purchase",
  "title": "Black Friday",
  "ingredients": [],
  "gates": [
   "Rare member shop",
   "Listed price: 20,000 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Chaos Berserker",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dark-chaos-berserker",
  "kind": "purchase",
  "title": "Black Friday",
  "ingredients": [],
  "gates": [
   "Rare historical shop",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Cryomancer",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dark-cryomancer",
  "kind": "purchase",
  "title": "Dark Ice CryoMancer",
  "ingredients": [],
  "gates": [
   "Membership shop",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Legendary Hero",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dark-legendary-hero",
  "kind": "legacy",
  "title": "Book of Lore / Class Hall A",
  "ingredients": [],
  "gates": [
   "Eligible previous upgrade; class hall route requires membership",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Darkside",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/darkside",
  "kind": "legacy",
  "title": "Historical class listing",
  "ingredients": [],
  "gates": [
   "No current acquisition listed"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "DoomKnight OverLord",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/doomknight-overlord",
  "kind": "legacy",
  "title": "Toy Sepulchure Shop",
  "ingredients": [],
  "gates": [
   "Eligible toy entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dragon Knight (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dragon-knight-class",
  "kind": "legacy",
  "title": "Battle Gems Founder Shop",
  "ingredients": [],
  "gates": [
   "Eligible founder entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dragonlord (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dragonlord-class",
  "kind": "legacy",
  "title": "DragonLord Shop",
  "ingredients": [],
  "gates": [
   "Eligible Dragon Amulet entitlement; base equip level 40",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dragonslayer (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dragonslayer-class",
  "kind": "purchase",
  "title": "Dragonslayer Shop",
  "ingredients": [],
  "gates": [
   "Complete Galanoth's required quests; verify shop access",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Enchanted Vampire Lord (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/enchanted-vampire-lord-class",
  "kind": "legacy",
  "title": "Blood Moon Gear Chest 2017",
  "ingredients": [],
  "gates": [
   "Eligible collection chest",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Eternal Chronomancer (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/eternal-chronomancer-class",
  "kind": "legacy",
  "title": "2018 Calendar Shop",
  "ingredients": [],
  "gates": [
   "Eligible 2018 calendar entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Evolved ClawSuit",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/evolved-clawsuit",
  "kind": "legacy",
  "title": "Frostval Gift Boxes",
  "ingredients": [],
  "gates": [
   "Historical giftbox conversion; verify availability",
   "Listed price: 1 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Evolved Dark Caster",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/evolved-dark-caster",
  "kind": "purchase",
  "title": "Evolved Dark Caster Class",
  "ingredients": [],
  "gates": [
   "Rare historical offer",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "FireLord Summoner (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/firelord-summoner-class",
  "kind": "legacy",
  "title": "Book of Lore Shop",
  "ingredients": [],
  "gates": [
   "Eligible account entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Flame Dragon Warrior (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/flame-dragon-warrior-class",
  "kind": "legacy",
  "title": "AQ:Dragons Founder / Book of Lore",
  "ingredients": [],
  "gates": [
   "Eligible founder or account entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Glacial Berserker Test (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/glacial-berserker-test-class",
  "kind": "legacy",
  "title": "Historical member test",
  "ingredients": [],
  "gates": [
   "Rare test; not ordinary farm",
   "Listed price: 5,000 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Glacial Warlord (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/glacial-warlord-class",
  "kind": "legacy",
  "title": "Book of Lore",
  "ingredients": [],
  "gates": [
   "Eligible account entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Healer (Rare)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/healer-rare",
  "kind": "legacy",
  "title": "Historical starter purchase",
  "ingredients": [],
  "gates": [
   "Rare original version",
   "Listed price: 1,000 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Mage (Rare)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/mage-rare",
  "kind": "legacy",
  "title": "Historical starter purchase",
  "ingredients": [],
  "gates": [
   "Rare original version",
   "Listed price: 1,000 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Rogue (Rare)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/rogue-rare",
  "kind": "legacy",
  "title": "Historical starter purchase",
  "ingredients": [],
  "gates": [
   "Rare original version",
   "Listed price: 1,000 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Warrior (Rare)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/warrior-rare",
  "kind": "legacy",
  "title": "Historical starter purchase",
  "ingredients": [],
  "gates": [
   "Rare original version",
   "Listed price: 1,000 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Heavy Metal Necro",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/heavy-metal-necro",
  "kind": "legacy",
  "title": "VIP Event Collection",
  "ingredients": [],
  "gates": [
   "Eligible event collection",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Heavy Metal Rockstar",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/heavy-metal-rockstar",
  "kind": "legacy",
  "title": "Alice in Chains VIP Collection",
  "ingredients": [],
  "gates": [
   "Eligible event collection",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Heroic Naval Commander",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/heroic-naval-commander",
  "kind": "purchase",
  "title": "Quibble / Talk Like a Pirate Day",
  "ingredients": [],
  "gates": [
   "Confirm event and variant availability",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Immortal Chronomancer (Class) (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/immortal-chronomancer-class-ac",
  "kind": "purchase",
  "title": "Immortal Chronomancer Shop",
  "ingredients": [],
  "gates": [
   "Own 2018 Immortality Key to access shop",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Immortal Chronomancer (Class) (Special)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/immortal-chronomancer-class-special",
  "kind": "legacy",
  "title": "2018 Calendar Shop",
  "ingredients": [],
  "gates": [
   "Eligible 2018 calendar entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Imperial Chunin",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/imperial-chunin",
  "kind": "purchase",
  "title": "Yokai Reputation Shop",
  "ingredients": [],
  "gates": [
   "Yokai Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Infinity Knight",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/infinity-knight",
  "kind": "legacy",
  "title": "2016 Calendar Shop",
  "ingredients": [],
  "gates": [
   "Eligible 2016 calendar entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Infinity Titan (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/infinity-titan-class",
  "kind": "legacy",
  "title": "Infinity Titan Upgrade Bonus",
  "ingredients": [],
  "gates": [
   "Eligible upgrade bonus",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legendary Hero (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/legendary-hero-class",
  "kind": "legacy",
  "title": "Book of Lore / Class Hall A",
  "ingredients": [],
  "gates": [
   "Eligible previous upgrade; class hall route requires membership",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legendary Naval Commander",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/legendary-naval-commander",
  "kind": "purchase",
  "title": "Quibble / Talk Like a Pirate Day",
  "ingredients": [],
  "gates": [
   "Confirm membership, event and shop access",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion DoomKnight Tester",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/legion-doomknight-tester",
  "kind": "legacy",
  "title": "Historical member test",
  "ingredients": [],
  "gates": [
   "Rare historical test",
   "Listed price: 10,000 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion Paladin (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/legion-paladin-class",
  "kind": "legacy",
  "title": "Book of Lore",
  "ingredients": [],
  "gates": [
   "Eligible account entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion Revenant Member Test",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/legion-revenant-member-test",
  "kind": "legacy",
  "title": "Featured Item Showcase",
  "ingredients": [],
  "gates": [
   "Historical member test",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "LightCaster Test",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/lightcaster-test",
  "kind": "legacy",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Historical rare member test",
   "Listed price: 5,000 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Love Caster (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/love-caster-class-shop",
  "kind": "purchase",
  "title": "Love Caster Class Shop",
  "ingredients": [],
  "gates": [
   "Own Love Caster (Armor) to access shop",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Master of Moglins (Class) (1)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/master-of-moglins-class-1",
  "kind": "legacy",
  "title": "Book of Lore",
  "ingredients": [],
  "gates": [
   "Eligible 2018 Moglins Kickstarter package",
   "Listed price: 1 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Master Ranger",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/master-ranger",
  "kind": "purchase",
  "title": "Sandsea Reputation Shop",
  "ingredients": [],
  "gates": [
   "Sandsea Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "MindBreaker",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/mindbreaker",
  "kind": "legacy",
  "title": "MindBreaker 12K AC Shop",
  "ingredients": [],
  "gates": [
   "Eligible account entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Naval Commander (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/0-ac-naval-commander",
  "kind": "purchase",
  "title": "0 AC Naval Commander Shop",
  "ingredients": [],
  "gates": [
   "Own Legendary Naval Commander to access shop",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified. The compiled Kaiju Corsair chest quest is a separate candidate; its live source could not be reopened, so do not infer it is required for the 0 AC shop.",
  "checked": "2026-11-30"
 },
 {
  "name": "Nechronomancer",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/nechronomancer",
  "kind": "legacy",
  "title": "2021 Calendar / Collector",
  "ingredients": [],
  "gates": [
   "Eligible 2021 calendar entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Necromancer (PTR)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/necromancer-ptr",
  "kind": "legacy",
  "title": "Public Test Realm",
  "ingredients": [],
  "gates": [
   "Historical member PTR; not ordinary live farm",
   "Listed price: 100 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ninja Warrior (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/ninja-warrior-class",
  "kind": "purchase",
  "title": "Akiba Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "NOT A MOD",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/not-a-mod",
  "kind": "legacy",
  "title": "Not A Mod Shirt — Book of Lore",
  "ingredients": [],
  "gates": [
   "Eligible shirt entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Nu Metal Necro (1)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/nu-metal-necro-1",
  "kind": "legacy",
  "title": "Event Collection / VIP Event Collection",
  "ingredients": [],
  "gates": [
   "Eligible event collection",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Obsidian No Class",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/obsidian-no-class",
  "kind": "legacy",
  "title": "Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical offer; verify availability",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Paladin (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/paladin-class",
  "kind": "purchase",
  "title": "Paladin Shop",
  "ingredients": [],
  "gates": [
   "Membership; Good Rank 5; Warrior and Healer Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Paladin Highlord",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/paladin-highlord",
  "kind": "legacy",
  "title": "Toy Artix Shop",
  "ingredients": [],
  "gates": [
   "Eligible toy entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Pink Romancer (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/pink-romancer-class",
  "kind": "purchase",
  "title": "Beleen Birthday Shop",
  "ingredients": [],
  "gates": [
   "Rare historical shop",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Pinkomancer",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/pinkomancer",
  "kind": "purchase",
  "title": "Beleen Birthday Shop",
  "ingredients": [],
  "gates": [
   "Rare historical shop",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Prismatic ClawSuit (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/prismatic-clawsuit-class",
  "kind": "legacy",
  "title": "Frostval Gift Boxes",
  "ingredients": [],
  "gates": [
   "Member seasonal variant; verify event availability",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Psionic MindBreaker",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/psionic-mindbreaker",
  "kind": "legacy",
  "title": "MindBreaker 12K AC Shop",
  "ingredients": [],
  "gates": [
   "Eligible account entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ranger",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/ranger",
  "kind": "purchase",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Distinct from Master Ranger",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Renegade",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/renegade",
  "kind": "purchase",
  "title": "Metrea's Shop / Upgrade Shop",
  "ingredients": [],
  "gates": [
   "Verify membership/shop access",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Royal BattleMage",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/royal-battlemage",
  "kind": "purchase",
  "title": "Swordhaven Reputation Shop",
  "ingredients": [],
  "gates": [
   "Swordhaven Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sakura Cryomancer (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/sakura-cryomancer-class",
  "kind": "purchase",
  "title": "June Rare Gear",
  "ingredients": [],
  "gates": [
   "Confirm historical shop availability",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sentinel",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/sentinel",
  "kind": "legacy",
  "title": "Founder / Upholder Shop",
  "ingredients": [],
  "gates": [
   "Eligible Founder or Upholder entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "ShadowFlame DragonLord (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/shadowflame-dragonlord-class",
  "kind": "purchase",
  "title": "ShadowFlame War Rares",
  "ingredients": [],
  "gates": [
   "Rare historical shop",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "ShadowStalker of Time (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/shadowstalker-of-time-class",
  "kind": "legacy",
  "title": "2017 Calendar / Shadow Stalker Set",
  "ingredients": [],
  "gates": [
   "Eligible 2017 calendar or 2017 Timelock Key shop access",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "ShadowWalker of Time (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/shadowwalker-of-time-class",
  "kind": "legacy",
  "title": "2017 Calendar Shop",
  "ingredients": [],
  "gates": [
   "Eligible 2017 calendar entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Shaman",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/shaman",
  "kind": "purchase",
  "title": "Arcangrove Reputation Shop",
  "ingredients": [],
  "gates": [
   "Arcangrove Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Silver Paladin",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/silver-paladin",
  "kind": "purchase",
  "title": "Class Shop / Member / Paladin Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Simple Class",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/simple-class",
  "kind": "legacy",
  "title": "Temporary class listing",
  "ingredients": [],
  "gates": [
   "No ordinary permanent acquisition listed"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Soul Cleaver",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/soul-cleaver",
  "kind": "purchase",
  "title": "Class Shop / Undead Legion Shop",
  "ingredients": [],
  "gates": [
   "Check shop access",
   "Listed price: 2,000 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Star Captain",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/star-captain",
  "kind": "legacy",
  "title": "Star Captain Shop",
  "ingredients": [],
  "gates": [
   "Eligible MechQuest package; base equip level 40",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "StarLord",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/starlord",
  "kind": "legacy",
  "title": "Star Captain Shop",
  "ingredients": [],
  "gates": [
   "Eligible Star Captain entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Unchained Rocker",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/unchained-rocker",
  "kind": "legacy",
  "title": "Alice in Chains VIP Collection",
  "ingredients": [],
  "gates": [
   "Eligible event collection",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Underworld Chronomancer (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/underworld-chronomancer-class",
  "kind": "legacy",
  "title": "2020 Calendar / Collector",
  "ingredients": [],
  "gates": [
   "Eligible 2020 calendar entitlement",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Vampire",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/vampire",
  "kind": "legacy",
  "title": "Mogloween 2008",
  "ingredients": [],
  "gates": [
   "Historical member offer",
   "Listed price: 100,000 Gold"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void Highlord (IoDA)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/void-highlord-ioda-class",
  "kind": "legacy",
  "title": "IoDA variant",
  "ingredients": [],
  "gates": [
   "Special IoDA version; no ordinary farm listed; does not replace farmed version for all requirements"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "WarriorScythe General",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/warriorscythe-general",
  "kind": "legacy",
  "title": "ShadowScythe General Preview",
  "ingredients": [],
  "gates": [
   "Historical test converted to Warrior skin",
   "Listed price: 0 AC"
  ],
  "note": "Source listing reviewed; historic offers, account eligibility, full prerequisites and current availability are not independently certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Lord Of Order (Quest)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/lord-of-order-quest",
  "kind": "quest",
  "title": "Final Lord of Order quest",
  "ingredients": [
   [
    "Champion of Chaos Confronted",
    1
   ]
  ],
  "gates": [
   "Complete preceding Mirror Drakath quests"
  ],
  "note": "Final direct quest requirement only; not full questline.",
  "checked": "2026-11-30"
 },
 {
  "name": "Yami no Ronin (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/dage-the-evil-s-quests",
  "kind": "quest",
  "title": "Yami no Ronin final quest",
  "ingredients": [
   [
    "Yokai Sword Scroll",
    1
   ],
   [
    "Blademaster Sword Scroll",
    1
   ]
  ],
  "gates": [
   "Complete preceding quests through Edge of an Era"
  ],
  "note": "Final direct requirements only; earlier routes must not be summed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void Highlord (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/void-highlord-merge-shop",
  "kind": "merge",
  "title": "Void Highlord Merge Shop",
  "ingredients": [
   [
    "Roentgenium of Nulgath",
    15
   ],
   [
    "Void Crystal A",
    1
   ],
   [
    "Void Crystal B",
    1
   ]
  ],
  "gates": [],
  "note": "Direct merge only; not full dependency totals.",
  "checked": "2026-11-30"
 },
 {
  "name": "Leprechaun",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/leprechaun",
  "kind": "quest",
  "title": "Pot of Gold!",
  "ingredients": [
   [
    "The Golden Pot",
    1
   ]
  ],
  "gates": [
   "Rare historical quest; verify availability"
  ],
  "note": "Direct turn-in only.",
  "checked": "2026-11-30"
 },
 {
  "name": "PaladinSlayer",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/paladinslayer",
  "kind": "quest-choice",
  "title": "PaladinSlayer acquisition alternatives",
  "ingredients": [],
  "gates": [
   "Select an eligible acquisition route"
  ],
  "note": "Legacy entitlement or merge; not cumulative.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Anything Goes Series 1 Battle Combo entitlement",
    "ingredients": []
   },
   {
    "name": "PaladinSlayer Gear merge — eligible DoomWood and Chaos Mod Pack owners",
    "ingredients": [
     [
      "Left Half of PaladinSlayer Class",
      1
     ],
     [
      "Right Half of PaladinSlayer Class",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "MechaJouster",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/mechajouster",
  "kind": "quest-choice",
  "title": "MechaJouster alternatives",
  "ingredients": [],
  "gates": [
   "Select an eligible acquisition route"
  ],
  "note": "Do not combine historical unlock quest and Doom merge.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Doom Merge",
    "ingredients": [
     [
      "Treasure Potion",
      30
     ]
    ]
   },
   {
    "name": "Quest to Unlock Jouster Class — own Jouster armor",
    "ingredients": [
     [
      "Energy Orb",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Verus DoomKnight",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/a-mysterious-stranger-s-quests",
  "kind": "quest",
  "title": "Eight sequential Verus DoomKnight quests",
  "ingredients": [],
  "gates": [
   "Use existing eight-stage quest dependency tracker",
   "Claim from Verus DoomKnight Shop after Unleash Doom"
  ],
  "note": "Existing source-reviewed structured questline takes precedence; do not flatten stage materials.",
  "checked": "2026-11-30"
 },
 {
  "name": "Verus DoomKnight (Class)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/a-mysterious-stranger-s-quests",
  "kind": "quest",
  "title": "Eight sequential Verus DoomKnight quests",
  "ingredients": [],
  "gates": [
   "Use existing eight-stage quest dependency tracker",
   "Claim from Verus DoomKnight Shop after Unleash Doom"
  ],
  "note": "Existing source-reviewed structured questline takes precedence; do not flatten stage materials.",
  "checked": "2026-11-30"
 }
];
// Equipment audit batch 1: exact Light Merge pet rows and Ultra Nulgath component.
const equipmentBatch1=[
 {
  "name": "Armored Daimyo Battlepet",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/armored-daimyo-battlepet",
  "kind": "merge",
  "title": "Light Merge — Necropolis",
  "ingredients": [
   [
    "Golden Daimyo Armor",
    1
   ],
   [
    "Daimyo (Pet)",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct merge only; check access in game.",
  "checked": "2026-11-30"
 },
 {
  "name": "Twig MoglinRider Daimyo",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "kind": "merge",
  "title": "Light Merge — Necropolis",
  "ingredients": [
   [
    "Twig Puppy Saddle",
    1
   ],
   [
    "Daimyo (Pet)",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct merge; the saddle is one choice reward from MoglinRider Daimyo quest, not all three saddles.",
  "checked": "2026-11-30"
 },
 {
  "name": "Twilly MoglinRider Daimyo",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "kind": "merge",
  "title": "Light Merge — Necropolis",
  "ingredients": [
   [
    "Twilly Puppy Saddle",
    1
   ],
   [
    "Daimyo (Pet)",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct merge; the saddle is one choice reward from MoglinRider Daimyo quest, not all three saddles.",
  "checked": "2026-11-30"
 },
 {
  "name": "Zorbak MoglinRider Daimyo",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "kind": "merge",
  "title": "Light Merge — Necropolis",
  "ingredients": [
   [
    "Zorbak Puppy Saddle",
    1
   ],
   [
    "Daimyo (Pet)",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct merge; the saddle is one choice reward from MoglinRider Daimyo quest, not all three saddles.",
  "checked": "2026-11-30"
 },
 {
  "name": "Golden Daimyo Armor",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest",
  "title": "Golden Armored Daimyo",
  "ingredients": [
   [
    "Golden Scarab (Pet)",
    1
   ],
   [
    "Heart of Flame",
    15
   ],
   [
    "Black Metal Armor",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct quest turn-in, not a claim that the pet is consumed by this quest unless the game confirms.",
  "checked": "2026-11-30"
 },
 {
  "name": "Twig Puppy Saddle",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest",
  "title": "MoglinRider Daimyo",
  "ingredients": [
   [
    "Undead Head",
    10
   ]
  ],
  "gates": [
   "Have Daimyo (Pet) to accept quest",
   "Choose Twig Puppy Saddle as reward"
  ],
  "note": "One reward choice per turn-in, not three simultaneous rewards.",
  "checked": "2026-11-30"
 },
 {
  "name": "Twilly Puppy Saddle",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest",
  "title": "MoglinRider Daimyo",
  "ingredients": [
   [
    "Undead Head",
    10
   ]
  ],
  "gates": [
   "Have Daimyo (Pet) to accept quest",
   "Choose Twilly Puppy Saddle as reward"
  ],
  "note": "One reward choice per turn-in, not three simultaneous rewards.",
  "checked": "2026-11-30"
 },
 {
  "name": "Zorbak Puppy Saddle",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest",
  "title": "MoglinRider Daimyo",
  "ingredients": [
   [
    "Undead Head",
    10
   ]
  ],
  "gates": [
   "Have Daimyo (Pet) to accept quest",
   "Choose Zorbak Puppy Saddle as reward"
  ],
  "note": "One reward choice per turn-in, not three simultaneous rewards.",
  "checked": "2026-11-30"
 },
 {
  "name": "Daimyo (Pet)",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/daimyo-pet",
  "kind": "purchase",
  "title": "Light Merge — Necropolis",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Listed price: 620 Gold"
  ],
  "note": "Current shop listing; check access.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sin of Revontheus (Sword)",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/sin-of-revontheus-sword",
  "kind": "merge",
  "title": "Nulgath's Merge Shop — Ultra Nulgath",
  "ingredients": [
   [
    "Nulgath Insignia",
    5
   ]
  ],
  "gates": [
   "Base equip level 95"
  ],
  "note": "Sword variant only, not the pet. Direct merge only.",
  "checked": "2026-11-30"
 }
];
// Final 25 raw catalog class-category variants, preserving legacy labels.
const remainingClassVariants=[
 {
  "name": "Arachnomancer (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/arachnomancer-shop",
  "kind": "purchase",
  "title": "Arachnomancer Shop",
  "ingredients": [],
  "gates": [
   "Ravenloss Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "ArchPaladin (Class) (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/archpaladin-ac",
  "kind": "purchase",
  "title": "ArchPaladin Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "BeastMaster (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/beastmaster-class",
  "kind": "purchase",
  "title": "BeastMaster Class — Northpointe",
  "ingredients": [],
  "gates": [
   "BeastMaster Rank 10",
   "Listed price: 0 AC",
   "Check Northpointe shop access"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaos Slayer Berserker (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chaos-slayer-class",
  "kind": "purchase",
  "title": "Chaos Slayer Class",
  "ingredients": [],
  "gates": [
   "Chaos Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaos Slayer Cleric (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chaos-slayer-class",
  "kind": "purchase",
  "title": "Chaos Slayer Class",
  "ingredients": [],
  "gates": [
   "Chaos Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaos Slayer Mystic (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chaos-slayer-class",
  "kind": "purchase",
  "title": "Chaos Slayer Class",
  "ingredients": [],
  "gates": [
   "Chaos Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaos Slayer Thief (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/chaos-slayer-class",
  "kind": "purchase",
  "title": "Chaos Slayer Class",
  "ingredients": [],
  "gates": [
   "Chaos Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Classic DoomKnight (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/classic-doomknight-0-ac",
  "kind": "purchase",
  "title": "Classic DoomKnight Shop — Shadowfall",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Evil Rank 5",
   "Have Rank 10 Healer and Rank 10 Warrior (or rare variants) in inventory",
   "Check Classic DoomKnight Shop access",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Darkblood StormKing (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/darkblood-stormking-0-ac",
  "kind": "purchase",
  "title": "Thunderforge Rep",
  "ingredients": [],
  "gates": [
   "Thunderforge Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "DeathKnight (Class) (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/deathknight-class-0-ac",
  "kind": "purchase",
  "title": "Doomwood reputation shops",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Doomwood Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "DeathKnight Lord (Class) (AC) (1)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/deathknight-lord-ac-1",
  "kind": "purchase",
  "title": "Member Class Shop — historical discount",
  "ingredients": [],
  "gates": [
   "Rare original discount offer; no current availability assumed",
   "Original listed price: 1,600 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "DeathKnight Lord (Class) (AC) (2)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/deathknight-lord-ac-2",
  "kind": "purchase",
  "title": "Class Shop",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "DoomKnight (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/doomknight-0-ac",
  "kind": "purchase",
  "title": "DoomKnight Shop — Shadowfall",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Evil Rank 5",
   "Have Rank 10 Healer and Rank 10 Warrior (or rare variants) in inventory",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Drakel Warlord (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/drakel-warlord-non-legend",
  "kind": "purchase",
  "title": "Class Shop / Death Pit Arena Rep",
  "ingredients": [],
  "gates": [
   "Listed price: 2,000 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Elemental Dracomancer (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/earth-rep-shop",
  "kind": "purchase",
  "title": "Earth Rep Shop",
  "ingredients": [],
  "gates": [
   "EtherStorm Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Eternal Inversionist (Class) (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/4d-pyramid-rep",
  "kind": "purchase",
  "title": "4D Pyramid Rep",
  "ingredients": [],
  "gates": [
   "Eternal Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Evolved Shaman (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/arcangrove-rep-shop",
  "kind": "purchase",
  "title": "Arcangrove Rep Shop",
  "ingredients": [],
  "gates": [
   "Arcangrove Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Glacial Berserker (Class) (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/glacial-berserker-class-0-ac",
  "kind": "purchase",
  "title": "Northern Defense Rep",
  "ingredients": [],
  "gates": [
   "Glacera Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "SkyGuard Grenadier (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/skyguard-rep-shop",
  "kind": "purchase",
  "title": "Skyguard Rep Shop",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Skyguard Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Thief of Hours (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/thief-of-hours-0-ac",
  "kind": "purchase",
  "title": "The Span Rep Shop",
  "ingredients": [],
  "gates": [
   "ChronoSpan Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Troll Spellsmith (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/troll-rep-shop",
  "kind": "purchase",
  "title": "Troll Rep Shop",
  "ingredients": [],
  "gates": [
   "Troll Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "UndeadSlayer (Non-AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/undeadslayer-0-ac",
  "kind": "purchase",
  "title": "Doomwood reputation shops",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Doomwood Rank 10",
   "Listed price: 0 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Unlucky Leperchaun (AC)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/unlucky-leperchaun-non-legend",
  "kind": "purchase",
  "title": "Dark Carnival Rares",
  "ingredients": [],
  "gates": [
   "Rare historical shop; do not assume obtainable",
   "Original listed price: 2,000 AC"
  ],
  "note": "Current Wiki source lists the corresponding acquisition variant under a different label. Catalog name retained for exact lookup; item-ID equivalence and current availability are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "CTR Aegis",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/ctr-aegis",
  "kind": "legacy",
  "title": "Class Testing Realm — historical test",
  "ingredients": [],
  "gates": [
   "Historical test class; changed to Limited Event Coin on January 20, 2023",
   "Not usable outside CTR; no current live farm"
  ],
  "note": "Historical listing only, not a playable class to farm.",
  "checked": "2026-11-30"
 },
 {
  "name": "DeathKnight Lord (Class) (Merge)",
  "type": "Class",
  "source": "https://aqwwiki.wikidot.com/bonecastle-merge",
  "kind": "merge",
  "title": "Bonecastle Merge",
  "ingredients": [
   [
    "Shadow Skull",
    30
   ]
  ],
  "gates": [
   "Confirm shop access in game"
  ],
  "note": "Current shop lists DeathKnight Lord (Merge); exact catalog label retained. Direct material count only.",
  "checked": "2026-11-30"
 }
];
const equipmentBatch2=[
 {
  "name": "Blade of Shade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "DoomSquire Weapon Kit",
    1
   ],
   [
    "Baneful Beryllium of Doom",
    1
   ],
   [
    "Dark Spirit Orb",
    15
   ],
   [
    "Corrupt Spirit Orb",
    1
   ],
   [
    "Diabolical Aura",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Broadsword of Bane",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "DoomSquire Weapon Kit",
    1
   ],
   [
    "Calamitous Chromium of Doom",
    1
   ],
   [
    "Dark Spirit Orb",
    20
   ],
   [
    "Corrupt Spirit Orb",
    1
   ],
   [
    "Diabolical Aura",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Shadow Broadsword of Bane",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Broadsword of Bane",
    1
   ],
   [
    "DoomSoldier Weapon Kit",
    1
   ],
   [
    "Ominous Aura",
    1
   ],
   [
    "Corrupt Spirit Orb",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Necrotic Broadsword of Bane",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Shadow Broadsword of Bane",
    1
   ],
   [
    "DoomKnight Weapon Kit",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Shadow Shade Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Blade of Shade",
    1
   ],
   [
    "DoomSoldier Weapon Kit",
    1
   ],
   [
    "Corrupt Spirit Orb",
    2
   ],
   [
    "Dark Spirit Orb",
    50
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Necrotic Shade Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Shadow Shade Blade",
    1
   ],
   [
    "DoomKnight Weapon Kit",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Daggers of Destruction",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "DoomSquire Weapon Kit",
    1
   ],
   [
    "Accursed Arsenic of Doom",
    1
   ],
   [
    "Dark Spirit Orb",
    50
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Shadow Daggers of Destruction",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Daggers of Destruction",
    1
   ],
   [
    "DoomSoldier Weapon Kit",
    1
   ],
   [
    "Ominous Aura",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Necrotic Daggers of Destruction",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Shadow Daggers of Destruction",
    1
   ],
   [
    "DoomKnight Weapon Kit",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Bow to the Shadows",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "DoomSquire Weapon Kit",
    1
   ],
   [
    "Reprehensible Rhodium of Doom",
    1
   ],
   [
    "Undead Energy",
    17
   ],
   [
    "Dark Spirit Orb",
    13
   ],
   [
    "Corrupt Spirit Orb",
    1
   ],
   [
    "Diabolical Aura",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "ShadowBow of the Shadows",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Bow to the Shadows",
    1
   ],
   [
    "DoomSoldier Weapon Kit",
    1
   ],
   [
    "Dark Energy (Misc)",
    50
   ],
   [
    "Corrupt Spirit Orb",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Necrotic Bow of the Shadow",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "ShadowBow of the Shadows",
    1
   ],
   [
    "DoomKnight Weapon Kit",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Mace of Misery",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "DoomSquire Weapon Kit",
    1
   ],
   [
    "Reprehensible Rhodium of Doom",
    1
   ],
   [
    "Undead Energy",
    7
   ],
   [
    "Dark Spirit Orb",
    20
   ],
   [
    "Corrupt Spirit Orb",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Shadow Mace of Misery",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Mace of Misery",
    1
   ],
   [
    "DoomSoldier Weapon Kit",
    1
   ],
   [
    "Corrupt Spirit Orb",
    2
   ],
   [
    "Dark Energy (Misc)",
    50
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Necrotic Mace of Misery",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Shadow Mace of Misery",
    1
   ],
   [
    "DoomKnight Weapon Kit",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Scythe of Scourge",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "DoomSquire Weapon Kit",
    1
   ],
   [
    "Pernicious Palladium of Doom",
    1
   ],
   [
    "Undead Energy",
    10
   ],
   [
    "Dark Spirit Orb",
    10
   ],
   [
    "Corrupt Spirit Orb",
    2
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "ShadowScythe of Scourge",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Scythe of Scourge",
    1
   ],
   [
    "DoomSoldier Weapon Kit",
    1
   ],
   [
    "Dark Spirit Orb",
    150
   ],
   [
    "Ominous Aura",
    2
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Necrotic Scythe of Scourge",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "ShadowScythe of Scourge",
    1
   ],
   [
    "DoomKnight Weapon Kit",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct shop exchange; earlier stages are separate recipes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Corrupt Spirit Orb",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Dark Spirit Orb",
    100
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "One listed exchange route; other farming routes may exist. Not a mandatory route for every player.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Spirit Orb",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Dark Energy (Misc)",
    50
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "One listed exchange route; other farming routes may exist. Not a mandatory route for every player.",
  "checked": "2026-11-30"
 },
 {
  "name": "Diabolical Aura",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Ominous Aura",
    25
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "One listed exchange route; other farming routes may exist. Not a mandatory route for every player.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ominous Aura",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Corrupt Spirit Orb",
    50
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "One listed exchange route; other farming routes may exist. Not a mandatory route for every player.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Armored Daimyo",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Dark Daimyo Armor",
    1
   ],
   [
    "Daimyo (Pet)",
    1
   ]
  ],
  "gates": [
   "Membership required",
   "Daimyo birthday shop must be gone"
  ],
  "note": "Direct exchange; check shop/event access in game.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion Armored Daimyo",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Legion Daimyo Armor",
    1
   ],
   [
    "Daimyo (Pet)",
    1
   ]
  ],
  "gates": [
   "Membership required",
   "Daimyo birthday shop must be gone"
  ],
  "note": "Direct exchange; check shop/event access in game.",
  "checked": "2026-11-30"
 },
 {
  "name": "ShadowScythe Daimyo",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/doom-merge-1",
  "kind": "merge",
  "title": "Doom Merge (1) — Vayle, Necropolis",
  "ingredients": [
   [
    "Daimyo (Pet)",
    1
   ]
  ],
  "gates": [
   "Membership required",
   "Daimyo birthday shop must be gone"
  ],
  "note": "Direct exchange; check shop/event access in game.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion Daimyo Armor",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest",
  "title": "Legion Daimyo armor quest",
  "ingredients": [
   [
    "Souls of the Destroyed",
    15
   ],
   [
    "Shadow Essence",
    4
   ],
   [
    "Black Metal Armor",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct turn-in; Doge the Evil is also a reward.",
  "checked": "2026-11-30"
 },
 {
  "name": "Obsidian Light of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/stellaria-s-quests",
  "kind": "quest",
  "title": "Empower Blinding Edge of Obsidian",
  "ingredients": [
   [
    "Bright Aura",
    120
   ],
   [
    "Brilliant Aura",
    40
   ],
   [
    "Blinding Aura",
    1
   ],
   [
    "Spirit Orb (Misc)",
    5000
   ],
   [
    "Loyal Spirit Orb",
    750
   ]
  ],
  "gates": [
   "Have Blinding Edge of Obsidian (AC) OR (Non-AC) in inventory"
  ],
  "note": "Both eligible quest variants have identical turn-ins; do not require both weapons.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void Light of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/oblivion-s-quests",
  "kind": "quest",
  "title": "Sacrifice (BLoD or ALoD version)",
  "ingredients": [
   [
    "Tainted Gem",
    40
   ],
   [
    "Dark Crystal Shard",
    40
   ],
   [
    "Diamond of Nulgath",
    40
   ],
   [
    "Totem of Nulgath",
    1
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Void Aura",
    6
   ],
   [
    "Emblem of Nulgath",
    3
   ]
  ],
  "gates": [
   "Have Blinding Light of Destiny (Axe) OR Ascended Light of Destiny in inventory"
  ],
  "note": "Both quest versions have identical turn-ins; possession gate, not consumed input.",
  "checked": "2026-11-30"
 }
];
const equipmentBatch3=[
 {
  "name": "Ancient Wanderer's Scarab Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ancient Wanderer's Scimitar",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ancient Wanderer's Spine Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Apocryphal Destroyer's Mutation",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "ArachnoFury Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Arena Guard Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    2
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Begemmed Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Blade Of The Mount",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    10
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "BloodShield Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    10
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Bloodbiter Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    10
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Bunny Popsicle",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Cyber Samurai Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    8
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Cyber Samurai Katana",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    7
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Danger's Edge",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Desoloth's Doom",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Doom Dragon Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Doom Lilith Katana +5",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Doom O-dokuro Blade +5",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Doom Ophidian Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Doom Phoenix Blade +5",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dread Captain's Cutlass (Merge)",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Edge of Light",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Fiend's BladeMaster Katana",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Flaming Moose Katana",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Fluid Chaos's Sword",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Frozen Fire Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    7
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ghost Strizer of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Gilded Heartbreaker Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    10
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Honorable Koi Ningyo Tachi",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Infernal Warlord's Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Kogane no Ha",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    6
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Kogane no Katana",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    8
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Midnight Masquerade Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Monster Priestess' Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    20
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Nebula Paladin's Breaker",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Oohyllab Destroyer's Curse",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Painsaw of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Polar Royalty Rapier",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Rabid Spring Rockstar's Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Royal Broadsword",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sandsea Strider Khopesh",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Slayer of Beasts Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Solo Ship Captain's Cutlass",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sorcerer's Shadow Spell Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    10
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Stained Glass Faerie's Claymore",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sword of the Forsaken",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Thronetaker's Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    17
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "TigerClaw Talon",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Trislayer Blade of Doom +5",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Underworld Sword",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Underworld Sword of Loyalty",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void Pirate Destroyer's Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void Pirate's Cutlass",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Warlock's Mystic Sigil Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Snuggle Berserker Axe",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Claw of Despair",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Rabid Spring Rockstar's Axes",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Snowy Lotus Gauntlets",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    20
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Tiger's Fang Gauntlet",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    20
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Tiger's Fang Gauntlets",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    20
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Underworld Mecha Ghoul's Cannon",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Listed direct exchange, not a claim that Wheel of Doom or other acquisition routes are unavailable. Individual alternative routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "DoomSquire Weapon Kit",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/vayle-s-quests",
  "kind": "quest",
  "title": "DoomSquire Weapon Kit",
  "ingredients": [
   [
    "Iron Hammer",
    1
   ],
   [
    "War Mummy Wrap",
    1
   ],
   [
    "Noob Blade Oil",
    1
   ],
   [
    "Bronze Brush",
    1
   ],
   [
    "Burlap Cloth",
    4
   ],
   [
    "Elemental Stone Sharpener",
    1
   ],
   [
    "Dark Makai Lacquer Finish",
    1
   ]
  ],
  "gates": [
   "Membership required",
   "Complete any Metal of Doom quest"
  ],
  "note": "Direct turn-in; previous forge quest is an access gate.",
  "checked": "2026-11-30"
 },
 {
  "name": "DoomSoldier Weapon Kit",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/vayle-s-quests",
  "kind": "quest",
  "title": "DoomSoldier Weapon Kit",
  "ingredients": [
   [
    "Stone Hammer",
    1
   ],
   [
    "Superior Blade Oil",
    1
   ],
   [
    "Leatherwing Hide",
    10
   ],
   [
    "Silver Brush",
    1
   ],
   [
    "Leather Case",
    1
   ],
   [
    "Shadowstone Sharpener",
    1
   ],
   [
    "Shadow Lacquer Finish",
    1
   ],
   [
    "Copper Awl",
    1
   ]
  ],
  "gates": [
   "Membership required",
   "Complete DoomSquire Weapon Kit quest"
  ],
  "note": "Previous kit quest completion is not a consumed kit.",
  "checked": "2026-11-30"
 },
 {
  "name": "DoomKnight Weapon Kit",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/vayle-s-quests",
  "kind": "quest",
  "title": "DoomKnight Weapon Kit",
  "ingredients": [
   [
    "Grumpy Warhammer",
    1
   ],
   [
    "No. 1337 Blade Oil",
    1
   ],
   [
    "Gold Brush",
    1
   ],
   [
    "Non-abrasive Power Powder",
    1
   ],
   [
    "ShadowDragon Hide",
    3
   ],
   [
    "Moganth's Stone Sharpener",
    1
   ],
   [
    "Doom Lacquer Finish",
    1
   ],
   [
    "Dark Wyvern Hide Travel Case",
    1
   ]
  ],
  "gates": [
   "Membership required",
   "Complete DoomSoldier Weapon Kit quest"
  ],
  "note": "Direct turn-in only; bonus orbs and auras are random rewards, not ingredients.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Daimyo Armor",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/vayle-s-quests",
  "kind": "quest",
  "title": "Dark Armored Daimyo",
  "ingredients": [
   [
    "Heart of Darkness",
    15
   ],
   [
    "Shadow Essence",
    4
   ],
   [
    "Black Metal Armor",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct current quest turn-in; distinct from Souls of the Destroyed for Legion Daimyo Armor.",
  "checked": "2026-11-30"
 },
 {
  "name": "Experimental Dark Item",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/vayle-s-quests",
  "kind": "quest",
  "title": "Sepulchure's Armor",
  "ingredients": [
   [
    "DoomKnight Hood",
    1
   ],
   [
    "Dark Spirit Orb",
    40
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Direct reward from initial armor quest.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sepulchure's DoomKnight Armor",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/vayle-s-quests",
  "kind": "quest",
  "title": "Summoning Sepulchure's Armor",
  "ingredients": [
   [
    "Corrupt Spirit Orb",
    250
   ],
   [
    "Ominous Aura",
    125
   ],
   [
    "Diabolical Aura",
    75
   ],
   [
    "Doom Aura",
    1
   ],
   [
    "Dark Spirit Orb",
    500
   ],
   [
    "Experimental Dark Item",
    1
   ],
   [
    "Heart of Darkness",
    1
   ],
   [
    "DoomKnight Weapon Kit",
    1
   ]
  ],
  "gates": [
   "Membership required",
   "Complete ONE Pinpoint the Pieces quest"
  ],
  "note": "Final turn-in; earlier unlock stages separate. No requirement to own all six necrotic weapons.",
  "checked": "2026-11-30"
 },
 {
  "name": "Doom Aura",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/doom-aura",
  "kind": "quest-choice",
  "title": "Random quest reward",
  "ingredients": [],
  "gates": [
   "Membership required",
   "Choose an eligible quest and repeat until Doom Aura drops"
  ],
  "note": "Not guaranteed after one turn-in. Each Pinpoint route requires completing DoomKnight Weapon Kit quest and possessing the corresponding Necrotic weapon; Gravelyn's Loyal Retainer requires the eligible Shadowscythe Follower pet.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Pinpoint the Pieces with Necrotic Bow (random reward)",
    "ingredients": [
     [
      "DoomKnight Armor Piece",
      10
     ]
    ]
   },
   {
    "name": "Pinpoint the Pieces with Necrotic Mace (random reward)",
    "ingredients": [
     [
      "DoomKnight Armor Piece",
      10
     ]
    ]
   },
   {
    "name": "Pinpoint the Pieces with Necrotic Scythe (random reward)",
    "ingredients": [
     [
      "DoomKnight Armor Piece",
      10
     ]
    ]
   },
   {
    "name": "Pinpoint the Pieces with Necrotic Broadsword (random reward)",
    "ingredients": [
     [
      "DoomKnight Armor Piece",
      10
     ]
    ]
   },
   {
    "name": "Pinpoint the Pieces with Necrotic Shade Blade (random reward)",
    "ingredients": [
     [
      "DoomKnight Armor Piece",
      10
     ]
    ]
   },
   {
    "name": "Pinpoint the Pieces with Necrotic Daggers (random reward)",
    "ingredients": [
     [
      "DoomKnight Armor Piece",
      10
     ]
    ]
   },
   {
    "name": "Gravelyn's Loyal Retainer (random reward)",
    "ingredients": [
     [
      "Defeat 1st Lord",
      1
     ],
     [
      "Defeat 2nd Lord",
      1
     ],
     [
      "Defeat 3rd Lord",
      1
     ],
     [
      "Defeat 4th Lord",
      1
     ],
     [
      "Defeat 5th Lord",
      1
     ],
     [
      "Defeat 6th Lord",
      1
     ],
     [
      "Defeat 7th Lord",
      1
     ],
     [
      "Defeat 8th Lord",
      1
     ],
     [
      "Defeat 9th Lord",
      1
     ],
     [
      "Defeat 10th Lord",
      1
     ]
    ]
   }
  ]
 }
];
const equipmentBatch4=[
 {
  "name": "Alchemist's Dual Repeaters",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    1
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ancient Wanderer's Armaments",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Apocryphal Destroyer's Daggers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Armscythes of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Berimbau + Baqueta",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Blazing Summer Zilla Floaties",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    7
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Blazing Zilla Purses",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    7
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Carotene Hull Breakers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaotic WarMage Dagger",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    13
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Cyber Samurai Katanas",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    7
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Daggers of the Forsaken",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    1
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Doom Dynamite",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Ancient Wanderer's Long Guns",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual ArachnoFury Blades",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Blades of Doomination",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    10
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Blades of the Forsaken",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Crystallis Kunai",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Devourer Claws",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    17
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Devourer Stingers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    17
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Doom Epic Flails",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    6
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Doom Fail-Flails",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    6
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Dread Captain Pistols (Merge)",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    12
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Fiend's BladeMaster Katanas",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Infernal Warlord Blades",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Intergalactic Revolvers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Kogane no Ha",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    6
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Mystic Sigil Blades",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Shadow's Aura Orb",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    10
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Siege Mauls",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Thronetaker's Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    17
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Frozen Fire Dagger",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    7
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Galactic Discs of Light",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Gilded Heartbreaker Daggers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    10
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Honorable Koi Ningyo Tachis",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Intergalactic Revolver + Kitten Gun",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Iridescent Party Flames (0 AC)",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    20
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Midnight Masquerade Polearm",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Mystic Sigil Daggers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Nebula Trident and Shield",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Nobles Cinquedea",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Personater's Daggers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Personater's Dual Swords",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Rabid Spring Rockstar's Blades",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sandsea Strider Crys Knives",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Solo Ship Captain's Cutlasses",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Spectrum Daggers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    3
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Stained Glass Faerie's Claymores",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Stained Glass Faerie's Scythes",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "TigerClaw Talons",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    18
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Underworld Dagger",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Underworld Dagger of Courage",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    5
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Underworld Mecha Ghoul's Rifles",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void Pirate's Dagger",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/doom-merge-2",
  "kind": "merge",
  "title": "Doom Merge (2) — /join doom",
  "ingredients": [
   [
    "Treasure Potion",
    15
   ]
  ],
  "gates": [
   "Choose the direct Treasure Potion exchange; confirm shop access"
  ],
  "note": "Direct exchange from Daggers (1) or (2); other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "1st Betrayal Blade of Nulgath (Sword)",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Kiss the Void — random reward",
  "ingredients": [],
  "gates": [
   "Complete Contract With the Abyss",
   "Own Tendurrr The Assistant",
   "Repeat Kiss the Void until this exact sword drops"
  ],
  "note": "80 Fragment of Chaos and 8 Broken Betrayal Blade per attempt, not guaranteed; fragments in /join blindingsnow and broken blades in /join evilwarnul. Do not confuse sword with pet.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Kiss the Void (one attempt)",
    "ingredients": [
     [
      "Fragment of Chaos",
      80
     ],
     [
      "Broken Betrayal Blade",
      8
     ]
    ]
   }
  ]
 },
 {
  "name": "1st Betrayal Blade of Nulgath Pet",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/bamboozle-s-quests",
  "kind": "quest-choice",
  "title": "The Assistant — random reward",
  "ingredients": [],
  "gates": [
   "Own Crag & Bamboozle",
   "Complete Dragonslayer Reward",
   "Membership required for the reward",
   "Repeat eligible quest until this exact pet drops"
  ],
  "note": "One source-confirmed random reward route, not guaranteed. Other quest versions may exist; not all independently checked.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Assistant — random reward (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "2nd Betrayal Blade of Nulgath (Sword)",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Kiss the Void — random reward",
  "ingredients": [],
  "gates": [
   "Complete Contract With the Abyss",
   "Own Tendurrr The Assistant",
   "Repeat Kiss the Void until this exact sword drops",
   "Membership required for the reward"
  ],
  "note": "80 Fragment of Chaos and 8 Broken Betrayal Blade per attempt, not guaranteed; fragments in /join blindingsnow and broken blades in /join evilwarnul. Do not confuse sword with pet.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Kiss the Void (one attempt)",
    "ingredients": [
     [
      "Fragment of Chaos",
      80
     ],
     [
      "Broken Betrayal Blade",
      8
     ]
    ]
   }
  ]
 },
 {
  "name": "2nd Betrayal Blade of Nulgath Pet",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/bamboozle-s-quests",
  "kind": "quest-choice",
  "title": "The Assistant — random reward",
  "ingredients": [],
  "gates": [
   "Own Crag & Bamboozle",
   "Complete Dragonslayer Reward",
   "Membership required for the reward",
   "Repeat eligible quest until this exact pet drops"
  ],
  "note": "One source-confirmed random reward route, not guaranteed. Other quest versions may exist; not all independently checked.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Assistant — random reward (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "3rd Betrayal Blade of Nulgath (Sword)",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Kiss the Void — random reward",
  "ingredients": [],
  "gates": [
   "Complete Contract With the Abyss",
   "Own Tendurrr The Assistant",
   "Repeat Kiss the Void until this exact sword drops",
   "Membership required for the reward"
  ],
  "note": "80 Fragment of Chaos and 8 Broken Betrayal Blade per attempt, not guaranteed; fragments in /join blindingsnow and broken blades in /join evilwarnul. Do not confuse sword with pet.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Kiss the Void (one attempt)",
    "ingredients": [
     [
      "Fragment of Chaos",
      80
     ],
     [
      "Broken Betrayal Blade",
      8
     ]
    ]
   }
  ]
 },
 {
  "name": "3rd Betrayal Blade of Nulgath Pet",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/bamboozle-s-quests",
  "kind": "quest-choice",
  "title": "The Assistant — random reward",
  "ingredients": [],
  "gates": [
   "Own Crag & Bamboozle",
   "Complete Dragonslayer Reward",
   "Membership required for the reward",
   "Repeat eligible quest until this exact pet drops"
  ],
  "note": "One source-confirmed random reward route, not guaranteed. Other quest versions may exist; not all independently checked.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Assistant — random reward (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "4th Betrayal Blade of Nulgath (Sword)",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Kiss the Void — random reward",
  "ingredients": [],
  "gates": [
   "Complete Contract With the Abyss",
   "Own Tendurrr The Assistant",
   "Repeat Kiss the Void until this exact sword drops"
  ],
  "note": "80 Fragment of Chaos and 8 Broken Betrayal Blade per attempt, not guaranteed; fragments in /join blindingsnow and broken blades in /join evilwarnul. Do not confuse sword with pet.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Kiss the Void (one attempt)",
    "ingredients": [
     [
      "Fragment of Chaos",
      80
     ],
     [
      "Broken Betrayal Blade",
      8
     ]
    ]
   }
  ]
 },
 {
  "name": "4th Betrayal Blade of Nulgath Pet",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/bamboozle-s-quests",
  "kind": "quest-choice",
  "title": "The Assistant — random reward",
  "ingredients": [],
  "gates": [
   "Own Crag & Bamboozle",
   "Complete Dragonslayer Reward",
   "Membership required for the reward",
   "Repeat eligible quest until this exact pet drops"
  ],
  "note": "One source-confirmed random reward route, not guaranteed. Other quest versions may exist; not all independently checked.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Assistant — random reward (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "5th Betrayal Blade of Nulgath (Sword)",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Kiss the Void — random reward",
  "ingredients": [],
  "gates": [
   "Complete Contract With the Abyss",
   "Own Tendurrr The Assistant",
   "Repeat Kiss the Void until this exact sword drops",
   "Membership required for the reward"
  ],
  "note": "80 Fragment of Chaos and 8 Broken Betrayal Blade per attempt, not guaranteed; fragments in /join blindingsnow and broken blades in /join evilwarnul. Do not confuse sword with pet.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Kiss the Void (one attempt)",
    "ingredients": [
     [
      "Fragment of Chaos",
      80
     ],
     [
      "Broken Betrayal Blade",
      8
     ]
    ]
   }
  ]
 },
 {
  "name": "5th Betrayal Blade of Nulgath Pet",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Nulgath's Roulette of Misfortune — random reward",
  "ingredients": [],
  "gates": [
   "Complete Contract With the Abyss",
   "Membership required for the reward",
   "Repeat eligible quest until this exact pet drops"
  ],
  "note": "One source-confirmed random reward route, not guaranteed. Other quest versions may exist; not all independently checked.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Nulgath's Roulette of Misfortune — random reward (one attempt)",
    "ingredients": [
     [
      "Mana Energy for Nulgath",
      1
     ],
     [
      "Charged Mana Energy for Nulgath",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "6th Betrayal Blade of Nulgath (Sword)",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Kiss the Void — random reward",
  "ingredients": [],
  "gates": [
   "Complete Contract With the Abyss",
   "Own Tendurrr The Assistant",
   "Repeat Kiss the Void until this exact sword drops",
   "Membership required for the reward"
  ],
  "note": "80 Fragment of Chaos and 8 Broken Betrayal Blade per attempt, not guaranteed; fragments in /join blindingsnow and broken blades in /join evilwarnul. Do not confuse sword with pet.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Kiss the Void (one attempt)",
    "ingredients": [
     [
      "Fragment of Chaos",
      80
     ],
     [
      "Broken Betrayal Blade",
      8
     ]
    ]
   }
  ]
 },
 {
  "name": "6th Betrayal Blade of Nulgath Pet",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Nulgath's Roulette of Misfortune — random reward",
  "ingredients": [],
  "gates": [
   "Complete Contract With the Abyss",
   "Membership required for the reward",
   "Repeat eligible quest until this exact pet drops"
  ],
  "note": "One source-confirmed random reward route, not guaranteed. Other quest versions may exist; not all independently checked.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Nulgath's Roulette of Misfortune — random reward (one attempt)",
    "ingredients": [
     [
      "Mana Energy for Nulgath",
      1
     ],
     [
      "Charged Mana Energy for Nulgath",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "7th Betrayal Blade of Nulgath (Sword)",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Kiss the Void — random reward",
  "ingredients": [],
  "gates": [
   "Complete Contract With the Abyss",
   "Own Tendurrr The Assistant",
   "Repeat Kiss the Void until this exact sword drops",
   "Membership required for the reward"
  ],
  "note": "80 Fragment of Chaos and 8 Broken Betrayal Blade per attempt, not guaranteed; fragments in /join blindingsnow and broken blades in /join evilwarnul. Do not confuse sword with pet.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Kiss the Void (one attempt)",
    "ingredients": [
     [
      "Fragment of Chaos",
      80
     ],
     [
      "Broken Betrayal Blade",
      8
     ]
    ]
   }
  ]
 },
 {
  "name": "7th Betrayal Blade of Nulgath Pet",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Nulgath's Roulette of Misfortune — random reward",
  "ingredients": [],
  "gates": [
   "Complete Contract With the Abyss",
   "Membership required for the reward",
   "Repeat eligible quest until this exact pet drops"
  ],
  "note": "One source-confirmed random reward route, not guaranteed. Other quest versions may exist; not all independently checked.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Nulgath's Roulette of Misfortune — random reward (one attempt)",
    "ingredients": [
     [
      "Mana Energy for Nulgath",
      1
     ],
     [
      "Charged Mana Energy for Nulgath",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "8th Betrayal Blade of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Kiss the Void — random reward",
  "ingredients": [],
  "gates": [
   "Complete Contract With the Abyss",
   "Own Tendurrr The Assistant",
   "Repeat Kiss the Void until this exact sword drops"
  ],
  "note": "80 Fragment of Chaos and 8 Broken Betrayal Blade per attempt, not guaranteed; fragments in /join blindingsnow and broken blades in /join evilwarnul. Do not confuse sword with pet.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Kiss the Void (one attempt)",
    "ingredients": [
     [
      "Fragment of Chaos",
      80
     ],
     [
      "Broken Betrayal Blade",
      8
     ]
    ]
   }
  ]
 },
 {
  "name": "8th Betrayal Blade of Nulgath Pet",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Nulgath's Roulette of Misfortune — random reward",
  "ingredients": [],
  "gates": [
   "Complete Contract With the Abyss",
   "Membership required for the reward",
   "Repeat eligible quest until this exact pet drops"
  ],
  "note": "One source-confirmed random reward route, not guaranteed. Other quest versions may exist; not all independently checked.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Nulgath's Roulette of Misfortune — random reward (one attempt)",
    "ingredients": [
     [
      "Mana Energy for Nulgath",
      1
     ],
     [
      "Charged Mana Energy for Nulgath",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Oblivion of Nulgath",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Oblivion of Nulgath as the reward",
   "Membership required for the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ungodly Reavers of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Ungodly Reavers of Nulgath as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Warlord of Nulgath",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Warlord of Nulgath as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Arcane of Nulgath",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Arcane of Nulgath as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dimensional Champion of Nulgath",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Dimensional Champion of Nulgath as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Crystal Phoenix Blade of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Crystal Phoenix Blade of Nulgath as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Overfiend Blade of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Overfiend Blade of Nulgath as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Battlefiend Blade of Nulgath",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Battlefiend Blade of Nulgath as the reward",
   "Membership required for the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Makai of Nulgath",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Dark Makai of Nulgath as the reward",
   "Membership required for the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Nulgath Armor",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Nulgath Armor as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Polish Hussar",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Polish Hussar as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Polish Hussar Helm",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Polish Hussar Helm as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Polish Hussar Spear",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Polish Hussar Spear as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Polish Hussar Wings",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Polish Hussar Wings as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void Cowboy",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Void Cowboy as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void Cowboy Hat",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Void Cowboy Hat as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void Cowboy Morph",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Void Cowboy Morph as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void Cowboy's Mask + Locks",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Void Cowboy's Mask + Locks as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void Cowboy's Pistol",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Void Cowboy's Pistol as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Void Cowboy Pistols",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Juggernaut Items of Nulgath",
  "ingredients": [
   [
    "Tainted Gem",
    50
   ],
   [
    "Dark Crystal Shard",
    50
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Totem of Nulgath",
    3
   ],
   [
    "Gem of Nulgath",
    20
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Reach level 30",
   "Complete Contract With the Abyss",
   "Have Unidentified 13: The Contract of Nulgath in inventory",
   "Choose Dual Void Cowboy Pistols as the reward"
  ],
  "note": "Direct turn-in for one chosen reward; not all rewards per completion. Access contract is not consumed. Alternative sources and full dependency chains not certified.",
  "checked": "2026-11-30"
 }
];
const equipmentBatch5=[
 {
  "name": "Trig Buster",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed",
   "Membership required for this reward"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Sharkbait's True Head",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Dragon Bone Hammer",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Small Hammer",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Rounded Stone Hammer",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Parasitic Hacker",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Star Dagger",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Bee Sting Dagger",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Ordinary Iron Wing Helm",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Bone Walking Cane",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "The Contract of Nulgath",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist. Wiki item page: Unidentified 13 (The Contract of Nulgath), https://aqwwiki.wikidot.com/the-contract-of-nulgath. The separate raw catalog row Unidentified 13 is not silently merged.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   },
   {
    "name": "Diamond Exchange (Crag & Bamboozle owner, Dragonslayer Reward completed; guaranteed)",
    "ingredients": [
     [
      "Diamond of Nulgath",
      15
     ],
     [
      "Dark Makai Sigil",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Worn Axe",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Emblem Mace",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Iron Plate Hammer",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Duck on a Stick",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Dark Cyclops Face",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Koi Fish in a Sphere",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed",
   "Membership required for this reward"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Dragonbone Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Dragonbone Axe",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Ordinary Cape",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Spinal Tap",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Mysterious Walking Cane",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Platinum Twin Blade",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Platinum Battle Shank",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Cruel Dagger Of Nulgath",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Primal Dagger Tooth",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Random Weapon of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Essence of Nulgath",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Diamond of Nulgath",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — alternative quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Wheel and Assistant rewards are random; repeat as needed"
  ],
  "note": "Listed per-attempt inputs only; exact catalog labels retained, no new inventory aliases. Additional routes may exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   },
   {
    "name": "Swindle's Return Policy (choose 70 Diamonds; also grants Receipt of Swindle)",
    "ingredients": [
     [
      "Trig Buster",
      1
     ],
     [
      "Parasitic Hacker",
      1
     ],
     [
      "Ordinary Iron Wing Helm",
      1
     ],
     [
      "Iron Plate Hammer",
      1
     ],
     [
      "Dragonbone Blade",
      1
     ],
     [
      "Dark Makai Rune",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Ddog's Sea Serpent Armor",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Supplies to spin The Wheel of Chance",
  "ingredients": [],
  "gates": [
   "Reach Level 10",
   "Repeat until the listed reward drops",
   "Membership required for this reward"
  ],
  "note": "Swindle's wheel lists this item as a random reward. Alternative routes not assumed. Check quest access in game.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Primal Dread Fang",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Supplies to spin The Wheel of Chance",
  "ingredients": [],
  "gates": [
   "Reach Level 10",
   "Repeat until the listed reward drops",
   "Membership required for this reward"
  ],
  "note": "Swindle's wheel lists this item as a random reward. Alternative routes not assumed. Check quest access in game.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Claw of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Supplies to spin The Wheel of Chance",
  "ingredients": [],
  "gates": [
   "Reach Level 10",
   "Repeat until the listed reward drops"
  ],
  "note": "Swindle's wheel lists this item as a random reward. Alternative routes not assumed. Check quest access in game.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "DuckStick2000",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Supplies to spin The Wheel of Chance",
  "ingredients": [],
  "gates": [
   "Reach Level 10",
   "Repeat until the listed reward drops"
  ],
  "note": "Swindle's wheel lists this item as a random reward. Alternative routes not assumed. Check quest access in game.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (Crag & Bamboozle owner; listed guaranteed reward)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "ArchFiend's Vampragon",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Supplies to spin The Wheel of Chance",
  "ingredients": [],
  "gates": [
   "Reach Level 10",
   "Repeat until the listed reward drops",
   "Membership required for this reward"
  ],
  "note": "Swindle's wheel lists this item as a random reward. Alternative routes not assumed. Check quest access in game.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Archfiend's Spikes",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Supplies to spin The Wheel of Chance",
  "ingredients": [],
  "gates": [
   "Reach Level 10",
   "Repeat until the listed reward drops"
  ],
  "note": "Swindle's wheel lists this item as a random reward. Alternative routes not assumed. Check quest access in game.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Wicked Edge Cape",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Supplies to spin The Wheel of Chance",
  "ingredients": [],
  "gates": [
   "Reach Level 10",
   "Repeat until the listed reward drops"
  ],
  "note": "Swindle's wheel lists this item as a random reward. Alternative routes not assumed. Check quest access in game.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Essence of the Hex Void",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "The Assistant",
  "ingredients": [],
  "gates": [
   "Repeat until the listed reward drops"
  ],
  "note": "Per-attempt price, not a guaranteed acquisition. Check quest access in game.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Essence of the Blood Void",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "The Assistant",
  "ingredients": [],
  "gates": [
   "Repeat until the listed reward drops"
  ],
  "note": "Per-attempt price, not a guaranteed acquisition. Check quest access in game.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Essence of the Void Fiend",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "The Assistant",
  "ingredients": [],
  "gates": [
   "Repeat until the listed reward drops"
  ],
  "note": "Per-attempt price, not a guaranteed acquisition. Check quest access in game.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Essence of the Shadow Void",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "The Assistant",
  "ingredients": [],
  "gates": [
   "Repeat until the listed reward drops"
  ],
  "note": "Per-attempt price, not a guaranteed acquisition. Check quest access in game.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Toxic Eye of the Void",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "The Assistant",
  "ingredients": [],
  "gates": [
   "Repeat until the listed reward drops"
  ],
  "note": "Per-attempt price, not a guaranteed acquisition. Check quest access in game.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Bag of Dirt",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle Bilk — guaranteed quest rewards",
  "ingredients": [],
  "gates": [
   "Choose an eligible quest"
  ],
  "note": "Wheel and Assistant each list one Bag of Dirt as a guaranteed reward. Other routes exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Supplies to spin The Wheel of Chance (level 10; one attempt)",
    "ingredients": [
     [
      "Relic of Chaos",
      1
     ]
    ]
   },
   {
    "name": "The Assistant (one attempt)",
    "ingredients": [
     [
      "War-Torn Memorabilia",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Receipt of Swindle",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/swindle-bilk-s-quests",
  "kind": "quest-choice",
  "title": "Swindle's Return Policy / Bonus Deal",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Return Policy and Bonus Deal list three receipts per completion; Bonus Deal requires Swindle Bilk's To Go Hut.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Swindle's Return Policy (3 receipts)",
    "ingredients": [
     [
      "Trig Buster",
      1
     ],
     [
      "Parasitic Hacker",
      1
     ],
     [
      "Ordinary Iron Wing Helm",
      1
     ],
     [
      "Iron Plate Hammer",
      1
     ],
     [
      "Dragonbone Blade",
      1
     ],
     [
      "Dark Makai Rune",
      1
     ]
    ]
   },
   {
    "name": "Swindle's Bonus Deal (3 receipts; own To Go Hut)",
    "ingredients": [
     [
      "Worn Axe",
      1
     ],
     [
      "Emblem Mace",
      1
     ],
     [
      "Duck on a Stick",
      1
     ],
     [
      "Dark Cyclops Face",
      1
     ],
     [
      "Cruel Dagger Of Nulgath",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Relic of Chaos",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/bamboozle-s-quests",
  "kind": "quest-choice",
  "title": "Bamboozle vs Drudgen — one listed route",
  "ingredients": [],
  "gates": [
   "For this route: own Crag & Bamboozle",
   "For this route: complete Dragonslayer Reward",
   "Choose this quest or obtain the relic from other sources"
  ],
  "note": "This quest guarantees one Relic of Chaos. It is not a mandatory paid-pet route.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Bamboozle vs Drudgen",
    "ingredients": [
     [
      "Tainted Core",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Twin Blade of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/bamboozle-s-quests",
  "kind": "quest",
  "title": "Voucher Item: Twin Blade of Nulgath",
  "ingredients": [
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Own Crag & Bamboozle",
   "Complete Dragonslayer Reward",
   "Reach Level 30",
   "Have Rank 10 Warrior (Class) in inventory"
  ],
  "note": "One source-confirmed route; other NPC versions may exist.",
  "checked": "2026-11-30"
 },
 {
  "name": "Totem of Nulgath",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/bamboozle-s-quests",
  "kind": "quest-choice",
  "title": "The Refreshing Deal — one listed route",
  "ingredients": [],
  "gates": [
   "For this route: own Crag & Bamboozle",
   "For this route: complete Dragonslayer Reward",
   "For this route: have Purified Claymore of Destiny in inventory",
   "Choose Totem of Nulgath"
  ],
  "note": "Three Totems per turn-in. Other acquisition routes exist; no mandatory paid-pet route.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Refreshing Deal (3 Totems)",
    "ingredients": [
     [
      "Dragon Bone Hammer",
      1
     ],
     [
      "Bag of Dirt",
      30
     ],
     [
      "Blood Gem of the Archfiend",
      2
     ]
    ]
   }
  ]
 },
 {
  "name": "GrandMaster Helm",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Flamefang Medals",
    "ingredients": [
     [
      "Flamefang Medal",
      3
     ]
    ]
   },
   {
    "name": "Mega Flamefang Medals",
    "ingredients": [
     [
      "Mega Flamefang Medal",
      1
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "GrandMaster Glowing Helm",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Flamefang Medals",
    "ingredients": [
     [
      "Flamefang Medal",
      3
     ]
    ]
   },
   {
    "name": "Mega Flamefang Medals",
    "ingredients": [
     [
      "Mega Flamefang Medal",
      1
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Dragonlord GrandMaster Cape",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Flamefang Medals",
    "ingredients": [
     [
      "Flamefang Medal",
      3
     ]
    ]
   },
   {
    "name": "Mega Flamefang Medals",
    "ingredients": [
     [
      "Mega Flamefang Medal",
      1
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "GrandMaster Hip Katana",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Flamefang Medals",
    "ingredients": [
     [
      "Flamefang Medal",
      3
     ]
    ]
   },
   {
    "name": "Mega Flamefang Medals",
    "ingredients": [
     [
      "Mega Flamefang Medal",
      1
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "GrandMaster Plume",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "SoulSucking Enemy (complete one medal quest)",
    "ingredients": [
     [
      "SoulWyvern Captured",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "GrandMaster Glowing Plume",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "SoulSucking Enemy (complete one medal quest)",
    "ingredients": [
     [
      "SoulWyvern Captured",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "GrandMaster Enchanted Sword",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "SoulSucking Enemy (complete one medal quest)",
    "ingredients": [
     [
      "SoulWyvern Captured",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "GrandMaster Enchanted Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "SoulSucking Enemy (complete one medal quest)",
    "ingredients": [
     [
      "SoulWyvern Captured",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "DragonLord Grandmaster",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Dragon Summoner (complete SoulSucking Enemy)",
    "ingredients": [
     [
      "Dragon Claw",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "GrandMaster Back Blade",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Dragon Summoner (complete SoulSucking Enemy)",
    "ingredients": [
     [
      "Dragon Claw",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "GrandMaster Hip Blade",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Dragon Summoner (complete SoulSucking Enemy)",
    "ingredients": [
     [
      "Dragon Claw",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "GrandMaster Enchanted Axe",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Dragon Summoner (complete SoulSucking Enemy)",
    "ingredients": [
     [
      "Dragon Claw",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "GrandMaster Enchanted Bow",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Dragon Summoner (complete SoulSucking Enemy)",
    "ingredients": [
     [
      "Dragon Claw",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "GrandMaster Enchanted Katana",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Dragon Summoner (complete SoulSucking Enemy)",
    "ingredients": [
     [
      "Dragon Claw",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "GrandMaster Enchanted Spear",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Galanoth — Vasalkar Lair - Defend (2)",
  "ingredients": [],
  "gates": [
   "Choose a quest that lists the item",
   "Complete preceding quests as required",
   "Repeat until the item drops"
  ],
  "note": "All listed acquisition quests are random rewards. The final quest includes the entire GrandMaster set; costs per attempt, not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Dragon Summoner (complete SoulSucking Enemy)",
    "ingredients": [
     [
      "Dragon Claw",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (one attempt; complete The Dragon Summoner)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Combat Soulreaper of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Combat Style: Soulreaper of Nulgath",
  "ingredients": [
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Soulreaper of Nulgath",
    1
   ],
   [
    "Tainted Gem",
    3
   ],
   [
    "Dark Crystal Shard",
    3
   ],
   [
    "Diamond of Nulgath",
    1
   ],
   [
    "Skull Warrior Rune",
    1
   ]
  ],
  "gates": [
   "Complete Contract With the Abyss",
   "Membership required"
  ],
  "note": "The Contract of Nulgath is listed under Items Required for this quest (unlike Juggernaut); use the linked catalog label, not the separate raw catalog entry Unidentified 13; inventory identity not certified. Direct turn-in only.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Manslayer of Taro",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Combat Style: Taro's Manslayer",
  "ingredients": [
   [
    "Taro's Manslayer",
    1
   ],
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Tainted Gem",
    13
   ],
   [
    "Dark Crystal Shard",
    13
   ],
   [
    "Diamond of Nulgath",
    7
   ],
   [
    "Voucher of Nulgath",
    1
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "Complete Contract With the Abyss",
   "Membership required"
  ],
  "note": "The Contract of Nulgath is listed under Items Required for this quest (unlike Juggernaut); use the linked catalog label, not the separate raw catalog entry Unidentified 13; inventory identity not certified. Direct turn-in only.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Champion Blade of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Combat Style: Champion Blade",
  "ingredients": [
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Tainted Gem",
    13
   ],
   [
    "Dark Crystal Shard",
    13
   ],
   [
    "Diamond of Nulgath",
    7
   ],
   [
    "Champion Blade of Nulgath",
    1
   ],
   [
    "Voucher of Nulgath",
    1
   ],
   [
    "Undead Bruiser Sigil",
    1
   ]
  ],
  "gates": [
   "Complete Contract With the Abyss",
   "Membership required"
  ],
  "note": "The Contract of Nulgath is listed under Items Required for this quest (unlike Juggernaut); use the linked catalog label, not the separate raw catalog entry Unidentified 13; inventory identity not certified. Direct turn-in only.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Dragonbone Axe of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Combat Style: Dragonbone Axe",
  "ingredients": [
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Tainted Gem",
    13
   ],
   [
    "Dark Crystal Shard",
    13
   ],
   [
    "Diamond of Nulgath",
    7
   ],
   [
    "Dragonbone Axe",
    1
   ],
   [
    "Tainted Rune of Evil",
    1
   ]
  ],
  "gates": [
   "Complete Contract With the Abyss"
  ],
  "note": "The Contract of Nulgath is listed under Items Required for this quest (unlike Juggernaut); use the linked catalog label, not the separate raw catalog entry Unidentified 13; inventory identity not certified. Direct turn-in only.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Tainted Claymore of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Combat Style: Tainted Claymore",
  "ingredients": [
   [
    "Tainted Claymore",
    1
   ],
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Tainted Gem",
    13
   ],
   [
    "Dark Crystal Shard",
    13
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Undead Bruiser Sigil",
    1
   ]
  ],
  "gates": [
   "Complete Contract With the Abyss"
  ],
  "note": "The Contract of Nulgath is listed under Items Required for this quest (unlike Juggernaut); use the linked catalog label, not the separate raw catalog entry Unidentified 13; inventory identity not certified. Direct turn-in only.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Purified Claymore of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Combat Style: Purified Claymore of Destiny",
  "ingredients": [
   [
    "Purified Claymore of Destiny",
    1
   ],
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Tainted Gem",
    13
   ],
   [
    "Dark Crystal Shard",
    13
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Dark Makai Rune",
    1
   ]
  ],
  "gates": [
   "Complete Contract With the Abyss"
  ],
  "note": "The Contract of Nulgath is listed under Items Required for this quest (unlike Juggernaut); use the linked catalog label, not the separate raw catalog entry Unidentified 13; inventory identity not certified. Direct turn-in only.",
  "checked": "2026-11-30"
 },
 {
  "name": "CyberFiend Face",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Toxic CyberFiend Quest / Legendary Toxic CyberFiend Quest",
  "ingredients": [
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Diamond of Nulgath",
    10
   ],
   [
    "Totem of Nulgath",
    1
   ],
   [
    "Gem of Nulgath",
    3
   ],
   [
    "Blade Master Rune",
    1
   ]
  ],
  "gates": [
   "Complete Contract With the Abyss",
   "Have CyberFiend (AC) OR CyberFiend (Legend) in inventory",
   "Choose CyberFiend Face as the reward"
  ],
  "note": "Both quests list the same ingredients; select one reward.",
  "checked": "2026-11-30"
 },
 {
  "name": "Cyberfiend Cloak",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Toxic CyberFiend Quest / Legendary Toxic CyberFiend Quest",
  "ingredients": [
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Diamond of Nulgath",
    10
   ],
   [
    "Totem of Nulgath",
    1
   ],
   [
    "Gem of Nulgath",
    3
   ],
   [
    "Blade Master Rune",
    1
   ]
  ],
  "gates": [
   "Complete Contract With the Abyss",
   "Have CyberFiend (AC) OR CyberFiend (Legend) in inventory",
   "Choose Cyberfiend Cloak as the reward"
  ],
  "note": "Both quests list the same ingredients; select one reward.",
  "checked": "2026-11-30"
 },
 {
  "name": "Cyber Talons",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Toxic CyberFiend Quest / Legendary Toxic CyberFiend Quest",
  "ingredients": [
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Diamond of Nulgath",
    10
   ],
   [
    "Totem of Nulgath",
    1
   ],
   [
    "Gem of Nulgath",
    3
   ],
   [
    "Blade Master Rune",
    1
   ]
  ],
  "gates": [
   "Complete Contract With the Abyss",
   "Have CyberFiend (AC) OR CyberFiend (Legend) in inventory",
   "Choose Cyber Talons as the reward"
  ],
  "note": "Both quests list the same ingredients; select one reward.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Dual Manslayer of Taro",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "legacy",
  "title": "Combat Style: Taro's Manslayer — rare reward",
  "ingredients": [],
  "gates": [
   "Rare historical reward; check eligibility before farming"
  ],
  "note": "Listed rare variant; no claim of current availability. Do not assume the obtainable Dual Manslayer reward grants the rare version.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Historical listed quest turn-in",
    "ingredients": [
     [
      "Taro's Manslayer",
      1
     ],
     [
      "The Contract of Nulgath",
      1
     ],
     [
      "Tainted Gem",
      13
     ],
     [
      "Dark Crystal Shard",
      13
     ],
     [
      "Diamond of Nulgath",
      7
     ],
     [
      "Voucher of Nulgath",
      1
     ],
     [
      "Undead Bruiser Rune",
      1
     ]
    ]
   }
  ]
 }
];
const equipmentBatch6=[
 {
  "name": "Apprentice of the Light",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/noxus-quests",
  "kind": "quest-choice",
  "title": "Lightguard War — Noxus",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Lightguard Medals",
    "ingredients": [
     [
      "Lightguard Medals",
      5
     ]
    ]
   },
   {
    "name": "Mega Lightguard Medals",
    "ingredients": [
     [
      "Mega Lightguard Medals",
      3
     ]
    ]
   },
   {
    "name": "Bone Marrow",
    "ingredients": [
     [
      "Bone Marrow",
      3
     ]
    ]
   },
   {
    "name": "Ooze it up",
    "ingredients": [
     [
      "Arcane Ooze",
      5
     ]
    ]
   },
   {
    "name": "Seize the Seige (Engine) — after Bone Marrow or Ooze it up; screen 6",
    "ingredients": [
     [
      "Lightguard Siege Engine Battled",
      1
     ]
    ]
   },
   {
    "name": "Darken the Light — after preceding quest",
    "ingredients": [
     [
      "Extinguish the Light",
      5
     ]
    ]
   },
   {
    "name": "Get the Powder — after preceding quest",
    "ingredients": [
     [
      "Gunpowder",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Apprentice of the Light Hair",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/noxus-quests",
  "kind": "quest-choice",
  "title": "Lightguard War — Noxus",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Lightguard Medals",
    "ingredients": [
     [
      "Lightguard Medals",
      5
     ]
    ]
   },
   {
    "name": "Mega Lightguard Medals",
    "ingredients": [
     [
      "Mega Lightguard Medals",
      3
     ]
    ]
   },
   {
    "name": "Bone Marrow",
    "ingredients": [
     [
      "Bone Marrow",
      3
     ]
    ]
   },
   {
    "name": "Ooze it up",
    "ingredients": [
     [
      "Arcane Ooze",
      5
     ]
    ]
   },
   {
    "name": "Seize the Seige (Engine) — after Bone Marrow or Ooze it up; screen 6",
    "ingredients": [
     [
      "Lightguard Siege Engine Battled",
      1
     ]
    ]
   },
   {
    "name": "Darken the Light — after preceding quest",
    "ingredients": [
     [
      "Extinguish the Light",
      5
     ]
    ]
   },
   {
    "name": "Get the Powder — after preceding quest",
    "ingredients": [
     [
      "Gunpowder",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Apprentice of the Light Locks",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/noxus-quests",
  "kind": "quest-choice",
  "title": "Lightguard War — Noxus",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Lightguard Medals",
    "ingredients": [
     [
      "Lightguard Medals",
      5
     ]
    ]
   },
   {
    "name": "Mega Lightguard Medals",
    "ingredients": [
     [
      "Mega Lightguard Medals",
      3
     ]
    ]
   },
   {
    "name": "Bone Marrow",
    "ingredients": [
     [
      "Bone Marrow",
      3
     ]
    ]
   },
   {
    "name": "Ooze it up",
    "ingredients": [
     [
      "Arcane Ooze",
      5
     ]
    ]
   },
   {
    "name": "Seize the Seige (Engine) — after Bone Marrow or Ooze it up; screen 6",
    "ingredients": [
     [
      "Lightguard Siege Engine Battled",
      1
     ]
    ]
   },
   {
    "name": "Darken the Light — after preceding quest",
    "ingredients": [
     [
      "Extinguish the Light",
      5
     ]
    ]
   },
   {
    "name": "Get the Powder — after preceding quest",
    "ingredients": [
     [
      "Gunpowder",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Citadel's Light Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/noxus-quests",
  "kind": "quest-choice",
  "title": "Lightguard War — Noxus",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Lightguard Medals",
    "ingredients": [
     [
      "Lightguard Medals",
      5
     ]
    ]
   },
   {
    "name": "Mega Lightguard Medals",
    "ingredients": [
     [
      "Mega Lightguard Medals",
      3
     ]
    ]
   },
   {
    "name": "Bone Marrow",
    "ingredients": [
     [
      "Bone Marrow",
      3
     ]
    ]
   },
   {
    "name": "Ooze it up",
    "ingredients": [
     [
      "Arcane Ooze",
      5
     ]
    ]
   },
   {
    "name": "Seize the Seige (Engine) — after Bone Marrow or Ooze it up; screen 6",
    "ingredients": [
     [
      "Lightguard Siege Engine Battled",
      1
     ]
    ]
   },
   {
    "name": "Darken the Light — after preceding quest",
    "ingredients": [
     [
      "Extinguish the Light",
      5
     ]
    ]
   },
   {
    "name": "Get the Powder — after preceding quest",
    "ingredients": [
     [
      "Gunpowder",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Furred Ruff of the Light",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/noxus-quests",
  "kind": "quest-choice",
  "title": "Lightguard War — Noxus",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Lightguard Medals",
    "ingredients": [
     [
      "Lightguard Medals",
      5
     ]
    ]
   },
   {
    "name": "Mega Lightguard Medals",
    "ingredients": [
     [
      "Mega Lightguard Medals",
      3
     ]
    ]
   },
   {
    "name": "Bone Marrow",
    "ingredients": [
     [
      "Bone Marrow",
      3
     ]
    ]
   },
   {
    "name": "Ooze it up",
    "ingredients": [
     [
      "Arcane Ooze",
      5
     ]
    ]
   },
   {
    "name": "Seize the Seige (Engine) — after Bone Marrow or Ooze it up; screen 6",
    "ingredients": [
     [
      "Lightguard Siege Engine Battled",
      1
     ]
    ]
   },
   {
    "name": "Darken the Light — after preceding quest",
    "ingredients": [
     [
      "Extinguish the Light",
      5
     ]
    ]
   },
   {
    "name": "Get the Powder — after preceding quest",
    "ingredients": [
     [
      "Gunpowder",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Medal of Light",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/noxus-quests",
  "kind": "quest-choice",
  "title": "Lightguard War — Noxus",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Lightguard Medals",
    "ingredients": [
     [
      "Lightguard Medals",
      5
     ]
    ]
   },
   {
    "name": "Mega Lightguard Medals",
    "ingredients": [
     [
      "Mega Lightguard Medals",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Medal of Honor",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/noxus-quests",
  "kind": "quest-choice",
  "title": "Lightguard War — Noxus",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Bone Marrow",
    "ingredients": [
     [
      "Bone Marrow",
      3
     ]
    ]
   },
   {
    "name": "Ooze it up",
    "ingredients": [
     [
      "Arcane Ooze",
      5
     ]
    ]
   },
   {
    "name": "Seize the Seige (Engine) — after Bone Marrow or Ooze it up; screen 6",
    "ingredients": [
     [
      "Lightguard Siege Engine Battled",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Medal of Justice",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/noxus-quests",
  "kind": "quest-choice",
  "title": "Lightguard War — Noxus",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Darken the Light — after preceding quest",
    "ingredients": [
     [
      "Extinguish the Light",
      5
     ]
    ]
   },
   {
    "name": "Get the Powder — after preceding quest",
    "ingredients": [
     [
      "Gunpowder",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Noxus' Favor",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/noxus-quests",
  "kind": "quest-choice",
  "title": "Lich War — Noxus",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "One route is random; the other lists a guaranteed Favor. Verify war access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Noxus War Medal — random reward",
    "ingredients": [
     [
      "Noxus War Medal",
      5
     ]
    ]
   },
   {
    "name": "Mega Noxus War Medal — guaranteed 1; complete Noxus War Medal or Grimskull War Medal",
    "ingredients": [
     [
      "Mega Noxus War Medal",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Juggernaut Armblade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Shadow Medals: Defend the Village!",
    "ingredients": [
     [
      "Shadow Medal",
      5
     ]
    ]
   },
   {
    "name": "Seed Spitter Oil — after preceding quest",
    "ingredients": [
     [
      "Seed Spitter Oil",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Juggernaut Axe",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Shadow Medals: Defend the Village!",
    "ingredients": [
     [
      "Shadow Medal",
      5
     ]
    ]
   },
   {
    "name": "Seed Spitter Oil — after preceding quest",
    "ingredients": [
     [
      "Seed Spitter Oil",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Juggernaut Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Shadow Medals: Defend the Village!",
    "ingredients": [
     [
      "Shadow Medal",
      5
     ]
    ]
   },
   {
    "name": "Seed Spitter Oil — after preceding quest",
    "ingredients": [
     [
      "Seed Spitter Oil",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Juggernaut Poleaxe",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Shadow Medals: Defend the Village!",
    "ingredients": [
     [
      "Shadow Medal",
      5
     ]
    ]
   },
   {
    "name": "Seed Spitter Oil — after preceding quest",
    "ingredients": [
     [
      "Seed Spitter Oil",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Juggernaut Spear",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Shadow Medals: Defend the Village!",
    "ingredients": [
     [
      "Shadow Medal",
      5
     ]
    ]
   },
   {
    "name": "Seed Spitter Oil — after preceding quest",
    "ingredients": [
     [
      "Seed Spitter Oil",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Juggernaut Cloak",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Mega Shadow Medals — after preceding quest",
    "ingredients": [
     [
      "Mega Shadow Medal",
      3
     ]
    ]
   },
   {
    "name": "Shadow Samples — after preceding quest",
    "ingredients": [
     [
      "Shadow Samples",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Juggernaut Long Cloak",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Mega Shadow Medals — after preceding quest",
    "ingredients": [
     [
      "Mega Shadow Medal",
      3
     ]
    ]
   },
   {
    "name": "Shadow Samples — after preceding quest",
    "ingredients": [
     [
      "Shadow Samples",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Juggernaut Helm",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Mega Shadow Medals — after preceding quest",
    "ingredients": [
     [
      "Mega Shadow Medal",
      3
     ]
    ]
   },
   {
    "name": "Shadow Samples — after preceding quest",
    "ingredients": [
     [
      "Shadow Samples",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Juggernaut Horned Helm",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Mega Shadow Medals — after preceding quest",
    "ingredients": [
     [
      "Mega Shadow Medal",
      3
     ]
    ]
   },
   {
    "name": "Shadow Samples — after preceding quest",
    "ingredients": [
     [
      "Shadow Samples",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Juggernaut Horned Morph",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Mega Shadow Medals — after preceding quest",
    "ingredients": [
     [
      "Mega Shadow Medal",
      3
     ]
    ]
   },
   {
    "name": "Shadow Samples — after preceding quest",
    "ingredients": [
     [
      "Shadow Samples",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Juggernaut Morph",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Mega Shadow Medals — after preceding quest",
    "ingredients": [
     [
      "Mega Shadow Medal",
      3
     ]
    ]
   },
   {
    "name": "Shadow Samples — after preceding quest",
    "ingredients": [
     [
      "Shadow Samples",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Juggernaut",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Shadow Medals: Fight Them Back! — after preceding quest",
    "ingredients": [
     [
      "Shadow Medal",
      5
     ]
    ]
   },
   {
    "name": "Interrogation — after preceding quest",
    "ingredients": [
     [
      "Useful Clue",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Scout (Armor)",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Shadow Medals: Fight Them Back! — after preceding quest",
    "ingredients": [
     [
      "Shadow Medal",
      5
     ]
    ]
   },
   {
    "name": "Interrogation — after preceding quest",
    "ingredients": [
     [
      "Useful Clue",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadowflame Warrior (Armor) (1)",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow War — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Shadow Medals: Fight Them Back! — after preceding quest",
    "ingredients": [
     [
      "Shadow Medal",
      5
     ]
    ]
   },
   {
    "name": "Interrogation — after preceding quest",
    "ingredients": [
     [
      "Useful Clue",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "A Whisper",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadow Hunt war medal quests",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Shadow Hunt Medal — random reward",
    "ingredients": [
     [
      "Shadow Hunt Medal",
      5
     ]
    ]
   },
   {
    "name": "Mega Shadow Hunt Medal — random reward",
    "ingredients": [
     [
      "Mega Shadow Hunt Medal",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Evil Defender Badge",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Grim Attack — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Seasonal; verify availability"
  ],
  "note": "Guaranteed quantities per eligible completion, not a character-page achievement.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Empress' New Robes (3 badges)",
    "ingredients": [
     [
      "Cape Material",
      9
     ]
    ]
   },
   {
    "name": "Show Of Strength (member; 5 badges)",
    "ingredients": [
     [
      "Fear's Tears",
      7
     ]
    ]
   }
  ]
 },
 {
  "name": "Gravelyn's Blessing",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Throne of Darkness Hub — Gravelyn",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Level 45",
   "Complete Mysterious Dungeon quests",
   "Evil Rank 10"
  ],
  "note": "Existing weapon or armor is a possession requirement, not a consumed ingredient. Each listed route rewards one Blessing.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "A Loyal Servant: Necrotic Sword of Doom — own NSoD",
    "ingredients": []
   },
   {
    "name": "A Loyal Servant: Sepulchure's DoomKnight — own SDKA",
    "ingredients": []
   },
   {
    "name": "Let Darkness Enter your Heart",
    "ingredients": [
     [
      "Essence of the Doomlord",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadow Shield",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest-choice",
  "title": "Shadowfall daily quests",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Level 50",
   "Daily limit"
  ],
  "note": "Guaranteed output per daily quest; other sources not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "ShadowScythe Class Daily (2 shields)",
    "ingredients": [
     [
      "Broken Blade",
      1
     ]
    ]
   },
   {
    "name": "ShadowScythe Quest Legend (member; 4 shields)",
    "ingredients": [
     [
      "Broken Blade",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Northpointe Key VI",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/gravelyn-s-quests",
  "kind": "quest",
  "title": "A Taste of their Own Poison",
  "ingredients": [
   [
    "Northpointe Key V",
    1
   ],
   [
    "Intimidation Orb",
    10
   ]
  ],
  "gates": [
   "Seasonal Grim Attack; verify availability",
   "Own Northpointe Key V"
  ],
  "note": "Previous key also explicitly listed as a turn-in.",
  "checked": "2026-11-30"
 },
 {
  "name": "Curve Bladed Polearm",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest",
  "title": "Curve Bladed Polearm",
  "ingredients": [
   [
    "Defender Prize",
    1
   ]
  ],
  "gates": [
   "Verify war-event availability"
  ],
  "note": "Listed Artix exchange; other reward sources are not excluded.",
  "checked": "2026-11-30"
 },
 {
  "name": "Infantry Pole Axe",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest",
  "title": "Infantry Pole Axe",
  "ingredients": [
   [
    "Defender Prize",
    1
   ]
  ],
  "gates": [
   "Verify war-event availability"
  ],
  "note": "Listed Artix exchange; other reward sources are not excluded.",
  "checked": "2026-11-30"
 },
 {
  "name": "Infantry Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest",
  "title": "Infantry Blade",
  "ingredients": [
   [
    "Defender Prize",
    1
   ]
  ],
  "gates": [
   "Verify war-event availability"
  ],
  "note": "Listed Artix exchange; other reward sources are not excluded.",
  "checked": "2026-11-30"
 },
 {
  "name": "Pactagonal Armet",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest",
  "title": "Pactagonal Armet",
  "ingredients": [
   [
    "Defender Prize",
    1
   ]
  ],
  "gates": [
   "Verify war-event availability"
  ],
  "note": "Listed Artix exchange; other reward sources are not excluded.",
  "checked": "2026-11-30"
 },
 {
  "name": "Defender's Winged Armet",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest",
  "title": "Defender's Winged Armet",
  "ingredients": [
   [
    "Defender Prize",
    1
   ]
  ],
  "gates": [
   "Verify war-event availability",
   "Membership required"
  ],
  "note": "Listed Artix exchange; other reward sources are not excluded.",
  "checked": "2026-11-30"
 },
 {
  "name": "Pactagonal Defender's Crested Armet",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest",
  "title": "Pactagonal Defender's Crested Armet",
  "ingredients": [
   [
    "Defender Prize",
    1
   ]
  ],
  "gates": [
   "Verify war-event availability"
  ],
  "note": "Listed Artix exchange; other reward sources are not excluded.",
  "checked": "2026-11-30"
 },
 {
  "name": "A Salt",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest-choice",
  "title": "Pal 9001 — Artix",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Rare reward; current availability not established"
  ],
  "note": "Historical random rewards; do not assume obtainable now.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "War Medal Turn In (historical)",
    "ingredients": [
     [
      "Groan",
      5
     ]
    ]
   },
   {
    "name": "Mega War Medal Turn In (historical)",
    "ingredients": [
     [
      "MEGA GROAN",
      3
     ]
    ]
   },
   {
    "name": "Query the Oracle (historical)",
    "ingredients": [
     [
      "Query Answered",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "A Salt and Battery Daggers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest-choice",
  "title": "Pal 9001 — Artix",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Rare reward; current availability not established"
  ],
  "note": "Historical random rewards; do not assume obtainable now.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "War Medal Turn In (historical)",
    "ingredients": [
     [
      "Groan",
      5
     ]
    ]
   },
   {
    "name": "Mega War Medal Turn In (historical)",
    "ingredients": [
     [
      "MEGA GROAN",
      3
     ]
    ]
   },
   {
    "name": "Query the Oracle (historical)",
    "ingredients": [
     [
      "Query Answered",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Catmera",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest-choice",
  "title": "Pal 9001 — Artix",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Rare reward; current availability not established"
  ],
  "note": "Historical random rewards; do not assume obtainable now.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "War Medal Turn In (historical)",
    "ingredients": [
     [
      "Groan",
      5
     ]
    ]
   },
   {
    "name": "Mega War Medal Turn In (historical)",
    "ingredients": [
     [
      "MEGA GROAN",
      3
     ]
    ]
   },
   {
    "name": "Query the Oracle (historical)",
    "ingredients": [
     [
      "Query Answered",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Catmera Battlepet",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest-choice",
  "title": "Pal 9001 — Artix",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Rare reward; current availability not established",
   "Membership required"
  ],
  "note": "Historical random rewards; do not assume obtainable now.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "War Medal Turn In (historical)",
    "ingredients": [
     [
      "Groan",
      5
     ]
    ]
   },
   {
    "name": "Mega War Medal Turn In (historical)",
    "ingredients": [
     [
      "MEGA GROAN",
      3
     ]
    ]
   },
   {
    "name": "Query the Oracle (historical)",
    "ingredients": [
     [
      "Query Answered",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Disarmed Daggers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest-choice",
  "title": "Pal 9001 — Artix",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Rare reward; current availability not established"
  ],
  "note": "Historical random rewards; do not assume obtainable now.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "War Medal Turn In (historical)",
    "ingredients": [
     [
      "Groan",
      5
     ]
    ]
   },
   {
    "name": "Mega War Medal Turn In (historical)",
    "ingredients": [
     [
      "MEGA GROAN",
      3
     ]
    ]
   },
   {
    "name": "Query the Oracle (historical)",
    "ingredients": [
     [
      "Query Answered",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Doge the Bounty Hunter Helm",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest-choice",
  "title": "Pal 9001 — Artix",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Rare reward; current availability not established"
  ],
  "note": "Historical random rewards; do not assume obtainable now.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "War Medal Turn In (historical)",
    "ingredients": [
     [
      "Groan",
      5
     ]
    ]
   },
   {
    "name": "Mega War Medal Turn In (historical)",
    "ingredients": [
     [
      "MEGA GROAN",
      3
     ]
    ]
   },
   {
    "name": "Query the Oracle (historical)",
    "ingredients": [
     [
      "Query Answered",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Rusty is a Lyin' Pet",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest-choice",
  "title": "Pal 9001 — Artix",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Rare reward; current availability not established",
   "Membership required"
  ],
  "note": "Historical random rewards; do not assume obtainable now.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "War Medal Turn In (historical)",
    "ingredients": [
     [
      "Groan",
      5
     ]
    ]
   },
   {
    "name": "Mega War Medal Turn In (historical)",
    "ingredients": [
     [
      "MEGA GROAN",
      3
     ]
    ]
   },
   {
    "name": "Query the Oracle (historical)",
    "ingredients": [
     [
      "Query Answered",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Chunin Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest-choice",
  "title": "EbilCorp event — historical exchanges",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Rare event quests; verify availability"
  ],
  "note": "Listed historical turn-ins and reward quantities.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Ebil Fragments (1 token)",
    "ingredients": [
     [
      "Ebil Fragments",
      1
     ]
    ]
   },
   {
    "name": "Ebil Chunks (member; 2 tokens)",
    "ingredients": [
     [
      "Ebil Chunks",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Dragon Crystal",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest-choice",
  "title": "Artix — training quests",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "One guaranteed variable-yield route and one random route; other sources not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Energy Bean collection (1 or 2 crystals)",
    "ingredients": [
     [
      "Energy Bean",
      3
     ],
     [
      "Wild Energy Bean",
      4
     ]
    ]
   },
   {
    "name": "Perfect Beiza (random 1, 2, 5 or 10 crystals)",
    "ingredients": [
     [
      "Perfect Beiza Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Doge the Evil",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest",
  "title": "Legion Daimyo",
  "ingredients": [
   [
    "Souls of the Destroyed",
    15
   ],
   [
    "Shadow Essence",
    4
   ],
   [
    "Black Metal Armor",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Same current Artix quest also rewards Legion Daimyo Armor.",
  "checked": "2026-11-30"
 },
 {
  "name": "Blinding Aura",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest-choice",
  "title": "Finding Fragments with ...",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Complete Ultimate Weapon Kit Construction"
  ],
  "note": "Scythe route guarantees an Aura; other five listed routes are random. Weapon ownership is a gate, not a turn-in.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Finding Fragments with Blinding Blade of Destiny — own corresponding weapon; random",
    "ingredients": [
     [
      "Blinding Light Fragments",
      10
     ]
    ]
   },
   {
    "name": "Finding Fragments with Blinding Broadsword of Destiny — own corresponding weapon; random",
    "ingredients": [
     [
      "Blinding Light Fragments",
      10
     ]
    ]
   },
   {
    "name": "Finding Fragments with Blinding Scythe of Destiny — own corresponding weapon; guaranteed",
    "ingredients": [
     [
      "Blinding Light Fragments",
      10
     ]
    ]
   },
   {
    "name": "Finding Fragments with Blinding Mace of Destiny — own corresponding weapon; random",
    "ingredients": [
     [
      "Blinding Light Fragments",
      10
     ]
    ]
   },
   {
    "name": "Finding Fragments with Blinding Daggers of Destiny — own corresponding weapon; random",
    "ingredients": [
     [
      "Blinding Light Fragments",
      10
     ]
    ]
   },
   {
    "name": "Finding Fragments with Blinding Bow of Destiny — own corresponding weapon; random",
    "ingredients": [
     [
      "Blinding Light Fragments",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Get Your Blinding Light of Destiny",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/artix-s-quests",
  "kind": "quest-choice",
  "title": "Blinding Light of Destiny quest reward",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "This is the exact misc reward label, not a duplicate weapon recipe. Reclaim does not require the initial materials again.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Blinding Light of Destiny — complete one Finding Fragments quest",
    "ingredients": [
     [
      "Bright Aura",
      125
     ],
     [
      "Brilliant Aura",
      75
     ],
     [
      "Blinding Aura",
      1
     ],
     [
      "Spirit Orb (Misc)",
      500
     ],
     [
      "Loyal Spirit Orb",
      250
     ],
     [
      "Ultimate Weapon Kit",
      1
     ]
    ]
   },
   {
    "name": "Retrieve your Blinding Light of Destiny — original quest already complete",
    "ingredients": []
   }
  ]
 },
 {
  "name": "Blademaster Sword Scroll",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dage-the-evil-s-quests",
  "kind": "quest-choice",
  "title": "Dark Ally — Dage",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Complete Defeat the Underfiend"
  ],
  "note": "Two separate turn-ins; choose eligible route. Meditation and Discipline distinguish the paths.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Path to Power",
    "ingredients": [
     [
      "Sapphire Orb",
      13
     ],
     [
      "Legion Token",
      17500
     ],
     [
      "Meditation",
      1
     ],
     [
      "Aeacus Empowered",
      50
     ]
    ]
   },
   {
    "name": "Legion Sword Training",
    "ingredients": [
     [
      "Sword Scroll Fragment",
      1000
     ],
     [
      "Legion Combat Trophy",
      400
     ],
     [
      "Sapphire Orb",
      26
     ],
     [
      "Aeacus Empowered",
      100
     ],
     [
      "Technique Observed",
      50
     ],
     [
      "Traitor's Tract",
      250
     ],
     [
      "Ogre Titan's Resonance",
      250
     ],
     [
      "Shadow Dragonlord's Shroud",
      250
     ],
     [
      "Discipline",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Meditation",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dage-the-evil-s-quests",
  "kind": "quest",
  "title": "Meditation, Inflection — four eligible class variants",
  "ingredients": [
   [
    "Bone Sigil",
    1
   ]
  ],
  "gates": [
   "Complete Defeat the Underfiend",
   "Own Rank 10 BladeMaster (AC or 0 AC) OR SwordMaster (AC or Merge)"
  ],
  "note": "All four quests list one Bone Sigil; do not require all classes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Reaper's Oath",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dage-the-evil-s-quests",
  "kind": "quest-choice",
  "title": "Soul Forge quests",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Obsidian Deposits — own Soulforge Hammer",
    "ingredients": [
     [
      "Obsidian Deposit",
      10
     ]
    ]
   },
   {
    "name": "Shards of a Soul — own Soulforge Hammer",
    "ingredients": [
     [
      "Shard of a Soul",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Crystallized Chaos",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dage-the-evil-s-quests",
  "kind": "quest-choice",
  "title": "Chaos developer quest routes",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Guaranteed amounts for these listed routes only; other sources exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Defeat the Chaos developers (20 crystals)",
    "ingredients": [
     [
      "Alina Cleansed",
      1
     ],
     [
      "Beleen Cleansed",
      1
     ],
     [
      "Cysero Cleansed",
      1
     ],
     [
      "Artix Cleansed",
      1
     ]
    ]
   },
   {
    "name": "Ultra Hamster (member; complete Face the Hamster; 30 crystals)",
    "ingredients": [
     [
      "Ultra Hamster Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Shard of Armor",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dage-the-evil-s-quests",
  "kind": "quest-choice",
  "title": "Undervoid seasonal quests",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Complete Conquer Death",
   "Seasonal; verify availability"
  ],
  "note": "Separate turn-ins; each listed route gives 10 shards.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Dreadfiends — own Undead Champion armor; 10 shards",
    "ingredients": [
     [
      "Dread Head",
      20
     ]
    ]
   },
   {
    "name": "Undead Infantry — own Undead Champion armor; 10 shards",
    "ingredients": [
     [
      "Infantry Tears",
      20
     ]
    ]
   },
   {
    "name": "Undead Legends — member; 10 shards",
    "ingredients": [
     [
      "Legendary Trophy",
      13
     ]
    ]
   }
  ]
 },
 {
  "name": "Vampiric Essence",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dage-the-evil-s-quests",
  "kind": "quest",
  "title": "Previously Robed Legion Vampire",
  "ingredients": [
   [
    "Tibicenas taken down",
    10
   ]
  ],
  "gates": [
   "Complete Fail to The King"
  ],
  "note": "Direct listed turn-in; confirm current access.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dage-the-evil-s-quests",
  "kind": "quest-choice",
  "title": "Dage — selected token quests",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Selected source-confirmed routes only. Many other farms exist; no claim these are fastest or required.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "High or Exalted Legion Champion armor route (5–20 tokens)",
    "ingredients": [
     [
      "Champion Head",
      13
     ],
     [
      "Undead Head",
      1
     ]
    ]
   },
   {
    "name": "Dreadfiends — own Undead Champion armor; seasonal; 3 tokens",
    "ingredients": [
     [
      "Dread Head",
      20
     ]
    ]
   },
   {
    "name": "Undead Infantry — own Undead Champion armor; seasonal; 3 tokens",
    "ingredients": [
     [
      "Infantry Tears",
      20
     ]
    ]
   }
  ]
 },
 {
  "name": "Emblem of Longevity",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Akiba Chinese New Year",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Seasonal; verify availability"
  ],
  "note": "Crafting and spirit reward are alternative routes. Spirit quest requires ownership, not consumption.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Crafting the Emblem of Longevity (1 guaranteed)",
    "ingredients": [
     [
      "Icy Amulet",
      5
     ],
     [
      "Water Amulet",
      5
     ]
    ]
   },
   {
    "name": "The Black Tortoise's Spirit — own Emblem of Longevity (random 10 emblems)",
    "ingredients": [
     [
      "Freed Black Tortoise Spirit",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Emblem of Righteousness",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Akiba Chinese New Year",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Seasonal; verify availability"
  ],
  "note": "Crafting and spirit reward are alternative routes. Spirit quest requires ownership, not consumption.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Crafting the Emblem of Righteousness (1 guaranteed)",
    "ingredients": [
     [
      "Metal Amulet",
      4
     ],
     [
      "Wind Amulet",
      6
     ]
    ]
   },
   {
    "name": "The White Tiger's Spirit — own Emblem of Righteousness (random 10 emblems)",
    "ingredients": [
     [
      "Freed White Tiger Spirit",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Emblem of Knowledge",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Akiba Chinese New Year",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Seasonal; verify availability"
  ],
  "note": "Crafting and spirit reward are alternative routes. Spirit quest requires ownership, not consumption.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Crafting the Emblem of Knowledge (1 guaranteed)",
    "ingredients": [
     [
      "Fiery Amulet",
      7
     ],
     [
      "Red Amulet",
      3
     ]
    ]
   },
   {
    "name": "The Red Bird's Spirit — own Emblem of Knowledge (random 10 emblems)",
    "ingredients": [
     [
      "Free Red Bird Spirit",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Emblem of Good Luck",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Akiba Chinese New Year",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Seasonal; verify availability"
  ],
  "note": "Crafting and spirit reward are alternative routes. Spirit quest requires ownership, not consumption.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Crafting the Emblem of Good Luck (1 guaranteed)",
    "ingredients": [
     [
      "Aqua Amulet",
      5
     ],
     [
      "Amulet of Rain",
      5
     ]
    ]
   },
   {
    "name": "The Blue Dragon's Spirit — own all four emblems (random 10 emblems)",
    "ingredients": [
     [
      "Freed Blue Dragon Spirit",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Luckier Red Envelope",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Akiba Chinese New Year",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Seasonal; verify availability"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Black Tortoise's Spirit — own Emblem of Longevity",
    "ingredients": [
     [
      "Freed Black Tortoise Spirit",
      1
     ]
    ]
   },
   {
    "name": "The White Tiger's Spirit — own Emblem of Righteousness",
    "ingredients": [
     [
      "Freed White Tiger Spirit",
      1
     ]
    ]
   },
   {
    "name": "The Red Bird's Spirit — own Emblem of Knowledge",
    "ingredients": [
     [
      "Free Red Bird Spirit",
      1
     ]
    ]
   },
   {
    "name": "The Blue Dragon's Spirit — own all four emblems",
    "ingredients": [
     [
      "Freed Blue Dragon Spirit",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Lucky Red Envelope",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Akiba Chinese New Year",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Seasonal; verify availability"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Black Tortoise's Spirit — own Emblem of Longevity",
    "ingredients": [
     [
      "Freed Black Tortoise Spirit",
      1
     ]
    ]
   },
   {
    "name": "The White Tiger's Spirit — own Emblem of Righteousness",
    "ingredients": [
     [
      "Freed White Tiger Spirit",
      1
     ]
    ]
   },
   {
    "name": "The Red Bird's Spirit — own Emblem of Knowledge",
    "ingredients": [
     [
      "Free Red Bird Spirit",
      1
     ]
    ]
   },
   {
    "name": "The Blue Dragon's Spirit — own all four emblems",
    "ingredients": [
     [
      "Freed Blue Dragon Spirit",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Super Lucky Red Envelope",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Akiba Chinese New Year",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Seasonal; verify availability"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Black Tortoise's Spirit — own Emblem of Longevity",
    "ingredients": [
     [
      "Freed Black Tortoise Spirit",
      1
     ]
    ]
   },
   {
    "name": "The White Tiger's Spirit — own Emblem of Righteousness",
    "ingredients": [
     [
      "Freed White Tiger Spirit",
      1
     ]
    ]
   },
   {
    "name": "The Red Bird's Spirit — own Emblem of Knowledge",
    "ingredients": [
     [
      "Free Red Bird Spirit",
      1
     ]
    ]
   },
   {
    "name": "The Blue Dragon's Spirit — own all four emblems",
    "ingredients": [
     [
      "Freed Blue Dragon Spirit",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadow Ronin Hair",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Shogun War — Ai No Miko",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Arrows for Archers",
    "ingredients": [
     [
      "Akiba Arrow",
      10
     ]
    ]
   },
   {
    "name": "Fix the Arrows — after preceding quest",
    "ingredients": [
     [
      "Bamboo Stalk",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadow Ronin Hair + Hat",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Shogun War — Ai No Miko",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Arrows for Archers",
    "ingredients": [
     [
      "Akiba Arrow",
      10
     ]
    ]
   },
   {
    "name": "Fix the Arrows — after preceding quest",
    "ingredients": [
     [
      "Bamboo Stalk",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadow Ronin Locks",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Shogun War — Ai No Miko",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Arrows for Archers",
    "ingredients": [
     [
      "Akiba Arrow",
      10
     ]
    ]
   },
   {
    "name": "Fix the Arrows — after preceding quest",
    "ingredients": [
     [
      "Bamboo Stalk",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadow Ronin Locks + Hat",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Shogun War — Ai No Miko",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Arrows for Archers",
    "ingredients": [
     [
      "Akiba Arrow",
      10
     ]
    ]
   },
   {
    "name": "Fix the Arrows — after preceding quest",
    "ingredients": [
     [
      "Bamboo Stalk",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadow Tanuki",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Shogun War — Ai No Miko",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Rare reward; current availability not established"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Arrows for Archers",
    "ingredients": [
     [
      "Akiba Arrow",
      10
     ]
    ]
   },
   {
    "name": "Fix the Arrows — after preceding quest",
    "ingredients": [
     [
      "Bamboo Stalk",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadow Samurai Moglin Pet",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Shogun War — Ai No Miko",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Membership required"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Fight the Shadows — after preceding quest",
    "ingredients": [
     [
      "Glowing Mushroom Cap",
      10
     ]
    ]
   },
   {
    "name": "Bamboo for Tea — after preceding quest",
    "ingredients": [
     [
      "Bamboo Leaf",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadow Ronin Naginata",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Shogun War — Ai No Miko",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Fight the Shadows — after preceding quest",
    "ingredients": [
     [
      "Glowing Mushroom Cap",
      10
     ]
    ]
   },
   {
    "name": "Bamboo for Tea — after preceding quest",
    "ingredients": [
     [
      "Bamboo Leaf",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadow Kitteh",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Shogun War — Ai No Miko",
  "ingredients": [],
  "gates": [
   "Choose an eligible route",
   "Rare reward; current availability not established"
  ],
  "note": "Listed random reward; materials are per attempt, not a guaranteed drop. Verify current war access and any preceding quest requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Fight the Shadows — after preceding quest",
    "ingredients": [
     [
      "Glowing Mushroom Cap",
      10
     ]
    ]
   },
   {
    "name": "Bamboo for Tea — after preceding quest",
    "ingredients": [
     [
      "Bamboo Leaf",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Dragon Shinobi Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Ai No Miko — Orochi quest",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "One source-confirmed route, not the only token source. Verify quest access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Perfect Orochi Scales (30 tokens)",
    "ingredients": [
     [
      "Perfect Orochi Scales",
      10
     ]
    ]
   }
  ]
 }
];
const equipmentBatch7=[
 {
  "name": "Oblivion Wrath Blade Of Nulgath",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest",
  "title": "Oblivion Blade of Fighting",
  "ingredients": [
   [
    "Gem of Nulgath",
    10
   ],
   [
    "Blade Master Rune",
    1
   ]
  ],
  "gates": [
   "For this route: own Oblivion Blade of Nulgath (Pet) or eligible rare pet",
   "Membership required for the reward"
  ],
  "note": "One source-listed direct quest route; access and other alternatives are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Phoenix Blade of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest",
  "title": "Phoenix Blade of Nulgath",
  "ingredients": [
   [
    "Phoenix Blade",
    1
   ],
   [
    "Diamond of Nulgath",
    10
   ],
   [
    "Dark Crystal Shard",
    5
   ],
   [
    "Tainted Gem",
    5
   ],
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Undead Bruiser Sigil",
    1
   ]
  ],
  "gates": [
   "For this route: own Oblivion Blade of Nulgath (Pet) or eligible rare pet",
   "Membership required for the reward"
  ],
  "note": "One source-listed direct quest route; access and other alternatives are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sinister Leech Blade of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest",
  "title": "The Weapon Parasite",
  "ingredients": [
   [
    "Parasitic Hacker",
    1
   ],
   [
    "Dark Crystal Shard",
    10
   ],
   [
    "Tainted Gem",
    10
   ],
   [
    "Skull Warrior Rune",
    1
   ]
  ],
  "gates": [
   "For this route: own Oblivion Blade of Nulgath (Pet) or eligible rare pet"
  ],
  "note": "One source-listed direct quest route; access and other alternatives are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dread Heads of Nulgath",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest",
  "title": "Doom Worm Creepers",
  "ingredients": [
   [
    "Doom Worm Creepers",
    1
   ],
   [
    "Tainted Gem",
    10
   ],
   [
    "Legion Fenrir Rune",
    1
   ]
  ],
  "gates": [
   "For this route: own Oblivion Blade of Nulgath (Pet) or eligible rare pet",
   "Membership required for the reward"
  ],
  "note": "One source-listed direct quest route; access and other alternatives are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Champion Blade of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest",
  "title": "Voucher item: Champion of Nulgath",
  "ingredients": [
   [
    "Voucher of Nulgath",
    1
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Tainted Rune of Evil",
    1
   ]
  ],
  "gates": [
   "For this route: own Oblivion Blade of Nulgath (Pet) or eligible rare pet",
   "Warlord Rank 10",
   "Membership required for the reward"
  ],
  "note": "One source-listed direct quest route; access and other alternatives are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Archfiend Cloak of Nulgath",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest",
  "title": "Archfiend Cloak",
  "ingredients": [
   [
    "Fiend Cloak of Nulgath",
    1
   ],
   [
    "Voucher of Nulgath",
    1
   ],
   [
    "Tainted Gem",
    7
   ],
   [
    "Dark Crystal Shard",
    7
   ],
   [
    "Diamond of Nulgath",
    3
   ],
   [
    "Undead Bruiser Rune",
    1
   ]
  ],
  "gates": [
   "For this route: own Oblivion Blade of Nulgath (Pet) or eligible rare pet",
   "Membership required for the reward"
  ],
  "note": "One source-listed direct quest route; access and other alternatives are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Unholy Reaper of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest",
  "title": "The Marks",
  "ingredients": [
   [
    "The Secret 1",
    1
   ],
   [
    "The Secret 2",
    1
   ],
   [
    "Death Scythe of Nulgath",
    1
   ],
   [
    "Diamond of Nulgath",
    13
   ],
   [
    "The Contract of Nulgath",
    1
   ]
  ],
  "gates": [
   "For this route: own Oblivion Blade of Nulgath (Pet) or eligible rare pet",
   "Membership required for the reward"
  ],
  "note": "One source-listed direct quest route; access and other alternatives are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Bane of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Nulgath's Roulette of Misfortune",
  "ingredients": [],
  "gates": [
   "Choose an eligible quest source",
   "Repeat until the exact item drops"
  ],
  "note": "Random reward in Oblivion pet quest; the listed turn-in is per attempt, not a guaranteed acquisition. Mini King Klunk and house variants may also be eligible.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Nulgath's Roulette of Misfortune (one attempt; own eligible quest pet or house)",
    "ingredients": [
     [
      "Mana Energy for Nulgath",
      1
     ],
     [
      "Charged Mana Energy for Nulgath",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Hex Blade of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Nulgath's Roulette of Misfortune",
  "ingredients": [],
  "gates": [
   "Choose an eligible quest source",
   "Repeat until the exact item drops"
  ],
  "note": "Random reward in Oblivion pet quest; the listed turn-in is per attempt, not a guaranteed acquisition. Mini King Klunk and house variants may also be eligible.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Nulgath's Roulette of Misfortune (one attempt; own eligible quest pet or house)",
    "ingredients": [
     [
      "Mana Energy for Nulgath",
      1
     ],
     [
      "Charged Mana Energy for Nulgath",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Nulgath Horns",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Nulgath's Roulette of Misfortune",
  "ingredients": [],
  "gates": [
   "Choose an eligible quest source",
   "Repeat until the exact item drops"
  ],
  "note": "Random reward in Oblivion pet quest; the listed turn-in is per attempt, not a guaranteed acquisition. Mini King Klunk and house variants may also be eligible.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Nulgath's Roulette of Misfortune (one attempt; own eligible quest pet or house)",
    "ingredients": [
     [
      "Mana Energy for Nulgath",
      1
     ],
     [
      "Charged Mana Energy for Nulgath",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Shifter Helm of Nulgath",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Nulgath's Roulette of Misfortune",
  "ingredients": [],
  "gates": [
   "Choose an eligible quest source",
   "Repeat until the exact item drops"
  ],
  "note": "Random reward in Oblivion pet quest; the listed turn-in is per attempt, not a guaranteed acquisition. Mini King Klunk and house variants may also be eligible.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Nulgath's Roulette of Misfortune (one attempt; own eligible quest pet or house)",
    "ingredients": [
     [
      "Mana Energy for Nulgath",
      1
     ],
     [
      "Charged Mana Energy for Nulgath",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Voidfangs of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Nulgath's Roulette of Misfortune",
  "ingredients": [],
  "gates": [
   "Choose an eligible quest source",
   "Repeat until the exact item drops"
  ],
  "note": "Random reward in Oblivion pet quest; the listed turn-in is per attempt, not a guaranteed acquisition. Mini King Klunk and house variants may also be eligible.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Nulgath's Roulette of Misfortune (one attempt; own eligible quest pet or house)",
    "ingredients": [
     [
      "Mana Energy for Nulgath",
      1
     ],
     [
      "Charged Mana Energy for Nulgath",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Wrought Ironblood Armblade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Nulgath's Roulette of Misfortune",
  "ingredients": [],
  "gates": [
   "Choose an eligible quest source",
   "Repeat until the exact item drops"
  ],
  "note": "Random reward in Oblivion pet quest; the listed turn-in is per attempt, not a guaranteed acquisition. Mini King Klunk and house variants may also be eligible.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Nulgath's Roulette of Misfortune (one attempt; own eligible quest pet or house)",
    "ingredients": [
     [
      "Mana Energy for Nulgath",
      1
     ],
     [
      "Charged Mana Energy for Nulgath",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Wrought Ironblood Armblades",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/oblivion-blade-of-nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Nulgath's Roulette of Misfortune",
  "ingredients": [],
  "gates": [
   "Choose an eligible quest source",
   "Repeat until the exact item drops"
  ],
  "note": "Random reward in Oblivion pet quest; the listed turn-in is per attempt, not a guaranteed acquisition. Mini King Klunk and house variants may also be eligible.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Nulgath's Roulette of Misfortune (one attempt; own eligible quest pet or house)",
    "ingredients": [
     [
      "Mana Energy for Nulgath",
      1
     ],
     [
      "Charged Mana Energy for Nulgath",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Godly Golden Dragon Axe",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/enchanted-nulgath-nation-house-s-quests",
  "kind": "quest",
  "title": "The Leery Contract",
  "ingredients": [
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Undead Legend Rune",
    1
   ]
  ],
  "gates": [
   "For this route: own Enchanted Nulgath Nation House",
   "Membership required",
   "Choose Godly Golden Dragon Axe as reward"
  ],
  "note": "One chosen reward per completion; contract is consumed. Other NPC variants may exist.",
  "checked": "2026-11-30"
 },
 {
  "name": "Corpse Maker of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/enchanted-nulgath-nation-house-s-quests",
  "kind": "quest",
  "title": "The Leery Contract",
  "ingredients": [
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Undead Legend Rune",
    1
   ]
  ],
  "gates": [
   "For this route: own Enchanted Nulgath Nation House",
   "Membership required",
   "Choose Corpse Maker of Nulgath as reward"
  ],
  "note": "One chosen reward per completion; contract is consumed. Other NPC variants may exist.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ddog Sea Serpent Sword",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/enchanted-nulgath-nation-house-s-quests",
  "kind": "quest",
  "title": "The Leery Contract",
  "ingredients": [
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Undead Legend Rune",
    1
   ]
  ],
  "gates": [
   "For this route: own Enchanted Nulgath Nation House",
   "Membership required",
   "Choose Ddog Sea Serpent Sword as reward"
  ],
  "note": "One chosen reward per completion; contract is consumed. Other NPC variants may exist.",
  "checked": "2026-11-30"
 },
 {
  "name": "Cold Maw Bow",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/enchanted-nulgath-nation-house-s-quests",
  "kind": "quest",
  "title": "The Leery Contract",
  "ingredients": [
   [
    "The Contract of Nulgath",
    1
   ],
   [
    "Undead Legend Rune",
    1
   ]
  ],
  "gates": [
   "For this route: own Enchanted Nulgath Nation House",
   "Membership required",
   "Choose Cold Maw Bow as reward"
  ],
  "note": "One chosen reward per completion; contract is consumed. Other NPC variants may exist.",
  "checked": "2026-11-30"
 },
 {
  "name": "Nulgath Nation House",
  "type": "House",
  "source": "https://aqwwiki.wikidot.com/enchanted-nulgath-nation-house-s-quests",
  "kind": "quest",
  "title": "Void Destroyer Diamond Quest",
  "ingredients": [
   [
    "Small Hammer",
    1
   ],
   [
    "Tainted Gem",
    1
   ],
   [
    "Dark Crystal Shard",
    1
   ],
   [
    "Essence of Nulgath",
    1
   ],
   [
    "Gem of Nulgath",
    1
   ]
  ],
  "gates": [
   "For this route: own Enchanted Nulgath Nation House"
  ],
  "note": "Guaranteed house and guest in this quest, distinct from random equipment drops.",
  "checked": "2026-11-30"
 },
 {
  "name": "Guardian Crystal Phoenix Blade of Nulgath",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/mini-king-klunk-s-quests",
  "kind": "quest",
  "title": "Fighting Phoenix Blades (Klunk)",
  "ingredients": [
   [
    "Gem of Nulgath",
    10
   ],
   [
    "Dark Makai Rune",
    1
   ]
  ],
  "gates": [
   "Access to Mini King Klunk's quest (pet no longer obtainable)",
   "Membership required",
   "Have Crystal Phoenix Blade of Nulgath in inventory",
   "Choose Guardian Crystal Phoenix Blade of Nulgath as reward"
  ],
  "note": "Crystal Phoenix Blade is a possession gate, not a turn-in. Source flags the required quest giver as no longer obtainable; access may be limited. Other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Tainted Phoenix Blade of Nulgath",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/mini-king-klunk-s-quests",
  "kind": "quest",
  "title": "Fighting Phoenix Blades (Klunk)",
  "ingredients": [
   [
    "Gem of Nulgath",
    10
   ],
   [
    "Dark Makai Rune",
    1
   ]
  ],
  "gates": [
   "Access to Mini King Klunk's quest (pet no longer obtainable)",
   "Membership required",
   "Have Crystal Phoenix Blade of Nulgath in inventory",
   "Choose Tainted Phoenix Blade of Nulgath as reward"
  ],
  "note": "Crystal Phoenix Blade is a possession gate, not a turn-in. Source flags the required quest giver as no longer obtainable; access may be limited. Other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void BattleMage Stare",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/raask-s-quests",
  "kind": "quest-choice",
  "title": "Raask — Vasalkar Lair Attack (2)",
  "ingredients": [],
  "gates": [
   "Repeat eligible quest until the reward drops"
  ],
  "note": "Random rewards. Mega medal list does not explicitly list Wrap Runes; it remains excluded for that route.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Defender Medals",
    "ingredients": [
     [
      "Defender Medal",
      3
     ]
    ]
   },
   {
    "name": "Mega Defender Medals",
    "ingredients": [
     [
      "Mega Defender Medal",
      1
     ]
    ]
   },
   {
    "name": "The Flame Dragon (complete The Dragon Defender)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Void BattleMage Female Hood",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/raask-s-quests",
  "kind": "quest-choice",
  "title": "Raask — Vasalkar Lair Attack (2)",
  "ingredients": [],
  "gates": [
   "Repeat eligible quest until the reward drops"
  ],
  "note": "Random rewards. Mega medal list does not explicitly list Wrap Runes; it remains excluded for that route.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Defender Medals",
    "ingredients": [
     [
      "Defender Medal",
      3
     ]
    ]
   },
   {
    "name": "Mega Defender Medals",
    "ingredients": [
     [
      "Mega Defender Medal",
      1
     ]
    ]
   },
   {
    "name": "The Flame Dragon (complete The Dragon Defender)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Void BattleMage Crown",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/raask-s-quests",
  "kind": "quest-choice",
  "title": "Raask — Vasalkar Lair Attack (2)",
  "ingredients": [],
  "gates": [
   "Repeat eligible quest until the reward drops"
  ],
  "note": "Random rewards. Mega medal list does not explicitly list Wrap Runes; it remains excluded for that route.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Defender Medals",
    "ingredients": [
     [
      "Defender Medal",
      3
     ]
    ]
   },
   {
    "name": "Mega Defender Medals",
    "ingredients": [
     [
      "Mega Defender Medal",
      1
     ]
    ]
   },
   {
    "name": "The Flame Dragon (complete The Dragon Defender)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Void BattleMage Wrap Runes",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/raask-s-quests",
  "kind": "quest-choice",
  "title": "Raask — Vasalkar Lair Attack (2)",
  "ingredients": [],
  "gates": [
   "Repeat eligible quest until the reward drops"
  ],
  "note": "Random rewards. Mega medal list does not explicitly list Wrap Runes; it remains excluded for that route.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Defender Medals",
    "ingredients": [
     [
      "Defender Medal",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (complete The Dragon Defender)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Void BattleMage Male Hood",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/raask-s-quests",
  "kind": "quest-choice",
  "title": "Raask — Vasalkar Lair Attack (2)",
  "ingredients": [],
  "gates": [
   "Repeat eligible quest until the reward drops"
  ],
  "note": "Random reward; listed inputs per attempt.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Magic and Mayhem (complete either medal quest)",
    "ingredients": [
     [
      "Dracomancer Captured",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (complete The Dragon Defender)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Void BattleMage Locks",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/raask-s-quests",
  "kind": "quest-choice",
  "title": "Raask — Vasalkar Lair Attack (2)",
  "ingredients": [],
  "gates": [
   "Repeat eligible quest until the reward drops"
  ],
  "note": "Random reward; listed inputs per attempt.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Magic and Mayhem (complete either medal quest)",
    "ingredients": [
     [
      "Dracomancer Captured",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (complete The Dragon Defender)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Void BattleMage Male Crown",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/raask-s-quests",
  "kind": "quest-choice",
  "title": "Raask — Vasalkar Lair Attack (2)",
  "ingredients": [],
  "gates": [
   "Repeat eligible quest until the reward drops"
  ],
  "note": "Random reward; listed inputs per attempt.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Magic and Mayhem (complete either medal quest)",
    "ingredients": [
     [
      "Dracomancer Captured",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (complete The Dragon Defender)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Void BattleMage Female Crown",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/raask-s-quests",
  "kind": "quest-choice",
  "title": "Raask — Vasalkar Lair Attack (2)",
  "ingredients": [],
  "gates": [
   "Repeat eligible quest until the reward drops"
  ],
  "note": "Random reward; listed inputs per attempt.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Magic and Mayhem (complete either medal quest)",
    "ingredients": [
     [
      "Dracomancer Captured",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (complete The Dragon Defender)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Void Battlemage Runes",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/raask-s-quests",
  "kind": "quest-choice",
  "title": "Raask — Vasalkar Lair Attack (2)",
  "ingredients": [],
  "gates": [
   "Repeat eligible quest until the reward drops"
  ],
  "note": "Random reward; listed inputs per attempt.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Dragon Defender (complete Magic and Mayhem)",
    "ingredients": [
     [
      "Slayer Badge",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (complete The Dragon Defender)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Void BattleMage Wrap",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/raask-s-quests",
  "kind": "quest-choice",
  "title": "Raask — Vasalkar Lair Attack (2)",
  "ingredients": [],
  "gates": [
   "Repeat eligible quest until the reward drops"
  ],
  "note": "Random reward; listed inputs per attempt.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Dragon Defender (complete Magic and Mayhem)",
    "ingredients": [
     [
      "Slayer Badge",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (complete The Dragon Defender)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Void BattleMage Spear",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/raask-s-quests",
  "kind": "quest-choice",
  "title": "Raask — Vasalkar Lair Attack (2)",
  "ingredients": [],
  "gates": [
   "Repeat eligible quest until the reward drops"
  ],
  "note": "Random reward; listed inputs per attempt.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Dragon Defender (complete Magic and Mayhem)",
    "ingredients": [
     [
      "Slayer Badge",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (complete The Dragon Defender)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Void Battlemage Nation Staff",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/raask-s-quests",
  "kind": "quest-choice",
  "title": "Raask — Vasalkar Lair Attack (2)",
  "ingredients": [],
  "gates": [
   "Repeat eligible quest until the reward drops"
  ],
  "note": "Random reward; listed inputs per attempt.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Dragon Defender (complete Magic and Mayhem)",
    "ingredients": [
     [
      "Slayer Badge",
      3
     ]
    ]
   },
   {
    "name": "The Flame Dragon (complete The Dragon Defender)",
    "ingredients": [
     [
      "Flame Dragon General Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Arsenic",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest",
  "title": "Hard Core Metals",
  "ingredients": [
   [
    "Axe of the Prospector",
    1
   ],
   [
    "Raw Ore",
    30
   ]
  ],
  "gates": [
   "Membership required",
   "Complete Dark Spirit Donation",
   "Daily limit",
   "Choose Arsenic as reward"
  ],
  "note": "Source lists Axe of the Prospector and Raw Ore as required; one chosen metal per completion. Other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Beryllium",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest",
  "title": "Hard Core Metals",
  "ingredients": [
   [
    "Axe of the Prospector",
    1
   ],
   [
    "Raw Ore",
    30
   ]
  ],
  "gates": [
   "Membership required",
   "Complete Dark Spirit Donation",
   "Daily limit",
   "Choose Beryllium as reward"
  ],
  "note": "Source lists Axe of the Prospector and Raw Ore as required; one chosen metal per completion. Other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chromium",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest",
  "title": "Hard Core Metals",
  "ingredients": [
   [
    "Axe of the Prospector",
    1
   ],
   [
    "Raw Ore",
    30
   ]
  ],
  "gates": [
   "Membership required",
   "Complete Dark Spirit Donation",
   "Daily limit",
   "Choose Chromium as reward"
  ],
  "note": "Source lists Axe of the Prospector and Raw Ore as required; one chosen metal per completion. Other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Palladium",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest",
  "title": "Hard Core Metals",
  "ingredients": [
   [
    "Axe of the Prospector",
    1
   ],
   [
    "Raw Ore",
    30
   ]
  ],
  "gates": [
   "Membership required",
   "Complete Dark Spirit Donation",
   "Daily limit",
   "Choose Palladium as reward"
  ],
  "note": "Source lists Axe of the Prospector and Raw Ore as required; one chosen metal per completion. Other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Rhodium",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest",
  "title": "Hard Core Metals",
  "ingredients": [
   [
    "Axe of the Prospector",
    1
   ],
   [
    "Raw Ore",
    30
   ]
  ],
  "gates": [
   "Membership required",
   "Complete Dark Spirit Donation",
   "Daily limit",
   "Choose Rhodium as reward"
  ],
  "note": "Source lists Axe of the Prospector and Raw Ore as required; one chosen metal per completion. Other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Thorium",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest",
  "title": "Hard Core Metals",
  "ingredients": [
   [
    "Axe of the Prospector",
    1
   ],
   [
    "Raw Ore",
    30
   ]
  ],
  "gates": [
   "Membership required",
   "Complete Dark Spirit Donation",
   "Daily limit",
   "Choose Thorium as reward"
  ],
  "note": "Source lists Axe of the Prospector and Raw Ore as required; one chosen metal per completion. Other routes not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Elders' Blood",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest",
  "title": "Experiment 107: Elder's Blood Potion",
  "ingredients": [
   [
    "Slain Gorillaphant",
    50
   ]
  ],
  "gates": [
   "Daily limit"
  ],
  "note": "One guaranteed Elders' Blood per completion; exact catalog spelling retained. Do not silently alias Elder's Blood.",
  "checked": "2026-11-30"
 },
 {
  "name": "Glacera Ice Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest-choice",
  "title": "Glacera Ice Token",
  "ingredients": [],
  "gates": [
   "Only one of the two quests per day",
   "Level 50"
  ],
  "note": "Choose the eligible daily, not both. Quantity is output per completion.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Glacera Ice Token (12 tokens; Complete Drive Back the Invaders)",
    "ingredients": [
     [
      "Dark Ice",
      1
     ]
    ]
   },
   {
    "name": "LEGEND: Glacera Ice Token (18 tokens; member; Complete Defeat the FrostSpawn Invaders)",
    "ingredients": [
     [
      "Dark Ice",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Shurpu Blaze Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest-choice",
  "title": "Shurpu Blaze Tokens",
  "ingredients": [],
  "gates": [
   "Only one of the two quests per day"
  ],
  "note": "Choose the eligible daily, not both. Quantity is output per completion.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Shurpu Blaze Tokens (12 tokens; Complete Face Xan)",
    "ingredients": [
     [
      "Guardian Shale",
      1
     ]
    ]
   },
   {
    "name": "MEMBER: Shurpu Blaze Tokens (18 tokens; member; Complete Face Xan)",
    "ingredients": [
     [
      "Guardian Shale",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Token of Collection",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest-choice",
  "title": "Collection dailies",
  "ingredients": [],
  "gates": [
   "Each listed quest is daily"
  ],
  "note": "Guaranteed one token from each eligible completion.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Tokens of Collection (1 token)",
    "ingredients": [
     [
      "This Might Be A Token",
      2
     ]
    ]
   },
   {
    "name": "Bugged by Rares! (member; 1 token)",
    "ingredients": [
     [
      "This Is Definitely A Token",
      2
     ]
    ]
   },
   {
    "name": "Rarely Defeated! (member; 1 token)",
    "ingredients": [
     [
      "This Could Be A Token",
      2
     ]
    ]
   }
  ]
 },
 {
  "name": "Super-Fan Swag Token D",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest-choice",
  "title": "Collection dailies",
  "ingredients": [],
  "gates": [
   "Membership required for these routes",
   "Daily limit per quest"
  ],
  "note": "Random bonus, not guaranteed. Other sources not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Bugged by Rares! (member; random 40 Swag Token D)",
    "ingredients": [
     [
      "This Is Definitely A Token",
      2
     ]
    ]
   },
   {
    "name": "Rarely Defeated! (member; random 40 Swag Token D)",
    "ingredients": [
     [
      "This Could Be A Token",
      2
     ]
    ]
   }
  ]
 },
 {
  "name": "Void Aura",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/braeus-quests",
  "kind": "quest-choice",
  "title": "Braeus — daily and repeatable Void Aura quests",
  "ingredients": [],
  "gates": [
   "Choose an eligible route"
  ],
  "note": "Daily base yields are 50 and 100; three repeatable quests give 5–7 each at baseline. Only the three repeatable quests are listed as periodically boosted on the item page https://aqwwiki.wikidot.com/void-aura. Friendship gifts are another route; not a mandatory farm. Daily board and Braeus share the same daily quests.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Encroaching Shadows (Daily) — 50 Void Aura; level 75; once daily",
    "ingredients": [
     [
      "Glacial Pinion",
      1
     ],
     [
      "Hydra Eyeball",
      3
     ],
     [
      "Flibbitigiblets",
      1
     ]
    ]
   },
   {
    "name": "Glimpse Into The Dark (Daily) — 100 Void Aura; member; level 75; once daily",
    "ingredients": [
     [
      "Kraken Doubloon",
      13
     ],
     [
      "Ancient Trigora's Horns",
      3
     ],
     [
      "Graveclaw's Broken Axe",
      1
     ]
    ]
   },
   {
    "name": "Retrieve Void Auras (5–7; Evil Rank 10)",
    "ingredients": [
     [
      "Astral Ephemerite Essence",
      20
     ],
     [
      "Belrot the Fiend Essence",
      20
     ],
     [
      "Black Knight Essence",
      20
     ],
     [
      "Tiger Leech Essence",
      20
     ],
     [
      "Carnax Essence",
      20
     ],
     [
      "Chaos Vordred Essence",
      20
     ],
     [
      "Dai Tengu Essence",
      20
     ],
     [
      "Unending Avatar Essence",
      20
     ],
     [
      "Void Dragon Essence",
      20
     ],
     [
      "Creature Creation Essence",
      20
     ]
    ]
   },
   {
    "name": "Gathering Unstable Essences (5–7; member; Evil Rank 10)",
    "ingredients": [
     [
      "Mirror Essence",
      175
     ],
     [
      "Twisted Essence",
      25
     ],
     [
      "Transposed Essence",
      1
     ]
    ]
   },
   {
    "name": "Commanding Shadow Essences (5–7; own Sepulchure's DoomKnight Armor)",
    "ingredients": [
     [
      "Empowered Essence",
      50
     ],
     [
      "Malignant Essence",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "(Necro) Scroll of Dark Arts",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest-choice",
  "title": "Daily Void Aura quests",
  "ingredients": [],
  "gates": [
   "Level 75",
   "Daily limit per quest"
  ],
  "note": "Random scroll reward; materials per attempt.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Encroaching Shadows (Daily) (random scroll)",
    "ingredients": [
     [
      "Glacial Pinion",
      1
     ],
     [
      "Hydra Eyeball",
      3
     ],
     [
      "Flibbitigiblets",
      1
     ]
    ]
   },
   {
    "name": "Glimpse Into The Dark (Daily) (member; random scroll)",
    "ingredients": [
     [
      "Kraken Doubloon",
      13
     ],
     [
      "Ancient Trigora's Horns",
      3
     ],
     [
      "Graveclaw's Broken Axe",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Unidentified 13",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest-choice",
  "title": "Wrong Turn at Voidbuquerque",
  "ingredients": [],
  "gates": [
   "Level 80",
   "Complete Break their Muti-kneecaps",
   "Daily limit"
  ],
  "note": "Source uses this raw label. No silent inventory alias to The Contract of Nulgath; other acquisition routes exist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Wrong Turn at Voidbuquerque (1 guaranteed)",
    "ingredients": [
     [
      "Flibbitiestgibbet's ??? Essence",
      1
     ],
     [
      "Nightbane's ??? Essence",
      1
     ],
     [
      "Xyfrag's ??? Essence",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Burn it Down",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/daily-quest-board-s-quests",
  "kind": "quest",
  "title": "Fire Gem",
  "ingredients": [
   [
    "Fire Gem",
    1
   ]
  ],
  "gates": [
   "Previous Dailies section; check current availability from Cleric Dawn"
  ],
  "note": "Historical board listing; do not assert current board availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Greater Creep Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Greater Creep reward",
  "ingredients": [
   [
    "Creep Blade",
    1
   ],
   [
    "Creep Guard",
    1
   ]
  ],
  "gates": [
   "Choose Greater Creep Blade as reward"
  ],
  "note": "One source-listed direct quest route; access and other alternatives are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Greater Creep Head",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Greater Creep reward",
  "ingredients": [
   [
    "Creep Blade",
    1
   ],
   [
    "Creep Guard",
    1
   ]
  ],
  "gates": [
   "Choose Greater Creep Head as reward"
  ],
  "note": "One source-listed direct quest route; access and other alternatives are not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sword of Nulgath",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Purchase Sword of Nulgath",
  "ingredients": [
   [
    "Dark Crystal",
    1
   ],
   [
    "Voucher of Nulgath",
    1
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Dark Makai Rune",
    1
   ]
  ],
  "gates": [
   "Membership required"
  ],
  "note": "Item page https://aqwwiki.wikidot.com/sword-of-nulgath confirms this is a pet; exact raw catalog name retained. Assisting Crag and Bamboozle is another route, not quantified here.",
  "checked": "2026-11-30"
 },
 {
  "name": "Empowered Charged Oblivion Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "quest",
  "title": "Empowered Charged Oblivion Blade",
  "ingredients": [
   [
    "Dark Crystal Shard",
    150
   ],
   [
    "Diamond of Nulgath",
    500
   ],
   [
    "Totem of Nulgath",
    30
   ],
   [
    "Voucher of Nulgath (non-mem)",
    1
   ],
   [
    "Bane of Nulgath",
    1
   ],
   [
    "Nulgath Insignia",
    25
   ]
  ],
  "gates": [
   "Level 95",
   "Own Oblivion Blade of Nulgath (Sword) AND either eligible Oblivion Blade of Nulgath pet variant"
  ],
  "note": "Both source-listed pet variants use identical turn-ins; sword and pet possession gates are not consumed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Crimson Face Plate of Nulgath",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "legacy",
  "title": "Rare historical Nulgath quest",
  "ingredients": [],
  "gates": [
   "Rare quest; current availability not established"
  ],
  "note": "Historical chosen reward only. Do not infer current farm.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Historical turn-in (choose one reward)",
    "ingredients": [
     [
      "Totem of Nulgath",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Crimson Plate of Nulgath",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "legacy",
  "title": "Rare historical Nulgath quest",
  "ingredients": [],
  "gates": [
   "Rare quest; current availability not established"
  ],
  "note": "Historical chosen reward only. Do not infer current farm.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Historical turn-in (choose one reward)",
    "ingredients": [
     [
      "Totem of Nulgath",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "DragonFire of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "legacy",
  "title": "Rare historical Nulgath quest",
  "ingredients": [],
  "gates": [
   "Rare quest; current availability not established",
   "Membership required for the reward"
  ],
  "note": "Historical chosen reward only. Do not infer current farm.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Historical turn-in (choose one reward)",
    "ingredients": [
     [
      "Totem of Nulgath",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "DragonBlade of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "legacy",
  "title": "Rare historical Nulgath quest",
  "ingredients": [],
  "gates": [
   "Rare quest; current availability not established"
  ],
  "note": "Historical chosen reward only; do not assume availability.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Historical turn-in",
    "ingredients": [
     [
      "Totem of Nulgath",
      3
     ],
     [
      "Crimson Plate of Nulgath",
      1
     ],
     [
      "Crimson Face Plate of Nulgath",
      1
     ],
     [
      "DragonFire of Nulgath",
      1
     ],
     [
      "Behemoth Blade of Light",
      1
     ],
     [
      "Behemoth Blade of Shadow",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Spinal Tap of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-quests",
  "kind": "legacy",
  "title": "Rare historical Nulgath quest",
  "ingredients": [],
  "gates": [
   "Rare quest; current availability not established",
   "Membership required for the reward"
  ],
  "note": "Historical source only.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Historical turn-in",
    "ingredients": [
     [
      "Spinal Tap",
      1
     ],
     [
      "Diamond of Nulgath",
      7
     ],
     [
      "Tainted Rune of Evil",
      1
     ]
    ]
   }
  ]
 }
];
const equipmentBatch8=[
 {
  "name": "Alpha Hunter Helm",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "quest-choice",
  "title": "Twilly — Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical Black Friday War quest; verify availability",
   "Repeat until the item drops"
  ],
  "note": "Random reward from either keychip quest; not a guaranteed exchange.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "EbilCorp Keychip",
    "ingredients": [
     [
      "EbilCorp Keychip",
      5
     ]
    ]
   },
   {
    "name": "Elite EbilCorp Keychip",
    "ingredients": [
     [
      "Elite EbilCorp Keychip",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Alpha Hunter Hood",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "quest-choice",
  "title": "Twilly — Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical Black Friday War quest; verify availability",
   "Repeat until the item drops"
  ],
  "note": "Random reward from either keychip quest; not a guaranteed exchange.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "EbilCorp Keychip",
    "ingredients": [
     [
      "EbilCorp Keychip",
      5
     ]
    ]
   },
   {
    "name": "Elite EbilCorp Keychip",
    "ingredients": [
     [
      "Elite EbilCorp Keychip",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Alpha Hunter Hood + Hair",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "quest-choice",
  "title": "Twilly — Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical Black Friday War quest; verify availability",
   "Repeat until the item drops"
  ],
  "note": "Random reward from either keychip quest; not a guaranteed exchange.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "EbilCorp Keychip",
    "ingredients": [
     [
      "EbilCorp Keychip",
      5
     ]
    ]
   },
   {
    "name": "Elite EbilCorp Keychip",
    "ingredients": [
     [
      "Elite EbilCorp Keychip",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Alpha Hunter Hood + Locks",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "quest-choice",
  "title": "Twilly — Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical Black Friday War quest; verify availability",
   "Repeat until the item drops"
  ],
  "note": "Random reward from either keychip quest; not a guaranteed exchange.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "EbilCorp Keychip",
    "ingredients": [
     [
      "EbilCorp Keychip",
      5
     ]
    ]
   },
   {
    "name": "Elite EbilCorp Keychip",
    "ingredients": [
     [
      "Elite EbilCorp Keychip",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Alpha Rogue Hat",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "quest-choice",
  "title": "Twilly — Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical Black Friday War quest; verify availability",
   "Repeat until the item drops"
  ],
  "note": "Random reward from either keychip quest; not a guaranteed exchange.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "EbilCorp Keychip",
    "ingredients": [
     [
      "EbilCorp Keychip",
      5
     ]
    ]
   },
   {
    "name": "Elite EbilCorp Keychip",
    "ingredients": [
     [
      "Elite EbilCorp Keychip",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Alpha Rogue Hat + Mask",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "quest-choice",
  "title": "Twilly — Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical Black Friday War quest; verify availability",
   "Repeat until the item drops"
  ],
  "note": "Random reward from either keychip quest; not a guaranteed exchange.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "EbilCorp Keychip",
    "ingredients": [
     [
      "EbilCorp Keychip",
      5
     ]
    ]
   },
   {
    "name": "Elite EbilCorp Keychip",
    "ingredients": [
     [
      "Elite EbilCorp Keychip",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Alpha Rogue Hood + Hair",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "quest-choice",
  "title": "Twilly — Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical Black Friday War quest; verify availability",
   "Repeat until the item drops"
  ],
  "note": "Random reward from either keychip quest; not a guaranteed exchange.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "EbilCorp Keychip",
    "ingredients": [
     [
      "EbilCorp Keychip",
      5
     ]
    ]
   },
   {
    "name": "Elite EbilCorp Keychip",
    "ingredients": [
     [
      "Elite EbilCorp Keychip",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Alpha Rogue Hood + Locks",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "quest-choice",
  "title": "Twilly — Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical Black Friday War quest; verify availability",
   "Repeat until the item drops"
  ],
  "note": "Random reward from either keychip quest; not a guaranteed exchange.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "EbilCorp Keychip",
    "ingredients": [
     [
      "EbilCorp Keychip",
      5
     ]
    ]
   },
   {
    "name": "Elite EbilCorp Keychip",
    "ingredients": [
     [
      "Elite EbilCorp Keychip",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Alpha Rogue Knife",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "quest-choice",
  "title": "Twilly — Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical Black Friday War quest; verify availability",
   "Repeat until the item drops"
  ],
  "note": "Random reward from either keychip quest; not a guaranteed exchange.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "EbilCorp Keychip",
    "ingredients": [
     [
      "EbilCorp Keychip",
      5
     ]
    ]
   },
   {
    "name": "Elite EbilCorp Keychip",
    "ingredients": [
     [
      "Elite EbilCorp Keychip",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Alpha Hunter",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "quest-choice",
  "title": "Twilly — Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical Black Friday War quest; verify availability",
   "Repeat until the item drops"
  ],
  "note": "Random reward from either device quest. Historical war unlock was 25%.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Ebil eWatches — complete either keychip quest",
    "ingredients": [
     [
      "eWatch",
      5
     ]
    ]
   },
   {
    "name": "Ebil ePhones — complete either keychip quest",
    "ingredients": [
     [
      "ePhone",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Alpha Hunter Rifle",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "quest-choice",
  "title": "Twilly — Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical Black Friday War quest; verify availability",
   "Repeat until the item drops"
  ],
  "note": "Random reward from either device quest. Historical war unlock was 25%.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Ebil eWatches — complete either keychip quest",
    "ingredients": [
     [
      "eWatch",
      5
     ]
    ]
   },
   {
    "name": "Ebil ePhones — complete either keychip quest",
    "ingredients": [
     [
      "ePhone",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Alpha Rogue",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "quest-choice",
  "title": "Twilly — Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical Black Friday War quest; verify availability",
   "Repeat until the item drops"
  ],
  "note": "Random reward from either device quest. Historical war unlock was 25%.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Ebil eWatches — complete either keychip quest",
    "ingredients": [
     [
      "eWatch",
      5
     ]
    ]
   },
   {
    "name": "Ebil ePhones — complete either keychip quest",
    "ingredients": [
     [
      "ePhone",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Alpha Rogue Knives",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "quest-choice",
  "title": "Twilly — Black Friday War",
  "ingredients": [],
  "gates": [
   "Historical Black Friday War quest; verify availability",
   "Repeat until the item drops"
  ],
  "note": "Random reward from either device quest. Historical war unlock was 25%.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Ebil eWatches — complete either keychip quest",
    "ingredients": [
     [
      "eWatch",
      5
     ]
    ]
   },
   {
    "name": "Ebil ePhones — complete either keychip quest",
    "ingredients": [
     [
      "ePhone",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Rage Medal",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/twilly-s-quests",
  "kind": "legacy",
  "title": "Rage Medal Turn-in",
  "ingredients": [],
  "gates": [
   "Rare historical reward; verify availability"
  ],
  "note": "The quest requires ten temporary Rage Medals and yields the rare inventory Rage Medal. Identical displayed names do not establish inventory identity; no self-referential material checklist.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Historical turn-in (temporary quest drop)",
    "ingredients": [
     [
      "Rage Medal",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Astice's Claw",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/beleen-s-quests",
  "kind": "quest-choice",
  "title": "Beleen — Astice",
  "ingredients": [],
  "gates": [
   "Membership required"
  ],
  "note": "Two guaranteed claws per completion; access in game not verified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Broken Claw turn-in (2 claws; member)",
    "ingredients": [
     [
      "Broken Claw",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Beleen's Gratitude",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/beleen-s-quests",
  "kind": "quest-choice",
  "title": "Beleen — sea quests",
  "ingredients": [],
  "gates": [
   "Confirm access to the selected quest"
  ],
  "note": "Selected guaranteed routes, not an exhaustive list. The combined reward grants both currencies.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Fishwing and MerSiren turn-in (2 of each currency)",
    "ingredients": [
     [
      "Fishwing Defeated",
      6
     ],
     [
      "MerSiren Defeated",
      8
     ]
    ]
   },
   {
    "name": "Water Elemental turn-in (1 gratitude)",
    "ingredients": [
     [
      "Water Elemental Defeated",
      5
     ]
    ]
   },
   {
    "name": "Fishwing turn-in (1 gratitude)",
    "ingredients": [
     [
      "Fishwing Shooed",
      13
     ]
    ]
   }
  ]
 },
 {
  "name": "Townspeople's Affection",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/beleen-s-quests",
  "kind": "quest-choice",
  "title": "Beleen — sea quests",
  "ingredients": [],
  "gates": [
   "Confirm access to the selected quest"
  ],
  "note": "Selected guaranteed routes, not an exhaustive list. The combined reward grants both currencies.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Fishwing and MerSiren turn-in (2 of each currency)",
    "ingredients": [
     [
      "Fishwing Defeated",
      6
     ],
     [
      "MerSiren Defeated",
      8
     ]
    ]
   }
  ]
 },
 {
  "name": "Carnaval Invitation",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/beleen-s-quests",
  "kind": "quest-choice",
  "title": "Beleen — Carnaval",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Each listed quest grants one item. Sequential quests have separate unlock requirements; do not sum them as a recipe for one material.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Party Crashers",
    "ingredients": [
     [
      "Party Crashers Crushed",
      10
     ]
    ]
   },
   {
    "name": "Party Poopers",
    "ingredients": [
     [
      "Party Poopers Pooped",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Carnaval Supplies",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/beleen-s-quests",
  "kind": "quest-choice",
  "title": "Beleen — Carnaval",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Each listed quest grants one item. Sequential quests have separate unlock requirements; do not sum them as a recipe for one material.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Chickencow Meat",
    "ingredients": [
     [
      "Chickencow Meat",
      4
     ]
    ]
   },
   {
    "name": "Purple Slime Juice",
    "ingredients": [
     [
      "Purple Slime Juice",
      5
     ]
    ]
   },
   {
    "name": "Spotlights",
    "ingredients": [
     [
      "Spotlights Acquired",
      6
     ]
    ]
   }
  ]
 },
 {
  "name": "Costume Material",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/beleen-s-quests",
  "kind": "quest-choice",
  "title": "Beleen — Carnaval",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Each listed quest grants one item. Sequential quests have separate unlock requirements; do not sum them as a recipe for one material.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Spidersilk",
    "ingredients": [
     [
      "Spidersilk Collected",
      6
     ]
    ]
   },
   {
    "name": "Body Paint",
    "ingredients": [
     [
      "Body Paint",
      6
     ]
    ]
   }
  ]
 },
 {
  "name": "Glamorous Material",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/beleen-s-quests",
  "kind": "quest-choice",
  "title": "Beleen — Carnaval",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Each listed quest grants one item. Sequential quests have separate unlock requirements; do not sum them as a recipe for one material.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Feathers",
    "ingredients": [
     [
      "Feathers Plucked",
      6
     ]
    ]
   },
   {
    "name": "Jewels",
    "ingredients": [
     [
      "Shiny Jewels",
      6
     ]
    ]
   },
   {
    "name": "Glitter",
    "ingredients": [
     [
      "Glitter Gained",
      6
     ]
    ]
   }
  ]
 },
 {
  "name": "Festa da Ferocious",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/beleen-s-quests",
  "kind": "quest-choice",
  "title": "Beleen — Carnaval Floats",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability"
  ],
  "note": "One attempt; random reward.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Float construction (random reward)",
    "ingredients": [
     [
      "Festive Feathers",
      5
     ],
     [
      "Float Thingumajigs",
      3
     ],
     [
      "Terra Tree Wood",
      5
     ],
     [
      "White Streamers",
      2
     ]
    ]
   }
  ]
 },
 {
  "name": "Fuchsia Dye",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/beleen-s-quests",
  "kind": "quest-choice",
  "title": "Beleen — dye quests",
  "ingredients": [],
  "gates": [
   "Check quest access"
  ],
  "note": "Guaranteed yields for selected routes; alternatives not summed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Flower collection (8 dyes)",
    "ingredients": [
     [
      "Fandango Flower",
      5
     ],
     [
      "Lotus Flower",
      4
     ]
    ]
   },
   {
    "name": "Pigment and flowers (25 dyes; member)",
    "ingredients": [
     [
      "Carmine Pigment",
      4
     ],
     [
      "Cerise Flower",
      3
     ],
     [
      "Anthurium Flower",
      1
     ]
    ]
   },
   {
    "name": "Garnet and Spinel (50 dyes; member)",
    "ingredients": [
     [
      "Garnet Gem",
      2
     ],
     [
      "Spinel Gem",
      6
     ]
    ]
   }
  ]
 },
 {
  "name": "Sparkles",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/beleen-s-quests",
  "kind": "quest-choice",
  "title": "Beleen — Hero's Heart Day",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability"
  ],
  "note": "Selected confirmed quests. Some rewards are selectable; The Purest Gifts guarantees three Sparkles.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "The Cerise Gift Box (choose 3 Sparkles)",
    "ingredients": [
     [
      "Cerise Box Found",
      1
     ]
    ]
   },
   {
    "name": "The Ruby Gift Box (choose 3 Sparkles)",
    "ingredients": [
     [
      "Ruby Box Found",
      1
     ]
    ]
   },
   {
    "name": "The Purest Gifts (3 guaranteed)",
    "ingredients": [
     [
      "Stolen Gem Found",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Aura of Awe",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/valencia-s-quests",
  "kind": "quest",
  "title": "Evolve Your Awe Weapon",
  "ingredients": [
   [
    "Evolution of Awe",
    13
   ]
  ],
  "gates": [
   "Complete Find the Runes!",
   "Membership required for this quest"
  ],
  "note": "Direct reward; no claim about all monster drop rates.",
  "checked": "2026-11-30"
 },
 {
  "name": "Breastplate Fragment",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/valencia-s-quests",
  "kind": "quest",
  "title": "Breastplate of Awe fragment quest",
  "ingredients": [
   [
    "Breastplate Shard",
    10
   ]
  ],
  "gates": [
   "Choose one eligible pass route: Legendary Awe Pass (member), Guardian Awe Pass (level 35, Blade of Awe rank 5), or Armor of Awe Pass (level 55, rank 10)"
  ],
  "note": "Identical direct shard cost across the listed pass variants; yields one fragment. Relic crafting is a separate stage.",
  "checked": "2026-11-30"
 },
 {
  "name": "Cape Fragment",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/valencia-s-quests",
  "kind": "quest",
  "title": "Cape of Awe fragment quest",
  "ingredients": [
   [
    "Cape Shard",
    1
   ]
  ],
  "gates": [
   "Choose one eligible pass route: Legendary Awe Pass (member), Guardian Awe Pass (level 35, Blade of Awe rank 5), or Armor of Awe Pass (level 55, rank 10)"
  ],
  "note": "Identical direct shard cost across the listed pass variants; yields one fragment. Relic crafting is a separate stage.",
  "checked": "2026-11-30"
 },
 {
  "name": "Gauntlet Fragment",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/valencia-s-quests",
  "kind": "quest",
  "title": "Gauntlet of Awe fragment quest",
  "ingredients": [
   [
    "Gauntlet Shard",
    5
   ]
  ],
  "gates": [
   "Choose one eligible pass route: Legendary Awe Pass (member), Guardian Awe Pass (level 35, Blade of Awe rank 5), or Armor of Awe Pass (level 55, rank 10)"
  ],
  "note": "Identical direct shard cost across the listed pass variants; yields one fragment. Relic crafting is a separate stage.",
  "checked": "2026-11-30"
 },
 {
  "name": "Greaves Fragment",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/valencia-s-quests",
  "kind": "quest",
  "title": "Greaves of Awe fragment quest",
  "ingredients": [
   [
    "Greaves Shard",
    15
   ]
  ],
  "gates": [
   "Choose one eligible pass route: Legendary Awe Pass (member), Guardian Awe Pass (level 35, Blade of Awe rank 5), or Armor of Awe Pass (level 55, rank 10)"
  ],
  "note": "Identical direct shard cost across the listed pass variants; yields one fragment. Relic crafting is a separate stage.",
  "checked": "2026-11-30"
 },
 {
  "name": "Helm Fragment",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/valencia-s-quests",
  "kind": "quest",
  "title": "Helm of Awe fragment quest",
  "ingredients": [
   [
    "Helm Shard",
    5
   ]
  ],
  "gates": [
   "Choose one eligible pass route: Legendary Awe Pass (member), Guardian Awe Pass (level 35, Blade of Awe rank 5), or Armor of Awe Pass (level 55, rank 10)"
  ],
  "note": "Identical direct shard cost across the listed pass variants; yields one fragment. Relic crafting is a separate stage.",
  "checked": "2026-11-30"
 },
 {
  "name": "Pauldron Fragment",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/valencia-s-quests",
  "kind": "quest",
  "title": "Pauldron of Awe fragment quest",
  "ingredients": [
   [
    "Pauldron Shard",
    15
   ]
  ],
  "gates": [
   "Choose one eligible pass route: Legendary Awe Pass (member), Guardian Awe Pass (level 35, Blade of Awe rank 5), or Armor of Awe Pass (level 55, rank 10)"
  ],
  "note": "Identical direct shard cost across the listed pass variants; yields one fragment. Relic crafting is a separate stage.",
  "checked": "2026-11-30"
 },
 {
  "name": "Vambrace Fragment",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/valencia-s-quests",
  "kind": "quest",
  "title": "Vambrace of Awe fragment quest",
  "ingredients": [
   [
    "Vambrace Shard",
    15
   ]
  ],
  "gates": [
   "Choose one eligible pass route: Legendary Awe Pass (member), Guardian Awe Pass (level 35, Blade of Awe rank 5), or Armor of Awe Pass (level 55, rank 10)"
  ],
  "note": "Identical direct shard cost across the listed pass variants; yields one fragment. Relic crafting is a separate stage.",
  "checked": "2026-11-30"
 },
 {
  "name": "Crimson Silk",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/empress-ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Victor Matsuri",
  "ingredients": [],
  "gates": [
   "Complete preceding quests as required"
  ],
  "note": "Selected listed routes; guaranteed and random rewards explicitly distinguished. Other routes not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "In Kuzunoha's Image (random)",
    "ingredients": [
     [
      "Sunny Fox Tail",
      1
     ]
    ]
   },
   {
    "name": "Embodiment of Scarlet (random)",
    "ingredients": [
     [
      "Bloodsoaked Omamori",
      1
     ]
    ]
   },
   {
    "name": "Kanmu Heishi (one of each silk guaranteed)",
    "ingredients": [
     [
      "Agehachou Crest",
      1
     ]
    ]
   },
   {
    "name": "Onihitokuchi (guaranteed Crimson)",
    "ingredients": [
     [
      "Broken Oni Horn",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Midnight Silk",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/empress-ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Victor Matsuri",
  "ingredients": [],
  "gates": [
   "Complete preceding quests as required"
  ],
  "note": "Selected listed routes; guaranteed and random rewards explicitly distinguished. Other routes not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "In Kuzunoha's Image (random)",
    "ingredients": [
     [
      "Sunny Fox Tail",
      1
     ]
    ]
   },
   {
    "name": "Embodiment of Scarlet (random)",
    "ingredients": [
     [
      "Bloodsoaked Omamori",
      1
     ]
    ]
   },
   {
    "name": "Kanmu Heishi (one of each silk guaranteed)",
    "ingredients": [
     [
      "Agehachou Crest",
      1
     ]
    ]
   },
   {
    "name": "Tsukihime (guaranteed Midnight)",
    "ingredients": [
     [
      "Sunrise Amulet",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Jade Silk",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/empress-ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Victor Matsuri",
  "ingredients": [],
  "gates": [
   "Complete preceding quests as required"
  ],
  "note": "Selected listed routes; guaranteed and random rewards explicitly distinguished. Other routes not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "In Kuzunoha's Image (random)",
    "ingredients": [
     [
      "Sunny Fox Tail",
      1
     ]
    ]
   },
   {
    "name": "Embodiment of Scarlet (random)",
    "ingredients": [
     [
      "Bloodsoaked Omamori",
      1
     ]
    ]
   },
   {
    "name": "Kanmu Heishi (one of each silk guaranteed)",
    "ingredients": [
     [
      "Agehachou Crest",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Miko's Blessing",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/empress-ai-no-miko-s-quests",
  "kind": "quest-choice",
  "title": "Empress — Lunar New Year",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Variable reward quantity for the first quest; other yields guaranteed per listed completion.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Powder and spirits (2, 3 or 5 blessings)",
    "ingredients": [
     [
      "Funa-Yurei Powder",
      8
     ],
     [
      "Kappa Spirits",
      8
     ]
    ]
   },
   {
    "name": "Elixir (1 blessing)",
    "ingredients": [
     [
      "Xiandan Elixir",
      1
     ]
    ]
   },
   {
    "name": "Oni charm (3 blessings)",
    "ingredients": [
     [
      "Oni's Charm",
      14
     ]
    ]
   },
   {
    "name": "Shadow Menpo (6 blessings)",
    "ingredients": [
     [
      "Shadow Menpo",
      21
     ]
    ]
   }
  ]
 },
 {
  "name": "Aquella's Water Pumper",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/aquella-s-quests",
  "kind": "quest-choice",
  "title": "Aquella — Solar Festival",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Random reward from both cleanup quests; selected confirmed routes only.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Aloe Gel cleanup (random reward)",
    "ingredients": [
     [
      "Aloe Gel",
      8
     ]
    ]
   },
   {
    "name": "Clean Rag cleanup (random reward; complete previous quest)",
    "ingredients": [
     [
      "Clean Rag",
      7
     ]
    ]
   }
  ]
 },
 {
  "name": "Ceremonial Temple Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/aquella-s-quests",
  "kind": "quest-choice",
  "title": "Aquella — Solar Festival",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Random reward from both cleanup quests; selected confirmed routes only.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Aloe Gel cleanup (random reward)",
    "ingredients": [
     [
      "Aloe Gel",
      8
     ]
    ]
   },
   {
    "name": "Clean Rag cleanup (random reward; complete previous quest)",
    "ingredients": [
     [
      "Clean Rag",
      7
     ]
    ]
   }
  ]
 },
 {
  "name": "Ceremonial Temple Outfit",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/aquella-s-quests",
  "kind": "quest-choice",
  "title": "Aquella — Solar Festival",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Random reward from both cleanup quests; selected confirmed routes only.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Aloe Gel cleanup (random reward)",
    "ingredients": [
     [
      "Aloe Gel",
      8
     ]
    ]
   },
   {
    "name": "Clean Rag cleanup (random reward; complete previous quest)",
    "ingredients": [
     [
      "Clean Rag",
      7
     ]
    ]
   }
  ]
 },
 {
  "name": "Dual Ceremonial Temple Blades",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/aquella-s-quests",
  "kind": "quest-choice",
  "title": "Aquella — Solar Festival",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Random reward from both cleanup quests; selected confirmed routes only.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Aloe Gel cleanup (random reward)",
    "ingredients": [
     [
      "Aloe Gel",
      8
     ]
    ]
   },
   {
    "name": "Clean Rag cleanup (random reward; complete previous quest)",
    "ingredients": [
     [
      "Clean Rag",
      7
     ]
    ]
   }
  ]
 },
 {
  "name": "Ravine Temple Hair",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/aquella-s-quests",
  "kind": "quest-choice",
  "title": "Aquella — Solar Festival",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Random reward from both cleanup quests; selected confirmed routes only.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Aloe Gel cleanup (random reward)",
    "ingredients": [
     [
      "Aloe Gel",
      8
     ]
    ]
   },
   {
    "name": "Clean Rag cleanup (random reward; complete previous quest)",
    "ingredients": [
     [
      "Clean Rag",
      7
     ]
    ]
   }
  ]
 },
 {
  "name": "Ravine Temple Locks",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/aquella-s-quests",
  "kind": "quest-choice",
  "title": "Aquella — Solar Festival",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Random reward from both cleanup quests; selected confirmed routes only.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Aloe Gel cleanup (random reward)",
    "ingredients": [
     [
      "Aloe Gel",
      8
     ]
    ]
   },
   {
    "name": "Clean Rag cleanup (random reward; complete previous quest)",
    "ingredients": [
     [
      "Clean Rag",
      7
     ]
    ]
   }
  ]
 },
 {
  "name": "Sheathed Temple Blade",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/aquella-s-quests",
  "kind": "quest-choice",
  "title": "Aquella — Solar Festival",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Random reward from both cleanup quests; selected confirmed routes only.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Aloe Gel cleanup (random reward)",
    "ingredients": [
     [
      "Aloe Gel",
      8
     ]
    ]
   },
   {
    "name": "Clean Rag cleanup (random reward; complete previous quest)",
    "ingredients": [
     [
      "Clean Rag",
      7
     ]
    ]
   }
  ]
 },
 {
  "name": "Horc Slime Dumper",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/aquella-s-quests",
  "kind": "quest-choice",
  "title": "Aquella — Solar Festival",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Listed random reward; no guaranteed acquisition.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Water Gun recovery (random reward)",
    "ingredients": [
     [
      "Water Gun",
      3
     ]
    ]
   },
   {
    "name": "Aloe Gel cleanup (random reward)",
    "ingredients": [
     [
      "Aloe Gel",
      8
     ]
    ]
   },
   {
    "name": "Clean Rag cleanup (random reward)",
    "ingredients": [
     [
      "Clean Rag",
      7
     ]
    ]
   }
  ]
 },
 {
  "name": "Water Drop",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/aquella-s-quests",
  "kind": "quest-choice",
  "title": "Aquella — Solar Festival",
  "ingredients": [],
  "gates": [
   "Seasonal event; verify availability",
   "Complete preceding quests as required"
  ],
  "note": "Each selected route guarantees one Water Drop. Quest access may differ.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Mega Solar Sploosh",
    "ingredients": [
     [
      "Mega Solar Sploosh",
      3
     ]
    ]
   },
   {
    "name": "Water Balloon",
    "ingredients": [
     [
      "Water Balloon",
      5
     ]
    ]
   },
   {
    "name": "Aloe Gel",
    "ingredients": [
     [
      "Aloe Gel",
      5
     ]
    ]
   },
   {
    "name": "Water Gun",
    "ingredients": [
     [
      "Water Gun",
      3
     ]
    ]
   },
   {
    "name": "Solar Flair",
    "ingredients": [
     [
      "Solar Flair Defeated",
      1
     ]
    ]
   },
   {
    "name": "Cleanup Aloe Gel",
    "ingredients": [
     [
      "Aloe Gel",
      8
     ]
    ]
   },
   {
    "name": "Cleanup Clean Rag",
    "ingredients": [
     [
      "Clean Rag",
      7
     ]
    ]
   }
  ]
 },
 {
  "name": "Furry Ticket",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/neighbeleen-s-quests",
  "kind": "quest-choice",
  "title": "NeighBeleen — Pony vs Pony",
  "ingredients": [],
  "gates": [
   "Complete preceding story quests as required",
   "Available at Magic Meadow or seasonal Magic MeaDerp; confirm access"
  ],
  "note": "Initial quest and post-story group turn-in are separate methods. The latter grants multiple tickets; no additive recipe.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Initial story quest (once only; 1 ticket)",
    "ingredients": [
     [
      "Furball",
      1
     ]
    ]
   },
   {
    "name": "The Cutest Furbabies (complete The Pearly Gaits; 1 of each listed ticket)",
    "ingredients": [
     [
      "Furball",
      1
     ],
     [
      "Slobber Ball",
      1
     ],
     [
      "Foxy Floof",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Slobber Ticket",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/neighbeleen-s-quests",
  "kind": "quest-choice",
  "title": "NeighBeleen — Pony vs Pony",
  "ingredients": [],
  "gates": [
   "Complete preceding story quests as required",
   "Available at Magic Meadow or seasonal Magic MeaDerp; confirm access"
  ],
  "note": "Initial quest and post-story group turn-in are separate methods. The latter grants multiple tickets; no additive recipe.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Initial story quest (once only; 1 ticket)",
    "ingredients": [
     [
      "Slobber Ball",
      1
     ]
    ]
   },
   {
    "name": "The Cutest Furbabies (complete The Pearly Gaits; 1 of each listed ticket)",
    "ingredients": [
     [
      "Furball",
      1
     ],
     [
      "Slobber Ball",
      1
     ],
     [
      "Foxy Floof",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Floofy Ticket",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/neighbeleen-s-quests",
  "kind": "quest-choice",
  "title": "NeighBeleen — Pony vs Pony",
  "ingredients": [],
  "gates": [
   "Complete preceding story quests as required",
   "Available at Magic Meadow or seasonal Magic MeaDerp; confirm access"
  ],
  "note": "Initial quest and post-story group turn-in are separate methods. The latter grants multiple tickets; no additive recipe.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Initial story quest (once only; 1 ticket)",
    "ingredients": [
     [
      "Foxy Floof",
      1
     ]
    ]
   },
   {
    "name": "The Cutest Furbabies (complete The Pearly Gaits; 1 of each listed ticket)",
    "ingredients": [
     [
      "Furball",
      1
     ],
     [
      "Slobber Ball",
      1
     ],
     [
      "Foxy Floof",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Fancy Ticket",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/neighbeleen-s-quests",
  "kind": "quest-choice",
  "title": "NeighBeleen — Pony vs Pony",
  "ingredients": [],
  "gates": [
   "Complete preceding story quests as required",
   "Available at Magic Meadow or seasonal Magic MeaDerp; confirm access"
  ],
  "note": "Initial quest and post-story group turn-in are separate methods. The latter grants multiple tickets; no additive recipe.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Initial story quest (once only; 1 ticket)",
    "ingredients": [
     [
      "Fancy Feather",
      1
     ]
    ]
   },
   {
    "name": "Forest Friends Forever (complete The Pearly Gaits; 1 of each listed ticket)",
    "ingredients": [
     [
      "Fancy Feather",
      1
     ],
     [
      "Gold Carrot",
      1
     ],
     [
      "Toadstool",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Hoppy Ticket",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/neighbeleen-s-quests",
  "kind": "quest-choice",
  "title": "NeighBeleen — Pony vs Pony",
  "ingredients": [],
  "gates": [
   "Complete preceding story quests as required",
   "Available at Magic Meadow or seasonal Magic MeaDerp; confirm access"
  ],
  "note": "Initial quest and post-story group turn-in are separate methods. The latter grants multiple tickets; no additive recipe.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Initial story quest (once only; 1 ticket)",
    "ingredients": [
     [
      "Gold Carrot",
      1
     ]
    ]
   },
   {
    "name": "Forest Friends Forever (complete The Pearly Gaits; 1 of each listed ticket)",
    "ingredients": [
     [
      "Fancy Feather",
      1
     ],
     [
      "Gold Carrot",
      1
     ],
     [
      "Toadstool",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Mushy Ticket",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/neighbeleen-s-quests",
  "kind": "quest-choice",
  "title": "NeighBeleen — Pony vs Pony",
  "ingredients": [],
  "gates": [
   "Complete preceding story quests as required",
   "Available at Magic Meadow or seasonal Magic MeaDerp; confirm access"
  ],
  "note": "Initial quest and post-story group turn-in are separate methods. The latter grants multiple tickets; no additive recipe.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Initial story quest (once only; 1 ticket)",
    "ingredients": [
     [
      "Toadstool",
      1
     ]
    ]
   },
   {
    "name": "Forest Friends Forever (complete The Pearly Gaits; 1 of each listed ticket)",
    "ingredients": [
     [
      "Fancy Feather",
      1
     ],
     [
      "Gold Carrot",
      1
     ],
     [
      "Toadstool",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Bony Ticket",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/neighbeleen-s-quests",
  "kind": "quest-choice",
  "title": "NeighBeleen — Pony vs Pony",
  "ingredients": [],
  "gates": [
   "Complete preceding story quests as required",
   "Available at Magic Meadow or seasonal Magic MeaDerp; confirm access"
  ],
  "note": "Initial quest and post-story group turn-in are separate methods. The latter grants multiple tickets; no additive recipe.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Initial story quest (once only; 1 ticket)",
    "ingredients": [
     [
      "Skeleton Key",
      1
     ]
    ]
   },
   {
    "name": "Super Spooky Stuff (complete The Pearly Gaits; 1 of each listed ticket)",
    "ingredients": [
     [
      "Skeleton Key",
      1
     ],
     [
      "The MANE Culprit",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Pwny Ticket",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/neighbeleen-s-quests",
  "kind": "quest-choice",
  "title": "NeighBeleen — Pony vs Pony",
  "ingredients": [],
  "gates": [
   "Complete preceding story quests as required",
   "Available at Magic Meadow or seasonal Magic MeaDerp; confirm access"
  ],
  "note": "Initial quest and post-story group turn-in are separate methods. The latter grants multiple tickets; no additive recipe.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Initial story quest (once only; 1 ticket)",
    "ingredients": [
     [
      "The MANE Culprit",
      1
     ]
    ]
   },
   {
    "name": "Super Spooky Stuff (complete The Pearly Gaits; 1 of each listed ticket)",
    "ingredients": [
     [
      "Skeleton Key",
      1
     ],
     [
      "The MANE Culprit",
      1
     ]
    ]
   }
  ]
 }
];
const equipmentBatch9=[
 {
  "name": "Battle Sassafras 12 (Quest)",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/athon-s-quests",
  "kind": "quest-choice",
  "title": "Battlefield — Athon",
  "ingredients": [],
  "gates": [
   "Complete The Sword Of Hope",
   "Quest offered randomly until Quetzal's Power exhausted; then choose",
   "Rare reward; current availability not established"
  ],
  "note": "Source lists random rewards and selectable rewards separately. One eligible route per completion; verify seasonal access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Mana for the Magi (random)",
    "ingredients": [
     [
      "Potent Dried Slime",
      6
     ]
    ]
   },
   {
    "name": "Ballista Cables (choose one)",
    "ingredients": [
     [
      "Taunt Rope",
      6
     ]
    ]
   }
  ]
 },
 {
  "name": "Cute Santa",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/athon-s-quests",
  "kind": "quest-choice",
  "title": "Battlefield — Athon",
  "ingredients": [],
  "gates": [
   "Complete The Sword Of Hope",
   "Quest offered randomly until Quetzal's Power exhausted; then choose",
   "Membership required for reward"
  ],
  "note": "Source lists random rewards and selectable rewards separately. One eligible route per completion; verify seasonal access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Gathering Spell Components (random)",
    "ingredients": [
     [
      "Magic Embers",
      7
     ]
    ]
   },
   {
    "name": "Arrowheads for Archers (random)",
    "ingredients": [
     [
      "Arrowhead",
      25
     ]
    ]
   }
  ]
 },
 {
  "name": "Long Cute Santa's Hat",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/athon-s-quests",
  "kind": "quest-choice",
  "title": "Battlefield — Athon",
  "ingredients": [],
  "gates": [
   "Complete The Sword Of Hope",
   "Quest offered randomly until Quetzal's Power exhausted; then choose",
   "Membership required for reward"
  ],
  "note": "Source lists random rewards and selectable rewards separately. One eligible route per completion; verify seasonal access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Looking for Loggers (random)",
    "ingredients": [
     [
      "Large Logs",
      8
     ]
    ]
   },
   {
    "name": "Fetching Fletching Feathers (random)",
    "ingredients": [
     [
      "Bundle of Feathers",
      2
     ]
    ]
   }
  ]
 },
 {
  "name": "Reindeer Beanie",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/athon-s-quests",
  "kind": "quest-choice",
  "title": "Battlefield — Athon",
  "ingredients": [],
  "gates": [
   "Complete The Sword Of Hope",
   "Quest offered randomly until Quetzal's Power exhausted; then choose",
   "Membership required for reward"
  ],
  "note": "Source lists random rewards and selectable rewards separately. One eligible route per completion; verify seasonal access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Looking for Loggers (random)",
    "ingredients": [
     [
      "Large Logs",
      8
     ]
    ]
   },
   {
    "name": "Ballista Cables (choose one)",
    "ingredients": [
     [
      "Taunt Rope",
      6
     ]
    ]
   }
  ]
 },
 {
  "name": "Reindeer Beanie Locks",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/athon-s-quests",
  "kind": "quest-choice",
  "title": "Battlefield — Athon",
  "ingredients": [],
  "gates": [
   "Complete The Sword Of Hope",
   "Quest offered randomly until Quetzal's Power exhausted; then choose",
   "Membership required for reward"
  ],
  "note": "Source lists random rewards and selectable rewards separately. One eligible route per completion; verify seasonal access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Gathering Spell Components (random)",
    "ingredients": [
     [
      "Magic Embers",
      7
     ]
    ]
   },
   {
    "name": "Arrowheads for Archers (random)",
    "ingredients": [
     [
      "Arrowhead",
      25
     ]
    ]
   }
  ]
 },
 {
  "name": "Reindeer Locks with Nose",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/athon-s-quests",
  "kind": "quest-choice",
  "title": "Battlefield — Athon",
  "ingredients": [],
  "gates": [
   "Complete The Sword Of Hope",
   "Quest offered randomly until Quetzal's Power exhausted; then choose"
  ],
  "note": "Source lists random rewards and selectable rewards separately. One eligible route per completion; verify seasonal access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Gathering Spell Components (random)",
    "ingredients": [
     [
      "Magic Embers",
      7
     ]
    ]
   },
   {
    "name": "Arrowheads for Archers (random)",
    "ingredients": [
     [
      "Arrowhead",
      25
     ]
    ]
   }
  ]
 },
 {
  "name": "Reindeer Shag with Nose",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/athon-s-quests",
  "kind": "quest-choice",
  "title": "Battlefield — Athon",
  "ingredients": [],
  "gates": [
   "Complete The Sword Of Hope",
   "Quest offered randomly until Quetzal's Power exhausted; then choose"
  ],
  "note": "Source lists random rewards and selectable rewards separately. One eligible route per completion; verify seasonal access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Mana for the Magi (random)",
    "ingredients": [
     [
      "Potent Dried Slime",
      6
     ]
    ]
   },
   {
    "name": "Fetching Fletching Feathers (random)",
    "ingredients": [
     [
      "Bundle of Feathers",
      2
     ]
    ]
   }
  ]
 },
 {
  "name": "Sassafras' War Helm",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/athon-s-quests",
  "kind": "quest-choice",
  "title": "Battlefield — Athon",
  "ingredients": [],
  "gates": [
   "Complete The Sword Of Hope",
   "Quest offered randomly until Quetzal's Power exhausted; then choose"
  ],
  "note": "Source lists random rewards and selectable rewards separately. One eligible route per completion; verify seasonal access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Mana for the Magi (random)",
    "ingredients": [
     [
      "Potent Dried Slime",
      6
     ]
    ]
   },
   {
    "name": "Ballista Cables (choose one)",
    "ingredients": [
     [
      "Taunt Rope",
      6
     ]
    ]
   }
  ]
 },
 {
  "name": "Short Cute Santa's Hat",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/athon-s-quests",
  "kind": "quest-choice",
  "title": "Battlefield — Athon",
  "ingredients": [],
  "gates": [
   "Complete The Sword Of Hope",
   "Quest offered randomly until Quetzal's Power exhausted; then choose"
  ],
  "note": "Source lists random rewards and selectable rewards separately. One eligible route per completion; verify seasonal access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Looking for Loggers (random)",
    "ingredients": [
     [
      "Large Logs",
      8
     ]
    ]
   },
   {
    "name": "Fetching Fletching Feathers (random)",
    "ingredients": [
     [
      "Bundle of Feathers",
      2
     ]
    ]
   }
  ]
 },
 {
  "name": "Sub-Zero Axe",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/athon-s-quests",
  "kind": "quest-choice",
  "title": "Battlefield — Athon",
  "ingredients": [],
  "gates": [
   "Complete The Sword Of Hope",
   "Quest offered randomly until Quetzal's Power exhausted; then choose",
   "Membership required for reward"
  ],
  "note": "Source lists random rewards and selectable rewards separately. One eligible route per completion; verify seasonal access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Mana for the Magi (random)",
    "ingredients": [
     [
      "Potent Dried Slime",
      6
     ]
    ]
   },
   {
    "name": "Ballista Cables (choose one)",
    "ingredients": [
     [
      "Taunt Rope",
      6
     ]
    ]
   }
  ]
 },
 {
  "name": "Sub-Zero Hatchet",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/athon-s-quests",
  "kind": "quest-choice",
  "title": "Battlefield — Athon",
  "ingredients": [],
  "gates": [
   "Complete The Sword Of Hope",
   "Quest offered randomly until Quetzal's Power exhausted; then choose"
  ],
  "note": "Source lists random rewards and selectable rewards separately. One eligible route per completion; verify seasonal access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Gathering Spell Components (random)",
    "ingredients": [
     [
      "Magic Embers",
      7
     ]
    ]
   },
   {
    "name": "Arrowheads for Archers (random)",
    "ingredients": [
     [
      "Arrowhead",
      25
     ]
    ]
   }
  ]
 },
 {
  "name": "Harvest Hunter Horns",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/brentan-s-quests",
  "kind": "quest-choice",
  "title": "Feast War Good — Brentan",
  "ingredients": [],
  "gates": [
   "Seasonal; verify availability"
  ],
  "note": "One selected reward per completion.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Piles of Food (choose one)",
    "ingredients": [
     [
      "Pile of Food",
      5
     ]
    ]
   },
   {
    "name": "Mega Piles of Food (choose one)",
    "ingredients": [
     [
      "Mega Pile of Food",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Harvest Hunter Hair",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/brentan-s-quests",
  "kind": "quest-choice",
  "title": "Feast War Good — Brentan",
  "ingredients": [],
  "gates": [
   "Seasonal; verify availability"
  ],
  "note": "One selected reward per completion.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Piles of Food (choose one)",
    "ingredients": [
     [
      "Pile of Food",
      5
     ]
    ]
   },
   {
    "name": "Mega Piles of Food (choose one)",
    "ingredients": [
     [
      "Mega Pile of Food",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Harvest Hunter Quiver Cape",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/brentan-s-quests",
  "kind": "quest",
  "title": "Just Had to be Doom Knights",
  "ingredients": [
   [
    "Doom Knight Badge",
    3
   ]
  ],
  "gates": [
   "Complete Piles of Food",
   "Seasonal; verify availability",
   "Choose Harvest Hunter Quiver Cape as reward"
  ],
  "note": "One selected reward; other faction routes not reviewed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Harvest Hunter Bow",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/brentan-s-quests",
  "kind": "quest",
  "title": "Just Had to be Doom Knights",
  "ingredients": [
   [
    "Doom Knight Badge",
    3
   ]
  ],
  "gates": [
   "Complete Piles of Food",
   "Seasonal; verify availability",
   "Choose Harvest Hunter Bow as reward"
  ],
  "note": "One selected reward; other faction routes not reviewed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Harvest Hunter Bow + Quiver",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/brentan-s-quests",
  "kind": "quest",
  "title": "Take Out the Commanders",
  "ingredients": [
   [
    "Commander's Helmet",
    3
   ]
  ],
  "gates": [
   "Complete Just Had to be Doom Knights",
   "Seasonal; verify availability",
   "Choose Harvest Hunter Bow + Quiver as reward",
   "Membership required for reward"
  ],
  "note": "One selected reward; other faction routes not reviewed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Hunter's Gutter Daggers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/brentan-s-quests",
  "kind": "quest",
  "title": "Take Out the Commanders",
  "ingredients": [
   [
    "Commander's Helmet",
    3
   ]
  ],
  "gates": [
   "Complete Just Had to be Doom Knights",
   "Seasonal; verify availability",
   "Choose Hunter's Gutter Daggers as reward"
  ],
  "note": "One selected reward; other faction routes not reviewed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Harvest Hunter's Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/brentan-s-quests",
  "kind": "quest",
  "title": "Take Out the Commanders",
  "ingredients": [
   [
    "Commander's Helmet",
    3
   ]
  ],
  "gates": [
   "Complete Just Had to be Doom Knights",
   "Seasonal; verify availability",
   "Choose Harvest Hunter's Blade as reward"
  ],
  "note": "One selected reward; other faction routes not reviewed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dual Harvest Hunter's Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/brentan-s-quests",
  "kind": "quest",
  "title": "Take Out the Commanders",
  "ingredients": [
   [
    "Commander's Helmet",
    3
   ]
  ],
  "gates": [
   "Complete Just Had to be Doom Knights",
   "Seasonal; verify availability",
   "Choose Dual Harvest Hunter's Blade as reward",
   "Membership required for reward"
  ],
  "note": "One selected reward; other faction routes not reviewed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Good Defender Badge",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/brentan-s-quests",
  "kind": "quest-choice",
  "title": "Grim Attack — Brentan",
  "ingredients": [],
  "gates": [
   "Seasonal; verify availability"
  ],
  "note": "Guaranteed output per eligible completion; inventory currency, not a character achievement.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Time To Think (3 badges)",
    "ingredients": [
     [
      "Bad Dreams",
      9
     ]
    ]
   },
   {
    "name": "Know First, Then Do (member; 5 badges)",
    "ingredients": [
     [
      "Intel Doc",
      7
     ]
    ]
   }
  ]
 },
 {
  "name": "Curved Beastbow of the Underworld",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/legion-weaponscrafter-s-quest",
  "kind": "quest-choice",
  "title": "Legion Weaponscrafter",
  "ingredients": [],
  "gates": [
   "For this route: own Legion Weaponscrafter (no longer obtainable)"
  ],
  "note": "Random reward; per-attempt ingredients only. Undead Weaponscrafter route exists but not verified in this batch.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Legion Weaponscrafter (random reward)",
    "ingredients": [
     [
      "Red Dragon's Fang",
      1
     ],
     [
      "Kathool Scale",
      1
     ],
     [
      "Blood Titan's Badge",
      1
     ],
     [
      "Desterrat Moya tentacle",
      1
     ],
     [
      "Fluffy's Wishbone",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Dual Underworld Reavers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/legion-weaponscrafter-s-quest",
  "kind": "quest-choice",
  "title": "Legion Weaponscrafter",
  "ingredients": [],
  "gates": [
   "For this route: own Legion Weaponscrafter (no longer obtainable)"
  ],
  "note": "Random reward; per-attempt ingredients only. Undead Weaponscrafter route exists but not verified in this batch.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Legion Weaponscrafter (random reward)",
    "ingredients": [
     [
      "Red Dragon's Fang",
      1
     ],
     [
      "Kathool Scale",
      1
     ],
     [
      "Blood Titan's Badge",
      1
     ],
     [
      "Desterrat Moya tentacle",
      1
     ],
     [
      "Fluffy's Wishbone",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Eye of the Underworld",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/legion-weaponscrafter-s-quest",
  "kind": "quest-choice",
  "title": "Legion Weaponscrafter",
  "ingredients": [],
  "gates": [
   "For this route: own Legion Weaponscrafter (no longer obtainable)"
  ],
  "note": "Random reward; per-attempt ingredients only. Undead Weaponscrafter route exists but not verified in this batch.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Legion Weaponscrafter (random reward)",
    "ingredients": [
     [
      "Red Dragon's Fang",
      1
     ],
     [
      "Kathool Scale",
      1
     ],
     [
      "Blood Titan's Badge",
      1
     ],
     [
      "Desterrat Moya tentacle",
      1
     ],
     [
      "Fluffy's Wishbone",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Eye of the Underworld Scythe",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/legion-weaponscrafter-s-quest",
  "kind": "quest-choice",
  "title": "Legion Weaponscrafter",
  "ingredients": [],
  "gates": [
   "For this route: own Legion Weaponscrafter (no longer obtainable)"
  ],
  "note": "Random reward; per-attempt ingredients only. Undead Weaponscrafter route exists but not verified in this batch.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Legion Weaponscrafter (random reward)",
    "ingredients": [
     [
      "Red Dragon's Fang",
      1
     ],
     [
      "Kathool Scale",
      1
     ],
     [
      "Blood Titan's Badge",
      1
     ],
     [
      "Desterrat Moya tentacle",
      1
     ],
     [
      "Fluffy's Wishbone",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Menacing Underworld Dagger",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/legion-weaponscrafter-s-quest",
  "kind": "quest-choice",
  "title": "Legion Weaponscrafter",
  "ingredients": [],
  "gates": [
   "For this route: own Legion Weaponscrafter (no longer obtainable)"
  ],
  "note": "Random reward; per-attempt ingredients only. Undead Weaponscrafter route exists but not verified in this batch.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Legion Weaponscrafter (random reward)",
    "ingredients": [
     [
      "Red Dragon's Fang",
      1
     ],
     [
      "Kathool Scale",
      1
     ],
     [
      "Blood Titan's Badge",
      1
     ],
     [
      "Desterrat Moya tentacle",
      1
     ],
     [
      "Fluffy's Wishbone",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Shadow Eye of the Underworld",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/legion-weaponscrafter-s-quest",
  "kind": "quest-choice",
  "title": "Legion Weaponscrafter",
  "ingredients": [],
  "gates": [
   "For this route: own Legion Weaponscrafter (no longer obtainable)"
  ],
  "note": "Random reward; per-attempt ingredients only. Undead Weaponscrafter route exists but not verified in this batch.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Legion Weaponscrafter (random reward)",
    "ingredients": [
     [
      "Red Dragon's Fang",
      1
     ],
     [
      "Kathool Scale",
      1
     ],
     [
      "Blood Titan's Badge",
      1
     ],
     [
      "Desterrat Moya tentacle",
      1
     ],
     [
      "Fluffy's Wishbone",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Underworld Reavers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/legion-weaponscrafter-s-quest",
  "kind": "quest-choice",
  "title": "Legion Weaponscrafter",
  "ingredients": [],
  "gates": [
   "For this route: own Legion Weaponscrafter (no longer obtainable)"
  ],
  "note": "Random reward; per-attempt ingredients only. Undead Weaponscrafter route exists but not verified in this batch.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Legion Weaponscrafter (random reward)",
    "ingredients": [
     [
      "Red Dragon's Fang",
      1
     ],
     [
      "Kathool Scale",
      1
     ],
     [
      "Blood Titan's Badge",
      1
     ],
     [
      "Desterrat Moya tentacle",
      1
     ],
     [
      "Fluffy's Wishbone",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Ancient Artifact",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/cysero-s-quests",
  "kind": "quest-choice",
  "title": "Artifact Hunter dailies",
  "ingredients": [],
  "gates": [
   "Rare historical quest; confirm access",
   "Daily limit per quest"
  ],
  "note": "Guaranteed yield per eligible completion.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Artifact Hunter Quest Legend (4; member)",
    "ingredients": [
     [
      "Rare Artifact",
      1
     ]
    ]
   },
   {
    "name": "Artifact Class Daily (2)",
    "ingredients": [
     [
      "Rare Artifact",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "C-Armor Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/cysero-s-quests",
  "kind": "quest-choice",
  "title": "Deadmoor daily quests",
  "ingredients": [],
  "gates": [
   "Complete The Confrontation",
   "Daily limit per quest"
  ],
  "note": "Guaranteed token output; choose eligible route.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Nightmare Fire (1)",
    "ingredients": [
     [
      "Nightmare Fire",
      1
     ]
    ]
   },
   {
    "name": "Naturally Unlucky (2; member)",
    "ingredients": [
     [
      "Unlucky Horseshoe",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "C-Hammer Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/cysero-s-quests",
  "kind": "quest-choice",
  "title": "Deadmoor daily quests",
  "ingredients": [],
  "gates": [
   "Complete The Confrontation",
   "Own Mad Weaponsmith",
   "Daily limit per quest"
  ],
  "note": "Guaranteed token output; armor possession is an access requirement.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Links To The Past (1)",
    "ingredients": [
     [
      "Geist's Chain Link",
      1
     ]
    ]
   },
   {
    "name": "Spooky Lint (2; member)",
    "ingredients": [
     [
      "Geist's Pocket Lint",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Soulflare (Misc)",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/cysero-s-quests",
  "kind": "quest",
  "title": "Cyser-Os!",
  "ingredients": [
   [
    "Box of Cyser-Os",
    3
   ]
  ],
  "gates": [
   "Have A Golden Blade quest accepted"
  ],
  "note": "Source links the Soulflare reward; exact raw Misc label retained.",
  "checked": "2026-11-30"
 },
 {
  "name": "Temporal Sock Fiber",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/cysero-s-quests",
  "kind": "quest-choice",
  "title": "Cysero — Sys-Zero quests",
  "ingredients": [],
  "gates": [
   "Choose eligible variant; verify quest access"
  ],
  "note": "Guaranteed reward quantities, not cumulative requirements.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Sys-Zero Goggles turn-in (1 fiber)",
    "ingredients": [
     [
      "Sys-Zero Goggles",
      1
     ]
    ]
   },
   {
    "name": "Member turn-in (2 fibers)",
    "ingredients": [
     [
      "Sys-Zero Goggles",
      1
     ]
    ]
   },
   {
    "name": "Star Captain ownership route (2 fibers)",
    "ingredients": [
     [
      "Sys-Zero Goggles",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Chaorrupted Gem",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/warlic-s-quests",
  "kind": "quest-choice",
  "title": "The Span — historical Warlic quests",
  "ingredients": [],
  "gates": [
   "Rare quests; membership required; current availability not established"
  ],
  "note": "Source's Items Required gives one Chaorrupted Shard for both historical quests. No inference from flavor text.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Chaorrupted Golem quest (6 gems)",
    "ingredients": [
     [
      "Chaorrupted Shard",
      1
     ]
    ]
   },
   {
    "name": "Shadowscythe Golem quest (6 gems)",
    "ingredients": [
     [
      "Chaorrupted Shard",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Mystic Shards",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/warlic-s-quests",
  "kind": "quest-choice",
  "title": "Help Professor Warlic",
  "ingredients": [],
  "gates": [
   "Complete Welcome to Dragonrune Hall"
  ],
  "note": "One source-confirmed route; no guaranteed random bonus. Other quests not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Help Professor Warlic (4 guaranteed)",
    "ingredients": [
     [
      "Water Core",
      1
     ],
     [
      "Fire Core",
      1
     ],
     [
      "Air Core",
      1
     ],
     [
      "Earth Core",
      1
     ],
     [
      "Mana Core",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Mystic Quills",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/warlic-s-quests",
  "kind": "quest-choice",
  "title": "Help Professor Warlic",
  "ingredients": [],
  "gates": [
   "Complete Welcome to Dragonrune Hall"
  ],
  "note": "One source-confirmed route; no guaranteed random bonus. Other quests not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Help Professor Warlic (random 4)",
    "ingredients": [
     [
      "Water Core",
      1
     ],
     [
      "Fire Core",
      1
     ],
     [
      "Air Core",
      1
     ],
     [
      "Earth Core",
      1
     ],
     [
      "Mana Core",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Mystic Parchment",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/warlic-s-quests",
  "kind": "quest-choice",
  "title": "Help Professor Warlic",
  "ingredients": [],
  "gates": [
   "Complete Welcome to Dragonrune Hall"
  ],
  "note": "One source-confirmed route; no guaranteed random bonus. Other quests not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Help Professor Warlic (random 4)",
    "ingredients": [
     [
      "Water Core",
      1
     ],
     [
      "Fire Core",
      1
     ],
     [
      "Air Core",
      1
     ],
     [
      "Earth Core",
      1
     ],
     [
      "Mana Core",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Steel Ingot",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/warlic-s-quests",
  "kind": "quest-choice",
  "title": "Mount Maleno — Warlic",
  "ingredients": [],
  "gates": [
   "Verify quest access"
  ],
  "note": "Guaranteed yield per eligible completion; no additive cost.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Standard quest (1 ingot)",
    "ingredients": [
     [
      "Elemental Ferrum",
      3
     ],
     [
      "Ferrum Blood",
      12
     ],
     [
      "Maleno Flicker",
      1
     ]
    ]
   },
   {
    "name": "Member quest (2 ingots)",
    "ingredients": [
     [
      "Elemental Ferrum",
      3
     ],
     [
      "Ferrum Blood",
      12
     ],
     [
      "Maleno Flicker",
      1
     ]
    ]
   }
  ]
 }
];
// Batch 10: selected war, dragon, cryostorm, Hyonix and Etherstorm acquisition methods.
const equipmentBatch10=[
 {
  "name": "Cursed Naval Blood Blade",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/flintfang-s-quests",
  "kind": "quest-choice",
  "title": "Bring Me the Bounty of the Black Veil!",
  "ingredients": [],
  "gates": [
   "Complete Black Veil Courier Service",
   "Historical rare Midnight War quest; Wiki notes turn-in buttons; confirm current access"
  ],
  "note": "Historical random reward, not guaranteed or currently obtainable by assumption.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Bring Me the Bounty of the Black Veil! (random)",
    "ingredients": [
     [
      "Black Veil Bounty",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Lunar Wolf",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/flintfang-s-quests",
  "kind": "quest-choice",
  "title": "Bring Me the Bounty of the Black Veil!",
  "ingredients": [],
  "gates": [
   "Complete Black Veil Courier Service",
   "Historical rare Midnight War quest; Wiki notes turn-in buttons; confirm current access"
  ],
  "note": "Historical random reward, not guaranteed or currently obtainable by assumption.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Bring Me the Bounty of the Black Veil! (random)",
    "ingredients": [
     [
      "Black Veil Bounty",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Lycan Shinobi",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/flintfang-s-quests",
  "kind": "quest-choice",
  "title": "Bring Me HUGE Bounties of the Black Veil!",
  "ingredients": [],
  "gates": [
   "Complete Black Veil Courier Service",
   "Historical rare Midnight War quest; Wiki notes turn-in buttons; confirm current access"
  ],
  "note": "Historical random reward; other NPC sources not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Bring Me HUGE Bounties of the Black Veil! (random)",
    "ingredients": [
     [
      "HUGE Black Veil Bounty",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Lycan Shinobi Scarf",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/flintfang-s-quests",
  "kind": "quest-choice",
  "title": "Bring Me HUGE Bounties of the Black Veil!",
  "ingredients": [],
  "gates": [
   "Complete Black Veil Courier Service",
   "Historical rare Midnight War quest; Wiki notes turn-in buttons; confirm current access"
  ],
  "note": "Historical random reward; other NPC sources not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Bring Me HUGE Bounties of the Black Veil! (random)",
    "ingredients": [
     [
      "HUGE Black Veil Bounty",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Lycan Spirit Katana",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/flintfang-s-quests",
  "kind": "quest-choice",
  "title": "Bring Me HUGE Bounties of the Black Veil!",
  "ingredients": [],
  "gates": [
   "Complete Black Veil Courier Service",
   "Historical rare Midnight War quest; Wiki notes turn-in buttons; confirm current access"
  ],
  "note": "Historical random reward; other NPC sources not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Bring Me HUGE Bounties of the Black Veil! (random)",
    "ingredients": [
     [
      "HUGE Black Veil Bounty",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Spirit Of Shinobi",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/flintfang-s-quests",
  "kind": "quest-choice",
  "title": "Bring Me HUGE Bounties of the Black Veil!",
  "ingredients": [],
  "gates": [
   "Complete Black Veil Courier Service",
   "Historical rare Midnight War quest; Wiki notes turn-in buttons; confirm current access"
  ],
  "note": "Historical random reward; other NPC sources not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Bring Me HUGE Bounties of the Black Veil! (random)",
    "ingredients": [
     [
      "HUGE Black Veil Bounty",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Cryostorm Warrior",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/abel-s-quests",
  "kind": "quest-choice",
  "title": "Cryostorm Tundra farming quests",
  "ingredients": [],
  "gates": [
   "Complete Defeat Ultra Karok"
  ],
  "note": "Only these two variants list these cosmetics; other crystal farming variants do not.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Trade for Glacial Crystals (non-member, random)",
    "ingredients": [
     [
      "Ice Chips",
      5
     ],
     [
      "Ice Wisps",
      5
     ],
     [
      "Ice Gems",
      5
     ],
     [
      "Ice Cores",
      5
     ]
    ]
   },
   {
    "name": "Trade for More Glacial Crystals (member only, random)",
    "ingredients": [
     [
      "Frigid Exaltation Essence",
      1
     ],
     [
      "Arctic Fragments",
      3
     ],
     [
      "Polar Scales",
      3
     ],
     [
      "Ice Gems",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Cryostorm Warrior Hair",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/abel-s-quests",
  "kind": "quest-choice",
  "title": "Cryostorm Tundra farming quests",
  "ingredients": [],
  "gates": [
   "Complete Defeat Ultra Karok"
  ],
  "note": "Only these two variants list these cosmetics; other crystal farming variants do not.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Trade for Glacial Crystals (non-member, random)",
    "ingredients": [
     [
      "Ice Chips",
      5
     ],
     [
      "Ice Wisps",
      5
     ],
     [
      "Ice Gems",
      5
     ],
     [
      "Ice Cores",
      5
     ]
    ]
   },
   {
    "name": "Trade for More Glacial Crystals (member only, random)",
    "ingredients": [
     [
      "Frigid Exaltation Essence",
      1
     ],
     [
      "Arctic Fragments",
      3
     ],
     [
      "Polar Scales",
      3
     ],
     [
      "Ice Gems",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Cryostorm Warrior Locks",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/abel-s-quests",
  "kind": "quest-choice",
  "title": "Cryostorm Tundra farming quests",
  "ingredients": [],
  "gates": [
   "Complete Defeat Ultra Karok"
  ],
  "note": "Only these two variants list these cosmetics; other crystal farming variants do not.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Trade for Glacial Crystals (non-member, random)",
    "ingredients": [
     [
      "Ice Chips",
      5
     ],
     [
      "Ice Wisps",
      5
     ],
     [
      "Ice Gems",
      5
     ],
     [
      "Ice Cores",
      5
     ]
    ]
   },
   {
    "name": "Trade for More Glacial Crystals (member only, random)",
    "ingredients": [
     [
      "Frigid Exaltation Essence",
      1
     ],
     [
      "Arctic Fragments",
      3
     ],
     [
      "Polar Scales",
      3
     ],
     [
      "Ice Gems",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Glaceran Gem",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/abel-s-quests",
  "kind": "quest-choice",
  "title": "Karok Vs Kezeroth! war quests",
  "ingredients": [],
  "gates": [
   "Complete Take it Down"
  ],
  "note": "Each eligible turn-in grants both items; not a combined ingredient requirement.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Fight For Karok! (guaranteed one of each)",
    "ingredients": [
     [
      "World Ender Medal",
      10
     ]
    ]
   },
   {
    "name": "(Mega) Fight For Karok! (guaranteed one of each)",
    "ingredients": [
     [
      "Mega World Ender Medal",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Ice Shard (1)",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/abel-s-quests",
  "kind": "quest-choice",
  "title": "Karok Vs Kezeroth! war quests",
  "ingredients": [],
  "gates": [
   "Complete Take it Down"
  ],
  "note": "Each eligible turn-in grants both items; not a combined ingredient requirement.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Fight For Karok! (guaranteed one of each)",
    "ingredients": [
     [
      "World Ender Medal",
      10
     ]
    ]
   },
   {
    "name": "(Mega) Fight For Karok! (guaranteed one of each)",
    "ingredients": [
     [
      "Mega World Ender Medal",
      5
     ]
    ]
   }
  ]
 },
 {
  "name": "Dragon Scales",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Ashfall Camp",
  "ingredients": [],
  "gates": [
   "Confirm quest access"
  ],
  "note": "Guaranteed five per completion; choose an eligible boss, not all three.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Infernus the Eight-Eyed (5 scales)",
    "ingredients": [
     [
      "Infernus Defeated",
      1
     ]
    ]
   },
   {
    "name": "Blackrawk Magebane (5 scales)",
    "ingredients": [
     [
      "Blackrawk Defeated",
      1
     ]
    ]
   },
   {
    "name": "Smoldur Blastfang (5 scales)",
    "ingredients": [
     [
      "Smoldur Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "DragonSlayer Trophy (Misc)",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Dragon Challenge",
  "ingredients": [],
  "gates": [
   "Complete preceding Dragon Challenge quests to unlock each daily"
  ],
  "note": "Earlier sequential quests also grant trophies (3–10 each); these are selected repeatable daily routes, not a complete chain or guaranteed access.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Slay the Avatar of Desolich (daily, 20 trophies)",
    "ingredients": [
     [
      "Desolich Slain",
      1
     ]
    ]
   },
   {
    "name": "Slay Desoloth (daily, 20 trophies)",
    "ingredients": [
     [
      "Slay Desoloth",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Elemental Embers",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Fire Plane Invasion",
  "ingredients": [],
  "gates": [
   "Confirm war quest access"
  ],
  "note": "Alternative turn-ins; one ember per eligible completion.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "War Medals (guaranteed 1)",
    "ingredients": [
     [
      "War Medal",
      5
     ]
    ]
   },
   {
    "name": "Mega War Medals (guaranteed 1)",
    "ingredients": [
     [
      "Mega War Medal",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Gilded Claw",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Razorclaw quests",
  "ingredients": [],
  "gates": [
   "Check quest-specific level and membership"
  ],
  "note": "Do not combine alternative costs; daily random rewards are not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Defeat the Dragon Thief (level 10, guaranteed 5)",
    "ingredients": [
     [
      "Poisoned Claw",
      1
     ]
    ]
   },
   {
    "name": "Cryptbreaker Daily Challenge (member, daily, random)",
    "ingredients": [
     [
      "Razorsharp Claw",
      1
     ]
    ]
   },
   {
    "name": "Razorclaw Daily Challenge (level 20, daily, random)",
    "ingredients": [
     [
      "Razorsharp Claw",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Gilded Fang",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Razorclaw quests",
  "ingredients": [],
  "gates": [
   "Check quest-specific level and membership"
  ],
  "note": "Do not combine alternative costs; daily random rewards are not guaranteed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Defeat the Dragon Thief (level 10, random)",
    "ingredients": [
     [
      "Poisoned Claw",
      1
     ]
    ]
   },
   {
    "name": "Cryptbreaker Daily Challenge (member, daily, random)",
    "ingredients": [
     [
      "Razorsharp Claw",
      1
     ]
    ]
   },
   {
    "name": "Razorclaw Daily Challenge (level 20, daily, random)",
    "ingredients": [
     [
      "Razorsharp Claw",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Prismatic Seams",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-quests",
  "kind": "quest-choice",
  "title": "Timestream War",
  "ingredients": [],
  "gates": [
   "Complete Dog Bites Back"
  ],
  "note": "Random drop from quest; no fixed number of attempts.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Timestream Medals (random 1)",
    "ingredients": [
     [
      "Timestream Medal",
      5
     ]
    ]
   },
   {
    "name": "Mega Timestream Medals (random 1)",
    "ingredients": [
     [
      "Mega Timestream Medal",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Facet of Hyonix",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/aria-s-quests",
  "kind": "quest-choice",
  "title": "Hyonix story quests",
  "ingredients": [],
  "gates": [
   "Complete preceding Hyonix quests (level 60 earlier in chain)"
  ],
  "note": "Quest labels describe story objectives; random rewards, no fixed farm total or repeatability claim.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Abyssal Sea quest (random)",
    "ingredients": [
     [
      "Abyssal Water",
      14
     ]
    ]
   },
   {
    "name": "Hyonix blood quest (random)",
    "ingredients": [
     [
      "Blood of Hyonix",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Water Weaver Scythe",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/aria-s-quests",
  "kind": "quest-choice",
  "title": "Hyonix story quests",
  "ingredients": [],
  "gates": [
   "Complete preceding Hyonix quests (level 60 earlier in chain)",
   "Reward is member equipment"
  ],
  "note": "Quest labels describe story objectives; random rewards, no fixed farm total or repeatability claim.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Midnight Sea quest (random)",
    "ingredients": [
     [
      "Midnight Spirits",
      12
     ]
    ]
   },
   {
    "name": "Hyonix blood quest (random)",
    "ingredients": [
     [
      "Blood of Hyonix",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Water Weaver Staff",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/aria-s-quests",
  "kind": "quest-choice",
  "title": "Hyonix story quests",
  "ingredients": [],
  "gates": [
   "Complete preceding Hyonix quests (level 60 earlier in chain)",
   "Reward is member equipment"
  ],
  "note": "Quest labels describe story objectives; random rewards, no fixed farm total or repeatability claim.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Sunlit Sea quest (random)",
    "ingredients": [
     [
      "Sunlight Water",
      10
     ]
    ]
   },
   {
    "name": "Hyonix blood quest (random)",
    "ingredients": [
     [
      "Blood of Hyonix",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Water Weaver Sword",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/aria-s-quests",
  "kind": "quest-choice",
  "title": "Hyonix story quests",
  "ingredients": [],
  "gates": [
   "Complete preceding Hyonix quests (level 60 earlier in chain)"
  ],
  "note": "Quest labels describe story objectives; random rewards, no fixed farm total or repeatability claim.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Hyonix treasure chest quest (random)",
    "ingredients": [
     [
      "Pirate's Clue",
      1
     ]
    ]
   },
   {
    "name": "Hyonix blood quest (random)",
    "ingredients": [
     [
      "Blood of Hyonix",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Water Weaver Swords",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/aria-s-quests",
  "kind": "quest-choice",
  "title": "Hyonix story quests",
  "ingredients": [],
  "gates": [
   "Complete preceding Hyonix quests (level 60 earlier in chain)"
  ],
  "note": "Quest labels describe story objectives; random rewards, no fixed farm total or repeatability claim.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Hyonix treasure chest quest (random)",
    "ingredients": [
     [
      "Pirate's Clue",
      1
     ]
    ]
   },
   {
    "name": "Hyonix blood quest (random)",
    "ingredients": [
     [
      "Blood of Hyonix",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Air Defender Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/hs-sakar-s-quests",
  "kind": "quest-choice",
  "title": "Etherstorm War quests",
  "ingredients": [],
  "gates": [
   "Check access to the corresponding Good/Evil war map"
  ],
  "note": "Same ingredients for either quest, each grants all four corresponding alignment tokens; do not add costs or assume membership for the second quest.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Redeem the Ether-Creatures! (member, guaranteed 6 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   },
   {
    "name": "Investigate the Ether-Taint! (guaranteed 3 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Earth Defender Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/hs-sakar-s-quests",
  "kind": "quest-choice",
  "title": "Etherstorm War quests",
  "ingredients": [],
  "gates": [
   "Check access to the corresponding Good/Evil war map"
  ],
  "note": "Same ingredients for either quest, each grants all four corresponding alignment tokens; do not add costs or assume membership for the second quest.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Redeem the Ether-Creatures! (member, guaranteed 6 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   },
   {
    "name": "Investigate the Ether-Taint! (guaranteed 3 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Fire Defender Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/hs-sakar-s-quests",
  "kind": "quest-choice",
  "title": "Etherstorm War quests",
  "ingredients": [],
  "gates": [
   "Check access to the corresponding Good/Evil war map"
  ],
  "note": "Same ingredients for either quest, each grants all four corresponding alignment tokens; do not add costs or assume membership for the second quest.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Redeem the Ether-Creatures! (member, guaranteed 6 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   },
   {
    "name": "Investigate the Ether-Taint! (guaranteed 3 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Water Defender Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/hs-sakar-s-quests",
  "kind": "quest-choice",
  "title": "Etherstorm War quests",
  "ingredients": [],
  "gates": [
   "Check access to the corresponding Good/Evil war map"
  ],
  "note": "Same ingredients for either quest, each grants all four corresponding alignment tokens; do not add costs or assume membership for the second quest.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Redeem the Ether-Creatures! (member, guaranteed 6 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   },
   {
    "name": "Investigate the Ether-Taint! (guaranteed 3 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Dark Air Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dr-rader-s-quests",
  "kind": "quest-choice",
  "title": "Etherstorm War quests",
  "ingredients": [],
  "gates": [
   "Check access to the corresponding Good/Evil war map"
  ],
  "note": "Same ingredients for either quest, each grants all four corresponding alignment tokens; do not add costs or assume membership for the second quest.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Slay the Ether-Creatures! (member, guaranteed 6 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   },
   {
    "name": "Investigate the Ether-Taint! (guaranteed 3 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Dark Earth Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dr-rader-s-quests",
  "kind": "quest-choice",
  "title": "Etherstorm War quests",
  "ingredients": [],
  "gates": [
   "Check access to the corresponding Good/Evil war map"
  ],
  "note": "Same ingredients for either quest, each grants all four corresponding alignment tokens; do not add costs or assume membership for the second quest.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Slay the Ether-Creatures! (member, guaranteed 6 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   },
   {
    "name": "Investigate the Ether-Taint! (guaranteed 3 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Dark Fire Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dr-rader-s-quests",
  "kind": "quest-choice",
  "title": "Etherstorm War quests",
  "ingredients": [],
  "gates": [
   "Check access to the corresponding Good/Evil war map"
  ],
  "note": "Same ingredients for either quest, each grants all four corresponding alignment tokens; do not add costs or assume membership for the second quest.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Slay the Ether-Creatures! (member, guaranteed 6 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   },
   {
    "name": "Investigate the Ether-Taint! (guaranteed 3 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   }
  ]
 },
 {
  "name": "Dark Water Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dr-rader-s-quests",
  "kind": "quest-choice",
  "title": "Etherstorm War quests",
  "ingredients": [],
  "gates": [
   "Check access to the corresponding Good/Evil war map"
  ],
  "note": "Same ingredients for either quest, each grants all four corresponding alignment tokens; do not add costs or assume membership for the second quest.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Slay the Ether-Creatures! (member, guaranteed 6 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   },
   {
    "name": "Investigate the Ether-Taint! (guaranteed 3 of each)",
    "ingredients": [
     [
      "Twisted Emu Feather",
      3
     ],
     [
      "Twisted Pelican Feather",
      3
     ],
     [
      "Twisted Hummingbird Feather",
      3
     ],
     [
      "Twisted Phoenix Feather",
      3
     ]
    ]
   }
  ]
 }
];
// Batch 11: Paragon, souls, Hollowborn and arena methods.
const equipmentBatch11=[
 {
  "name": "Dark Caster's Tome",
  "type": "Floor Item",
  "source": "https://aqwwiki.wikidot.com/hollowborn-paragon-quest-pet-s-quests",
  "kind": "quest-choice",
  "title": "Taking a Boat Trip",
  "ingredients": [],
  "gates": [
   "Own eligible Hollowborn Paragon Quest Pet; owner only; Wiki marks access requirement no longer obtainable"
  ],
  "note": "Selected random route; other pet alternatives not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Taking a Boat Trip (random)",
    "ingredients": [
     [
      "Sullen Soul Retrieved",
      8
     ],
     [
      "Wrathful Soul Taken",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Eternal Legion Sword",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/hollowborn-paragon-quest-pet-s-quests",
  "kind": "quest-choice",
  "title": "Taking a Boat Trip",
  "ingredients": [],
  "gates": [
   "Own eligible Hollowborn Paragon Quest Pet; owner only; Wiki marks access requirement no longer obtainable"
  ],
  "note": "Selected random route; other pet alternatives not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Taking a Boat Trip (random)",
    "ingredients": [
     [
      "Sullen Soul Retrieved",
      8
     ],
     [
      "Wrathful Soul Taken",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Legion Overfiend Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/hollowborn-paragon-quest-pet-s-quests",
  "kind": "quest-choice",
  "title": "Taking a Boat Trip",
  "ingredients": [],
  "gates": [
   "Own eligible Hollowborn Paragon Quest Pet; owner only; Wiki marks access requirement no longer obtainable"
  ],
  "note": "Selected random route; other pet alternatives not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Taking a Boat Trip (random)",
    "ingredients": [
     [
      "Sullen Soul Retrieved",
      8
     ],
     [
      "Wrathful Soul Taken",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Hollow Soul (Misc)",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/hollowborn-paragon-quest-pet-s-quests",
  "kind": "quest-choice",
  "title": "Hollowborn Paragon Quest Pet",
  "ingredients": [],
  "gates": [
   "Own eligible Hollowborn Paragon Quest Pet; owner only; Wiki marks access requirement no longer obtainable",
   "Complete Fail to the King"
  ],
  "note": "Guaranteed rewards; choose eligible route.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Clear a Path (1 soul, 20 Legion Tokens)",
    "ingredients": [
     [
      "Fotia Spirit Extinguished",
      7
     ],
     [
      "Fotia Elemental Vanquished",
      5
     ],
     [
      "Femme Cult Worshipper's Soul",
      2
     ]
    ]
   },
   {
    "name": "Time for Some Spring Cleaning (1 soul, 50 Legion Tokens)",
    "ingredients": [
     [
      "Nothing Heard",
      10
     ],
     [
      "Nothing To See",
      10
     ],
     [
      "Area Secured and Quiet",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Dracolich Baby Dragon",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/death-s-quests",
  "kind": "quest-choice",
  "title": "Baby Dragon exchanges",
  "ingredients": [],
  "gates": [
   "Member reward; red dragon quest member-only; frost dragon input rare"
  ],
  "note": "Alternative exchanges, not cumulative.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Turn Frost Dragon into Dracolich!",
    "ingredients": [
     [
      "Armored Baby Frost Dragon 08",
      1
     ]
    ]
   },
   {
    "name": "Turn Red Dragon into Dracolich",
    "ingredients": [
     [
      "Baby Red Dragon",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Dragon Defeated",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/death-s-quests",
  "kind": "quest-choice",
  "title": "Soul Hunter",
  "ingredients": [],
  "gates": [
   "Complete 500 Punches and 500 Kicks"
  ],
  "note": "All three guaranteed together; selected route only.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Soul Hunter (250,000 of each)",
    "ingredients": [
     [
      "Dreadhaven General's Soul Fragment",
      10
     ],
     [
      "Zakhvatchik's Soul Fragment",
      10
     ],
     [
      "Creel's Soul Fragment",
      10
     ]
    ]
   },
   {
    "name": "Soul Hunter (Legend; 500,000 of each)",
    "ingredients": [
     [
      "Dreadhaven General's Soul Fragment",
      10
     ],
     [
      "Zakhvatchik's Soul Fragment",
      10
     ],
     [
      "Creel's Soul Fragment",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Frogzard Defeated",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/death-s-quests",
  "kind": "quest-choice",
  "title": "Soul Hunter",
  "ingredients": [],
  "gates": [
   "Complete 500 Punches and 500 Kicks"
  ],
  "note": "All three guaranteed together; selected route only.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Soul Hunter (250,000 of each)",
    "ingredients": [
     [
      "Dreadhaven General's Soul Fragment",
      10
     ],
     [
      "Zakhvatchik's Soul Fragment",
      10
     ],
     [
      "Creel's Soul Fragment",
      10
     ]
    ]
   },
   {
    "name": "Soul Hunter (Legend; 500,000 of each)",
    "ingredients": [
     [
      "Dreadhaven General's Soul Fragment",
      10
     ],
     [
      "Zakhvatchik's Soul Fragment",
      10
     ],
     [
      "Creel's Soul Fragment",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Gorillaphant Defeated",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/death-s-quests",
  "kind": "quest-choice",
  "title": "Soul Hunter",
  "ingredients": [],
  "gates": [
   "Complete 500 Punches and 500 Kicks"
  ],
  "note": "All three guaranteed together; selected route only.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Soul Hunter (250,000 of each)",
    "ingredients": [
     [
      "Dreadhaven General's Soul Fragment",
      10
     ],
     [
      "Zakhvatchik's Soul Fragment",
      10
     ],
     [
      "Creel's Soul Fragment",
      10
     ]
    ]
   },
   {
    "name": "Soul Hunter (Legend; 500,000 of each)",
    "ingredients": [
     [
      "Dreadhaven General's Soul Fragment",
      10
     ],
     [
      "Zakhvatchik's Soul Fragment",
      10
     ],
     [
      "Creel's Soul Fragment",
      10
     ]
    ]
   }
  ]
 },
 {
  "name": "Essence of Wrath",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/virgil-s-quests",
  "kind": "quest-choice",
  "title": "Seven Circles War",
  "ingredients": [],
  "gates": [
   "Complete Ava-risky Business and relevant preceding quests"
  ],
  "note": "Separate quest rewards; story repeatability not assumed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Guards of Wrath (1)",
    "ingredients": [
     [
      "Wrath Guards Defeated",
      12
     ]
    ]
   },
   {
    "name": "Wrath Against the Machine (1)",
    "ingredients": [
     [
      "Wrath Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Essence of Violence",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/virgil-s-quests",
  "kind": "quest-choice",
  "title": "Seven Circles War",
  "ingredients": [],
  "gates": [
   "Complete Ava-risky Business and relevant preceding quests"
  ],
  "note": "Separate quest rewards; story repeatability not assumed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Violence's Gatekeeper (1)",
    "ingredients": [
     [
      "Gatekeeper of Violence Defeated",
      1
     ]
    ]
   },
   {
    "name": "Meaningless Violence (1)",
    "ingredients": [
     [
      "Violence Guards Defeated",
      12
     ]
    ]
   },
   {
    "name": "Violence (1)",
    "ingredients": [
     [
      "Violence Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Essence of Treachery",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/virgil-s-quests",
  "kind": "quest-choice",
  "title": "Seven Circles War",
  "ingredients": [],
  "gates": [
   "Complete Ava-risky Business and relevant preceding quests"
  ],
  "note": "Separate quest rewards; story repeatability not assumed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Where the Trea-sun Don't Shine (1)",
    "ingredients": [
     [
      "Treachery Guards Defeated",
      12
     ]
    ]
   },
   {
    "name": "Hanged for Treason (1)",
    "ingredients": [
     [
      "Treachery Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Souls of Heresy",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/virgil-s-quests",
  "kind": "quest-choice",
  "title": "Seven Circles War",
  "ingredients": [],
  "gates": [
   "Complete Ava-risky Business and relevant preceding quests"
  ],
  "note": "Separate quest rewards; story repeatability not assumed.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "War Medals (1)",
    "ingredients": [
     [
      "War Medal",
      5
     ]
    ]
   },
   {
    "name": "Mega War Medals (2)",
    "ingredients": [
     [
      "Mega War Medal",
      3
     ]
    ]
   },
   {
    "name": "Blasphemy? Blasphe-you! (4)",
    "ingredients": [
     [
      "Heresy Guards Defeated",
      12
     ]
    ]
   }
  ]
 },
 {
  "name": "Grace Orb",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/lae-s-quests",
  "kind": "quest-choice",
  "title": "Grace Extraction",
  "ingredients": [],
  "gates": [
   "Check Dawn Vindicators' Fortress quest access"
  ],
  "note": "Same inputs, different guaranteed yield.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Grace Extraction (1)",
    "ingredients": [
     [
      "Grace Extracted",
      20
     ]
    ]
   },
   {
    "name": "Grace Extraction (Legend; 2)",
    "ingredients": [
     [
      "Grace Extracted",
      20
     ]
    ]
   }
  ]
 },
 {
  "name": "Vindicator Badge",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/lae-s-quests",
  "kind": "quest-choice",
  "title": "Nauthiz",
  "ingredients": [],
  "gates": [
   "Complete Isa, Reversed"
  ],
  "note": "Same inputs, different guaranteed yield.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Nauthiz (1)",
    "ingredients": [
     [
      "Eagle Heart",
      8
     ],
     [
      "Boar Heart",
      8
     ],
     [
      "Vindicator Seal",
      1
     ]
    ]
   },
   {
    "name": "Nauthiz (Legend; 2)",
    "ingredients": [
     [
      "Eagle Heart",
      8
     ],
     [
      "Boar Heart",
      8
     ],
     [
      "Vindicator Seal",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Vindicator Crest",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/lae-s-quests",
  "kind": "quest-choice",
  "title": "Mutual Friends",
  "ingredients": [],
  "gates": [
   "Complete Selective Acknowledgement"
  ],
  "note": "Same inputs, different guaranteed yield.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Mutual Friends (1)",
    "ingredients": [
     [
      "Vindicated Blades",
      1
     ],
     [
      "Vindicated Chain",
      1
     ],
     [
      "Vindicated Scripture",
      1
     ]
    ]
   },
   {
    "name": "Mutual Friends (Legend; 2)",
    "ingredients": [
     [
      "Vindicated Blades",
      1
     ],
     [
      "Vindicated Chain",
      1
     ],
     [
      "Vindicated Scripture",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Hollowborn Oblivion Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/lae-s-quests",
  "kind": "quest-choice",
  "title": "Hollowborn Oblivion Blade exchanges",
  "ingredients": [],
  "gates": [
   "Level 80; own voucher and sword required by selected route"
  ],
  "note": "Possession gates not consumed; three alternatives, not cumulative.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Standard (own Voucher of Nulgath (non-mem))",
    "ingredients": [
     [
      "Unidentified 13",
      1
     ],
     [
      "Diamond of Nulgath",
      500
     ],
     [
      "Unidentified 25",
      1
     ],
     [
      "Archfiend's Favor",
      1000
     ],
     [
      "Blood Gem of the Archfiend",
      50
     ],
     [
      "Diabolical Minion's Seed",
      1
     ],
     [
      "4th Dimension Gem",
      1
     ],
     [
      "Celestial Seal",
      1
     ],
     [
      "Death's Power",
      1
     ],
     [
      "Fresh Soul",
      350
     ],
     [
      "Unidentified 36",
      1
     ],
     [
      "ArchFiend Enchanted Orbs",
      1
     ]
    ]
   },
   {
    "name": "Short route (own Voucher of Nulgath and Oblivion Blade of Nulgath (Sword))",
    "ingredients": [
     [
      "Unidentified 25",
      1
     ],
     [
      "Death's Power",
      1
     ],
     [
      "Law of Conservation of Energy",
      1
     ],
     [
      "Fresh Soul",
      100
     ],
     [
      "Unidentified 36",
      1
     ],
     [
      "ArchFiend Enchanted Orbs",
      1
     ]
    ]
   },
   {
    "name": "Short route (own Voucher of Nulgath and Dual Oblivion Blade of Nulgath)",
    "ingredients": [
     [
      "Unidentified 25",
      1
     ],
     [
      "Death's Power",
      1
     ],
     [
      "Law of Conservation of Energy",
      1
     ],
     [
      "Fresh Soul",
      100
     ],
     [
      "Unidentified 36",
      1
     ],
     [
      "ArchFiend Enchanted Orbs",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Makai Bloodtaker",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/carnage-s-quests",
  "kind": "quest-choice",
  "title": "Survival of the Deadliest",
  "ingredients": [],
  "gates": [
   "Check Tercessuinotlim quest access"
  ],
  "note": "Random extra; Makai Backbone guaranteed; other NPC routes not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Survival of the Deadliest (random)",
    "ingredients": [
     [
      "Mangled Makai",
      25
     ]
    ]
   }
  ]
 },
 {
  "name": "Makai Eradicator",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/carnage-s-quests",
  "kind": "quest-choice",
  "title": "Survival of the Deadliest",
  "ingredients": [],
  "gates": [
   "Check Tercessuinotlim quest access"
  ],
  "note": "Random extra; Makai Backbone guaranteed; other NPC routes not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Survival of the Deadliest (random)",
    "ingredients": [
     [
      "Mangled Makai",
      25
     ]
    ]
   }
  ]
 },
 {
  "name": "Makai Savager",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/carnage-s-quests",
  "kind": "quest-choice",
  "title": "Survival of the Deadliest",
  "ingredients": [],
  "gates": [
   "Check Tercessuinotlim quest access"
  ],
  "note": "Random extra; Makai Backbone guaranteed; other NPC routes not certified.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Survival of the Deadliest (random)",
    "ingredients": [
     [
      "Mangled Makai",
      25
     ]
    ]
   }
  ]
 },
 {
  "name": "Level 10+ Shop Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/the-ogre-s-quests",
  "kind": "quest-choice",
  "title": "The Ogre arena quests",
  "ingredients": [],
  "gates": [
   "Meet quest-specific minimum level"
  ],
  "note": "Random rewards; minimum level differs from suggested level.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Minimize the Maxmum Slugfit (level 8; random 1)",
    "ingredients": [
     [
      "Maximum Slugfit Minimized",
      1
     ]
    ]
   },
   {
    "name": "Defeat the Dire Groglurk (level 10; random 2)",
    "ingredients": [
     [
      "Dire Groglurk Defeated",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Level 30+ Shop Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/the-ogre-s-quests",
  "kind": "quest-choice",
  "title": "The Ogre arena quests",
  "ingredients": [],
  "gates": [
   "Meet quest-specific minimum level"
  ],
  "note": "Random rewards; minimum level differs from suggested level.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Oust the Grievous Inbunche (level 30; random 2)",
    "ingredients": [
     [
      "Grievous Inbunche Ousted",
      1
     ]
    ]
   },
   {
    "name": "Smush the Hulking Castle Spider (level 35; random 2)",
    "ingredients": [
     [
      "Hulking Castle Spider Smushed",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Level 40+ Shop Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/the-ogre-s-quests",
  "kind": "quest-choice",
  "title": "The Ogre arena quests",
  "ingredients": [],
  "gates": [
   "Meet quest-specific minimum level"
  ],
  "note": "Random rewards; minimum level differs from suggested level.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Smush the Hulking Castle Spider (level 35; random 2)",
    "ingredients": [
     [
      "Hulking Castle Spider Smushed",
      1
     ]
    ]
   },
   {
    "name": "Subdue the Supreme Shadowscythe (level 40; random 2)",
    "ingredients": [
     [
      "Supreme Shadowscythe Subdued",
      1
     ]
    ]
   },
   {
    "name": "Melt the Ancient Horror (level 45; random 2)",
    "ingredients": [
     [
      "Ancient Horror Melted",
      1
     ]
    ]
   }
  ]
 },
 {
  "name": "Level 50+ Shop Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/the-ogre-s-quests",
  "kind": "quest-choice",
  "title": "The Ogre arena quests",
  "ingredients": [],
  "gates": [
   "Meet quest-specific minimum level"
  ],
  "note": "Random rewards; minimum level differs from suggested level.",
  "checked": "2026-11-30",
  "alternatives": [
   {
    "name": "Melt the Ancient Horror (level 45; random 2)",
    "ingredients": [
     [
      "Ancient Horror Melted",
      1
     ]
    ]
   },
   {
    "name": "Void the Mutated Dragon (level 50; random 5)",
    "ingredients": [
     [
      "Mutated Void Dragon - Voided",
      1
     ]
    ]
   },
   {
    "name": "Crush the Colossal Primarch (level 55; random 6)",
    "ingredients": [
     [
      "Colossal Primarch Crushed",
      1
     ]
    ]
   },
   {
    "name": "Destroy Graveclaw (member monster) (level 60; random 10)",
    "ingredients": [
     [
      "Graveclaw Destroyed",
      1
     ]
    ]
   }
  ]
 }
];
// Batch 12: Seraphic War, historical rewards, festival and weekly arena methods.
const equipmentBatch12=[
 {
  "name": "Blood Legion Battle-Axe",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/j6-s-quests",
  "kind": "quest-choice",
  "title": "Seraphic War Laken",
  "ingredients": [],
  "gates": [
   "Check Seraphic War Laken quest access"
  ],
  "alternatives": [
   {
    "name": "Legion Medals (random)",
    "ingredients": [
     [
      "Legion Medals",
      5
     ]
    ]
   },
   {
    "name": "Mega Legion Medals (random)",
    "ingredients": [
     [
      "Mega Legion Medals",
      3
     ]
    ]
   }
  ],
  "note": "Random additional reward, not guaranteed; Blood Token guaranteed separately.",
  "checked": "2026-11-30"
 },
 {
  "name": "Blood Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/j6-s-quests",
  "kind": "quest-choice",
  "title": "Seraphic War rewards",
  "ingredients": [],
  "gates": [
   "Check access to each war side and preceding quest requirements"
  ],
  "alternatives": [
   {
    "name": "J6: Legion Medals (1)",
    "ingredients": [
     [
      "Legion Medals",
      5
     ]
    ]
   },
   {
    "name": "J6: Mega Legion Medals (1)",
    "ingredients": [
     [
      "Mega Legion Medals",
      3
     ]
    ]
   },
   {
    "name": "J6: Legion Sergeants (1; complete either medal quest first)",
    "ingredients": [
     [
      "Legion Sergeants Slain",
      6
     ]
    ]
   },
   {
    "name": "J6: Defeat Rayce (1; complete Legion Sergeants first)",
    "ingredients": [
     [
      "Rayce Defeated",
      1
     ]
    ]
   },
   {
    "name": "Caelgar: We Must Defeat Him (2; complete Defeat the Guardian; war meter unlock)",
    "ingredients": [
     [
      "Laken Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Caelgar source: https://aqwwiki.wikidot.com/caelgar-s-quests — distinct war side; do not sum alternative costs.",
  "checked": "2026-11-30"
 },
 {
  "name": "Nulgath's Bounty",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/j6-s-quests",
  "kind": "legacy",
  "title": "Defeat Nulgath",
  "ingredients": [],
  "gates": [
   "Historical rare Battleon quest; current access not established"
  ],
  "alternatives": [
   {
    "name": "Defeat Nulgath (historical)",
    "ingredients": [
     [
      "Nulgath's Seal of Approval",
      1
     ]
    ]
   }
  ],
  "note": "Historical route, not a current guaranteed farm.",
  "checked": "2026-11-30"
 },
 {
  "name": "Undead Seraph's Blade",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/caelgar-s-quests",
  "kind": "quest-choice",
  "title": "Seraphic War Dage",
  "ingredients": [],
  "gates": [
   "Complete Defeat the Guardian; check Seraphic War Dage quest access"
  ],
  "alternatives": [
   {
    "name": "Seraphic Medals (random)",
    "ingredients": [
     [
      "Seraphic Medals",
      5
     ]
    ]
   },
   {
    "name": "Mega Seraphic Medals (random)",
    "ingredients": [
     [
      "Mega Seraphic Medals",
      3
     ]
    ]
   }
  ],
  "note": "Random additional reward; mega quest originally unlocked at 25% war meter.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/caelgar-s-quests",
  "kind": "quest-choice",
  "title": "Seraphic War Dage",
  "ingredients": [],
  "gates": [
   "Complete Defeat the Guardian; check Seraphic War Dage quest access"
  ],
  "alternatives": [
   {
    "name": "Seraphic Medals (1)",
    "ingredients": [
     [
      "Seraphic Medals",
      5
     ]
    ]
   },
   {
    "name": "Mega Seraphic Medals (1)",
    "ingredients": [
     [
      "Mega Seraphic Medals",
      3
     ]
    ]
   },
   {
    "name": "Seraphic Commanders (1)",
    "ingredients": [
     [
      "Seraphic Commanders Slain",
      6
     ]
    ]
   },
   {
    "name": "Defeat Ada (1)",
    "ingredients": [
     [
      "Ada Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Separate guaranteed turn-ins; war meter unlocks historically applied.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaos War Medal",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/loremaster-maya-s-quests",
  "kind": "legacy",
  "title": "Vasalkar Lair war",
  "ingredients": [],
  "gates": [
   "Removed quests; historical only"
  ],
  "alternatives": [
   {
    "name": "Attack the Lair (5)",
    "ingredients": [
     [
      "Defender Slain",
      13
     ]
    ]
   },
   {
    "name": "Defend the Lair (5)",
    "ingredients": [
     [
      "Invader Slain",
      30
     ]
    ]
   }
  ],
  "note": "Removed quests; not a current farming route.",
  "checked": "2026-11-30"
 },
 {
  "name": "Shadow Fragment",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/loremaster-maya-s-quests",
  "kind": "legacy",
  "title": "Ravenbreak Ridge",
  "ingredients": [],
  "gates": [
   "Ravenbreak Ridge quest section marked rare; do not assume current access"
  ],
  "alternatives": [
   {
    "name": "Chasing Shadows (3)",
    "ingredients": [
     [
      "Fragments of Shadow",
      5
     ]
    ]
   },
   {
    "name": "Ravenbreak Rush (5)",
    "ingredients": [
     [
      "Fragments of Shadow",
      7
     ]
    ]
   },
   {
    "name": "The Imminent Darkness (one of 5, 10, 15, 20)",
    "ingredients": [
     [
      "Vaxen Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Historical yields; variable reward not a fixed total.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ultra OmniKnight Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/loremaster-maya-s-quests",
  "kind": "legacy",
  "title": "Ravenbreak Ridge",
  "ingredients": [],
  "gates": [
   "Ravenbreak Ridge quest section marked rare; do not assume current access"
  ],
  "alternatives": [
   {
    "name": "Ultra OmniKnight Tokens (1)",
    "ingredients": [
     [
      "Nexus Gem",
      3
     ]
    ]
   },
   {
    "name": "Ultra OmniKnight Tokens for Legends (2; membership)",
    "ingredients": [
     [
      "Nexus Gem",
      1
     ]
    ]
   }
  ],
  "note": "Historical quest section marked rare; membership route has a different cost and yield.",
  "checked": "2026-11-30"
 },
 {
  "name": "Simple Wish",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/shorinzan-s-quests",
  "kind": "quest-choice",
  "title": "Star Festival",
  "ingredients": [],
  "gates": [
   "Star Festival; check event access and complete preceding quests in order"
  ],
  "alternatives": [
   {
    "name": "A Healer's Wish (1)",
    "ingredients": [
     [
      "Brightest Branch",
      6
     ],
     [
      "Treant Leaf",
      1
     ],
     [
      "Beautiful Blossom",
      6
     ],
     [
      "Bitter Bark",
      8
     ],
     [
      "Twilly Twig",
      1
     ]
    ]
   },
   {
    "name": "A Fishy Wish (1)",
    "ingredients": [
     [
      "Anglerfish Filets",
      7
     ],
     [
      "Shark Bait Slice",
      1
     ],
     [
      "Kuro Kut",
      1
     ],
     [
      "Fish Wings",
      8
     ],
     [
      "Fish (Mace)",
      1
     ]
    ]
   },
   {
    "name": "A Villain's Wish (1)",
    "ingredients": [
     [
      "Raw Elemental Earth",
      4
     ],
     [
      "Raw Elemental Fire",
      2
     ],
     [
      "Raw Elemental Water",
      8
     ],
     [
      "Raw Elemental Mana",
      3
     ],
     [
      "Carving Supplies",
      10
     ]
    ]
   }
  ],
  "note": "Sequential story rewards, not independent repeatable farms; each gives one.",
  "checked": "2026-11-30"
 },
 {
  "name": "Hidden Hope",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/shorinzan-s-quests",
  "kind": "quest-choice",
  "title": "Star Festival",
  "ingredients": [],
  "gates": [
   "Star Festival; check event access and complete preceding quests in order"
  ],
  "alternatives": [
   {
    "name": "A Child's Wish (1)",
    "ingredients": [
     [
      "Bundle O' Bones",
      30
     ],
     [
      "Odokuro's Occipital",
      1
     ],
     [
      "Vaden's Other Arm",
      1
     ],
     [
      "Vordred's Skull(s)",
      3
     ]
    ]
   },
   {
    "name": "A Leader's Wish (1)",
    "ingredients": [
     [
      "Major Thermas Pledged",
      1
     ],
     [
      "Firestorm Pledges",
      30
     ],
     [
      "Firestorm General Pledged",
      3
     ],
     [
      "Firestorm Corporal Pledged",
      4
     ],
     [
      "Firestorm Major Pledged",
      4
     ]
    ]
   }
  ],
  "note": "Sequential story rewards; do not imply repeatability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Deepest Desire",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/shorinzan-s-quests",
  "kind": "quest-choice",
  "title": "Star Festival",
  "ingredients": [],
  "gates": [
   "Star Festival; check event access and complete preceding quests in order"
  ],
  "alternatives": [
   {
    "name": "A Conqueror's Wish (1)",
    "ingredients": [
     [
      "Tainted Essence Collected",
      10
     ],
     [
      "Makai Essence Collected",
      20
     ],
     [
      "Dracolich Soul Collected",
      15
     ],
     [
      "Necropolis Soul Collected",
      15
     ],
     [
      "Doom Power Catalyst",
      2
     ]
    ]
   },
   {
    "name": "A Survivor's Wish (1)",
    "ingredients": [
     [
      "Echo of Astravia",
      22
     ],
     [
      "Gentle Glissando",
      1
     ],
     [
      "Reckless Rhapsody",
      1
     ],
     [
      "Righteous Requiem",
      1
     ],
     [
      "Conductor's Canata",
      1
     ]
    ]
   },
   {
    "name": "A Chaotic Wish (1)",
    "ingredients": [
     [
      "Queen's Remnant",
      1
     ],
     [
      "Heart's Remnant",
      1
     ],
     [
      "Aquatic Chaos",
      25
     ],
     [
      "Terrestrial Chaos",
      30
     ]
    ]
   }
  ],
  "note": "Sequential story rewards; do not imply repeatability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Silver Victory Laurel",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/keelia-s-quests",
  "kind": "quest-choice",
  "title": "Novice of the Coliseum",
  "ingredients": [],
  "gates": [
   "Levels 25–49",
   "Weekly limit per quest; Legend variant requires membership"
  ],
  "alternatives": [
   {
    "name": "Novice of the Coliseum (10 per turn-in)",
    "ingredients": [
     [
      "Level 25 Boss Defeated",
      1
     ]
    ]
   },
   {
    "name": "Novice of the Coliseum (Legend; 10 per turn-in)",
    "ingredients": [
     [
      "Level 25 Boss Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Same cost and reward in both variants; each quest has its own weekly limit. Check eligibility; higher levels cannot access lower tiers.",
  "checked": "2026-11-30"
 },
 {
  "name": "Gold Victory Laurel",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/keelia-s-quests",
  "kind": "quest-choice",
  "title": "Warrior of the Coliseum",
  "ingredients": [],
  "gates": [
   "Levels 50–74",
   "Weekly limit per quest; Legend variant requires membership"
  ],
  "alternatives": [
   {
    "name": "Warrior of the Coliseum (15 per turn-in)",
    "ingredients": [
     [
      "Level 50 Boss Defeated",
      1
     ]
    ]
   },
   {
    "name": "Warrior of the Coliseum (Legend; 15 per turn-in)",
    "ingredients": [
     [
      "Level 50 Boss Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Same cost and reward in both variants; each quest has its own weekly limit. Check eligibility; higher levels cannot access lower tiers.",
  "checked": "2026-11-30"
 },
 {
  "name": "Platinum Victory Laurel",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/keelia-s-quests",
  "kind": "quest-choice",
  "title": "Champion of the Coliseum",
  "ingredients": [],
  "gates": [
   "Level 75+",
   "Weekly limit per quest; Legend variant requires membership"
  ],
  "alternatives": [
   {
    "name": "Champion of the Coliseum (20 per turn-in)",
    "ingredients": [
     [
      "Level 75 Boss Defeated",
      1
     ]
    ]
   },
   {
    "name": "Champion of the Coliseum (Legend; 20 per turn-in)",
    "ingredients": [
     [
      "Level 75 Boss Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Same cost and reward in both variants; each quest has its own weekly limit. Check eligibility; higher levels cannot access lower tiers.",
  "checked": "2026-11-30"
 }
];
// Batch 13: selected seasonal, Nation and dragon quest routes.
const equipmentBatch13=[
 {
  "name": "Heart of Steel",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/aurelio-voltaire-s-quests",
  "kind": "quest-choice",
  "title": "Return to Sender",
  "ingredients": [],
  "gates": [
   "Complete Does Your Heart Quiver?; check event access"
  ],
  "alternatives": [
   {
    "name": "Return to Sender (1)",
    "ingredients": [
     [
      "Zio's Discount Chocolate",
      1
     ],
     [
      "Vaioh's Snugglegram",
      1
     ]
    ]
   },
   {
    "name": "Return to Sender (Legend; 2)",
    "ingredients": [
     [
      "Zio's Discount Chocolate",
      1
     ],
     [
      "Vaioh's Snugglegram",
      1
     ]
    ]
   }
  ],
  "note": "Guaranteed per eligible completion; variants not cumulative.",
  "checked": "2026-11-30"
 },
 {
  "name": "Nightmare Medal",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/aurelio-voltaire-s-quests",
  "kind": "quest-choice",
  "title": "Nightmare War",
  "ingredients": [],
  "gates": [
   "Seasonal; complete Lighten the Despair; check war meter access and prior quests"
  ],
  "alternatives": [
   {
    "name": "Murderbug Medal (1)",
    "ingredients": [
     [
      "Murderbug Medal",
      5
     ]
    ]
   },
   {
    "name": "Mega Murderbug Medal (1)",
    "ingredients": [
     [
      "Mega Murderbug Medal",
      3
     ]
    ]
   },
   {
    "name": "Elemental Medal (1)",
    "ingredients": [
     [
      "Elemental Medal",
      5
     ]
    ]
   },
   {
    "name": "Mega Elemental Medal (1)",
    "ingredients": [
     [
      "Mega Elemental Medal",
      3
     ]
    ]
   },
   {
    "name": "Fire Tornado (25, once only; 100% war meter)",
    "ingredients": [
     [
      "THIS YEAR Slain",
      1
     ]
    ]
   }
  ],
  "note": "War meter turn-in access after Fire Tornado per Wiki; one-time boss reward separate from medal turn-ins.",
  "checked": "2026-11-30"
 },
 {
  "name": "Twisted Monkey Paw",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/aurelio-voltaire-s-quests",
  "kind": "quest",
  "title": "Creepy Undead Monkey Quest",
  "ingredients": [
   [
    "Good Soldier's Face",
    1
   ],
   [
    "Evil Soldier's Skull",
    1
   ],
   [
    "Whablobble Tongue",
    1
   ],
   [
    "Minx Fairy Wings",
    1
   ],
   [
    "Evil Con Corny",
    1
   ],
   [
    "Lemurphant's Peanuts",
    1
   ],
   [
    "Fresh Gorilla Paw",
    1
   ],
   [
    "Chickencow Head",
    1
   ],
   [
    "Scoria Serpent Charmer",
    1
   ],
   [
    "Grief's Tears",
    1
   ],
   [
    "Kathool… All of him",
    1
   ],
   [
    "Bananas in pajamas",
    1
   ],
   [
    "Candy from a Sweetish Fish",
    1
   ]
  ],
  "gates": [
   "Seasonal Dark Carnival; check access"
  ],
  "alternatives": [],
  "note": "Guaranteed listed paw reward; extra monkey cosmetics are random; selected quest only.",
  "checked": "2026-11-30"
 },
 {
  "name": "Henry Hat",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/robert-parker-s-quests",
  "kind": "quest-choice",
  "title": "Juice on the Loose!",
  "ingredients": [],
  "gates": [
   "Check Saloon quest access"
  ],
  "alternatives": [
   {
    "name": "Juice on the Loose! (random)",
    "ingredients": [
     [
      "Pint of Moglinberry Juice",
      3
     ]
    ]
   }
  ],
  "note": "Three separately sourced objectives with identical names: one each from Cyclops Warlord, Warden Elfis and Big Jack Sprat. No fungible inventory or fixed reward assumption.",
  "checked": "2026-11-30"
 },
 {
  "name": "Poker Hand",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/robert-parker-s-quests",
  "kind": "quest-choice",
  "title": "Juice on the Loose!",
  "ingredients": [],
  "gates": [
   "Check Saloon quest access"
  ],
  "alternatives": [
   {
    "name": "Juice on the Loose! (random)",
    "ingredients": [
     [
      "Pint of Moglinberry Juice",
      3
     ]
    ]
   }
  ],
  "note": "Three separately sourced objectives with identical names: one each from Cyclops Warlord, Warden Elfis and Big Jack Sprat. No fungible inventory or fixed reward assumption.",
  "checked": "2026-11-30"
 },
 {
  "name": "Robert Hat",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/robert-parker-s-quests",
  "kind": "quest-choice",
  "title": "Juice on the Loose!",
  "ingredients": [],
  "gates": [
   "Check Saloon quest access",
   "Member reward"
  ],
  "alternatives": [
   {
    "name": "Juice on the Loose! (random)",
    "ingredients": [
     [
      "Pint of Moglinberry Juice",
      3
     ]
    ]
   }
  ],
  "note": "Three separately sourced objectives with identical names: one each from Cyclops Warlord, Warden Elfis and Big Jack Sprat. No fungible inventory or fixed reward assumption.",
  "checked": "2026-11-30"
 },
 {
  "name": "Icy Bone",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/lady-celestia-s-quests",
  "kind": "quest-choice",
  "title": "Twilight of Winter",
  "ingredients": [],
  "gates": [
   "Seasonal Skades Pass; check access"
  ],
  "alternatives": [
   {
    "name": "Twilight of Winter (1)",
    "ingredients": [
     [
      "Permafrost Ice",
      1
     ]
    ]
   },
   {
    "name": "Twilight of Winter (Legend; 2)",
    "ingredients": [
     [
      "Permafrost Ice",
      1
     ]
    ]
   }
  ],
  "note": "Guaranteed yields.",
  "checked": "2026-11-30"
 },
 {
  "name": "Pirate Remains",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/lady-celestia-s-quests",
  "kind": "quest-choice",
  "title": "Ashray",
  "ingredients": [],
  "gates": [
   "Check Ashray quest access"
  ],
  "alternatives": [
   {
    "name": "Sanity Filter (1)",
    "ingredients": [
     [
      "Brine Bucket",
      8
     ]
    ]
   },
   {
    "name": "Canned Ashray Delicacies (1)",
    "ingredients": [
     [
      "Glowing Eel Liver",
      8
     ]
    ]
   },
   {
    "name": "Dragon of the Depths (10; level 50)",
    "ingredients": [
     [
      "Nerites Shell Shard",
      1
     ]
    ]
   }
  ],
  "note": "Choose eligible route. Secure the Egg rewards a different item.",
  "checked": "2026-11-30"
 },
 {
  "name": "Termina Sigil",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/lady-celestia-s-quests",
  "kind": "quest-choice",
  "title": "Termina Temple",
  "ingredients": [],
  "gates": [
   "Check Termina Temple access"
  ],
  "alternatives": [
   {
    "name": "Good Company (2)",
    "ingredients": [
     [
      "Defender Sparred With",
      8
     ]
    ]
   },
   {
    "name": "The Sky Opens (1)",
    "ingredients": [
     [
      "Dragon Notified",
      8
     ]
    ]
   }
  ],
  "note": "Guaranteed sigils; random extra equipment is separate.",
  "checked": "2026-11-30"
 },
 {
  "name": "A Memory",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/zhoom-s-quests",
  "kind": "quest-choice",
  "title": "Shadow Duat",
  "ingredients": [],
  "gates": [
   "Complete Rite of Apophis"
  ],
  "alternatives": [
   {
    "name": "Shadow Duat Medal (random 1)",
    "ingredients": [
     [
      "Shadow Duat Medal",
      5
     ]
    ]
   },
   {
    "name": "Mega Shadow Duat Medal (guaranteed 1)",
    "ingredients": [
     [
      "Mega Shadow Duat Medal",
      3
     ]
    ]
   }
  ],
  "note": "First route random, second guaranteed; check war access.",
  "checked": "2026-11-30"
 },
 {
  "name": "Anqa's Feather",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/zhoom-s-quests",
  "kind": "quest-choice",
  "title": "Anqa quests",
  "ingredients": [],
  "gates": [
   "Check Sunset Dunes or Sunset Ridge access"
  ],
  "alternatives": [
   {
    "name": "Anqa al-Mughrib (1)",
    "ingredients": [
     [
      "Immortal Ashes",
      1
     ]
    ]
   },
   {
    "name": "The Immortal Firebird (1)",
    "ingredients": [
     [
      "Anqa's Ashes",
      1
     ]
    ]
   }
  ],
  "note": "Separate monsters and quest objectives.",
  "checked": "2026-11-30"
 },
 {
  "name": "Abyssal Lore Scrap",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/jadzia-s-quests",
  "kind": "quest-choice",
  "title": "Tercessuinotlim",
  "ingredients": [],
  "gates": [
   "Complete prior quests for later routes; Room for Improvement requires The Wanderer's Words and level 70"
  ],
  "alternatives": [
   {
    "name": "Starting off Small (1)",
    "ingredients": [
     [
      "Makai Captured",
      15
     ],
     [
      "Chaorrupted Mutation",
      5
     ],
     [
      "RedDeath Mutation",
      5
     ],
     [
      "Wraith Mutation",
      5
     ]
    ]
   },
   {
    "name": "Those Who Don't Learn... (1)",
    "ingredients": [
     [
      "Revontheus Reviewed",
      1
     ],
     [
      "Bloodfiend Browbeaten",
      20
     ],
     [
      "Dreadfiend Disciplined",
      20
     ],
     [
      "Dilligas Demoted",
      1
     ],
     [
      "Klunk Kriticized",
      1
     ]
    ]
   },
   {
    "name": "Chibification Nation (1)",
    "ingredients": [
     [
      "Insanely Pink Energy",
      1
     ],
     [
      "Fluffy Pink Energy",
      7
     ],
     [
      "Cutsey Pink Energy",
      8
     ],
     [
      "Slimy Pink Energy",
      5
     ]
    ]
   },
   {
    "name": "A Little Fiendly Sparring (1)",
    "ingredients": [
     [
      "Dirtlicker's Dignity Decimated",
      1
     ],
     [
      "Death's Head Demolished",
      1
     ],
     [
      "Shadowblaster Shamed",
      10
     ],
     [
      "Skew Straightened Out",
      1
     ],
     [
      "Crag and Bamboozle Cowering",
      1
     ],
     [
      "Grimlord Left Groveling",
      1
     ],
     [
      "Void Warrior Vanquished",
      10
     ]
    ]
   },
   {
    "name": "Working Shard, or Shardly Working? (1)",
    "ingredients": [
     [
      "Dirtlicker's Shard Shaving",
      3
     ],
     [
      "Nulgath's Shard Shaving",
      3
     ],
     [
      "Roguefiend Crystal Shaving",
      5
     ]
    ]
   },
   {
    "name": "Room for Improvement (5; level 70)",
    "ingredients": [
     [
      "Archfiend Analysis",
      1
     ]
    ]
   }
  ],
  "note": "Sequential unlocks; no assumption of immediate access to every route.",
  "checked": "2026-11-30"
 },
 {
  "name": "Blood From the Void",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/jadzia-s-quests",
  "kind": "quest-choice",
  "title": "Obey Yourself, or be Commanded",
  "ingredients": [],
  "gates": [
   "Complete The Swordmaiden"
  ],
  "alternatives": [
   {
    "name": "Obey Yourself, or be Commanded (random 1, 2, 4, 8)",
    "ingredients": [
     [
      "Rodeleros' Blade Shard",
      1
     ],
     [
      "Vigneron's Chalice",
      1
     ],
     [
      "Casimir's Pinky",
      1
     ]
    ]
   },
   {
    "name": "Obey Yourself, or be Commanded (Legend; random 2, 4, 8, 16)",
    "ingredients": [
     [
      "Rodeleros' Blade Shard",
      1
     ],
     [
      "Vigneron's Chalice",
      1
     ],
     [
      "Casimir's Pinky",
      1
     ]
    ]
   }
  ],
  "note": "Listed random amounts; no fixed number of attempts.",
  "checked": "2026-11-30"
 },
 {
  "name": "Aiwass Diamond",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/a-mysterious-stranger-s-quests",
  "kind": "quest-choice",
  "title": "Al vel Legis",
  "ingredients": [],
  "gates": [
   "Complete Ipsissimus"
  ],
  "alternatives": [
   {
    "name": "Al vel Legis (1)",
    "ingredients": [
     [
      "Sal Alembroth",
      1
     ],
     [
      "Milk of Sulfur",
      1
     ],
     [
      "Aeon Dream",
      1
     ]
    ]
   },
   {
    "name": "Al vel Legis (Legend; 2)",
    "ingredients": [
     [
      "Sal Alembroth",
      1
     ],
     [
      "Milk of Sulfur",
      1
     ],
     [
      "Aeon Dream",
      1
     ]
    ]
   }
  ],
  "note": "Guaranteed yields, separate variants.",
  "checked": "2026-11-30"
 },
 {
  "name": "Doom Sigil",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/a-mysterious-stranger-s-quests",
  "kind": "quest-choice",
  "title": "Doom Sigil farming",
  "ingredients": [],
  "gates": [
   "Complete Destroy Dethrix"
  ],
  "alternatives": [
   {
    "name": "Siphon the Power (Farming; 1)",
    "ingredients": [
     [
      "Life Force",
      10
     ]
    ]
   },
   {
    "name": "Juice for a Tonic (Farming; Legend; 2)",
    "ingredients": [
     [
      "Imp Slain",
      8
     ]
    ]
   }
  ],
  "note": "Different costs and yields.",
  "checked": "2026-11-30"
 },
 {
  "name": "Archfiend's Favor",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dirtlicker-s-quests",
  "kind": "quest-choice",
  "title": "Arch Portal — TR8T0R quest",
  "ingredients": [],
  "gates": [
   "Own ArchToken XI"
  ],
  "alternatives": [
   {
    "name": "Arch Portal TR8T0R turn-in (2 of each)",
    "ingredients": [
     [
      "Fiend Seal",
      15
     ],
     [
      "Emblem of Nulgath",
      1
     ],
     [
      "Defeat the TR8T0R",
      15
     ]
    ]
   }
  ],
  "note": "Selected guaranteed exchange; bonus Nation reagents random. Emblem explicitly listed under Items Required. Other sources, including Deleuze, not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Nulgath's Approval",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dirtlicker-s-quests",
  "kind": "quest-choice",
  "title": "Arch Portal — TR8T0R quest",
  "ingredients": [],
  "gates": [
   "Own ArchToken XI"
  ],
  "alternatives": [
   {
    "name": "Arch Portal TR8T0R turn-in (2 of each)",
    "ingredients": [
     [
      "Fiend Seal",
      15
     ],
     [
      "Emblem of Nulgath",
      1
     ],
     [
      "Defeat the TR8T0R",
      15
     ]
    ]
   }
  ],
  "note": "Selected guaranteed exchange; bonus Nation reagents random. Emblem explicitly listed under Items Required. Other sources, including Deleuze, not certified.",
  "checked": "2026-11-30"
 },
 {
  "name": "Baoyu's Red Envelope",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/baoyu-lin-s-quests",
  "kind": "quest-choice",
  "title": "Yokai Hunt",
  "ingredients": [],
  "gates": [
   "Seasonal Yokai Hunt; complete Elixir of the Moon and preceding quests"
  ],
  "alternatives": [
   {
    "name": "Art of Resilience (1)",
    "ingredients": [
     [
      "Plum Blossoms",
      25
     ]
    ]
   },
   {
    "name": "Lucky Red (1)",
    "ingredients": [
     [
      "Merdraconian Coins",
      15
     ],
     [
      "Lobthulu's Gold Bar",
      1
     ]
    ]
   }
  ],
  "note": "Sequential unlocks; no repeatability assumption.",
  "checked": "2026-11-30"
 },
 {
  "name": "Baoyu's Flaming Envelope",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/baoyu-lin-s-quests",
  "kind": "quest-choice",
  "title": "Yokai Hunt",
  "ingredients": [],
  "gates": [
   "Seasonal Yokai Hunt; complete Elixir of the Moon and preceding quests"
  ],
  "alternatives": [
   {
    "name": "Palm Soot (1)",
    "ingredients": [
     [
      "Burning Charcoal",
      30
     ]
    ]
   },
   {
    "name": "Hong of the West (1)",
    "ingredients": [
     [
      "Smoldur's Scale",
      1
     ]
    ]
   }
  ],
  "note": "Sequential unlocks; no repeatability assumption.",
  "checked": "2026-11-30"
 }
];
// Batch 14: fishing, war and sequential quest methods.
const equipmentBatch14=[
 {
  "name": "Bioluminessence",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/tara-s-quests",
  "kind": "quest",
  "title": "Dry Spell",
  "ingredients": [
   [
    "Algal Bloom",
    10
   ]
  ],
  "gates": [
   "Complete Dead Sea"
  ],
  "alternatives": [],
  "note": "Selected quest turn-in, not full chain.",
  "checked": "2026-11-30"
 },
 {
  "name": "Yellow Flame of Citrinitas",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/tara-s-quests",
  "kind": "quest-choice",
  "title": "Faith Without Hard Work",
  "ingredients": [],
  "gates": [
   "Complete Drowned King in Yellow"
  ],
  "alternatives": [
   {
    "name": "Faith Without Hard Work (1)",
    "ingredients": [
     [
      "Citrinitas Flicker",
      1
     ],
     [
      "Draconic Contrasoul",
      1
     ],
     [
      "King's Yellow",
      1
     ]
    ]
   },
   {
    "name": "Faith Without Hard Work (Legend; 2)",
    "ingredients": [
     [
      "Citrinitas Flicker",
      1
     ],
     [
      "Draconic Contrasoul",
      1
     ],
     [
      "King's Yellow",
      1
     ]
    ]
   }
  ],
  "note": "Guaranteed yield per eligible quest.",
  "checked": "2026-11-30"
 },
 {
  "name": "Blood Moon Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/safiria-s-quests",
  "kind": "quest-choice",
  "title": "Blood Moon Token",
  "ingredients": [],
  "gates": [
   "Safiria's Blood Moon quests marked rare; Wiki points to Barnabus in Mystcroft; check current access"
  ],
  "alternatives": [
   {
    "name": "Blood Moon Token (1)",
    "ingredients": [
     [
      "Black Blood Vial",
      1
     ],
     [
      "Moon Stone",
      1
     ]
    ]
   },
   {
    "name": "Blood Moon For Members (2)",
    "ingredients": [
     [
      "Black Blood Vial",
      1
     ],
     [
      "Moon Stone",
      1
     ]
    ]
   }
  ],
  "note": "Historical Safiria costs confirmed; Barnabus route not independently certified here.",
  "checked": "2026-11-30"
 },
 {
  "name": "Rubies (1)",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/safiria-s-quests",
  "kind": "quest-choice",
  "title": "Blood War (Vampire)",
  "ingredients": [],
  "gates": [
   "Complete An End To This Threat; mega quest historically unlocked at 25% war meter"
  ],
  "alternatives": [
   {
    "name": "Lycan Medals (random)",
    "ingredients": [
     [
      "Lycan Medal",
      5
     ]
    ]
   },
   {
    "name": "Mega Lycan Medals (random)",
    "ingredients": [
     [
      "Mega Lycan Medal",
      3
     ]
    ]
   },
   {
    "name": "Blackened Incense (random 2)",
    "ingredients": [
     [
      "Blackened Incense",
      5
     ]
    ]
   }
  ],
  "note": "Selected random routes; Rayne alternative not reviewed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Compass Stone",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/aeneas-and-sibyl-s-quests",
  "kind": "quest-choice",
  "title": "Locate the Compass Stone",
  "ingredients": [],
  "gates": [
   "Complete Judged on Allegiance to Dage and preceding Dark Fortress quests"
  ],
  "alternatives": [
   {
    "name": "Locate the Compass Stone (four map arrows and one Scorned Knight)",
    "ingredients": [
     [
      "Compass Stone Piece Found",
      4
     ],
     [
      "Compass Stone Piece Found",
      1
     ]
    ]
   }
  ],
  "note": "Same objective label has two distinct sources. Keep both in method notes, not a single inventory material.",
  "checked": "2026-11-30"
 },
 {
  "name": "Psyche",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/aeneas-and-sibyl-s-quests",
  "kind": "quest-choice",
  "title": "Judgement quests",
  "ingredients": [],
  "gates": [
   "Complete Charon's quests and preceding quests in sequence"
  ],
  "alternatives": [
   {
    "name": "Judged on Performance (6; random bonus 25)",
    "ingredients": [
     [
      "Rhadamanthys' Blessings",
      1
     ]
    ]
   },
   {
    "name": "Judged on Undead Legion Standards (8; random bonus 30)",
    "ingredients": [
     [
      "Minos' Approval",
      1
     ]
    ]
   },
   {
    "name": "Judged on Allegiance to Dage (15; random bonus 35 or 50)",
    "ingredients": [
     [
      "Aeacus' Permission",
      1
     ]
    ]
   },
   {
    "name": "Challenged Allegiance to Dage (30; random bonus 50)",
    "ingredients": [
     [
      "Ultra Aeacus' Permission",
      1
     ]
    ]
   }
  ],
  "note": "Selected later quest routes; base rewards guaranteed, bonuses random. Other sources not exhaustive.",
  "checked": "2026-11-30"
 },
 {
  "name": "Cyber Crystal",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/twiggu-s-quests",
  "kind": "quest-choice",
  "title": "Liberty's Ghost",
  "ingredients": [],
  "gates": [
   "Seasonal Murder Moon; complete Tempest Proofing before Liberty's Ghost"
  ],
  "alternatives": [
   {
    "name": "Liberty's Ghost (15)",
    "ingredients": [
     [
      "Spirit Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Selected guaranteed quest reward; Hammer Wateru route not reviewed; repeatability not established.",
  "checked": "2026-11-30"
 },
 {
  "name": "Fwog Egg",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/twiggu-s-quests",
  "kind": "quest-choice",
  "title": "Murder Moon",
  "ingredients": [],
  "gates": [
   "Seasonal; complete preceding quest before Liberty's Ghost"
  ],
  "alternatives": [
   {
    "name": "Tempest Proofing (1)",
    "ingredients": [
     [
      "Tempest Laserblade",
      6
     ]
    ]
   },
   {
    "name": "Liberty's Ghost (10)",
    "ingredients": [
     [
      "Spirit Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Separate sequential rewards; no repeatability assumption.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ebilbuck",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/zorbak-s-quests",
  "kind": "legacy",
  "title": "Ebil Battleon Town",
  "ingredients": [],
  "gates": [
   "Historical rare quests; no current availability asserted"
  ],
  "alternatives": [
   {
    "name": "The Ebil Sea (1)",
    "ingredients": [
     [
      "Crystalized Sand",
      50
     ]
    ]
   },
   {
    "name": "The Gel-ous of the Forest (1)",
    "ingredients": [
     [
      "Gel-ous Ore",
      50
     ]
    ]
   },
   {
    "name": "Strands of Deforestation (1)",
    "ingredients": [
     [
      "Bamboo Strands",
      50
     ]
    ]
   },
   {
    "name": "Steel Shrapnel (1)",
    "ingredients": [
     [
      "Metal Shrapnel",
      50
     ]
    ]
   },
   {
    "name": "Taking Life from the Unliving (1)",
    "ingredients": [
     [
      "Energized Life Force",
      50
     ]
    ]
   }
  ],
  "note": "Historical alternatives; reward Wiki spelling EbilBuck.",
  "checked": "2026-11-30"
 },
 {
  "name": "Etokoun Residue",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/yue-huang-s-quests",
  "kind": "quest-choice",
  "title": "Etokoun story quests",
  "ingredients": [],
  "gates": [
   "Complete preceding quests in sequence"
  ],
  "alternatives": [
   {
    "name": "Darkovia souvenir quest (1)",
    "ingredients": [
     [
      "White Bat",
      10
     ],
     [
      "Violet Wolf",
      10
     ]
    ]
   },
   {
    "name": "Etokoun hunt (1)",
    "ingredients": [
     [
      "Etokoun Wrangled",
      1
     ]
    ]
   },
   {
    "name": "Elixir Etokoun hunt (1)",
    "ingredients": [
     [
      "Elixir Etokoun",
      1
     ]
    ]
   }
  ],
  "note": "Descriptive quest labels; selected sequential rewards, no repeatability assertion.",
  "checked": "2026-11-30"
 },
 {
  "name": "Fishin' Chips",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/faith-s-quests",
  "kind": "quest-choice",
  "title": "Greenguard West fishing",
  "ingredients": [],
  "gates": [
   "Complete Favor for Faith for Fish Food; Fins up! member daily; Rainbows All the Way Fishing rank 6 daily"
  ],
  "alternatives": [
   {
    "name": "Fish Food (6)",
    "ingredients": [
     [
      "Fish Caught",
      30
     ],
     [
      "Slime Sauce",
      1
     ]
    ]
   },
   {
    "name": "Catch of the Day (6)",
    "ingredients": [
     [
      "Endangered Fish",
      5
     ],
     [
      "Greenguard Seal",
      1
     ]
    ]
   },
   {
    "name": "Fins up! (member daily; 20)",
    "ingredients": [
     [
      "'Fin' Fish",
      10
     ]
    ]
   },
   {
    "name": "Rainbows All the Way (rank 6 daily; 20)",
    "ingredients": [
     [
      "Rainbow Fish",
      3
     ]
    ]
   }
  ],
  "note": "Separate quest yields; no assumption of unlimited daily quests.",
  "checked": "2026-11-30"
 },
 {
  "name": "Treasure Chest (Misc)",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/faith-s-quests",
  "kind": "quest-choice",
  "title": "Greenguard West fishing",
  "ingredients": [],
  "gates": [
   "Check fishing quest access; complete Favor for Faith for Fish Food"
  ],
  "alternatives": [
   {
    "name": "Fish Food (random)",
    "ingredients": [
     [
      "Fish Caught",
      30
     ],
     [
      "Slime Sauce",
      1
     ]
    ]
   },
   {
    "name": "Catch of the Day (random)",
    "ingredients": [
     [
      "Endangered Fish",
      5
     ],
     [
      "Greenguard Seal",
      1
     ]
    ]
   }
  ],
  "note": "Random bonus only; guaranteed Fishin' Chips are separate. Other chest sources not reviewed.",
  "checked": "2026-11-30"
 }
];
// Batch 15: evolved armor, pet access, random weapons and gemstone routes.
const equipmentBatch15=[
 {
  "name": "Evolved Blood of Nulgath",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/evolved-blood-orb-s-quests",
  "kind": "quest-choice",
  "title": "Flow like Blood",
  "ingredients": [],
  "gates": [
   "Own Evolved Blood Orb and Platinum Coin of Nulgath: 2500; owner only; check route-specific possession or class rank"
  ],
  "alternatives": [
   {
    "name": "Flow like Blood (Rank 10 Rustbucket)",
    "ingredients": [
     [
      "Crimson Plate of Nulgath",
      1
     ],
     [
      "The Contract of Nulgath",
      3
     ],
     [
      "Essence of the Blood Void",
      1
     ],
     [
      "Dimensional Champion of Nulgath",
      1
     ],
     [
      "1v1 PvP Trophy",
      10
     ],
     [
      "Blood Gem of the Archfiend",
      20
     ]
    ]
   },
   {
    "name": "Flow like Blood (AC; own Blood of Nulgath (Rare) (AC))",
    "ingredients": [
     [
      "The Contract of Nulgath",
      3
     ],
     [
      "Diamond of Nulgath",
      100
     ],
     [
      "Essence of Nulgath",
      80
     ],
     [
      "Totem of Nulgath",
      10
     ],
     [
      "Ruby Pickaxe",
      1
     ]
    ]
   },
   {
    "name": "Flow like Blood (Non-AC; own Blood of Nulgath (Rare) (Non-AC))",
    "ingredients": [
     [
      "The Contract of Nulgath",
      3
     ],
     [
      "Diamond of Nulgath",
      100
     ],
     [
      "Essence of Nulgath",
      80
     ],
     [
      "Totem of Nulgath",
      10
     ],
     [
      "Ruby Pickaxe",
      1
     ]
    ]
   }
  ],
  "note": "Three alternative guaranteed rewards. Orb, coin and route-specific armor or rank are access gates, not turn-in inputs. Linked item names used for numbered reagents.",
  "checked": "2026-11-30"
 },
 {
  "name": "Evolved Hex of Nulgath",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/evolved-hex-orb-s-quests",
  "kind": "quest-choice",
  "title": "Unlock the Evolved Hex",
  "ingredients": [],
  "gates": [
   "Own Evolved Hex Orb and Platinum Coin of Nulgath: 2500; owner only"
  ],
  "alternatives": [
   {
    "name": "Unlock the Evolved Hex Armor (Rank 10 Oracle)",
    "ingredients": [
     [
      "The Contract of Nulgath",
      3
     ],
     [
      "Essence of the Hex Void",
      1
     ],
     [
      "Warden of Light",
      1
     ],
     [
      "Gem of Nulgath",
      50
     ],
     [
      "4th Betrayal Blade of Nulgath Pet",
      1
     ],
     [
      "Polish's Book of Avalon",
      1
     ]
    ]
   },
   {
    "name": "Unlock the Evolved Hex (Rare; own Hex of Nulgath (Rare); member scythe)",
    "ingredients": [
     [
      "The Contract of Nulgath",
      1
     ],
     [
      "Diamond of Nulgath",
      100
     ],
     [
      "Essence of Nulgath",
      80
     ],
     [
      "Astral Scythe of Lilith",
      1
     ],
     [
      "Polish's Book of Avalon",
      1
     ]
    ]
   },
   {
    "name": "Unlock the Evolved Hex (Arcane; own Arcane Hex of Nulgath (Rare); member scythe)",
    "ingredients": [
     [
      "The Contract of Nulgath",
      1
     ],
     [
      "Diamond of Nulgath",
      100
     ],
     [
      "Essence of Nulgath",
      80
     ],
     [
      "Astral Scythe of Lilith",
      1
     ],
     [
      "Polish's Book of Avalon",
      1
     ]
    ]
   }
  ],
  "note": "Three alternative guaranteed rewards. Possession gates separate; rare/arcane route requires member equipment.",
  "checked": "2026-11-30"
 },
 {
  "name": "Evolved Shadow of Nulgath",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/evolved-shadow-orb-s-quests",
  "kind": "quest-choice",
  "title": "Reborn in the Dark Side",
  "ingredients": [],
  "gates": [
   "Membership; own Evolved Shadow Orb and Platinum Coin of Nulgath: 2500; owner only"
  ],
  "alternatives": [
   {
    "name": "Reborn in the Dark Side (Rank 10 Bard)",
    "ingredients": [
     [
      "The Contract of Nulgath",
      3
     ],
     [
      "Essence of the Shadow Void",
      1
     ],
     [
      "Voucher of Nulgath",
      1
     ],
     [
      "Behemoth Blade of Shadow",
      1
     ],
     [
      "Nulgath's Approval",
      1
     ],
     [
      "Fiend Token",
      30
     ],
     [
      "Azure Starblade",
      1
     ]
    ]
   },
   {
    "name": "Reborn in the Dark Side (Rare; own Shadow of Nulgath (Rare))",
    "ingredients": [
     [
      "Mana Mallet",
      1
     ],
     [
      "Essence of Nulgath",
      80
     ],
     [
      "Totem of Nulgath",
      10
     ],
     [
      "Lightguardian Spirit Blade",
      1
     ],
     [
      "Scroll of Dark Energy",
      30
     ],
     [
      "Scroll of Dark Grip",
      30
     ]
    ]
   },
   {
    "name": "Reborn in the Dark Side (Shadow; own Shadow of Nulgath (Armor))",
    "ingredients": [
     [
      "Mana Mallet",
      1
     ],
     [
      "Essence of Nulgath",
      80
     ],
     [
      "Totem of Nulgath",
      10
     ],
     [
      "Lightguardian Spirit Blade",
      1
     ],
     [
      "Scroll of Dark Energy",
      30
     ],
     [
      "Scroll of Dark Grip",
      30
     ]
    ]
   }
  ],
  "note": "Three alternative guaranteed rewards. Do not combine costs or consume possession gates.",
  "checked": "2026-11-30"
 },
 {
  "name": "Evolved Warlord Axe",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/evolved-warlord-orb-s-quest",
  "kind": "quest-choice",
  "title": "Weapon Mastery (AC)",
  "ingredients": [],
  "gates": [
   "Owner of Evolved Warlord Orb; required access item marked no longer obtainable"
  ],
  "alternatives": [
   {
    "name": "Weapon Mastery (AC; random reward)",
    "ingredients": [
     [
      "The Contract of Nulgath",
      1
     ],
     [
      "Totem of Nulgath",
      1
     ],
     [
      "Underfriend Blade of Nulgath",
      1
     ],
     [
      "Dark Crystal Shard",
      10
     ],
     [
      "Tainted Gem",
      10
     ],
     [
      "Gem of Nulgath",
      10
     ]
    ]
   }
  ],
  "note": "Bag of Dirt is guaranteed; weapon random. Other orb page unavailable; no fixed attempts or live access claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Evolved Warlord Hammer",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/evolved-warlord-orb-s-quest",
  "kind": "quest-choice",
  "title": "Weapon Mastery (AC)",
  "ingredients": [],
  "gates": [
   "Owner of Evolved Warlord Orb; required access item marked no longer obtainable"
  ],
  "alternatives": [
   {
    "name": "Weapon Mastery (AC; random reward)",
    "ingredients": [
     [
      "The Contract of Nulgath",
      1
     ],
     [
      "Totem of Nulgath",
      1
     ],
     [
      "Underfriend Blade of Nulgath",
      1
     ],
     [
      "Dark Crystal Shard",
      10
     ],
     [
      "Tainted Gem",
      10
     ],
     [
      "Gem of Nulgath",
      10
     ]
    ]
   }
  ],
  "note": "Bag of Dirt is guaranteed; weapon random. Other orb page unavailable; no fixed attempts or live access claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Fiendish Stormbringer Reaver",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/fiendish-storm-orb-s-quests",
  "kind": "quest-choice",
  "title": "Fiendish Storm Orb Quest Pet",
  "ingredients": [],
  "gates": [
   "Own eligible Fiendish Storm Orb variant; member variant requires membership"
  ],
  "alternatives": [
   {
    "name": "Fiendish Storm Orb Quest Pet (AC; choose one weapon)",
    "ingredients": [
     [
      "Cape of Lightning",
      1
     ],
     [
      "BoltStriker Armor",
      1
     ],
     [
      "LightningLord",
      1
     ]
    ]
   },
   {
    "name": "Fiendish Storm Orb Quest Pet (Member; choose one weapon)",
    "ingredients": [
     [
      "Cape of Lightning",
      1
     ],
     [
      "BoltStriker Armor",
      1
     ],
     [
      "LightningLord",
      1
     ]
    ]
   }
  ],
  "note": "One chosen reward per completion; identical input lists, distinct access gates.",
  "checked": "2026-11-30"
 },
 {
  "name": "Fiendish Stormbringer Reavers",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/fiendish-storm-orb-s-quests",
  "kind": "quest-choice",
  "title": "Fiendish Storm Orb Quest Pet",
  "ingredients": [],
  "gates": [
   "Own eligible Fiendish Storm Orb variant; member variant requires membership"
  ],
  "alternatives": [
   {
    "name": "Fiendish Storm Orb Quest Pet (AC; choose one weapon)",
    "ingredients": [
     [
      "Cape of Lightning",
      1
     ],
     [
      "BoltStriker Armor",
      1
     ],
     [
      "LightningLord",
      1
     ]
    ]
   },
   {
    "name": "Fiendish Storm Orb Quest Pet (Member; choose one weapon)",
    "ingredients": [
     [
      "Cape of Lightning",
      1
     ],
     [
      "BoltStriker Armor",
      1
     ],
     [
      "LightningLord",
      1
     ]
    ]
   }
  ],
  "note": "One chosen reward per completion; identical input lists, distinct access gates.",
  "checked": "2026-11-30"
 },
 {
  "name": "Vamp Blade of Nulgath",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/klunk-s-quests",
  "kind": "legacy",
  "title": "Klunk Legion quests",
  "ingredients": [],
  "gates": [
   "Own The Contract of Nulgath; reward marked rare; historical availability only"
  ],
  "alternatives": [
   {
    "name": "Standard Legion turn-in (random weapon; 2 diamonds guaranteed)",
    "ingredients": [
     [
      "Legion Blade",
      1
     ],
     [
      "Legion Helm",
      5
     ],
     [
      "Undead Skull",
      3
     ],
     [
      "Dessicated Heart",
      20
     ],
     [
      "Legion Champion Medal",
      5
     ]
    ]
   },
   {
    "name": "Legend Legion turn-in (random weapon; 3 diamonds guaranteed)",
    "ingredients": [
     [
      "Legion Blade",
      1
     ],
     [
      "Legion Helm",
      5
     ],
     [
      "Undead Skull",
      3
     ],
     [
      "Dessicated Heart",
      20
     ],
     [
      "Legion Champion Medal",
      5
     ]
    ]
   }
  ],
  "note": "Rare reward not assumed obtainable now; quest labels descriptive.",
  "checked": "2026-11-30"
 },
 {
  "name": "Drudgen the Assistant",
  "type": "Pet",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-minions-quests",
  "kind": "legacy",
  "title": "Nulgath's Minions Quests",
  "ingredients": [],
  "gates": [
   "Rare quest page; membership; complete Dragonslayer Reward and have Nulgath Minion Voucher"
  ],
  "alternatives": [
   {
    "name": "Purchase Drudgen the Assistant",
    "ingredients": [
     [
      "Nulgath Minion Voucher",
      1
     ]
    ]
   },
   {
    "name": "Fired & Re-Hired (level 30)",
    "ingredients": [
     [
      "Crag & Bamboozle",
      1
     ],
     [
      "Tainted Gem",
      13
     ],
     [
      "Dark Crystal Shard",
      13
     ]
    ]
   }
  ],
  "note": "Historical exchanges only; other shop methods not reviewed. Do not encourage sacrificing another pet without checking availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Unidentified Gemstone of Nulgath",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/gemstone-of-nulgath-s-quests",
  "kind": "quest-choice",
  "title": "Gemstone forging quests",
  "ingredients": [],
  "gates": [
   "Own Gemstone of Nulgath and Gemstone Receipt of Nulgath; first route also requires The Contract of Nulgath and Small Hammer; later four require Rounded Stone Hammer"
  ],
  "alternatives": [
   {
    "name": "Basic gemstone forging (random)",
    "ingredients": [
     [
      "Abbadon's Abide",
      1
     ],
     [
      "Unidentified Weapon",
      1
     ],
     [
      "Ultimate Darkness Gem",
      1
     ]
    ]
   },
   {
    "name": "Tainted Gem forging (random)",
    "ingredients": [
     [
      "Gem of Nulgath",
      1
     ],
     [
      "Quartz of Nulgath",
      3
     ],
     [
      "Tanzanite of Nulgath",
      1
     ]
    ]
   },
   {
    "name": "Dark Crystal Shard forging (random)",
    "ingredients": [
     [
      "Gem of Nulgath",
      1
     ],
     [
      "Quartz of Nulgath",
      5
     ],
     [
      "Tanzanite of Nulgath",
      2
     ]
    ]
   },
   {
    "name": "Diamond forging (random)",
    "ingredients": [
     [
      "Gem of Nulgath",
      1
     ],
     [
      "Quartz of Nulgath",
      2
     ]
    ]
   },
   {
    "name": "Blood Gem forging (random)",
    "ingredients": [
     [
      "Gem of Nulgath",
      7
     ],
     [
      "Bloodstone of Nulgath",
      3
     ],
     [
      "Quartz of Nulgath",
      5
     ]
    ]
   }
  ],
  "note": "Descriptive quest labels. One random gemstone per successful drop, no fixed attempt total.",
  "checked": "2026-11-30"
 },
 {
  "name": "Empowered Voidstone",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/bamboozle-s-quests",
  "kind": "quest-choice",
  "title": "CraggleRock gemstone quests",
  "ingredients": [],
  "gates": [
   "Complete preceding quests in sequence; check access"
  ],
  "alternatives": [
   {
    "name": "Star of the Sandsea (1 voidstone)",
    "ingredients": [
     [
      "Star of the Sandsea",
      1
     ]
    ]
   },
   {
    "name": "Ice Diamond (1 voidstone)",
    "ingredients": [
     [
      "Ice Diamond",
      1
     ]
    ]
   },
   {
    "name": "Dark Bloodstone (1 voidstone)",
    "ingredients": [
     [
      "Dark Bloodstone",
      1
     ]
    ]
   },
   {
    "name": "Doomstone (1 voidstone)",
    "ingredients": [
     [
      "Doomstone",
      1
     ]
    ]
   },
   {
    "name": "Void Opal (1 voidstone)",
    "ingredients": [
     [
      "Void Opal",
      1
     ]
    ]
   },
   {
    "name": "Mana Crystal (1 voidstone; once only)",
    "ingredients": [
     [
      "Mana Crystal",
      1
     ]
    ]
   },
   {
    "name": "Songstone (1 voidstone; once only)",
    "ingredients": [
     [
      "Songstone",
      1
     ]
    ]
   },
   {
    "name": "Butterfly Sapphire (1 voidstone)",
    "ingredients": [
     [
      "Butterfly Sapphire",
      1
     ]
    ]
   },
   {
    "name": "Understone (1 voidstone)",
    "ingredients": [
     [
      "Understone",
      1
     ]
    ]
   },
   {
    "name": "Rainbow Moonstone (1 voidstone)",
    "ingredients": [
     [
      "Rainbow Moonstone",
      1
     ]
    ]
   },
   {
    "name": "Time Quartz (1 voidstone; once only)",
    "ingredients": [
     [
      "Time Quartz",
      1
     ]
    ]
   }
  ],
  "note": "Each listed quest grants one; sequential unlocks and one-time restrictions must be respected. Not a summed recipe.",
  "checked": "2026-11-30"
 }
];
// Batch 16: selected endgame currencies and gated quest rewards.
const equipmentBatch16=[
 {
  "name": "Bone Sigil",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/axeros-quests",
  "kind": "quest-choice",
  "title": "Legion Arena",
  "ingredients": [],
  "gates": [
   "Check Legion Arena access; War Horror requires Fail to the King"
  ],
  "alternatives": [
   {
    "name": "Don't Hold Back (1)",
    "ingredients": [
     [
      "Legion Grunt Defeated",
      5
     ]
    ]
   },
   {
    "name": "They Just Won't Learn (3)",
    "ingredients": [
     [
      "Malcontent Defeated",
      5
     ]
    ]
   },
   {
    "name": "Test Your Might (5)",
    "ingredients": [
     [
      "Legion's Finest Defeated",
      8
     ]
    ]
   },
   {
    "name": "War Horror — Dage (15)",
    "ingredients": [
     [
      "Undead Rider Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Four distinct guaranteed yields. Dage source: https://aqwwiki.wikidot.com/dage-s-quests. No fastest-route claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Darkon's Receipt",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/darkon-s-quests",
  "kind": "quest-choice",
  "title": "Darkon's Garden errands",
  "ingredients": [],
  "gates": [
   "Check access to each errand; second errand requires level 60"
  ],
  "alternatives": [
   {
    "name": "Darkon's First Errand (1)",
    "ingredients": [
     [
      "Banana",
      22
     ]
    ]
   },
   {
    "name": "Darkon's Second Errand (1; level 60)",
    "ingredients": [
     [
      "Ingredients?",
      22
     ]
    ]
   },
   {
    "name": "Darkon's Third Errand (1)",
    "ingredients": [
     [
      "Nulgath's Mask",
      1
     ]
    ]
   }
  ],
  "note": "Receipt guaranteed; cosmetic rewards random and not guaranteed. Separate alternatives.",
  "checked": "2026-11-30"
 },
 {
  "name": "Hollowborn Residue",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dr-neelo-s-quests",
  "kind": "quest-choice",
  "title": "Hollowborn Challenge",
  "ingredients": [],
  "gates": [
   "Check Hollowborn Challenge quest access"
  ],
  "alternatives": [
   {
    "name": "Hazardous Hybrid (2)",
    "ingredients": [
     [
      "Inert Charoot",
      8
     ]
    ]
   },
   {
    "name": "Experimental Cattle (4)",
    "ingredients": [
     [
      "Module 005 Captured",
      1
     ]
    ]
   }
  ],
  "note": "Two guaranteed alternative yields.",
  "checked": "2026-11-30"
 },
 {
  "name": "Hollowborn Spirit",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/l-dia-s-quests",
  "kind": "quest-choice",
  "title": "Hollowborn Challenge",
  "ingredients": [],
  "gates": [
   "Check Hollowborn Challenge quest access"
  ],
  "alternatives": [
   {
    "name": "Target Practice (2 of each)",
    "ingredients": [
     [
      "Hollowborn Tamer Defeated",
      5
     ]
    ]
   },
   {
    "name": "Double Crossed (5 of each)",
    "ingredients": [
     [
      "\"Trainer\" Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Both currencies awarded together; separate quests, not cumulative costs.",
  "checked": "2026-11-30"
 },
 {
  "name": "Hollowborn Spite",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/l-dia-s-quests",
  "kind": "quest-choice",
  "title": "Hollowborn Challenge",
  "ingredients": [],
  "gates": [
   "Check Hollowborn Challenge quest access"
  ],
  "alternatives": [
   {
    "name": "Target Practice (2 of each)",
    "ingredients": [
     [
      "Hollowborn Tamer Defeated",
      5
     ]
    ]
   },
   {
    "name": "Double Crossed (5 of each)",
    "ingredients": [
     [
      "\"Trainer\" Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Both currencies awarded together; separate quests, not cumulative costs.",
  "checked": "2026-11-30"
 },
 {
  "name": "Hollowborn Writ",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/hel-fo-s-quests",
  "kind": "quest-choice",
  "title": "Hollowborn Challenge",
  "ingredients": [],
  "gates": [
   "Check Hollowborn Challenge quest access"
  ],
  "alternatives": [
   {
    "name": "Hung Jury (3)",
    "ingredients": [
     [
      "Judge's Minion Judged",
      12
     ]
    ]
   },
   {
    "name": "Contempt of Court (5)",
    "ingredients": [
     [
      "Judgement Reversed",
      1
     ]
    ]
   }
  ],
  "note": "Two guaranteed yields per eligible completion.",
  "checked": "2026-11-30"
 },
 {
  "name": "Fiend Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/fiend-token",
  "kind": "quest-choice",
  "title": "ArchFiend Merge or selected quests",
  "ingredients": [],
  "gates": [
   "Check access to the shop; quest-specific membership and possession gates apply"
  ],
  "alternatives": [
   {
    "name": "ArchFiend Merge — buy for 100,000 Gold",
    "ingredients": []
   },
   {
    "name": "Assisting Drudgen (choose 10; member; own Drudgen the Assistant and Twin Blade of Nulgath)",
    "ingredients": [
     [
      "The Secret 1",
      1
     ],
     [
      "Essence of Nulgath",
      20
     ],
     [
      "Nulgath's Approval",
      50
     ],
     [
      "Archfiend's Favor",
      50
     ],
     [
      "Cubes",
      50
     ],
     [
      "Fiend Seal",
      10
     ],
     [
      "Seal of Light",
      1
     ]
    ]
   },
   {
    "name": "Feed the Fiend Tokens (member; random 1, 2 or 3)",
    "ingredients": [
     [
      "Diamond of Nulgath",
      1
     ],
     [
      "Dragon Fiend Gem",
      13
     ],
     [
      "Glacial Bones",
      3
     ],
     [
      "Screamfeeder Heart",
      1
     ]
    ]
   },
   {
    "name": "Time is Money (random 1; own rare Bounty Hunter Blade Pet)",
    "ingredients": [
     [
      "Slugfit Horn",
      5
     ],
     [
      "Tanuki Ears",
      3
     ],
     [
      "Wereboar Tusk",
      2
     ],
     [
      "Onibaba Nails",
      5
     ],
     [
      "Imp Flame",
      3
     ]
    ]
   },
   {
    "name": "Void Knight Sword Quest (random; own eligible rare Ceremonial Void Knight Sword)",
    "ingredients": [
     [
      "Slugfit Horn",
      5
     ],
     [
      "Aracara Silk",
      1
     ],
     [
      "Makai Fang",
      5
     ],
     [
      "Imp Flame",
      3
     ],
     [
      "Aquamarine of Nulgath",
      3
     ]
    ]
   }
  ],
  "note": "Shop price verified on item page; selected quest costs from https://aqwwiki.wikidot.com/tendurrr-the-assistant-s-quests, https://aqwwiki.wikidot.com/oblivion-s-quests, https://aqwwiki.wikidot.com/bounty-hunter-blade-pet-s-quests and https://aqwwiki.wikidot.com/ceremonial-void-blade-of-nulgath-s-quests. Other sources not verified; no fixed random attempts.",
  "checked": "2026-11-30"
 },
 {
  "name": "Akriloth's Scale",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/kyron-s-quests",
  "kind": "legacy",
  "title": "ShadowStrike quests",
  "ingredients": [],
  "gates": [
   "Historical rare quest section; current access not established"
  ],
  "alternatives": [
   {
    "name": "Heated Defense (10 guaranteed; random bonus 100)",
    "ingredients": [
     [
      "Fevewfew Attack Page",
      7
     ]
    ]
   },
   {
    "name": "Shadows Burn (10 guaranteed; random bonus 100)",
    "ingredients": [
     [
      "Rumors of the Queen",
      7
     ]
    ]
   },
   {
    "name": "Fear the Firestorm (10 guaranteed; random bonus 100)",
    "ingredients": [
     [
      "Gift for the Queen",
      7
     ]
    ]
   }
  ],
  "note": "Historical methods only; bonus not guaranteed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Arcane Class Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/arcane-paragon-pet-npc-s-quests",
  "kind": "quest-choice",
  "title": "Arcane Class Quest",
  "ingredients": [],
  "gates": [
   "Own one qualifying armor; check pseudo-rare quest access"
  ],
  "alternatives": [
   {
    "name": "Arcane Dark Caster Owners (own Arcane Dark Caster Armor (AC))",
    "ingredients": [
     [
      "Gilded Bone",
      1
     ]
    ]
   },
   {
    "name": "Dark Gunner Owners (own Shadowed Dark Gunner (AC))",
    "ingredients": [
     [
      "Gilded Bone",
      1
     ]
    ]
   },
   {
    "name": "ShadowCraft Owners (own Shadowcraft Dark Gunner)",
    "ingredients": [
     [
      "Gilded Bone",
      1
     ]
    ]
   },
   {
    "name": "Shadowy Dark Gunner Owners (own Shadowy Dark Gunner)",
    "ingredients": [
     [
      "Gilded Bone",
      1
     ],
     [
      "1K AC Token",
      1
     ]
    ]
   }
  ],
  "note": "Four qualifying routes; armor possession not consumed. Arcane Armor Token is a different reward.",
  "checked": "2026-11-30"
 },
 {
  "name": "Thanatos (Armor)",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/paragon-pet-s-quests",
  "kind": "quest-choice",
  "title": "Paragon Pet",
  "ingredients": [],
  "gates": [
   "Own Paragon Pet (owner-only; access item no longer obtainable per Wiki); member inputs required"
  ],
  "alternatives": [
   {
    "name": "Fueling Insanity (random)",
    "ingredients": [
     [
      "Phoenix Blade",
      1
     ],
     [
      "Dragon Wings",
      1
     ],
     [
      "Golden Crusher Blade",
      1
     ],
     [
      "Spine Gripper",
      1
     ]
    ]
   },
   {
    "name": "Insanely Insane (random)",
    "ingredients": [
     [
      "Phoenix Blade",
      1
     ]
    ]
   }
  ],
  "note": "Both rewards random. Fueling Insanity separately grants 50 Legion Tokens; no fixed farm total.",
  "checked": "2026-11-30"
 },
 {
  "name": "Thanatos Helm",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/paragon-pet-s-quests",
  "kind": "quest-choice",
  "title": "Paragon Pet",
  "ingredients": [],
  "gates": [
   "Own Paragon Pet (owner-only; access item no longer obtainable per Wiki); member inputs required"
  ],
  "alternatives": [
   {
    "name": "Fueling Insanity (random)",
    "ingredients": [
     [
      "Phoenix Blade",
      1
     ],
     [
      "Dragon Wings",
      1
     ],
     [
      "Golden Crusher Blade",
      1
     ],
     [
      "Spine Gripper",
      1
     ]
    ]
   },
   {
    "name": "Insanely Insane (random)",
    "ingredients": [
     [
      "Phoenix Blade",
      1
     ]
    ]
   }
  ],
  "note": "Both rewards random. Fueling Insanity separately grants 50 Legion Tokens; no fixed farm total.",
  "checked": "2026-11-30"
 },
 {
  "name": "Fresh Ectoplasm",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/adam1a1-s-quests",
  "kind": "quest-choice",
  "title": "Battle Under B story quests",
  "ingredients": [],
  "gates": [
   "Complete preceding quest for later steps"
  ],
  "alternatives": [
   {
    "name": "Coffee for the Mind (3 ectoplasm, 1 IOU)",
    "ingredients": [
     [
      "Coffee Beans",
      10
     ],
     [
      "Tasty Poison",
      10
     ],
     [
      "Necessary Antidote",
      1
     ]
    ]
   },
   {
    "name": "Ectoplasm for the Body (3 ectoplasm, 1 IOU)",
    "ingredients": [
     [
      "Refined Ectoplasm",
      10
     ],
     [
      "Ektorax's Ectoplasm",
      1
     ]
    ]
   },
   {
    "name": "Secretteller's Building Materials (3 ectoplasm, 1 IOU)",
    "ingredients": [
     [
      "Iron II.0",
      4
     ],
     [
      "Wood",
      10
     ],
     [
      "Big Iron Bolts",
      10
     ],
     [
      "Piece of Cake",
      5
     ]
    ]
   }
  ],
  "note": "Selected sequential guaranteed rewards; repeatability not asserted.",
  "checked": "2026-11-30"
 },
 {
  "name": "IOU Slip",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/adam1a1-s-quests",
  "kind": "quest-choice",
  "title": "Battle Under B story quests",
  "ingredients": [],
  "gates": [
   "Complete preceding quest for later steps"
  ],
  "alternatives": [
   {
    "name": "Coffee for the Mind (3 ectoplasm, 1 IOU)",
    "ingredients": [
     [
      "Coffee Beans",
      10
     ],
     [
      "Tasty Poison",
      10
     ],
     [
      "Necessary Antidote",
      1
     ]
    ]
   },
   {
    "name": "Ectoplasm for the Body (3 ectoplasm, 1 IOU)",
    "ingredients": [
     [
      "Refined Ectoplasm",
      10
     ],
     [
      "Ektorax's Ectoplasm",
      1
     ]
    ]
   },
   {
    "name": "Secretteller's Building Materials (3 ectoplasm, 1 IOU)",
    "ingredients": [
     [
      "Iron II.0",
      4
     ],
     [
      "Wood",
      10
     ],
     [
      "Big Iron Bolts",
      10
     ],
     [
      "Piece of Cake",
      5
     ]
    ]
   }
  ],
  "note": "Selected sequential guaranteed rewards; repeatability not asserted.",
  "checked": "2026-11-30"
 }
];
// Batch 17: selected currency routes, story access and random yields.
const equipmentBatch17=[
 {
  "name": "Black Flame of Maleno",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/aleister-s-quests",
  "kind": "quest-choice",
  "title": "Argyria",
  "ingredients": [],
  "gates": [
   "Complete Sal Volatile; Legend variant requires membership"
  ],
  "alternatives": [
   {
    "name": "Argyria (random 1, 2, 3 or 4)",
    "ingredients": [
     [
      "Lapis Infernalis",
      9
     ],
     [
      "Plumbago",
      3
     ],
     [
      "Powder of Algaroth",
      1
     ]
    ]
   },
   {
    "name": "Argyria (Legend; random 2, 4, 6 or 8)",
    "ingredients": [
     [
      "Lapis Infernalis",
      9
     ],
     [
      "Plumbago",
      3
     ],
     [
      "Powder of Algaroth",
      1
     ]
    ]
   }
  ],
  "note": "Random extra reward; no guaranteed amount or fixed attempt count.",
  "checked": "2026-11-30"
 },
 {
  "name": "Charged Grenade",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/captain-stratos-quests",
  "kind": "quest-choice",
  "title": "SkyCharged Grenadier farming",
  "ingredients": [],
  "gates": [
   "Complete Gladius and some Jelly; Ultra Exos variant requires membership"
  ],
  "alternatives": [
   {
    "name": "Chase off Sky Pirate Draconians (4)",
    "ingredients": [
     [
      "Sky Pirate Draconian Chased Off",
      10
     ]
    ]
   },
   {
    "name": "Defeat Ultra Exos (Legend; 10)",
    "ingredients": [
     [
      "Ultra Exos Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Descriptive quest labels; guaranteed yields, not combined requirements. Evolved Grenadier possession is a gate for the armor reward, not these grenade quests.",
  "checked": "2026-11-30"
 },
 {
  "name": "Credits",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/kotaro-s-quests",
  "kind": "quest-choice",
  "title": "Shinkansen",
  "ingredients": [],
  "gates": [
   "Complete Snack Run; both routes become inaccessible after Get a Ticket"
  ],
  "alternatives": [
   {
    "name": "Clean Up Crew (1)",
    "ingredients": [
     [
      "Perfect Recyclables",
      4
     ]
    ]
   },
   {
    "name": "Asking \"Nicely\" (1)",
    "ingredients": [
     [
      "Credits \"Donated\"",
      4
     ]
    ]
   }
  ],
  "note": "Story-specific alternatives; do not assume availability after ticket quest.",
  "checked": "2026-11-30"
 },
 {
  "name": "Crystal of Hatoth",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/ptahmun-s-quests",
  "kind": "quest-choice",
  "title": "Guardian story route",
  "ingredients": [],
  "gates": [
   "Complete An Offering to the Baboon Guardian"
  ],
  "alternatives": [
   {
    "name": "Scout Human Guardian area (once only; 1)",
    "ingredients": [
     [
      "Human Guardian's Area Scouted",
      1
     ]
    ]
   }
  ],
  "note": "Selected once-only story route. Separate once-per-login pedestal quest has an identically named click objective and reward; its identity remains unresolved and is not treated as an inventory input.",
  "checked": "2026-11-30"
 },
 {
  "name": "Darkblood War Medal",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/madra-s-quests",
  "kind": "quest-choice",
  "title": "Battlegrounds",
  "ingredients": [],
  "gates": [
   "Complete Smash the Hive"
  ],
  "alternatives": [
   {
    "name": "Acolyte's Medallions (5)",
    "ingredients": [
     [
      "Acolyte's Medallion",
      4
     ]
    ]
   },
   {
    "name": "Acolyte's Mega Medallions (10)",
    "ingredients": [
     [
      "Acolyte's Mega Medallion",
      2
     ]
    ]
   }
  ],
  "note": "Use explicit Items Required quantity of 2 mega medallions; narrative text says 5. Verify in game if discrepancy persists.",
  "checked": "2026-11-30"
 },
 {
  "name": "Deadtech War Medal",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/stellaria-s-quests",
  "kind": "quest-choice",
  "title": "Tech Fortress",
  "ingredients": [],
  "gates": [
   "Complete Never Give Up; later quests require preceding quest; check availability at current story stage"
  ],
  "alternatives": [
   {
    "name": "I CPU U! (1)",
    "ingredients": [
     [
      "Crypthacker CPU",
      5
     ]
    ]
   },
   {
    "name": "Keep Droning On (1)",
    "ingredients": [
     [
      "NecroDrone Slain",
      5
     ]
    ]
   },
   {
    "name": "Gathering Data (2)",
    "ingredients": [
     [
      "Crypthacker Data",
      3
     ]
    ]
   },
   {
    "name": "Medal Time (2; after Signal Flare)",
    "ingredients": [
     [
      "NecroMedals",
      5
     ]
    ]
   },
   {
    "name": "Hidden Data (3; once only)",
    "ingredients": [
     [
      "NecroMech Data",
      3
     ]
    ]
   }
  ],
  "note": "Selected routes only; story progression affects quest access, some war unlocks and turn-in buttons differ. No claim of unlimited repeatability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Phoenix Gate Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/draden-s-quests",
  "kind": "quest-choice",
  "title": "Phoenixrise",
  "ingredients": [],
  "gates": [
   "Check quest access; Hottest Gear in Town requires membership"
  ],
  "alternatives": [
   {
    "name": "Arm the Firestorm (1)",
    "ingredients": [
     [
      "Tigerskin",
      5
     ],
     [
      "Strips of Goblin Leather",
      3
     ],
     [
      "Lava Globule",
      4
     ]
    ]
   },
   {
    "name": "Hottest Gear in Town (Legend; 2)",
    "ingredients": [
     [
      "Minotiger Horn",
      1
     ],
     [
      "Stone Shard",
      1
     ],
     [
      "Crystal Pommel",
      1
     ]
    ]
   }
  ],
  "note": "Separate guaranteed yields and input sets.",
  "checked": "2026-11-30"
 },
 {
  "name": "Pirate Mage Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/kervaal-s-quests",
  "kind": "quest-choice",
  "title": "Blazebeard / Mana Cannon",
  "ingredients": [],
  "gates": [
   "Own Pirate Booty XV; last three routes require membership"
  ],
  "alternatives": [
   {
    "name": "Cull the Crew (1)",
    "ingredients": [
     [
      "Crew Member Beaten",
      10
     ]
    ]
   },
   {
    "name": "Battle for Bullets (1)",
    "ingredients": [
     [
      "Bullets Gathered",
      20
     ]
    ]
   },
   {
    "name": "Pirate Caster Hunting (2)",
    "ingredients": [
     [
      "Pirate Caster Beaten",
      10
     ],
     [
      "Pirate Caster Research Clue",
      1
     ]
    ]
   },
   {
    "name": "Undead Pirate Hordes (Legend; 2)",
    "ingredients": [
     [
      "Undead Pirate Defeated",
      10
     ]
    ]
   },
   {
    "name": "Cursed Pirate Medallions (Legend; 3)",
    "ingredients": [
     [
      "Cursed Medallion",
      1
     ]
    ]
   },
   {
    "name": "Plunderer's Loot (Legend; 5)",
    "ingredients": [
     [
      "Plunderer's Treasure",
      25
     ]
    ]
   }
  ],
  "note": "Six guaranteed alternatives; Pirate Booty XV is a possession gate, not consumed.",
  "checked": "2026-11-30"
 }
];
// Batch 18: expanded source-reviewed currency routes.
const equipmentBatch18=[
 {
  "name": "Lorekeeper Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dedara-s-quests",
  "kind": "quest-choice",
  "title": "Dedara — dragon tests",
  "ingredients": [],
  "gates": [
   "Level 20 for the ArchFiend DragonLord route"
  ],
  "alternatives": [
   {
    "name": "Red Dragon test (7)",
    "ingredients": [
     [
      "Flame Test Complete",
      1
     ]
    ]
   },
   {
    "name": "Onyx Lava Dragon test (20)",
    "ingredients": [
     [
      "Lava Test Complete",
      1
     ]
    ]
   },
   {
    "name": "ArchFiend DragonLord challenge (50)",
    "ingredients": [
     [
      "Void Draconian Defeated",
      10
     ],
     [
      "ArchFiend DragonLord Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Selected documented routes only; confirm quest access; no full chain or fastest-route claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaotic Bookmark",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/loremaster-anka-s-quests",
  "kind": "quest-choice",
  "title": "Chaos research",
  "ingredients": [],
  "gates": [
   "Check Chaos Librarium quest access"
  ],
  "alternatives": [
   {
    "name": "Koalion study (2)",
    "ingredients": [
     [
      "Chaotic Koalion Lore",
      5
     ]
    ]
   },
   {
    "name": "Violet Slime study (2)",
    "ingredients": [
     [
      "Violet Slime Lore",
      5
     ]
    ]
   },
   {
    "name": "Chaos Sprites study (2)",
    "ingredients": [
     [
      "Chaos Sprites Lore",
      5
     ]
    ]
   },
   {
    "name": "Plague Spreader study (2)",
    "ingredients": [
     [
      "Plague Spreader Lore",
      4
     ]
    ]
   },
   {
    "name": "Toxic Bile study (2)",
    "ingredients": [
     [
      "Toxic Bile Lore",
      4
     ]
    ]
   },
   {
    "name": "Ravenous Parasite study (2)",
    "ingredients": [
     [
      "Ravenous Parasite Lore",
      4
     ]
    ]
   },
   {
    "name": "Seed Stalker study (2)",
    "ingredients": [
     [
      "Seed Stalker Lore",
      4
     ]
    ]
   },
   {
    "name": "Tentacled Darkblood study (2)",
    "ingredients": [
     [
      "Tentacled Darkblood Lore",
      4
     ]
    ]
   }
  ],
  "note": "Selected study quests; descriptive labels, no assumption of repeatability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Frozen Tower Merge Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/lorentz-s-quests",
  "kind": "quest-choice",
  "title": "Frozen Tower",
  "ingredients": [],
  "gates": [
   "Check Lorentz quest access; Syrrus routes require FrostSpawn General Takedown"
  ],
  "alternatives": [
   {
    "name": "Lorentz — warm the shelter (2)",
    "ingredients": [
     [
      "Monster Slain",
      10
     ],
     [
      "Heart of Fire Found",
      10
     ]
    ]
   },
   {
    "name": "Lorentz — Ice Wolf hunt (1)",
    "ingredients": [
     [
      "Ice Wolf Slain",
      7
     ]
    ]
   },
   {
    "name": "Lorentz — Frostwyrm hunt (3)",
    "ingredients": [
     [
      "Frostwyrm scales",
      10
     ],
     [
      "Rotten Ice Core",
      5
     ]
    ]
   },
   {
    "name": "Syrrus — Arctic Eel hunt (1)",
    "ingredients": [
     [
      "Quicker Silver",
      1
     ]
    ]
   },
   {
    "name": "Syrrus — Frost General hunt (1)",
    "ingredients": [
     [
      "Karok's orb",
      1
     ]
    ]
   },
   {
    "name": "Syrrus — Flame of Courage (1)",
    "ingredients": [
     [
      "Spark of Courage",
      1
     ]
    ]
   }
  ],
  "note": "Syrrus evidence: https://aqwwiki.wikidot.com/syrrus-quests lines 1252–1326. Descriptive labels; selected alternatives.",
  "checked": "2026-11-30"
 },
 {
  "name": "Forge Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/general-phyrz-s-quests",
  "kind": "quest-choice",
  "title": "Firestorm Onslaught",
  "ingredients": [],
  "gates": [
   "Phyrz routes require preceding quests; confirm Caustus quest access"
  ],
  "alternatives": [
   {
    "name": "Phyrz — Tiger trial (1 + possible 3)",
    "ingredients": [
     [
      "Tiger defeated",
      5
     ]
    ]
   },
   {
    "name": "Phyrz — Cavalry trial (1 + possible 3)",
    "ingredients": [
     [
      "Cavalry defeated",
      4
     ]
    ]
   },
   {
    "name": "Phyrz — Major trial (1 + possible 3)",
    "ingredients": [
     [
      "Major defeated",
      3
     ]
    ]
   },
   {
    "name": "Phyrz — Blazebinder trial (1 + possible 3)",
    "ingredients": [
     [
      "Blazebinder defeated",
      2
     ]
    ]
   },
   {
    "name": "Phyrz — General trial (1 + possible 3)",
    "ingredients": [
     [
      "General defeated",
      1
     ]
    ]
   },
   {
    "name": "Caustus — Blazebinder trial (1 + possible 3)",
    "ingredients": [
     [
      "Defeated Blazebinder",
      5
     ]
    ]
   },
   {
    "name": "Caustus — Knight trial (1 + possible 3)",
    "ingredients": [
     [
      "Defeated Knight",
      10
     ]
    ]
   }
  ],
  "note": "One guaranteed plus separate random bonus; Caustus source https://aqwwiki.wikidot.com/high-adept-caustus-quests lines 278–332.",
  "checked": "2026-11-30"
 },
 {
  "name": "Good Soul",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/issik-the-vile-s-quests",
  "kind": "quest-choice",
  "title": "Frostfang war — golem hunts",
  "ingredients": [],
  "gates": [
   "Seasonal Frostval; complete Defeat Frostfang (Evil)"
  ],
  "alternatives": [
   {
    "name": "Ice Golem hunt (10 + possible 10)",
    "ingredients": [
     [
      "Ice golem Defeated",
      10
     ]
    ]
   },
   {
    "name": "Frost Golem hunt (10 + possible 10)",
    "ingredients": [
     [
      "Frost Golem Defeated",
      10
     ]
    ]
   }
  ],
  "note": "Selected post-story routes; random bonus not guaranteed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Evil Soul",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/yorumi-eienyuki-s-quests",
  "kind": "quest-choice",
  "title": "Frostfang war — golem hunts",
  "ingredients": [],
  "gates": [
   "Seasonal Frostval; complete Defeat Frostfang (Good)"
  ],
  "alternatives": [
   {
    "name": "Ice Golem hunt (10 + possible 10)",
    "ingredients": [
     [
      "Ice golem Defeated",
      10
     ]
    ]
   },
   {
    "name": "Frost Golem hunt (10 + possible 10)",
    "ingredients": [
     [
      "Frost Golem Defeated",
      10
     ]
    ]
   }
  ],
  "note": "Selected post-story routes; random bonus not guaranteed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion Defender Medal",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/commander-rand-s-quests",
  "kind": "quest-choice",
  "title": "Nation war",
  "ingredients": [],
  "gates": [
   "Check war quest access"
  ],
  "alternatives": [
   {
    "name": "Nation Badge turn-in (1)",
    "ingredients": [
     [
      "Nation Badge",
      5
     ]
    ]
   },
   {
    "name": "Mega Nation Badge turn-in (1)",
    "ingredients": [
     [
      "Mega Nation Badge",
      3
     ]
    ]
   }
  ],
  "note": "Selected documented routes only; confirm quest access; no full chain or fastest-route claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Hun'Gar Medal",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/general-hun-gar-s-quests",
  "kind": "quest-choice",
  "title": "Death Pit PvP",
  "ingredients": [],
  "gates": [
   "Complete Pax Defeated; later quests require previous quest"
  ],
  "alternatives": [
   {
    "name": "Do You Even Brawl (once only; 1)",
    "ingredients": [
     [
      "Death Pit Token",
      1
     ]
    ]
   },
   {
    "name": "Flex For Hun'Gar (1)",
    "ingredients": [
     [
      "Death Pit Token",
      15
     ]
    ]
   },
   {
    "name": "Pummel For Hun'Gar (1)",
    "ingredients": [
     [
      "Brawler Token",
      3
     ],
     [
      "Restorer Token",
      4
     ]
    ]
   },
   {
    "name": "Destroy For Hun'Gar (1)",
    "ingredients": [
     [
      "Death Pit Victory (Captain Defeat)",
      1
     ]
    ]
   }
  ],
  "note": "Four sequential unlocks; not independent access.",
  "checked": "2026-11-30"
 },
 {
  "name": "Scrap Metal (2)",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/bido-s-quests",
  "kind": "quest-choice",
  "title": "Bido birthday quests",
  "ingredients": [],
  "gates": [
   "Seasonal birthday event; check access"
  ],
  "alternatives": [
   {
    "name": "Hide and Seek (guaranteed 1)",
    "ingredients": [
     [
      "Hidden Giftbox",
      5
     ],
     [
      "Decorated Box",
      3
     ]
    ]
   },
   {
    "name": "Debt Collection (random 3)",
    "ingredients": [
     [
      "Broken Piggy Bank",
      1
     ]
    ]
   }
  ],
  "note": "Selected routes, random bonus separate.",
  "checked": "2026-11-30"
 },
 {
  "name": "Soul Sand",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/vulcar-s-quest",
  "kind": "quest",
  "title": "Another One Bites the Dust!",
  "ingredients": [
   [
    "Bone Dust",
    333
   ],
   [
    "Dage's Favor",
    400
   ],
   [
    "Dark Token",
    80
   ]
  ],
  "gates": [
   "Level 65"
  ],
  "alternatives": [],
  "note": "One guaranteed reward; direct quest turn-in, not the full Legion Bonefire chain.",
  "checked": "2026-11-30"
 },
 {
  "name": "Glowball",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/voltabolt-s-quests",
  "kind": "quest-choice",
  "title": "Frankenwerepire",
  "ingredients": [],
  "gates": [
   "Seasonal; complete What's Up, Doc?; Ultra variant member"
  ],
  "alternatives": [
   {
    "name": "Survive Frankenwerepire (1 plus one of 2 or 3)",
    "ingredients": [
     [
      "Defeat Frankenwerepire",
      1
     ]
    ]
   },
   {
    "name": "Survive Ultra Frankenwerepire (1 plus one of 3 or 4)",
    "ingredients": [
     [
      "Defeat Ultra Frankenwerepire",
      1
     ]
    ]
   }
  ],
  "note": "Guaranteed base plus one variable extra reward.",
  "checked": "2026-11-30"
 },
 {
  "name": "Grim Skull",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/sally-s-quests",
  "kind": "quest-choice",
  "title": "GrimTea",
  "ingredients": [],
  "gates": [
   "Own Grim Necromancer (Armor); complete Big Mean Meanie Pants; second route member"
  ],
  "alternatives": [
   {
    "name": "Soft and Cuddly (4)",
    "ingredients": [
     [
      "Grizzly Bear Captured",
      3
     ],
     [
      "Polar Bear Captured",
      3
     ],
     [
      "Eclipsed One Captured",
      3
     ]
    ]
   },
   {
    "name": "Big Brute Guard (10)",
    "ingredients": [
     [
      "Undead Raxgore's Helmet",
      1
     ]
    ]
   }
  ],
  "note": "Selected reward routes; not the class turn-in.",
  "checked": "2026-11-30"
 },
 {
  "name": "Giant Dakka Fang",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/wraith-s-quests",
  "kind": "quest-choice",
  "title": "Titan Hollow",
  "ingredients": [],
  "gates": [
   "Complete preceding dungeon quests; bonus routes member and once-only"
  ],
  "alternatives": [
   {
    "name": "DRAGON vs TITAN Rematch! (1)",
    "ingredients": [
     [
      "Drayko's Medallion",
      1
     ],
     [
      "Dakka Defeated… again",
      1
     ]
    ]
   },
   {
    "name": "Chia Warrior bonus (1)",
    "ingredients": [
     [
      "Chia Warrior's stolen Fang",
      1
     ]
    ]
   },
   {
    "name": "Epic Drop bonus (1)",
    "ingredients": [
     [
      "Epically Dirty Fang",
      1
     ]
    ]
   },
   {
    "name": "Widowmaker bonus (1)",
    "ingredients": [
     [
      "Weeping Widowmaker's Tear",
      1
     ]
    ]
   }
  ],
  "note": "Repeat dungeon route distinct from one-time bonuses; no fixed drop rate assumed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Especially Unbroken Skull",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/vordred-s-quests",
  "kind": "quest-choice",
  "title": "Warundead skull quests",
  "ingredients": [],
  "gates": [
   "Check access; second variant member"
  ],
  "alternatives": [
   {
    "name": "Standard (5)",
    "ingredients": [
     [
      "Unbroken Skulls",
      100
     ],
     [
      "Summon Lich's Orb",
      1
     ]
    ]
   },
   {
    "name": "Legend (10)",
    "ingredients": [
     [
      "Unbroken Skulls",
      100
     ],
     [
      "Summon Lich's Orb",
      1
     ]
    ]
   }
  ],
  "note": "Selected documented routes only; confirm quest access; no full chain or fastest-route claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Chaos Defender Badge",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/khaollater-s-quests",
  "kind": "quest-choice",
  "title": "Infernal invasion",
  "ingredients": [],
  "gates": [
   "Check quest access"
  ],
  "alternatives": [
   {
    "name": "Infernal Goblin hunt (3)",
    "ingredients": [
     [
      "Infernal Ears",
      9
     ]
    ]
   }
  ],
  "note": "Selected unambiguous guaranteed route. Omitted member Grimspawn Blade route because narrative says 10 horns and Items Required says 7; confirm in game.",
  "checked": "2026-11-30"
 },
 {
  "name": "Glowing Pumpkinseed",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/clara-s-quests",
  "kind": "quest-choice",
  "title": "CruxShip and CruxVIP",
  "ingredients": [],
  "gates": [
   "Check event access; CruxVIP routes member"
  ],
  "alternatives": [
   {
    "name": "Gather the Gold Debns (1)",
    "ingredients": [
     [
      "Debns Gathered",
      6
     ]
    ]
   },
   {
    "name": "Gather the Gold Debns — VIP (1)",
    "ingredients": [
     [
      "Debns Gathered",
      6
     ]
    ]
   },
   {
    "name": "ULTRA Pumpkinseed Farming Quest (random 2, 5, 10)",
    "ingredients": [
     [
      "Otherworld Sigil",
      1
     ]
    ]
   }
  ],
  "note": "Guaranteed normal rewards; ultra random.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dwarven Alloy",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/gole-den-s-quests",
  "kind": "quest-choice",
  "title": "Dwarfhold Keep",
  "ingredients": [],
  "gates": [
   "Complete Dwarfhold Chaos Saga"
  ],
  "alternatives": [
   {
    "name": "Pocketed Moonlight (1)",
    "ingredients": [
     [
      "Moonlight Shard",
      20
     ]
    ]
   },
   {
    "name": "Tunnel Vision (1)",
    "ingredients": [
     [
      "Ultra Scorpion Tail",
      1
     ]
    ]
   }
  ],
  "note": "Selected documented routes only; confirm quest access; no full chain or fastest-route claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dwarven Metal",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/bro-nez-ty-tanium-s-quests",
  "kind": "quest-choice",
  "title": "Dwarfhold Keep",
  "ingredients": [],
  "gates": [
   "Complete Dwarfhold Chaos Saga"
  ],
  "alternatives": [
   {
    "name": "Rolling Veins (1)",
    "ingredients": [
     [
      "Gem Core",
      5
     ],
     [
      "Worm Innards",
      5
     ]
    ]
   },
   {
    "name": "No Business (1)",
    "ingredients": [
     [
      "Broken Drow Blade",
      5
     ],
     [
      "Chaos Wing",
      5
     ]
    ]
   }
  ],
  "note": "Selected documented routes only; confirm quest access; no full chain or fastest-route claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Vegetable Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/gardenquest-announcer-s-quests",
  "kind": "quest-choice",
  "title": "GardenQuest",
  "ingredients": [],
  "gates": [
   "Seasonal; later quests require previous quest"
  ],
  "alternatives": [
   {
    "name": "BATTLE: Broccoli vs Hero (1)",
    "ingredients": [
     [
      "Roasted Broccoli",
      1
     ]
    ]
   },
   {
    "name": "BATTLE: Radish vs Hero (1)",
    "ingredients": [
     [
      "Grated Radish",
      1
     ]
    ]
   },
   {
    "name": "BATTLE: Karrot vs Hero (1)",
    "ingredients": [
     [
      "Boiled Karrot",
      1
     ]
    ]
   },
   {
    "name": "BATTLE: Vegetable Prince vs Hero (1)",
    "ingredients": [
     [
      "Pulverized Prince",
      1
     ]
    ]
   },
   {
    "name": "BATTLE: SUPER Vegetable Prince vs Hero (1)",
    "ingredients": [
     [
      "Super Slain",
      1
     ]
    ]
   }
  ],
  "note": "Sequential gates; no badge treated as inventory.",
  "checked": "2026-11-30"
 },
 {
  "name": "Bounty Hunter Dubloon",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/lolosia-s-quests",
  "kind": "quest-choice",
  "title": "Dreadrock bounties",
  "ingredients": [],
  "gates": [
   "Check bounty board quest access"
  ],
  "alternatives": [
   {
    "name": "Cryptbreaker bounty (4)",
    "ingredients": [
     [
      "Cryptbreaker's Head",
      1
     ]
    ]
   },
   {
    "name": "Jon S'Nooooooo bounty (3)",
    "ingredients": [
     [
      "Jon S'Nooooooo Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Selected documented routes only; confirm quest access; no full chain or fastest-route claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Desoloth Warrior Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/x-dir-s-quests",
  "kind": "quest-choice",
  "title": "Desoloth allegiance",
  "ingredients": [],
  "gates": [
   "Check Etherstorm War Desoloth access; Dragon Sacrifice for Desoloth! requires membership"
  ],
  "alternatives": [
   {
    "name": "Dragon Sacrifice for Desoloth! (Legend; 24)",
    "ingredients": [
     [
      "Water Dragon Tears",
      3
     ],
     [
      "Fire Dragon Flames",
      3
     ],
     [
      "Air Dragon Breaths",
      3
     ],
     [
      "Earth Dragon Claws",
      3
     ]
    ]
   },
   {
    "name": "Defend Your Master! (12)",
    "ingredients": [
     [
      "Water Dragon Tears",
      3
     ],
     [
      "Fire Dragon Flames",
      3
     ],
     [
      "Air Dragon Breaths",
      3
     ],
     [
      "Earth Dragon Claws",
      3
     ]
    ]
   }
  ],
  "note": "Separate documented variants; confirm eligibility before farming.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dungeon Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/mirror-drakath-s-quests",
  "kind": "quest-choice",
  "title": "Dark Dungeon",
  "ingredients": [],
  "gates": [
   "Complete The Best vs The Beast for later quests; member variants identified"
  ],
  "alternatives": [
   {
    "name": "Purify darkness (2)",
    "ingredients": [
     [
      "Painadin's Overlord Axe",
      1
     ],
     [
      "Grim Widow Mandible",
      5
     ],
     [
      "Evil Moglin Chainsaw",
      8
     ],
     [
      "Fire Leech Heart",
      6
     ]
    ]
   },
   {
    "name": "Undead hunt (Legend; 2)",
    "ingredients": [
     [
      "Minion Weapon",
      8
     ],
     [
      "Paladin Helm",
      5
     ],
     [
      "Fiend Claw",
      1
     ]
    ]
   }
  ],
  "note": "Omitted two contradictory variants: Paladin Totem quantity (3 versus 5) and Shadow Serpent Scythe versus Fang. Remaining selected routes have explicit requirements. Descriptive titles.",
  "checked": "2026-11-30"
 },
 {
  "name": "Druid Fabric",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/moonwrath-s-quests",
  "kind": "quest-choice",
  "title": "Arcangrove",
  "ingredients": [],
  "gates": [
   "Check Moonwrath access"
  ],
  "alternatives": [
   {
    "name": "Arcane thread (1)",
    "ingredients": [
     [
      "Spool of Arcane Thread",
      10
     ]
    ]
   },
   {
    "name": "Gorillaphant tusks (1)",
    "ingredients": [
     [
      "Gorillaphant Tusk",
      6
     ]
    ]
   }
  ],
  "note": "Selected documented routes only; confirm quest access; no full chain or fastest-route claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Delta Fragment",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/kylokos-quests",
  "kind": "quest-choice",
  "title": "White Tiger constellation",
  "ingredients": [],
  "gates": [
   "Complete preceding story quests"
  ],
  "alternatives": [
   {
    "name": "Long Starshard (1)",
    "ingredients": [
     [
      "Long Starshard",
      1
     ]
    ]
   },
   {
    "name": "Spirit Energy (1)",
    "ingredients": [
     [
      "Spirit Energy",
      15
     ]
    ]
   }
  ],
  "note": "Selected sequential routes; no repeatability claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sea Creature Membrane",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/holothurian-s-quests",
  "kind": "quest-choice",
  "title": "Sunken City",
  "ingredients": [],
  "gates": [
   "Seasonal; complete prior quest for Mutualism"
  ],
  "alternatives": [
   {
    "name": "Amensalism (1)",
    "ingredients": [
     [
      "Blubber Ball",
      6
     ]
    ]
   },
   {
    "name": "Mutualism (1)",
    "ingredients": [
     [
      "Merdrathoolian Eye",
      12
     ]
    ]
   }
  ],
  "note": "Symbiogenesis rewards Oxidized Steel, not this item.",
  "checked": "2026-11-30"
 },
 {
  "name": "Underworld Linen",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/iamus-quests",
  "kind": "quest-choice",
  "title": "Legion Library",
  "ingredients": [],
  "gates": [
   "Complete Catch-Up Work for Underworld Judicial System"
  ],
  "alternatives": [
   {
    "name": "Catch-Up Work (1)",
    "ingredients": [
     [
      "Legionnaire's Account",
      21
     ]
    ]
   },
   {
    "name": "Underworld Judicial System (3)",
    "ingredients": [
     [
      "Aeacus' Marrow",
      1
     ],
     [
      "Minos' Scylla",
      1
     ],
     [
      "Rhadamanthys' Asterion",
      1
     ]
    ]
   }
  ],
  "note": "Two sequential guaranteed quest rewards; no assumption of immediate access.",
  "checked": "2026-11-30"
 },
 {
  "name": "Eternal Scale",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/inevitabilis-quests",
  "kind": "quest-choice",
  "title": "Inevitabilis studies",
  "ingredients": [],
  "gates": [
   "Check quest access"
  ],
  "alternatives": [
   {
    "name": "Constants study (1)",
    "ingredients": [
     [
      "Death's Shroud",
      2
     ],
     [
      "Kathool Sucker",
      2
     ]
    ]
   },
   {
    "name": "Unique creatures study (2)",
    "ingredients": [
     [
      "Manticore Stinger",
      3
     ],
     [
      "Attempt's Essence",
      3
     ]
    ]
   }
  ],
  "note": "Selected documented routes only; confirm quest access; no full chain or fastest-route claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Elodie's Trinket",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/lady-elodie-clere-s-quests",
  "kind": "quest-choice",
  "title": "Greenguard diplomacy",
  "ingredients": [],
  "gates": [
   "Check quest access"
  ],
  "alternatives": [
   {
    "name": "Yokai supplies (1)",
    "ingredients": [
     [
      "Bamboo Stalk",
      7
     ],
     [
      "Dried Reishi",
      7
     ]
    ]
   },
   {
    "name": "Sandsea defense (1)",
    "ingredients": [
     [
      "Sandshark Fin",
      7
     ],
     [
      "Robber Apprehended",
      7
     ]
    ]
   }
  ],
  "note": "Selected documented routes only; confirm quest access; no full chain or fastest-route claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Depths Scale",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/juvania-s-quests",
  "kind": "quest-choice",
  "title": "Elodea Temple",
  "ingredients": [],
  "gates": [
   "Check quest access; second variant member"
  ],
  "alternatives": [
   {
    "name": "Study Child of the Depths (1)",
    "ingredients": [
     [
      "Goldfish's Wish",
      1
     ]
    ]
   },
   {
    "name": "Study Child of the Depths (Legend; 2)",
    "ingredients": [
     [
      "Goldfish's Wish",
      1
     ]
    ]
   }
  ],
  "note": "Selected documented routes only; confirm quest access; no full chain or fastest-route claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "River Glowstone",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/iamus-quests",
  "kind": "quest-choice",
  "title": "Legion Library",
  "ingredients": [],
  "gates": [
   "Complete preceding quests in sequence"
  ],
  "alternatives": [
   {
    "name": "Dry Dog Food (1)",
    "ingredients": [
     [
      "Cerberus Pup Collar",
      15
     ]
    ]
   },
   {
    "name": "Hydra-olics (3)",
    "ingredients": [
     [
      "Hydra Head",
      9
     ]
    ]
   }
  ],
  "note": "Selected sequential rewards.",
  "checked": "2026-11-30"
 },
 {
  "name": "Enchanted Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/elissa-keelhaul-s-quests",
  "kind": "quest-choice",
  "title": "HighSeas",
  "ingredients": [],
  "gates": [
   "Complete The Captain Wants a Word; Kraken route member"
  ],
  "alternatives": [
   {
    "name": "Pirate trophies (4)",
    "ingredients": [
     [
      "Merdraconian Defeated",
      5
     ],
     [
      "Anglerfish Defeated",
      5
     ],
     [
      "Nessie Defeated",
      1
     ]
    ]
   },
   {
    "name": "Chaos Kraken (10)",
    "ingredients": [
     [
      "Chaos Kraken Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Selected documented routes only; confirm quest access; no full chain or fastest-route claim.",
  "checked": "2026-11-30"
 }
];
// Batch 19: verified endgame recipes and selected quest methods.
const equipmentBatch19=[
 {
  "name": "Dark Corsair",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/captain-rhubarb-s-quests",
  "kind": "quest-choice",
  "title": "Kaiju War",
  "ingredients": [],
  "gates": [
   "Seasonal; check access"
  ],
  "alternatives": [
   {
    "name": "Plunder Me Some HUGE Booty! (random)",
    "ingredients": [
     [
      "HUGE Kaiju Booty",
      3
     ]
    ]
   },
   {
    "name": "Call In An Airstrike! (random)",
    "ingredients": [
     [
      "Pilfered Cannon Balls",
      5
     ]
    ]
   }
  ],
  "note": "Two separate random reward pools; no guaranteed armor.",
  "checked": "2026-11-30"
 },
 {
  "name": "Fame Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/arctikiller-s-quests",
  "kind": "quest-choice",
  "title": "HeroSmash trials",
  "ingredients": [],
  "gates": [
   "Complete Super Death"
  ],
  "alternatives": [
   {
    "name": "Normal and shadow monster trial (1)",
    "ingredients": [
     [
      "Normal Monsters Defeated",
      5
     ],
     [
      "Shadow Monsters Defeated",
      5
     ]
    ]
   },
   {
    "name": "Five trials (5)",
    "ingredients": [
     [
      "Volcano Trial",
      1
     ],
     [
      "Mall Trial",
      1
     ],
     [
      "Tradertown Trial",
      1
     ],
     [
      "Ingiru Trial",
      1
     ],
     [
      "Super Death Trial",
      1
     ]
    ]
   }
  ],
  "note": "Guaranteed amounts per eligible completion; descriptive quest labels.",
  "checked": "2026-11-30"
 },
 {
  "name": "Grief Medal",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/blizzy-s-quests",
  "kind": "quest-choice",
  "title": "Winter Horror",
  "ingredients": [],
  "gates": [
   "Seasonal; complete Howard's Grief; later quests require preceding quests"
  ],
  "alternatives": [
   {
    "name": "Monster Gems (1)",
    "ingredients": [
     [
      "Monster Gem",
      5
     ]
    ]
   },
   {
    "name": "Mega Monster Gems (1)",
    "ingredients": [
     [
      "Mega Monster Gem",
      3
     ]
    ]
   },
   {
    "name": "Oh Heck! (3; historical 75% war gate)",
    "ingredients": [
     [
      "Arthur & Elise Slain",
      1
     ]
    ]
   },
   {
    "name": "He's Ragin' (25; once only; historical 100% war gate)",
    "ingredients": [
     [
      "Howard's Rage Slain",
      1
     ]
    ]
   }
  ],
  "note": "Separate rewards; no repeatability assumption for other variants.",
  "checked": "2026-11-30"
 },
 {
  "name": "Militia Merit",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/iaste-s-quests",
  "kind": "quest-choice",
  "title": "Crownsreach",
  "ingredients": [],
  "gates": [
   "First four quests require Chaos rank 10; Digging for Recruits is listed separately"
  ],
  "alternatives": [
   {
    "name": "Sparring with Chaos (1)",
    "ingredients": [
     [
      "Chaos Rogue Defeated",
      3
     ],
     [
      "Chaos Mage Defeated",
      3
     ],
     [
      "Chaos Virago Defeated",
      3
     ]
    ]
   },
   {
    "name": "Expect the Inquisitors (1)",
    "ingredients": [
     [
      "Inquisitor's Tabard",
      10
     ]
    ]
   },
   {
    "name": "A Bounty on Evil (1)",
    "ingredients": [
     [
      "Doomwood Tabard",
      10
     ]
    ]
   },
   {
    "name": "Impress the Militia (1)",
    "ingredients": [
     [
      "Dire Razorclaw's Horn",
      1
     ]
    ]
   },
   {
    "name": "Digging for Recruits (1)",
    "ingredients": [
     [
      "Chaos Tunneler Hunted",
      1
     ]
    ]
   }
  ],
  "note": "Do not apply rank 10 gate to separately listed recruitment quest.",
  "checked": "2026-11-30"
 },
 {
  "name": "Nation Defender Medal",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/skew-s-quests",
  "kind": "quest-choice",
  "title": "Nation war",
  "ingredients": [],
  "gates": [
   "Check war quest access"
  ],
  "alternatives": [
   {
    "name": "Legion Badge turn-in (1)",
    "ingredients": [
     [
      "Legion Badge",
      5
     ]
    ]
   },
   {
    "name": "Mega Legion Badge turn-in (1)",
    "ingredients": [
     [
      "Mega Legion Badge",
      3
     ]
    ]
   }
  ],
  "note": "Guaranteed one per eligible turn-in; descriptive titles.",
  "checked": "2026-11-30"
 },
 {
  "name": "Odd Coin",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/mysterious-johnson-s-quests",
  "kind": "quest-choice",
  "title": "Mysterious Johnson's shop",
  "ingredients": [],
  "gates": [
   "Check event quest access"
  ],
  "alternatives": [
   {
    "name": "Artifact Chips (1)",
    "ingredients": [
     [
      "Artifact Chips",
      8
     ]
    ]
   },
   {
    "name": "Forbidden Invoices (1)",
    "ingredients": [
     [
      "Forbidden Invoices",
      8
     ]
    ]
   },
   {
    "name": "Frankensteined Teddy (1)",
    "ingredients": [
     [
      "Frankensteined Teddy",
      1
     ]
    ]
   }
  ],
  "note": "Selected routes, descriptive titles; explicit item counts used.",
  "checked": "2026-11-30"
 },
 {
  "name": "Realm Gem",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/realm-gem-quests",
  "kind": "quest-choice",
  "title": "Realm Gem Quests",
  "ingredients": [],
  "gates": [
   "Only one of these quests per day; each later quest requires previous quest"
  ],
  "alternatives": [
   {
    "name": "Your First Quest: Frogzards! (3)",
    "ingredients": [
     [
      "Frogzard Defeated",
      3
     ]
    ]
   },
   {
    "name": "Your Second Quest: Slimes! (5)",
    "ingredients": [
     [
      "Slime Defeated",
      4
     ]
    ]
   },
   {
    "name": "Your Third Quest: Spiders! (7)",
    "ingredients": [
     [
      "Spider Defeated",
      5
     ]
    ]
   },
   {
    "name": "Your Fourth Quest: Wolves! (10)",
    "ingredients": [
     [
      "Wolf Defeated",
      5
     ]
    ]
   },
   {
    "name": "Your Fifth Quest: Water Creature (15)",
    "ingredients": [
     [
      "Kuro Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Shared daily restriction, sequential access. Not five independently available daily rewards.",
  "checked": "2026-11-30"
 },
 {
  "name": "Reality Shard",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/hero-s-quests",
  "kind": "quest-choice",
  "title": "Eternal Chaos",
  "ingredients": [],
  "gates": [
   "Check Eternal Chaos quest access"
  ],
  "alternatives": [
   {
    "name": "The First (1)",
    "ingredients": [
     [
      "Dragon Drakath Defeated",
      1
     ]
    ]
   },
   {
    "name": "The Second (1)",
    "ingredients": [
     [
      "Bandit Drakath Defeated",
      1
     ]
    ]
   },
   {
    "name": "The One You Know (1)",
    "ingredients": [
     [
      "Prime Drakath Defeated",
      1
     ]
    ]
   },
   {
    "name": "What Could Have Been (3)",
    "ingredients": [
     [
      "Eternal Drakath Defeated",
      1
     ]
    ]
   },
   {
    "name": "A Learning Experience (2)",
    "ingredients": [
     [
      "Preserved Chaos Fairy Wing",
      5
     ]
    ]
   }
  ],
  "note": "Five separate guaranteed reward routes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Drakath the Eternal",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/hero-s-quests",
  "kind": "quest",
  "title": "Eternal Drakath Set",
  "ingredients": [
   [
    "Spirit Orb (Misc)",
    2000
   ],
   [
    "Crystallized Chaos",
    800
   ],
   [
    "Star Fragment",
    33
   ],
   [
    "Death's Oversight",
    5
   ],
   [
    "Reality Shard",
    200
   ]
  ],
  "gates": [
   "Own Drakath's Sword (Free Player) and Drakath Armor (Permanent)"
  ],
  "alternatives": [],
  "note": "Both original equipment pieces are explicitly listed as inventory requirements, not Items Required. Five quest ingredients; no recursive total.",
  "checked": "2026-11-30"
 },
 {
  "name": "Unseen Essence",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/crulon-s-quests",
  "kind": "quest-choice",
  "title": "Crulon's Djinn quests",
  "ingredients": [],
  "gates": [
   "Complete previous quest for each selected later route"
  ],
  "alternatives": [
   {
    "name": "Reavers of the Gilded Sun fragments (3)",
    "ingredients": [
     [
      "Fragment 21",
      1
     ],
     [
      "Fragment 22",
      1
     ],
     [
      "Fragment 23",
      1
     ],
     [
      "Fragment 24",
      1
     ],
     [
      "Fragment 25",
      1
     ]
    ]
   },
   {
    "name": "Potent Mana restoration (6)",
    "ingredients": [
     [
      "Potent Doomkitten Mana",
      1
     ],
     [
      "Potent Blood Titan Mana",
      1
     ],
     [
      "Potent Trigoras Mana",
      1
     ],
     [
      "Potent Cinderclaw Mana",
      1
     ],
     [
      "Potent Reaper Mana",
      1
     ]
    ]
   },
   {
    "name": "Armor of Zular (3)",
    "ingredients": [
     [
      "Djinn's Essence",
      100
     ]
    ]
   },
   {
    "name": "Gedoz, Geddout! (3)",
    "ingredients": [
     [
      "Gedoz the Malignant Defeated",
      1
     ]
    ]
   },
   {
    "name": "Harpy and Lamia mana exchange (5)",
    "ingredients": [
     [
      "Potent Harpy Mana",
      2
     ],
     [
      "Potent Lamia Mana",
      2
     ]
    ]
   }
  ],
  "note": "Selected later routes; earlier fragment quests and monster drops not exhaustively reviewed. Descriptive titles.",
  "checked": "2026-11-30"
 },
 {
  "name": "Meresankh's Forbidden Gem",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/crulon-s-quests",
  "kind": "quest-choice",
  "title": "Meresankh Chambers",
  "ingredients": [],
  "gates": [
   "Legend variant requires membership"
  ],
  "alternatives": [
   {
    "name": "The Ninth Queen's Curse (1)",
    "ingredients": [
     [
      "Meresankh Defeated",
      1
     ]
    ]
   },
   {
    "name": "The Ninth Queen's Curse (Legend; 2)",
    "ingredients": [
     [
      "Meresankh Defeated",
      1
     ]
    ]
   }
  ],
  "note": "Selected guaranteed rewards; catalog type Other retained by audit.",
  "checked": "2026-11-30"
 },
 {
  "name": "Unitas Fragment",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/vokun-s-quests",
  "kind": "quest-choice",
  "title": "Underworld",
  "ingredients": [],
  "gates": [
   "Legendary Unity requires membership"
  ],
  "alternatives": [
   {
    "name": "Soul Dealer (5)",
    "ingredients": [
     [
      "Warrior Claymore Blade",
      1
     ],
     [
      "Dark Crown Axe",
      1
     ],
     [
      "Undead Energy",
      50
     ]
    ]
   },
   {
    "name": "Twisted Trust (7)",
    "ingredients": [
     [
      "Burn it Down",
      1
     ],
     [
      "Escherion's Robe",
      1
     ]
    ]
   },
   {
    "name": "Skull and Bones (2)",
    "ingredients": [
     [
      "Living Skull",
      28
     ]
    ]
   },
   {
    "name": "Legendary Unity (8)",
    "ingredients": [
     [
      "Bone Axe",
      1
     ],
     [
      "Helm of the Dark Lord",
      1
     ]
    ]
   }
  ],
  "note": "Guaranteed fragments, random cosmetic extras separate.",
  "checked": "2026-11-30"
 },
 {
  "name": "Tachyon Core Piece",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/kairos-quests",
  "kind": "quest-choice",
  "title": "Deep Portalspace",
  "ingredients": [],
  "gates": [
   "Complete Opening the Megaportal; blue weapon variant requires Orange Tachyon Blade in inventory"
  ],
  "alternatives": [
   {
    "name": "Orange weapon parts (random 1, 2 or 3)",
    "ingredients": [
     [
      "Svelgr the Devourer Defeated",
      1
     ]
    ]
   },
   {
    "name": "Blue weapon parts (random 2, 3 or 5)",
    "ingredients": [
     [
      "Svelgr the Devourer Defeated",
      1
     ]
    ]
   },
   {
    "name": "Core materials (random 1, 2 or 5)",
    "ingredients": [
     [
      "Void Serpent Venom",
      6
     ],
     [
      "Void Crystal",
      4
     ],
     [
      "Spacetime Energy",
      3
     ],
     [
      "Timestream Energy",
      3
     ]
    ]
   }
  ],
  "note": "Random quantities, not guaranteed; descriptive titles.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sin of the Abyss",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/sin-of-the-abyss",
  "kind": "merge",
  "title": "Nulgath's Merge Shop",
  "ingredients": [
   [
    "Blood Gem of the Archfiend",
    50
   ],
   [
    "Dark Crystal Shard",
    200
   ],
   [
    "Diamond of Nulgath",
    500
   ],
   [
    "Gem of Nulgath",
    150
   ],
   [
    "Nulgath Insignia",
    20
   ],
   [
    "Sin of Revontheus (Sword)",
    1
   ],
   [
    "Tainted Gem",
    300
   ],
   [
    "Totem of Nulgath",
    50
   ]
  ],
  "gates": [
   "Check Ultra Nulgath merge access; base equip level 95"
  ],
  "alternatives": [],
  "note": "Exact sword identity, not pet or generic name. Direct merge only.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void Crystal B",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/void-crystal-b",
  "kind": "merge",
  "title": "Void Highlord Merge Shop",
  "ingredients": [
   [
    "Diamond of Nulgath",
    200
   ],
   [
    "Blood Gem of the Archfiend",
    30
   ],
   [
    "Totem of Nulgath",
    15
   ],
   [
    "Elders' Blood",
    2
   ]
  ],
  "gates": [
   "Check Tercessuinotlim shop access"
  ],
  "alternatives": [],
  "note": "Exact linked item name Elders' Blood; confirmed by item and shop pages. No recursive total.",
  "checked": "2026-11-30"
 }
];
// Batch 20: selected endgame and other currency acquisition methods.
const equipmentBatch20=[
 {
  "name": "Divina Voluntas",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/aranx-s-quests",
  "kind": "quest-choice",
  "title": "Apex Azalith",
  "ingredients": [],
  "gates": [
   "Level 80; check daily reset"
  ],
  "alternatives": [
   {
    "name": "Unshackled Azalith (1)",
    "ingredients": [
     [
      "Azalith's Horn",
      1
     ]
    ]
   },
   {
    "name": "Unshackled Azalith (Daily; 5)",
    "ingredients": [
     [
      "Azalith's Infernal Horn",
      1
     ]
    ]
   }
  ],
  "note": "Two separate guaranteed rewards; daily variant not an unlimited farm.",
  "checked": "2026-11-30"
 },
 {
  "name": "Pristine Skull",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/grimskull-noxus-quests",
  "kind": "quest-choice",
  "title": "We Will Rebuild",
  "ingredients": [],
  "gates": [
   "Complete SO MANY SKULLS; second variant requires membership"
  ],
  "alternatives": [
   {
    "name": "We Will Rebuild (1)",
    "ingredients": [
     [
      "Colossal Vordred's Skull",
      15
     ]
    ]
   },
   {
    "name": "We Will Rebuild (Legend; 2)",
    "ingredients": [
     [
      "Colossal Vordred's Skull",
      15
     ]
    ]
   }
  ],
  "note": "Selected repeatable quest routes. Separate historical badge quest (rare) not assumed obtainable.",
  "checked": "2026-11-30"
 },
 {
  "name": "Skye's Lightning",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/felix-taylor-s-quests",
  "kind": "quest-choice",
  "title": "Cold Thunder",
  "ingredients": [],
  "gates": [
   "Complete The Storm Queen for Eilean a' Cheò; badge quest marked rare"
  ],
  "alternatives": [
   {
    "name": "Eilean a' Cheò (1)",
    "ingredients": [
     [
      "Frozen Bolt",
      15
     ]
    ]
   },
   {
    "name": "The Storm Queen (Badge Quest; historical, 3)",
    "ingredients": [
     [
      "Frozen Bolt",
      15
     ]
    ]
   }
  ],
  "note": "Normal route and rare event route separate; no current access claim for badge quest.",
  "checked": "2026-11-30"
 },
 {
  "name": "ShadowFlame War Medal",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/drakath-s-quests",
  "kind": "quest-choice",
  "title": "Chaos Amulet",
  "ingredients": [],
  "gates": [
   "Complete Get Her!; later quests require prior quest"
  ],
  "alternatives": [
   {
    "name": "Shadow Medals (1)",
    "ingredients": [
     [
      "Shadow Medal",
      5
     ]
    ]
   },
   {
    "name": "Mega Shadow Medals (2)",
    "ingredients": [
     [
      "Mega Shadow Medal",
      3
     ]
    ]
   },
   {
    "name": "Goldun Wants Revenge (10)",
    "ingredients": [
     [
      "Goldun Defeated",
      1
     ],
     [
      "Minion Quelled",
      30
     ]
    ]
   }
  ],
  "note": "Defeat Goldun is a preceding once-only unlock, not a medal reward. Separate quests; no fixed total.",
  "checked": "2026-11-30"
 },
 {
  "name": "Scroll of Cure Petrification",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/scroll-of-cure-petrification",
  "kind": "merge",
  "title": "Stone Paladin Merge Shop",
  "ingredients": [
   [
    "Basilisk's Scale",
    1
   ],
   [
    "Scroll of Magic Inversion",
    1
   ]
  ],
  "gates": [
   "Temple of the Light; check shop access"
  ],
  "alternatives": [],
  "note": "Both direct merge inputs are from Shelleton. Output is listed as a quest item and was previously temporary. No full quest chain claimed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Village's Grace",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/yiren-s-quests",
  "kind": "quest-choice",
  "title": "Haku War",
  "ingredients": [],
  "gates": [
   "Complete Divine Derision"
  ],
  "alternatives": [
   {
    "name": "Haku Medal (random 1)",
    "ingredients": [
     [
      "Haku Medal",
      5
     ]
    ]
   },
   {
    "name": "Mega Haku Medal (random 1)",
    "ingredients": [
     [
      "Mega Haku Medal",
      3
     ]
    ]
   }
  ],
  "note": "Neither reward is guaranteed; drop chance and number of attempts unknown.",
  "checked": "2026-11-30"
 },
 {
  "name": "Yang's Favor",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/yang-s-quests",
  "kind": "quest-choice",
  "title": "Tercessuinotlim",
  "ingredients": [],
  "gates": [
   "Check Yang's quest access"
  ],
  "alternatives": [
   {
    "name": "Tough On Crime Approach (1)",
    "ingredients": [
     [
      "Traitor's Medal",
      15
     ],
     [
      "Xavier's Medal",
      5
     ]
    ]
   },
   {
    "name": "Fluffy Face Value (2)",
    "ingredients": [
     [
      "Mean Kitten Acquired",
      2
     ],
     [
      "Ribboned Kitten Acquired",
      2
     ]
    ]
   },
   {
    "name": "Black Lights (2)",
    "ingredients": [
     [
      "Cube Fragment",
      5
     ],
     [
      "Black Light Core",
      5
     ],
     [
      "Reflecteract Angle",
      5
     ]
    ]
   },
   {
    "name": "Vindictive Minds (3)",
    "ingredients": [
     [
      "Vindicator Medal",
      10
     ],
     [
      "Gramiel's Sash",
      3
     ]
    ]
   },
   {
    "name": "Soft and Sharp (3)",
    "ingredients": [
     [
      "Black Bunny Fluffle",
      5
     ],
     [
      "Tentie Bunny Fluffle",
      5
     ],
     [
      "Tentie Human Fluffle?",
      3
     ]
    ]
   }
  ],
  "note": "Five guaranteed alternative quest rewards, not summed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sobekemsaph's Hieroglyph",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/djeba-s-quests",
  "kind": "quest-choice",
  "title": "Crocodile River",
  "ingredients": [],
  "gates": [
   "Check Djeba's quest access"
  ],
  "alternatives": [
   {
    "name": "Remnants of Apophis (1)",
    "ingredients": [
     [
      "Hissteria Scale",
      6
     ],
     [
      "Fluvial Scale",
      6
     ]
    ]
   },
   {
    "name": "Follower of Faiyum (1)",
    "ingredients": [
     [
      "Hieroglyph Ruby",
      1
     ],
     [
      "Flame Glyph",
      6
     ]
    ]
   }
  ],
  "note": "Lord of the Oasis awards Sobekemsaph's Scale instead. No repeatability assumption.",
  "checked": "2026-11-30"
 },
 {
  "name": "Thronekeeper's Rune",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/richard-vaughn-s-quests",
  "kind": "quest-choice",
  "title": "Bocklin Sanctum",
  "ingredients": [],
  "gates": [
   "Complete Thronekeeper Vaughn; Legend variant requires membership"
  ],
  "alternatives": [
   {
    "name": "Rootless Lilies (1)",
    "ingredients": [
     [
      "Black Armorial Fleur",
      1
     ]
    ]
   },
   {
    "name": "Rootless Lilies (Legend; 2)",
    "ingredients": [
     [
      "Black Armorial Fleur",
      1
     ]
    ]
   }
  ],
  "note": "Two guaranteed eligible variants, identical costs, different yields.",
  "checked": "2026-11-30"
 }
];
// Batch 21: selected documented quest rewards.
const equipmentBatch21=[
 {
  "name": "Bocklin Ornament",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/victoria-alteon-s-quests",
  "kind": "quest-choice",
  "title": "Anjou Fleur",
  "ingredients": [],
  "gates": [
   "Complete Euterpe and Deer; Legend variant member"
  ],
  "alternatives": [
   {
    "name": "Anjou Fleur (random 1, 2, 3, 4)",
    "ingredients": [
     [
      "Twisted Arms",
      50
     ],
     [
      "Wreath of Aster",
      25
     ],
     [
      "Golden Anjou",
      1
     ]
    ]
   },
   {
    "name": "Anjou Fleur (Legend; random 2, 4, 6, 8)",
    "ingredients": [
     [
      "Twisted Arms",
      50
     ],
     [
      "Wreath of Aster",
      25
     ],
     [
      "Golden Anjou",
      1
     ]
    ]
   }
  ],
  "note": "Separate random reward quantities; no fixed yield.",
  "checked": "2026-11-30"
 },
 {
  "name": "Bride&Groom Souvenir",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/cinazool-s-quests",
  "kind": "quest-choice",
  "title": "On the Run",
  "ingredients": [],
  "gates": [
   "Check story and event access"
  ],
  "alternatives": [
   {
    "name": "Silence From the Songbird?! (1)",
    "ingredients": [
     [
      "Songbird Found!",
      1
     ]
    ]
   },
   {
    "name": "Break into Backstage (1)",
    "ingredients": [
     [
      "Security Guard Defeated!",
      2
     ]
    ]
   }
  ],
  "note": "Two unambiguous story routes. First quest omitted: narrative says 5 Corporate Shills, explicit list says 1. No repeatability claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Costume Piece",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/samba-s-quests",
  "kind": "quest-choice",
  "title": "Samba story quests",
  "ingredients": [],
  "gates": [
   "Complete preceding quest for each selected route; check seasonal access"
  ],
  "alternatives": [
   {
    "name": "Vulture and Rhison materials (1)",
    "ingredients": [
     [
      "Vulture Feathers",
      8
     ],
     [
      "Rhison Fur",
      8
     ]
    ]
   },
   {
    "name": "Dwarfhold materials (1)",
    "ingredients": [
     [
      "Gem Sequin",
      8
     ],
     [
      "Glowing Residue",
      8
     ]
    ]
   },
   {
    "name": "Fotia materials (1)",
    "ingredients": [
     [
      "Fotia Spirit Dress",
      8
     ],
     [
      "Cult Veil",
      8
     ]
    ]
   },
   {
    "name": "Shipwreck materials (1)",
    "ingredients": [
     [
      "Gilded Draconia Scale",
      8
     ],
     [
      "Gold Crystals",
      8
     ]
    ]
   },
   {
    "name": "Falguard objectives (1)",
    "ingredients": [
     [
      "Chaos Caster Defeated",
      8
     ],
     [
      "Chaos Cavalry Defeated",
      8
     ]
    ]
   }
  ],
  "note": "Selected sequential rewards; descriptive labels, not independent repeatable farms.",
  "checked": "2026-11-30"
 },
 {
  "name": "Deepdark Pearl",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/astero-s-quests",
  "kind": "quest-choice",
  "title": "Abyssal Zone specimens",
  "ingredients": [],
  "gates": [
   "Check Astero quest access"
  ],
  "alternatives": [
   {
    "name": "Viscera specimen quest (random 1)",
    "ingredients": [
     [
      "Viscera Sample",
      10
     ]
    ]
   },
   {
    "name": "Adipocere specimen quest (random 1)",
    "ingredients": [
     [
      "Adipocere Specimen",
      7
     ]
    ]
   }
  ],
  "note": "Random reward, descriptive labels; Cavendish alternative not reviewed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Doom Doubloon",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dusk-s-quests",
  "kind": "quest-choice",
  "title": "Doom Pirate",
  "ingredients": [],
  "gates": [
   "Complete preceding quest for each route"
  ],
  "alternatives": [
   {
    "name": "Spare Hydra Heads (1)",
    "ingredients": [
     [
      "Silver Doubloon",
      6
     ]
    ]
   },
   {
    "name": "Chasing Crimson October (3)",
    "ingredients": [
     [
      "Dented Naval Medal",
      1
     ]
    ]
   }
  ],
  "note": "Selected sequential rewards; no repeatability claim.",
  "checked": "2026-11-30"
 },
 {
  "name": "Grimskull's Favor",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/grimskull-s-quests",
  "kind": "quest-choice",
  "title": "Lich War",
  "ingredients": [],
  "gates": [
   "Membership; mega route historically unlocked at 25% war meter"
  ],
  "alternatives": [
   {
    "name": "Grimskull War Medal (random 1)",
    "ingredients": [
     [
      "Grimskull War Medal",
      5
     ]
    ]
   },
   {
    "name": "Mega Grimskull War Medal (guaranteed 1)",
    "ingredients": [
     [
      "Mega Grimskull War Medal",
      3
     ]
    ]
   }
  ],
  "note": "Mega quest requires preceding or Noxus War Medal quest; random standard reward separate.",
  "checked": "2026-11-30"
 },
 {
  "name": "Keeper of the Amazon",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/batista-s-quests",
  "kind": "quest-choice",
  "title": "Amazon story quests",
  "ingredients": [],
  "gates": [
   "Seasonal Carnaval; complete preceding quests"
  ],
  "alternatives": [
   {
    "name": "Elemental Balance (1)",
    "ingredients": [
     [
      "Anger of The Elements",
      6
     ]
    ]
   },
   {
    "name": "Bandits and Treasure Hunters (2)",
    "ingredients": [
     [
      "Bandit Captured",
      3
     ],
     [
      "Treasure Hunter Scared Off",
      3
     ]
    ]
   },
   {
    "name": "Plants be Spooky (3)",
    "ingredients": [
     [
      "Seed Spitter Removed",
      6
     ]
    ]
   },
   {
    "name": "The Test of Will (6)",
    "ingredients": [
     [
      "Iara's Test Passed",
      1
     ]
    ]
   }
  ],
  "note": "Sequential story rewards; Ultra Iara awards Iara Insignia instead.",
  "checked": "2026-11-30"
 },
 {
  "name": "Pristine Deepsea Pearl",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/lady-nialla-granville-s-quests",
  "kind": "quest-choice",
  "title": "Local Seafare",
  "ingredients": [],
  "gates": [
   "Check Balemorale access"
  ],
  "alternatives": [
   {
    "name": "Local Seafare (random 1)",
    "ingredients": [
     [
      "Grilled Lamprey",
      10
     ]
    ]
   }
  ],
  "note": "Selected random route; Lieber alternative not checked.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sluagh Bell",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/trissa-surehunter-s-quests",
  "kind": "quest-choice",
  "title": "Otzi War",
  "ingredients": [],
  "gates": [
   "Seasonal; complete Corvus Mellori; preceding quests for later routes"
  ],
  "alternatives": [
   {
    "name": "Sluagh Medals (1)",
    "ingredients": [
     [
      "Sluagh Medals",
      5
     ]
    ]
   },
   {
    "name": "Mega Sluagh Medals (1)",
    "ingredients": [
     [
      "Mega Sluagh Medals",
      3
     ]
    ]
   },
   {
    "name": "Glacial Archaeology (1)",
    "ingredients": [
     [
      "Ancient Fragments",
      3
     ]
    ]
   },
   {
    "name": "Calcium Dating (1)",
    "ingredients": [
     [
      "Frozen Remains",
      5
     ]
    ]
   }
  ],
  "note": "Selected four routes. Glacial Archaeology requires either medal quest; later quests require preceding quest. Additional Antler Fragment route not included until exact title and screen restriction confirmed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Undine Base Scrip",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dr-song-rivale-s-quests",
  "kind": "quest-choice",
  "title": "Seabase Undine",
  "ingredients": [],
  "gates": [
   "Complete Together as One; Trench Observatory story route once only"
  ],
  "alternatives": [
   {
    "name": "Burial at Sea (random 1)",
    "ingredients": [
     [
      "Ashray Artifacts",
      1
     ],
     [
      "Adipocere Antler",
      3
     ],
     [
      "Scavenger Foam",
      6
     ]
    ]
   },
   {
    "name": "Late Trench story quest (random 1; once only)",
    "ingredients": [
     [
      "Noelle's Brooch",
      1
     ],
     [
      "Green Sea Jelly",
      2
     ],
     [
      "Elf Adipocere",
      1
     ]
    ]
   }
  ],
  "note": "Selected random rewards. Second quest title descriptive; no unlimited repeatability.",
  "checked": "2026-11-30"
 }
];
// Batch 22: source-backed closeout recipes and methods.
const equipmentBatch22=[
 {
  "name": "Love Hurts (Sword)",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/mia-s-quests",
  "kind": "quest-choice",
  "title": "Mia's quest rewards",
  "ingredients": [],
  "gates": [
   "Membership; complete You Only Get One Shot at True Love; first route also requires Good Rank 9"
  ],
  "alternatives": [
   {
    "name": "Philemon and Baucis quest",
    "ingredients": [
     [
      "Scared Wood",
      10
     ],
     [
      "Fine Stone",
      15
     ]
    ]
   },
   {
    "name": "Oberon and Titania quest",
    "ingredients": [
     [
      "Pansy Seed",
      10
     ],
     [
      "Rich, rich soil",
      10
     ],
     [
      "Purest Water",
      10
     ],
     [
      "Crystal Vial of Love",
      1
     ]
    ]
   }
  ],
  "note": "Two listed guaranteed reward routes; descriptive labels; check event access.",
  "checked": "2026-11-30"
 },
 {
  "name": "Lunar Fragment",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/yue-huang-s-quests",
  "kind": "quest-choice",
  "title": "Yokai Hunt",
  "ingredients": [],
  "gates": [
   "Seasonal; complete Etokoun Captured; later quests require previous quest"
  ],
  "alternatives": [
   {
    "name": "Vitamoon (1)",
    "ingredients": [
     [
      "Angler Oil",
      7
     ],
     [
      "Draconian Oil",
      7
     ]
    ]
   },
   {
    "name": "Fill'er Up (1)",
    "ingredients": [
     [
      "Lotus Seeds",
      10
     ],
     [
      "Chickencow Egg",
      3
     ]
    ]
   },
   {
    "name": "Mirror Flowers (1)",
    "ingredients": [
     [
      "Fresh Blossoms",
      8
     ],
     [
      "Fresh Seeds",
      8
     ]
    ]
   },
   {
    "name": "Moon's Reflection (1)",
    "ingredients": [
     [
      "Sparkling Water",
      9
     ],
     [
      "Boiling Water",
      9
     ]
    ]
   }
  ],
  "note": "Sequential rewards, not independent farms. Repeatability not assumed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sword and Scroll Badge",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/arlen-s-quests",
  "kind": "quest-choice",
  "title": "Class Hall studies",
  "ingredients": [],
  "gates": [
   "Individual level requirements are listed per quest; check access"
  ],
  "alternatives": [
   {
    "name": "Studying the Bard (1; level 15)",
    "ingredients": [
     [
      "Lo-Fi Recording",
      4
     ],
     [
      "Scroll: O'Carolan's Reel",
      1
     ]
    ]
   },
   {
    "name": "Studying the Berserker (1; level 20)",
    "ingredients": [
     [
      "Potion of Rage",
      4
     ],
     [
      "Scroll: Blood For Blood",
      1
     ]
    ]
   },
   {
    "name": "Studying the Blood Ancient (1; level 15)",
    "ingredients": [
     [
      "Vial Of O-Negative",
      4
     ],
     [
      "Scroll: Regeneration",
      1
     ]
    ]
   },
   {
    "name": "Studying the Blood Titan (2; level 20)",
    "ingredients": [
     [
      "Venom Sac",
      4
     ],
     [
      "Scroll: Blood Thief",
      1
     ]
    ]
   },
   {
    "name": "Studying the DragonSlayer (1)",
    "ingredients": [
     [
      "Unbreakable Scale",
      4
     ],
     [
      "Scroll: Bane of Scales",
      1
     ]
    ]
   },
   {
    "name": "Studying the Healer (2; level 25)",
    "ingredients": [
     [
      "Potion of Intellect",
      4
     ],
     [
      "Scroll: Healing Word",
      1
     ]
    ]
   },
   {
    "name": "Studying the Legendary Hero (1)",
    "ingredients": [
     [
      "Medal of Heroism",
      4
     ],
     [
      "Scroll: Legacy Crater",
      1
     ]
    ]
   },
   {
    "name": "Studying the Mage (3; level 50)",
    "ingredients": [
     [
      "Magic Wand",
      4
     ],
     [
      "Scroll: Arcane Shield",
      1
     ]
    ]
   },
   {
    "name": "Studying the Ninja (3; level 50)",
    "ingredients": [
     [
      "Mote of Shadow",
      4
     ],
     [
      "Scroll: Shadowburn",
      1
     ]
    ]
   },
   {
    "name": "Studying the Ranger (2; level 40)",
    "ingredients": [
     [
      "Gunpowder",
      4
     ],
     [
      "Scroll: Mark for Death",
      1
     ]
    ]
   },
   {
    "name": "Studying the Rogue (1; level 15)",
    "ingredients": [
     [
      "Poisoned Dagger",
      4
     ],
     [
      "Scroll: Opportunity's Strike",
      1
     ]
    ]
   },
   {
    "name": "Studying the Oracle (1; level 45)",
    "ingredients": [
     [
      "Divining Crystal",
      4
     ],
     [
      "Scroll: Group Divination",
      1
     ]
    ]
   },
   {
    "name": "Studying the Thief of Hours (2; level 45)",
    "ingredients": [
     [
      "Spacetime Anomaly",
      4
     ],
     [
      "Scroll: Sonic Piledriver",
      1
     ]
    ]
   },
   {
    "name": "Studying the Warrior (1; level 20)",
    "ingredients": [
     [
      "Golden Shield",
      4
     ],
     [
      "Scroll: On Guard",
      1
     ]
    ]
   }
  ],
  "note": "14 separate quest routes; guaranteed listed quantities. No level gate asserted where absent.",
  "checked": "2026-11-30"
 },
 {
  "name": "Venomous Rose",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/yulgar-s-quests",
  "kind": "quest-choice",
  "title": "Sunlight Zone",
  "ingredients": [],
  "gates": [
   "Complete The Sea's Commitment; later quests require previous quest"
  ],
  "alternatives": [
   {
    "name": "Octotree (1)",
    "ingredients": [
     [
      "Chewy Tentacles",
      8
     ]
    ]
   },
   {
    "name": "Thirsty Roots (1)",
    "ingredients": [
     [
      "Blighted Water",
      4
     ]
    ]
   },
   {
    "name": "Dollar Store Mogloween Costume (1)",
    "ingredients": [
     [
      "Astravian Dispersed",
      4
     ],
     [
      "Infernal Dispersed",
      4
     ]
    ]
   },
   {
    "name": "Sea Snow Angels (3)",
    "ingredients": [
     [
      "Marine Waste",
      2
     ]
    ]
   },
   {
    "name": "Ten Klicks (4)",
    "ingredients": [
     [
      "Leviathan's Tendril",
      3
     ]
    ]
   }
  ],
  "note": "Five sequential rewards; no assumption of repeatability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Shadowscythe Templar",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/darkness-quests",
  "kind": "quest-choice",
  "title": "Noxus Tower",
  "ingredients": [],
  "gates": [
   "Check Noxus Tower quest access"
  ],
  "alternatives": [
   {
    "name": "Fight the Light, Strengthen the Shadow (choose armor)",
    "ingredients": [
     [
      "Life Energy",
      6
     ]
    ]
   },
   {
    "name": "Power UP! (choose armor)",
    "ingredients": [
     [
      "Arcane Energy",
      6
     ]
    ]
   }
  ],
  "note": "Select the armor from either quest reward pool; other choices not guaranteed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ruby Focus Stone",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/benet-s-quests",
  "kind": "quest-choice",
  "title": "Twilight Slums B",
  "ingredients": [],
  "gates": [
   "Membership; check quest access"
  ],
  "alternatives": [
   {
    "name": "Benet — Biscuits and a Side of Bacon",
    "ingredients": [
     [
      "Sliced Bacon",
      10
     ],
     [
      "Finely Sifted Flour",
      10
     ],
     [
      "Water",
      5
     ],
     [
      "Eggs",
      15
     ]
    ]
   },
   {
    "name": "Benet — A Stronger Truncheon",
    "ingredients": [
     [
      "Scrap Metal",
      10
     ],
     [
      "Hardy Wood",
      2
     ]
    ]
   },
   {
    "name": "Rowan — reflective lantern quest",
    "ingredients": [
     [
      "Lighting Bolt",
      5
     ],
     [
      "Set of Scorpion Eyes",
      5
     ],
     [
      "Jars of Mummy Glue",
      10
     ]
    ]
   }
  ],
  "note": "Third route from https://aqwwiki.wikidot.com/rowan-s-quests lines 315–330; descriptive label. Membership reward.",
  "checked": "2026-11-30"
 },
 {
  "name": "Sapphires (1)",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/constantin-s-quests",
  "kind": "quest-choice",
  "title": "Blood War",
  "ingredients": [],
  "gates": [
   "Complete An End To This Threat; Saros routes require membership; historical mega war gate at 25%"
  ],
  "alternatives": [
   {
    "name": "Constantin — Vampire Medals (random)",
    "ingredients": [
     [
      "Vampire Medal",
      5
     ]
    ]
   },
   {
    "name": "Constantin — Mega Vampire Medals (random)",
    "ingredients": [
     [
      "Mega Vampire Medal",
      3
     ]
    ]
   },
   {
    "name": "Constantin — Blood Rage (random 2)",
    "ingredients": [
     [
      "Ruby Crest",
      5
     ]
    ]
   },
   {
    "name": "Saros — Vampire Medals (random)",
    "ingredients": [
     [
      "Vampire Medal",
      5
     ]
    ]
   },
   {
    "name": "Saros — Mega Vampire Medals (random)",
    "ingredients": [
     [
      "Mega Vampire Medal",
      3
     ]
    ]
   }
  ],
  "note": "Saros source https://aqwwiki.wikidot.com/saros-quests lines 241–299. Random drops, no guaranteed yield.",
  "checked": "2026-11-30"
 },
 {
  "name": "Stories of the Forest",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/aelfred-s-quests",
  "kind": "quest-choice",
  "title": "Rivensylth farming quests",
  "ingredients": [],
  "gates": [
   "Complete the corresponding preceding story quest"
  ],
  "alternatives": [
   {
    "name": "Ælfred — Story Time (complete Zero Tolerance for Nature)",
    "ingredients": [
     [
      "Stolen Storybook",
      3
     ]
    ]
   },
   {
    "name": "Bealu — Extra Credit",
    "ingredients": [
     [
      "Stolen Storybook",
      3
     ]
    ]
   },
   {
    "name": "Rinnan — Cleaning the Grove",
    "ingredients": [
     [
      "Stolen Storybook",
      3
     ]
    ]
   }
  ],
  "note": "Same costs; different faction reputation rewards. Additional sources https://aqwwiki.wikidot.com/bealu-s-quests lines 441–474 and https://aqwwiki.wikidot.com/rinnan-s-quests lines 443–475.",
  "checked": "2026-11-30"
 },
 {
  "name": "The Seekers of Chaos (AC)",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/the-seekers-of-chaos-ac",
  "kind": "merge",
  "title": "Northpointe Dye Shop",
  "ingredients": [
   [
    "The Seekers of Chaos (Legend)",
    1
   ],
   [
    "Transmutation Dye",
    1
   ]
  ],
  "gates": [
   "Check Northpointe Dye Shop access; Legend armor required as merge input"
  ],
  "alternatives": [],
  "note": "Item page lists one of each unnumbered ingredient under Merge the following. Shop page redirected; independent shop corroboration not available.",
  "checked": "2026-11-30"
 }
];
// Batch 23: selected verified routes, entitlement gates and event restrictions.
const equipmentBatch23=[
 {
  "name": "Non-Melt Ice",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/blank-reflection-s-quests",
  "kind": "quest-choice",
  "title": "Unsung Heroes",
  "ingredients": [],
  "gates": [
   "Complete The Right to Choose; seasonal Frostval; Legend membership or Dragonlord class for corresponding variants"
  ],
  "alternatives": [
   {
    "name": "Unsung Heroes (random 1, 2, 3 or 4)",
    "ingredients": [
     [
      "Unsung's Vision",
      1
     ],
     [
      "Warrior's Arrow",
      6
     ],
     [
      "Dragonling Arrow",
      6
     ]
    ]
   },
   {
    "name": "Unsung Heroes (Legend; random 2, 4, 6 or 8)",
    "ingredients": [
     [
      "Unsung's Vision",
      1
     ],
     [
      "Warrior's Arrow",
      6
     ],
     [
      "Dragonling Arrow",
      6
     ]
    ]
   },
   {
    "name": "Unsung Heroes (Dragonlord; random 2, 4, 6 or 8)",
    "ingredients": [
     [
      "Unsung's Vision",
      1
     ],
     [
      "Warrior's Arrow",
      6
     ],
     [
      "Dragonling Arrow",
      6
     ]
    ]
   }
  ],
  "note": "Random reward quantities; Dragonlord variant has a separate cosmetic choice.",
  "checked": "2026-11-30"
 },
 {
  "name": "Opal Focus Stone",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/conn-s-quests",
  "kind": "quest-choice",
  "title": "Conn's quests",
  "ingredients": [],
  "gates": [
   "Membership reward; check quest access"
  ],
  "alternatives": [
   {
    "name": "Slimey Staff quest",
    "ingredients": [
     [
      "Slimey Staff",
      1
     ]
    ]
   },
   {
    "name": "Biscuit quest",
    "ingredients": [
     [
      "Stirring Spoon",
      1
     ],
     [
      "All-Purpose Flour",
      2
     ],
     [
      "Pinch of Salt",
      1
     ],
     [
      "Teaspoon of Bee's Wing",
      4
     ],
     [
      "Teaspoon of Sugar",
      2
     ],
     [
      "Stick of Butter",
      2
     ],
     [
      "1/3 Cup of Milk",
      2
     ],
     [
      "Drizzle of Honey",
      1
     ]
    ]
   }
  ],
  "note": "Two listed item rewards. Descriptive quest labels; use explicit item list; no repeatability assertion.",
  "checked": "2026-11-30"
 },
 {
  "name": "Phedra Feather",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/pyralis-quests",
  "kind": "quest-choice",
  "title": "LavaRun",
  "ingredients": [],
  "gates": [
   "The Onslaught Fights On requires Defeat Mega Tyndarius"
  ],
  "alternatives": [
   {
    "name": "Gather Phedra Feathers (1 guaranteed, possible bonus 3)",
    "ingredients": [
     [
      "Firestorm defeated",
      5
     ]
    ]
   },
   {
    "name": "The Onslaught Fights On (1 guaranteed, possible bonus 3)",
    "ingredients": [
     [
      "Firestorm Army defeated",
      10
     ]
    ]
   }
  ],
  "note": "Separate guaranteed base from random extra; Ultra Tyndarius quest does not list this feather.",
  "checked": "2026-11-30"
 },
 {
  "name": "Limited Event Coin",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/yoshino-s-quests",
  "kind": "quest-choice",
  "title": "Yoshino event quests",
  "ingredients": [],
  "gates": [
   "Seasonal; quests may not be available; daily route includes rare monster proofs; monthly route in one session"
  ],
  "alternatives": [
   {
    "name": "Yoshino's Limited Time Event (daily; 2)",
    "ingredients": [
     [
      "Green Limited Event Monster Proof",
      1
     ],
     [
      "Pink Limited Event Monster Proof",
      1
     ],
     [
      "Limited Event Monster Proof",
      1
     ]
    ]
   },
   {
    "name": "Yoshino's Heroic Quest (monthly; 5)",
    "ingredients": [
     [
      "Dahlia's Special Hairpin",
      20
     ],
     [
      "Anethyx'o's Absolution Orbs",
      4
     ],
     [
      "Astral Stars",
      6
     ]
    ]
   }
  ],
  "note": "Daily and monthly restrictions; rare proofs may prevent current completion.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion Token Pile",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/bright-paragon-pet-s-quests",
  "kind": "quest-choice",
  "title": "Bright Paragon Pet",
  "ingredients": [],
  "gates": [
   "Owner only; access pet no longer obtainable per Wiki; complete Fail to the King"
  ],
  "alternatives": [
   {
    "name": "Legion Quest: Overworld Free for All (random pile; 20 Legion Tokens guaranteed)",
    "ingredients": [
     [
      "Dark Heart",
      10
     ]
    ]
   },
   {
    "name": "Legion Quest: Light vs Dark (random pile; 50 Legion Tokens guaranteed)",
    "ingredients": [
     [
      "Badge of Loyalty",
      10
     ],
     [
      "Badge of Corruption",
      8
     ],
     [
      "Twisted Light Token",
      6
     ]
    ]
   }
  ],
  "note": "Pile is a separate random reward, not equivalent to guaranteed Legion Tokens; no drop rate assumed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Time Piece",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/quinton-s-quest",
  "kind": "quest-choice",
  "title": "Time to Train",
  "ingredients": [],
  "gates": [
   "Check Chronomancy Hub access"
  ],
  "alternatives": [
   {
    "name": "Time to Train (2)",
    "ingredients": [
     [
      "Pactagonal Knights Trained",
      20
     ]
    ]
   }
  ],
  "note": "Selected guaranteed route; other Chronomancy quests not certified here.",
  "checked": "2026-11-30"
 },
 {
  "name": "Eternal Skull Pirate Helm",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/dread-pirate-king-skull-s-quest",
  "kind": "quest-choice",
  "title": "Dread Pirate King's Skull",
  "ingredients": [],
  "gates": [
   "Owner of Dread Pirate King Skull; access item no longer obtainable per Wiki"
  ],
  "alternatives": [
   {
    "name": "Dread Pirate King's Skull",
    "ingredients": [
     [
      "Pirate Skull",
      1
     ],
     [
      "Ruby of DOOM",
      2
     ]
    ]
   }
  ],
  "note": "Guaranteed selected route; other Pirate King Skull page returned redirect loop.",
  "checked": "2026-11-30"
 },
 {
  "name": "Legion Retreat",
  "type": "House",
  "source": "https://aqwwiki.wikidot.com/bonefire-warlord-s-wolf-pet-s-quest",
  "kind": "quest-choice",
  "title": "BoneFire Wolf pet quests",
  "ingredients": [],
  "gates": [
   "Own corresponding pet; both access pets no longer obtainable per Wiki"
  ],
  "alternatives": [
   {
    "name": "Bonefire Wolf's House Quest (Warlord pet)",
    "ingredients": [
     [
      "Legion Gladiator Slain",
      1
     ]
    ]
   },
   {
    "name": "Dage's 2021 Collection Quest (Wolf pet)",
    "ingredients": [
     [
      "Legion Gladiator Slain",
      1
     ]
    ]
   }
  ],
  "note": "Both quests list house as reward; second also grants a character page badge. Second source https://aqwwiki.wikidot.com/bonefire-wolf-pet-s-quest.",
  "checked": "2026-11-30"
 },
 {
  "name": "Nulgath Larvae's Prize",
  "type": "House",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-prize-quest-s-quest",
  "kind": "quest-choice",
  "title": "Nulgath's Prize",
  "ingredients": [],
  "gates": [
   "Own corresponding Nulgath's Prize Quest pet; access pets no longer obtainable per Wiki"
  ],
  "alternatives": [
   {
    "name": "Nulgath's Prize (AC pet)",
    "ingredients": [
     [
      "Dark Makai beaten up",
      5
     ]
    ]
   },
   {
    "name": "Nulgath's Prize (Badge Quest; 0 AC pet)",
    "ingredients": [
     [
      "Dark Makai beaten up",
      5
     ]
    ]
   }
  ],
  "note": "Separate owner-specific quests; 0 AC variant additionally grants character page badge; reward is floor item.",
  "checked": "2026-11-30"
 },
 {
  "name": "Golden Item of Digital Awesomeness",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/platinum-twilly-s-gift-pet-s-quest",
  "kind": "quest",
  "title": "Platinum Twilly's Gift",
  "ingredients": [
   [
    "Lore's Champion Seal",
    1
   ]
  ],
  "gates": [
   "Own Platinum Twilly's Gift Pet; level 50; complete Chaos Realm Saga; once only"
  ],
  "alternatives": [],
  "note": "One unnumbered seal explicitly in Items Required; reward redeemed via Account Manager.",
  "checked": "2026-11-30"
 },
 {
  "name": "Abyssal Fang",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/q-jadzia-q-s-quests",
  "kind": "quest-choice",
  "title": "Boredom Eating",
  "ingredients": [],
  "gates": [
   "Complete Adimonde's Invitation; Legend variant requires membership"
  ],
  "alternatives": [
   {
    "name": "Boredom Eating (1)",
    "ingredients": [
     [
      "Double Iris",
      6
     ],
     [
      "Twisted Vision",
      6
     ],
     [
      "Voracious Appetite",
      1
     ]
    ]
   },
   {
    "name": "Boredom Eating (Legend; 2)",
    "ingredients": [
     [
      "Double Iris",
      6
     ],
     [
      "Twisted Vision",
      6
     ],
     [
      "Voracious Appetite",
      1
     ]
    ]
   }
  ],
  "note": "Guaranteed different yields, same inputs; earlier story quests once-only.",
  "checked": "2026-11-30"
 },
 {
  "name": "Blood Testament Trophy",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/skoll-hook-s-quests",
  "kind": "quest-choice",
  "title": "Pirate Blood War (Lycan)",
  "ingredients": [],
  "gates": [
   "Seasonal; check event access"
  ],
  "alternatives": [
   {
    "name": "Lycan Pirate Medal (random 1)",
    "ingredients": [
     [
      "Lycan Pirate Medal",
      5
     ]
    ]
   },
   {
    "name": "Mega Lycan Pirate Medal (random 1)",
    "ingredients": [
     [
      "Mega Lycan Pirate Medal",
      3
     ]
    ]
   }
  ],
  "note": "Selected Lycan routes only; Regina Vile alternatives not certified. No guaranteed yield.",
  "checked": "2026-11-30"
 },
 {
  "name": "Kaiju Slayer Staff",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/battle-omgzilla-s-quests",
  "kind": "quest-choice",
  "title": "Beat the Bracken Kraken!",
  "ingredients": [],
  "gates": [
   "Membership; owner of Battle OMGZilla; access item no longer obtainable per Wiki"
  ],
  "alternatives": [
   {
    "name": "Beat the Bracken Kraken! (random)",
    "ingredients": [
     [
      "Bracken Kraken defeated",
      1
     ]
    ]
   }
  ],
  "note": "Selected random reward. OMGZilla's alternative quest page redirected.",
  "checked": "2026-11-30"
 },
 {
  "name": "Void of Nulgath (Rare)",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/nulgath-s-temporary-quests",
  "kind": "legacy",
  "title": "Historical Void of Nulgath routes",
  "ingredients": [],
  "gates": [
   "Removed quests; historical only, no current acquisition claim; membership"
  ],
  "alternatives": [
   {
    "name": "Void Knight Deal (Temporary Quest; removed June 2010)",
    "ingredients": [
     [
      "Portion of Your Soul",
      1
     ],
     [
      "Ironhide Plate",
      1
     ],
     [
      "Phoenix Blade",
      1
     ],
     [
      "Tentacles of the Overlord",
      1
     ]
    ]
   },
   {
    "name": "Hex: The Indecisive Minion (removed; once only)",
    "ingredients": [
     [
      "Receipt of Nulgath",
      1
     ],
     [
      "Hex of Nulgath (Rare)",
      1
     ],
     [
      "Diamond of Nulgath",
      5
     ]
    ]
   }
  ],
  "note": "Both removed; second source https://aqwwiki.wikidot.com/arcane-orb-s-quests lines 283–312. Do not farm these as currently accessible.",
  "checked": "2026-11-30"
 }
];
// Batch 24: correct malformed drop-source parsing and explicit shop-row conflict.
const equipmentBatch24=[
 {
  "name": "A Blade too Cold to Hold",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/a-blade-too-cold-to-hold",
  "kind": "merge",
  "title": "Icy Cache Merge",
  "ingredients": [
   [
    "Ice Ten",
    2
   ],
   [
    "Dark Ice",
    10
   ]
  ],
  "gates": [
   "Legend membership; confirm Icy Cache Merge access"
  ],
  "alternatives": [],
  "note": "Item page lines 241–248 explicitly names Ice Ten and Dark Ice; parenthesized monsters are drop sources, not ingredients. Shop page redirected.",
  "checked": "2026-11-30"
 },
 {
  "name": "Spear of Hail",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/spear-of-hail",
  "kind": "merge",
  "title": "Icy Cache Merge",
  "ingredients": [
   [
    "Perpetual Ice",
    1
   ],
   [
    "Ice Ten",
    10
   ],
   [
    "Dark Ice",
    30
   ]
  ],
  "gates": [
   "Legend membership; confirm Icy Cache Merge access"
  ],
  "alternatives": [],
  "note": "Item page lines 241–250; monster names are not consumed. Shop page redirected.",
  "checked": "2026-11-30"
 },
 {
  "name": "Staff of Hail",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/staff-of-hail",
  "kind": "merge",
  "title": "Icy Cache Merge",
  "ingredients": [
   [
    "Dark Ice",
    20
   ],
   [
    "Ice Ten",
    5
   ]
  ],
  "gates": [
   "Legend membership; confirm Icy Cache Merge access"
  ],
  "alternatives": [],
  "note": "Item page lines 241–249; monster names are not consumed. Shop page redirected.",
  "checked": "2026-11-30"
 },
 {
  "name": "Cutlass of the Dead",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/cutlass-of-the-dead",
  "kind": "merge",
  "title": "Zombie Merge Shop",
  "ingredients": [
   [
    "Zombie Skull",
    1
   ],
   [
    "Zombie Toes",
    25
   ]
  ],
  "gates": [
   "Confirm Doom Haven merge shop access"
  ],
  "alternatives": [],
  "note": "Item page lines 241–246; parenthesized monsters are drop sources, not ingredients. Shop page redirected.",
  "checked": "2026-11-30"
 },
 {
  "name": "Brute Cutters",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/horc-war-shop",
  "kind": "merge",
  "title": "Horc War Shop",
  "ingredients": [
   [
    "Gold Victory Totem",
    1
   ],
   [
    "Iron Victory Totem",
    10
   ],
   [
    "Bones of the Mountain Victory Totem",
    10
   ]
  ],
  "gates": [
   "Legend membership; confirm Horc War Shop access and exact price in game"
  ],
  "alternatives": [],
  "note": "Explicit shop row lines 252–254 used as primary evidence. Item page https://aqwwiki.wikidot.com/brute-cutters lines 246–249 duplicates Gold Victory Totem instead of Iron Victory Totem. Source conflict disclosed; not live-game confirmed.",
  "checked": "2026-11-30"
 }
];
// Batch 25: selected source-reviewed quest routes; preserve historical access restrictions.
const equipmentBatch25=[
 {
  "name": "Anti-Au Crystals",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/phione-s-quests",
  "kind": "quest-choice",
  "title": "Getting the Gauntlet (random 10)",
  "ingredients": [],
  "gates": [
   "Complete Shipwreck story for repeat routes (Lobthulu Claw required); Golden Guys requires Legend; Getting the Gauntlet requires Powder Flask"
  ],
  "alternatives": [
   {
    "name": "Getting the Gauntlet (random 10)",
    "ingredients": [
     [
      "Snatched Material",
      12
     ]
    ]
   },
   {
    "name": "Evaporating Enemy Angles (random 10)",
    "ingredients": [
     [
      "Lifeless Water",
      14
     ]
    ]
   },
   {
    "name": "Nubar's Numbskulls (5)",
    "ingredients": [
     [
      "Crystal Crew Shards",
      8
     ],
     [
      "Pirate Pistols",
      8
     ]
    ]
   },
   {
    "name": "Golden Guys (Legend; choose 15)",
    "ingredients": [
     [
      "Boiled Lobster",
      3
     ],
     [
      "Knocked-out Nubar",
      4
     ]
    ]
   }
  ],
  "note": "Selected story/repeat routes, random rewards not guaranteed; choose one reward on Golden Guys.",
  "checked": "2026-11-30"
 },
 {
  "name": "Enchanted Gauntlet Leather",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/phione-s-quests",
  "kind": "quest-choice",
  "title": "Getting the Gauntlet (1 plus possible 5)",
  "ingredients": [],
  "gates": [
   "Complete Shipwreck story for repeat routes (Lobthulu Claw required); Golden Guys requires Legend; Getting the Gauntlet requires Powder Flask"
  ],
  "alternatives": [
   {
    "name": "Getting the Gauntlet (1 plus possible 5)",
    "ingredients": [
     [
      "Snatched Material",
      12
     ]
    ]
   },
   {
    "name": "Evaporating Enemy Angles (5)",
    "ingredients": [
     [
      "Lifeless Water",
      14
     ]
    ]
   },
   {
    "name": "Nubar's Numbskulls (random 10)",
    "ingredients": [
     [
      "Crystal Crew Shards",
      8
     ],
     [
      "Pirate Pistols",
      8
     ]
    ]
   },
   {
    "name": "Golden Guys (Legend; choose 15)",
    "ingredients": [
     [
      "Boiled Lobster",
      3
     ],
     [
      "Knocked-out Nubar",
      4
     ]
    ]
   }
  ],
  "note": "The story quest grants one plus possible bonus; alternate quests are distinct, not cumulative.",
  "checked": "2026-11-30"
 },
 {
  "name": "Bronze Arena Coin",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/bryce-platinum-s-quests",
  "kind": "legacy",
  "title": "As the Crow Flyers (historical; 1)",
  "ingredients": [],
  "gates": [
   "Historical rare Arena Line concert quests; not currently farmable unless event access is restored"
  ],
  "alternatives": [
   {
    "name": "As the Crow Flyers (historical; 1)",
    "ingredients": [
     [
      "Concert Flyer",
      13
     ]
    ]
   },
   {
    "name": "Juice It! (historical; 2)",
    "ingredients": [
     [
      "More Juice",
      6
     ]
    ]
   }
  ],
  "note": "Source marks Arena Line section rare; individual item page unavailable. Do not imply current access.",
  "checked": "2026-11-30"
 },
 {
  "name": "Silver Arena Coin",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/bryce-platinum-s-quests",
  "kind": "legacy",
  "title": "Wake 'em Up! (historical; 1)",
  "ingredients": [],
  "gates": [
   "Historical rare Arena Line concert quests; not currently farmable unless event access is restored"
  ],
  "alternatives": [
   {
    "name": "Wake 'em Up! (historical; 1)",
    "ingredients": [
     [
      "Ready to Dance",
      13
     ]
    ]
   },
   {
    "name": "Snack Attack (historical; 3)",
    "ingredients": [
     [
      "Sushi!!!",
      13
     ],
     [
      "Special Energy Drink",
      3
     ]
    ]
   }
  ],
  "note": "Source marks Arena Line section rare; individual item page redirects. Do not imply current access.",
  "checked": "2026-11-30"
 },
 {
  "name": "Gold Arena Coin",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/bryce-platinum-s-quests",
  "kind": "legacy",
  "title": "Get Wired (historical; 1)",
  "ingredients": [],
  "gates": [
   "Historical rare Arena Line concert quests; not currently farmable unless event access is restored"
  ],
  "alternatives": [
   {
    "name": "Get Wired (historical; 1)",
    "ingredients": [
     [
      "Silver Wire",
      7
     ]
    ]
   },
   {
    "name": "No Bootlegging Allowed (historical; 1)",
    "ingredients": [
     [
      "Pirate Slain",
      13
     ]
    ]
   },
   {
    "name": "Get Inked (historical; 3)",
    "ingredients": [
     [
      "Ink Vial",
      3
     ]
    ]
   }
  ],
  "note": "Source marks Arena Line section rare; individual item page redirects. Do not imply current access.",
  "checked": "2026-11-30"
 },
 {
  "name": "VIP Coin",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/bryce-platinum-s-quests",
  "kind": "quest-choice",
  "title": "Get the Merch (1)",
  "ingredients": [],
  "gates": [
   "Pseudo-rare access; Get the Merch and Grunge Grind require Bryce's Lucky Coin; More Killer Punch is rare"
  ],
  "alternatives": [
   {
    "name": "Get the Merch (1)",
    "ingredients": [
     [
      "Stolen Merch",
      6
     ]
    ]
   },
   {
    "name": "Grunge Grind (1)",
    "ingredients": [
     [
      "Stragglers Cleared",
      6
     ]
    ]
   },
   {
    "name": "More Killer Punch (historical; 1)",
    "ingredients": [
     [
      "Toxic Ooze",
      5
     ]
    ]
   }
  ],
  "note": "Source item page confirms all three reward quests and restricted access; no current access assumed.",
  "checked": "2026-11-30"
 }
];
// Batch 26: exact zombie merges and restricted random pirate reward routes.
const equipmentBatch26=[
 {
  "name": "Rest In War",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/rest-in-war",
  "kind": "merge",
  "title": "Zombie Merge Shop — Doom Haven",
  "ingredients": [
   [
    "Zombie Nose",
    2
   ],
   [
    "Zombie Toes",
    60
   ]
  ],
  "gates": [
   "Confirm Zombie Merge Shop access in Doom Haven"
  ],
  "alternatives": [],
  "note": "Explicit item-page merge inputs. Bronze DracoZombie and other parenthesized links are drop sources, not materials.",
  "checked": "2026-11-30"
 },
 {
  "name": "Undead Egghead",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/undead-egghead",
  "kind": "merge",
  "title": "Zombie Merge Shop — Doom Haven",
  "ingredients": [
   [
    "Zombie Nose",
    3
   ],
   [
    "Zombie Toes",
    45
   ]
  ],
  "gates": [
   "Confirm Zombie Merge Shop access in Doom Haven"
  ],
  "alternatives": [],
  "note": "Explicit item-page merge inputs. Bronze DracoZombie and other parenthesized links are drop sources, not materials.",
  "checked": "2026-11-30"
 },
 {
  "name": "Undead Pierced Helm",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/undead-pierced-helm",
  "kind": "merge",
  "title": "Zombie Merge Shop — Doom Haven",
  "ingredients": [
   [
    "Zombie Nose",
    5
   ],
   [
    "Zombie Toes",
    15
   ],
   [
    "Zombie Skull",
    1
   ]
  ],
  "gates": [
   "Confirm Zombie Merge Shop access in Doom Haven"
  ],
  "alternatives": [],
  "note": "Explicit item-page merge inputs. Bronze DracoZombie and other parenthesized links are drop sources, not materials.",
  "checked": "2026-11-30"
 },
 {
  "name": "Zombie Guardian",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/zombie-guardian",
  "kind": "merge",
  "title": "Zombie Merge Shop — Doom Haven",
  "ingredients": [
   [
    "Zombie Skull",
    3
   ],
   [
    "Zombie Nose",
    10
   ],
   [
    "Zombie Toes",
    20
   ]
  ],
  "gates": [
   "Legend membership",
   "Confirm Zombie Merge Shop access in Doom Haven"
  ],
  "alternatives": [],
  "note": "Explicit item-page merge inputs. Bronze DracoZombie and other parenthesized links are drop sources, not materials.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Pirate Caster's Pistol",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/underworld-pirate-caster-s-pet-s-quest",
  "kind": "quest-choice",
  "title": "Underworld Pirate Caster's Pet Chest (random)",
  "ingredients": [],
  "gates": [
   "Requires the appropriate Underworld Pirate Caster's Pet (AC or Merge) in inventory; pseudo-rare access"
  ],
  "alternatives": [
   {
    "name": "Underworld Pirate Caster's Pet Chest (AC pet; random)",
    "ingredients": [
     [
      "Cerberus Conquered",
      1
     ]
    ]
   },
   {
    "name": "Legion Pirate Caster's Pet Merge (Merge pet; random)",
    "ingredients": [
     [
      "Cerberus Conquered",
      1
     ]
    ]
   }
  ],
  "note": "Both quest pages explicitly list this random reward. Second source: https://aqwwiki.wikidot.com/legion-pirate-caster-s-merge-quest. Pet ownership is an access gate, not a consumed material. No guarantee of drop or current pet availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dark Scroll of Wave Control",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/underworld-pirate-caster-s-pet-s-quest",
  "kind": "quest-choice",
  "title": "Underworld Pirate Caster's Pet Chest (random)",
  "ingredients": [],
  "gates": [
   "Requires the appropriate Underworld Pirate Caster's Pet (AC or Merge) in inventory; pseudo-rare access"
  ],
  "alternatives": [
   {
    "name": "Underworld Pirate Caster's Pet Chest (AC pet; random)",
    "ingredients": [
     [
      "Cerberus Conquered",
      1
     ]
    ]
   },
   {
    "name": "Legion Pirate Caster's Pet Merge (Merge pet; random)",
    "ingredients": [
     [
      "Cerberus Conquered",
      1
     ]
    ]
   }
  ],
  "note": "Both quest pages explicitly list this random reward. Second source: https://aqwwiki.wikidot.com/legion-pirate-caster-s-merge-quest. Pet ownership is an access gate, not a consumed material. No guarantee of drop or current pet availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Pirate Caster's Mask Hat Morph",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/underworld-pirate-caster-s-pet-s-quest",
  "kind": "quest-choice",
  "title": "Underworld Pirate Caster's Pet Chest (random)",
  "ingredients": [],
  "gates": [
   "Requires the appropriate Underworld Pirate Caster's Pet (AC or Merge) in inventory; pseudo-rare access"
  ],
  "alternatives": [
   {
    "name": "Underworld Pirate Caster's Pet Chest (AC pet; random)",
    "ingredients": [
     [
      "Cerberus Conquered",
      1
     ]
    ]
   },
   {
    "name": "Legion Pirate Caster's Pet Merge (Merge pet; random)",
    "ingredients": [
     [
      "Cerberus Conquered",
      1
     ]
    ]
   }
  ],
  "note": "Both quest pages explicitly list this random reward. Second source: https://aqwwiki.wikidot.com/legion-pirate-caster-s-merge-quest. Pet ownership is an access gate, not a consumed material. No guarantee of drop or current pet availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Pirate Caster's Mask Hat Morph + Locks",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/underworld-pirate-caster-s-pet-s-quest",
  "kind": "quest-choice",
  "title": "Underworld Pirate Caster's Pet Chest (random)",
  "ingredients": [],
  "gates": [
   "Requires the appropriate Underworld Pirate Caster's Pet (AC or Merge) in inventory; pseudo-rare access"
  ],
  "alternatives": [
   {
    "name": "Underworld Pirate Caster's Pet Chest (AC pet; random)",
    "ingredients": [
     [
      "Cerberus Conquered",
      1
     ]
    ]
   },
   {
    "name": "Legion Pirate Caster's Pet Merge (Merge pet; random)",
    "ingredients": [
     [
      "Cerberus Conquered",
      1
     ]
    ]
   }
  ],
  "note": "Both quest pages explicitly list this random reward. Second source: https://aqwwiki.wikidot.com/legion-pirate-caster-s-merge-quest. Pet ownership is an access gate, not a consumed material. No guarantee of drop or current pet availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Underworld Pirate Caster's Staff",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/underworld-pirate-caster-s-pet-s-quest",
  "kind": "quest-choice",
  "title": "Underworld Pirate Caster's Pet Chest (random)",
  "ingredients": [],
  "gates": [
   "Requires the appropriate Underworld Pirate Caster's Pet (AC or Merge) in inventory; pseudo-rare access"
  ],
  "alternatives": [
   {
    "name": "Underworld Pirate Caster's Pet Chest (AC pet; random)",
    "ingredients": [
     [
      "Cerberus Conquered",
      1
     ]
    ]
   },
   {
    "name": "Legion Pirate Caster's Pet Merge (Merge pet; random)",
    "ingredients": [
     [
      "Cerberus Conquered",
      1
     ]
    ]
   }
  ],
  "note": "Both quest pages explicitly list this random reward. Second source: https://aqwwiki.wikidot.com/legion-pirate-caster-s-merge-quest. Pet ownership is an access gate, not a consumed material. No guarantee of drop or current pet availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Vampirate (Armor)",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/regina-vile-s-quests",
  "kind": "legacy",
  "title": "Bring Me HUGE Bounties of the Full Moon! (historical random reward)",
  "ingredients": [],
  "gates": [
   "Midnight War; complete Black Veil Courier Service; reward marked rare on Regina's quest page. Do not assume currently obtainable."
  ],
  "alternatives": [
   {
    "name": "Regina Vile — Bring Me HUGE Bounties of the Full Moon! (rare; random)",
    "ingredients": [
     [
      "HUGE Full Moon Bounty",
      3
     ]
    ]
   },
   {
    "name": "Bonnie Blood — Bring Me HUGE Bounties of the Full Moon! (historical; random)",
    "ingredients": [
     [
      "HUGE Full Moon Bounty",
      3
     ]
    ]
   }
  ],
  "note": "Regina's reward list marks these items rare; Bonnie's Midnight War section is rare. Second source: https://aqwwiki.wikidot.com/bonnie-blood-s-quests. Individual item pages not all checked. No guaranteed drop or current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Vampirate Flintlock",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/regina-vile-s-quests",
  "kind": "legacy",
  "title": "Bring Me HUGE Bounties of the Full Moon! (historical random reward)",
  "ingredients": [],
  "gates": [
   "Midnight War; complete Black Veil Courier Service; reward marked rare on Regina's quest page. Do not assume currently obtainable."
  ],
  "alternatives": [
   {
    "name": "Regina Vile — Bring Me HUGE Bounties of the Full Moon! (rare; random)",
    "ingredients": [
     [
      "HUGE Full Moon Bounty",
      3
     ]
    ]
   },
   {
    "name": "Bonnie Blood — Bring Me HUGE Bounties of the Full Moon! (historical; random)",
    "ingredients": [
     [
      "HUGE Full Moon Bounty",
      3
     ]
    ]
   }
  ],
  "note": "Regina's reward list marks these items rare; Bonnie's Midnight War section is rare. Second source: https://aqwwiki.wikidot.com/bonnie-blood-s-quests. Individual item pages not all checked. No guaranteed drop or current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Vampirate Hair",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/regina-vile-s-quests",
  "kind": "legacy",
  "title": "Bring Me HUGE Bounties of the Full Moon! (historical random reward)",
  "ingredients": [],
  "gates": [
   "Midnight War; complete Black Veil Courier Service; reward marked rare on Regina's quest page. Do not assume currently obtainable."
  ],
  "alternatives": [
   {
    "name": "Regina Vile — Bring Me HUGE Bounties of the Full Moon! (rare; random)",
    "ingredients": [
     [
      "HUGE Full Moon Bounty",
      3
     ]
    ]
   },
   {
    "name": "Bonnie Blood — Bring Me HUGE Bounties of the Full Moon! (historical; random)",
    "ingredients": [
     [
      "HUGE Full Moon Bounty",
      3
     ]
    ]
   }
  ],
  "note": "Regina's reward list marks these items rare; Bonnie's Midnight War section is rare. Second source: https://aqwwiki.wikidot.com/bonnie-blood-s-quests. Individual item pages not all checked. No guaranteed drop or current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Vampirate Hat",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/regina-vile-s-quests",
  "kind": "legacy",
  "title": "Bring Me HUGE Bounties of the Full Moon! (historical random reward)",
  "ingredients": [],
  "gates": [
   "Midnight War; complete Black Veil Courier Service; reward marked rare on Regina's quest page. Do not assume currently obtainable."
  ],
  "alternatives": [
   {
    "name": "Regina Vile — Bring Me HUGE Bounties of the Full Moon! (rare; random)",
    "ingredients": [
     [
      "HUGE Full Moon Bounty",
      3
     ]
    ]
   },
   {
    "name": "Bonnie Blood — Bring Me HUGE Bounties of the Full Moon! (historical; random)",
    "ingredients": [
     [
      "HUGE Full Moon Bounty",
      3
     ]
    ]
   }
  ],
  "note": "Regina's reward list marks these items rare; Bonnie's Midnight War section is rare. Second source: https://aqwwiki.wikidot.com/bonnie-blood-s-quests. Individual item pages not all checked. No guaranteed drop or current availability.",
  "checked": "2026-11-30"
 },
 {
  "name": "Vampirate Side Cutlass",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/regina-vile-s-quests",
  "kind": "legacy",
  "title": "Bring Me HUGE Bounties of the Full Moon! (historical random reward)",
  "ingredients": [],
  "gates": [
   "Midnight War; complete Black Veil Courier Service; reward marked rare on Regina's quest page. Do not assume currently obtainable."
  ],
  "alternatives": [
   {
    "name": "Regina Vile — Bring Me HUGE Bounties of the Full Moon! (rare; random)",
    "ingredients": [
     [
      "HUGE Full Moon Bounty",
      3
     ]
    ]
   },
   {
    "name": "Bonnie Blood — Bring Me HUGE Bounties of the Full Moon! (historical; random)",
    "ingredients": [
     [
      "HUGE Full Moon Bounty",
      3
     ]
    ]
   }
  ],
  "note": "Regina's reward list marks these items rare; Bonnie's Midnight War section is rare. Second source: https://aqwwiki.wikidot.com/bonnie-blood-s-quests. Individual item pages not all checked. No guaranteed drop or current availability.",
  "checked": "2026-11-30"
 }
];
// Batch 27: source-linked priority closeout; selected methods, no false self-inputs.
const equipmentBatch27=[
 {
  "name": "Darkon's Debris 66 Halo Horns Bang",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/darkon-s-merge",
  "kind": "merge",
  "title": "Darkon's Merge",
  "ingredients": [
   [
    "Darkon's Instant Noodle",
    1
   ],
   [
    "Darkon's Debris 66 Halo Bang",
    1
   ],
   [
    "Darkon's Debris 66 Horns Bang",
    1
   ]
  ],
  "gates": [
   "Confirm Darkon's Merge access"
  ],
  "alternatives": [],
  "note": "Shop row 316–318 confirms three inputs; item page has dangling x1 without item name. Never consume the output itself.",
  "checked": "2026-11-30"
 },
 {
  "name": "Flaming Toxic Top Hat + Mask",
  "type": "Helm",
  "source": "https://aqwwiki.wikidot.com/legendary-naval-top-hats",
  "kind": "merge",
  "title": "Legendary Naval Top Hats",
  "ingredients": [
   [
    "Flaming Toxic Top Hat",
    1
   ],
   [
    "Toxic Gas Mask",
    1
   ]
  ],
  "gates": [
   "Legend membership"
  ],
  "alternatives": [],
  "note": "Item and shop both specify one of each; imported quantities 2 each are incorrect.",
  "checked": "2026-11-30"
 },
 {
  "name": "Ancient Sigil",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/angelina-rayder-s-quests",
  "kind": "quest-choice",
  "title": "Quest for the Jade Monkey (random 1 or 10)",
  "ingredients": [],
  "gates": [],
  "alternatives": [
   {
    "name": "Quest for the Jade Monkey (random 1 or 10)",
    "ingredients": [
     [
      "Jade Shard",
      10
     ]
    ]
   },
   {
    "name": "Hunt for the Silver Snakes (random 1 or 10)",
    "ingredients": [
     [
      "Silver Fang",
      5
     ],
     [
      "Silver Scale",
      7
     ]
    ]
   }
  ],
  "note": "Separate random rewards; not a guaranteed quantity.",
  "checked": "2026-11-30"
 },
 {
  "name": "Black Voucher",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/pre-black-friday-quests",
  "kind": "legacy",
  "title": "Cut in Line (historical; 3)",
  "ingredients": [],
  "gates": [
   "Source marks quests rare; do not assume current event access"
  ],
  "alternatives": [
   {
    "name": "Cut in Line (historical; 3)",
    "ingredients": [
     [
      "Shadow",
      5
     ],
     [
      "Coal",
      5
     ],
     [
      "Doorbuster Mace",
      1
     ]
    ]
   },
   {
    "name": "VIP: Cut in Line (historical; Legend; 5)",
    "ingredients": [
     [
      "Shadow",
      5
     ],
     [
      "Coal",
      5
     ],
     [
      "Doorbuster Mace",
      1
     ]
    ]
   }
  ],
  "note": "Historical reward routes only.",
  "checked": "2026-11-30"
 },
 {
  "name": "Bloodtusk Ravine Music Download",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/bachius-quests",
  "kind": "quest-choice",
  "title": "Trolls of War",
  "ingredients": [],
  "gates": [],
  "alternatives": [
   {
    "name": "Trolls of War",
    "ingredients": [
     [
      "Drum Leather",
      7
     ],
     [
      "Talon Rattles",
      10
     ]
    ]
   },
   {
    "name": "Gentle Muse, Breathe Life into my Art!",
    "ingredients": [
     [
      "Uncured Harp Strings",
      15
     ]
    ]
   }
  ],
  "note": "Music download reward, not a merge.",
  "checked": "2026-11-30"
 },
 {
  "name": "Crystallized Crowbar",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/phione-s-quests",
  "kind": "quest-choice",
  "title": "Crystallized Crew — defeat Gilded Crystal Undead for the temporary crowbar objective",
  "ingredients": [],
  "gates": [],
  "alternatives": [
   {
    "name": "Crystallized Crew — defeat Gilded Crystal Undead for the temporary crowbar objective",
    "ingredients": []
   }
  ],
  "note": "Item page confirms permanent reward; same-name quest objective is not a pre-existing permanent item requirement.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dragon Talon",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/galanoth-s-birthday-quests",
  "kind": "quest-choice",
  "title": "Dragon Tail Trophies (1)",
  "ingredients": [],
  "gates": [
   "Seasonal birthday event"
  ],
  "alternatives": [
   {
    "name": "Dragon Tail Trophies (1)",
    "ingredients": [
     [
      "Dragon Tail Trophy",
      10
     ]
    ]
   },
   {
    "name": "Dragon Head Trophies (Legend; 2)",
    "ingredients": [
     [
      "Dragon Head Trophy",
      10
     ]
    ]
   }
  ],
  "note": "Separate normal and member routes.",
  "checked": "2026-11-30"
 },
 {
  "name": "Dragonbone Key",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/zorbak-s-quests",
  "kind": "quest-choice",
  "title": "Zorbak's Secret Quest: NOT FOR YOU — Big Jack Sprat (Level 5 Version 2) temporary key drop",
  "ingredients": [],
  "gates": [],
  "alternatives": [
   {
    "name": "Zorbak's Secret Quest: NOT FOR YOU — Big Jack Sprat (Level 5 Version 2) temporary key drop",
    "ingredients": []
   }
  ],
  "note": "Permanent quest reward unlocks Dead Dragon map; same-name objective not an existing inventory item.",
  "checked": "2026-11-30"
 },
 {
  "name": "Guard's Key",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/final-s-quests",
  "kind": "quest-choice",
  "title": "Second lock quest — Fortress Guard temporary key drop",
  "ingredients": [],
  "gates": [
   "Requires Nova Badge 8.0; source lists it in Items Required"
  ],
  "alternatives": [
   {
    "name": "Second lock quest — Fortress Guard temporary key drop",
    "ingredients": [
     [
      "Nova Badge 8.0",
      1
     ]
    ]
   }
  ],
  "note": "Guard's Key objective is distinct from permanent reward. Check source for progression.",
  "checked": "2026-11-30"
 },
 {
  "name": "Hollow Essence",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/shadowslayer-d-s-quests",
  "kind": "quest-choice",
  "title": "Shadowslayer D — collect 9 temporary Hollow Essence from Sentient Hollow; reward 1 permanent Hollow Essence",
  "ingredients": [],
  "gates": [],
  "alternatives": [
   {
    "name": "Shadowslayer D — collect 9 temporary Hollow Essence from Sentient Hollow; reward 1 permanent Hollow Essence",
    "ingredients": []
   }
  ],
  "note": "Temporary objective stack limit 90 is not the permanent material cap.",
  "checked": "2026-11-30"
 },
 {
  "name": "Key to Valhalla",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/ulfgar-geirsson-s-quests",
  "kind": "quest-choice",
  "title": "A Key Discovery: King with the Key — Frost King temporary key drop",
  "ingredients": [],
  "gates": [],
  "alternatives": [
   {
    "name": "A Key Discovery: King with the Key — Frost King temporary key drop",
    "ingredients": []
   }
  ],
  "note": "Permanent quest reward unlocks Thor's Day Shop.",
  "checked": "2026-11-30"
 },
 {
  "name": "Lucky Clover",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/mog-o-rahilly-s-quests",
  "kind": "quest-choice",
  "title": "Standard daily (1)",
  "ingredients": [],
  "gates": [
   "Good Luck Day seasonal; daily; not eligible after Reclaim the Research that day; special route requires original Leprechaun"
  ],
  "alternatives": [
   {
    "name": "Standard daily (1)",
    "ingredients": [
     [
      "Clover Leaves",
      1
     ]
    ]
   },
   {
    "name": "Leprechaun daily (3 in reward list)",
    "ingredients": [
     [
      "Clover Leaves",
      1
     ]
    ]
   }
  ],
  "note": "Special dialogue says 2 but explicit reward list says 3; use reward list and verify in-game.",
  "checked": "2026-11-30"
 },
 {
  "name": "Rainbow Shard",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/mog-o-rahilly-s-quests",
  "kind": "quest-choice",
  "title": "Standard exchange (1)",
  "ingredients": [],
  "gates": [
   "Good Luck Day seasonal; cheaper route requires original Leprechaun"
  ],
  "alternatives": [
   {
    "name": "Standard exchange (1)",
    "ingredients": [
     [
      "Prismatic Rainbow Fur",
      5
     ]
    ]
   },
   {
    "name": "Leprechaun exchange (1)",
    "ingredients": [
     [
      "Prismatic Rainbow Fur",
      1
     ]
    ]
   }
  ],
  "note": "Separate exchange methods.",
  "checked": "2026-11-30"
 },
 {
  "name": "Mercury Elixir",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/dark-loremaster-s-quests",
  "kind": "quest-choice",
  "title": "Mercury Elixir — The Lost temporary drop",
  "ingredients": [],
  "gates": [],
  "alternatives": [
   {
    "name": "Mercury Elixir — The Lost temporary drop",
    "ingredients": []
   }
  ],
  "note": "Permanent reward is used to merge Void Lodestone; not self-consuming.",
  "checked": "2026-11-30"
 },
 {
  "name": "Obliterator Droid's Generator",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/ae-25-s-quests",
  "kind": "quest-choice",
  "title": "Droid Astern (1)",
  "ingredients": [],
  "gates": [
   "Seasonal May the 4th; complete Batten Down the Hatches"
  ],
  "alternatives": [
   {
    "name": "Droid Astern (1)",
    "ingredients": [
     [
      "Obliterator Droid Obliterated",
      1
     ]
    ]
   },
   {
    "name": "Droid Astern (Legend; 2)",
    "ingredients": [
     [
      "Obliterator Droid Obliterated",
      1
     ]
    ]
   }
  ],
  "note": "Temporary boss objective; distinct free and member reward amounts.",
  "checked": "2026-11-30"
 },
 {
  "name": "Platinum Root",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/goblin-forest-warrior-pet-s-quest",
  "kind": "quest-choice",
  "title": "Goblin Forest Warrior Pet quest (random)",
  "ingredients": [],
  "gates": [
   "Legend/pseudo-rare quest access; appropriate pet needed"
  ],
  "alternatives": [
   {
    "name": "Goblin Forest Warrior Pet quest (random)",
    "ingredients": [
     [
      "Dire Pelt",
      5
     ],
     [
      "Vial of Blood",
      3
     ],
     [
      "Vial of Sweat",
      3
     ],
     [
      "Vial of Tears",
      3
     ],
     [
      "Legacy Vitae",
      1
     ]
    ]
   },
   {
    "name": "Goblin Wolf-Rider Pet quest (random)",
    "ingredients": [
     [
      "Marsh Grass",
      7
     ],
     [
      "Wolf Pelts",
      3
     ],
     [
      "Chaos Gem",
      5
     ],
     [
      "Perfect Chaotic Fang",
      4
     ]
    ]
   }
  ],
  "note": "Second source https://aqwwiki.wikidot.com/goblin-wolf-rider-pet-s-quest; Platinum Root random, not guaranteed.",
  "checked": "2026-11-30"
 },
 {
  "name": "Rand's Approval",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/rand-s-quests",
  "kind": "quest-choice",
  "title": "Hypnosis Caves (1)",
  "ingredients": [],
  "gates": [
   "Dark Birthday seasonal; confirm stage access"
  ],
  "alternatives": [
   {
    "name": "Hypnosis Caves (1)",
    "ingredients": [
     [
      "Makai Sanguin",
      6
     ],
     [
      "Fiend Melanc",
      6
     ]
    ]
   },
   {
    "name": "Concussion Strengthener (1)",
    "ingredients": [
     [
      "Biosynthetic Binder",
      8
     ]
    ]
   },
   {
    "name": "Abyssal Spiral (1)",
    "ingredients": [
     [
      "Beast's Abyss Ether",
      4
     ],
     [
      "Guard's Abyss Coleric",
      4
     ]
    ]
   },
   {
    "name": "Languish in Limbo (2)",
    "ingredients": [
     [
      "Limbo Guard Ethos",
      10
     ],
     [
      "Luxuria Guard Ethos",
      10
     ]
    ]
   },
   {
    "name": "Drowned in Lethe (3)",
    "ingredients": [
     [
      "Wrath Ethos",
      1
     ],
     [
      "Violence Ethos",
      1
     ],
     [
      "Treachery Ethos",
      1
     ]
    ]
   }
  ],
  "note": "Reward rates transcribed from explicit listings; not additive requirements.",
  "checked": "2026-11-30"
 },
 {
  "name": "Rocket on your Back",
  "type": "Cape",
  "source": "https://aqwwiki.wikidot.com/warlic-s-quests",
  "kind": "quest-choice",
  "title": "ChronoSpan quest — click blue arrow on Screen 2 for temporary objective",
  "ingredients": [],
  "gates": [],
  "alternatives": [
   {
    "name": "ChronoSpan quest — click blue arrow on Screen 2 for temporary objective",
    "ingredients": []
   }
  ],
  "note": "Reward cape is not required as permanent inventory item; source lines 3693–3704.",
  "checked": "2026-11-30"
 },
 {
  "name": "Shi Wa Lam's Blessing",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/shi-wa-lam-s-quests",
  "kind": "quest-choice",
  "title": "Act of Loyalty (1)",
  "ingredients": [],
  "gates": [
   "Seasonal Yokai Hunt; complete Lady Suzhen; previous stage required"
  ],
  "alternatives": [
   {
    "name": "Act of Loyalty (1)",
    "ingredients": [
     [
      "Shadow Samurai Spirit",
      15
     ]
    ]
   },
   {
    "name": "Natural Betrayal (3)",
    "ingredients": [
     [
      "Zmey Alexandrite",
      9
     ],
     [
      "Kitsune Kinchaku",
      9
     ]
    ]
   },
   {
    "name": "Coming Conflict (4)",
    "ingredients": [
     [
      "Spawn's Shade",
      6
     ]
    ]
   }
  ],
  "note": "Selected confirmed routes; Wartime Kaidan also lists random reward 1. Progression stages, not freely interchangeable.",
  "checked": "2026-11-30"
 },
 {
  "name": "SkyGuard Diplomat",
  "type": "Armor",
  "source": "https://aqwwiki.wikidot.com/nhia-s-quests",
  "kind": "quest-choice",
  "title": "Looking for a Good Hero (choose armor; Good Rank 10)",
  "ingredients": [],
  "gates": [
   "Legend membership; corresponding reputation Rank 10"
  ],
  "alternatives": [
   {
    "name": "Looking for a Good Hero (choose armor; Good Rank 10)",
    "ingredients": [
     [
      "Uncle Alerted",
      1
     ]
    ]
   },
   {
    "name": "Don't Regret the Evil (choose armor; Evil Rank 10)",
    "ingredients": [
     [
      "Child Threatened",
      1
     ]
    ]
   }
  ],
  "note": "Choose reward, not guaranteed among all alternatives.",
  "checked": "2026-11-30"
 },
 {
  "name": "Synderes' Souvenir",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/synder-s-quests",
  "kind": "quest-choice",
  "title": "In the Forest of Good and Evil",
  "ingredients": [],
  "gates": [
   "Concert quest access; confirm availability"
  ],
  "alternatives": [
   {
    "name": "In the Forest of Good and Evil",
    "ingredients": [
     [
      "Bright Imp Slain",
      5
     ],
     [
      "Evil Elemental Slain",
      5
     ],
     [
      "Evil Imp Slain",
      5
     ]
    ]
   },
   {
    "name": "To Be or Not to Be... Expendable",
    "ingredients": [
     [
      "Sock Monkey Location",
      1
     ]
    ]
   },
   {
    "name": "Slay the Enemy Inside",
    "ingredients": [
     [
      "Sock Monkey",
      1
     ]
    ]
   },
   {
    "name": "Synderes Souvenir Shop",
    "ingredients": [
     [
      "Forest Denizen Slain",
      5
     ]
    ]
   }
  ],
  "note": "Listed rewards are separate; no promise all are repeatable.",
  "checked": "2026-11-30"
 },
 {
  "name": "TheWicked",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/rogath-s-quests",
  "kind": "legacy",
  "title": "Standard route (historical random)",
  "ingredients": [],
  "gates": [
   "Complete Fail to the King; reward rare"
  ],
  "alternatives": [
   {
    "name": "Standard route (historical random)",
    "ingredients": [
     [
      "Good Will",
      3
     ],
     [
      "Good Intentions",
      5
     ],
     [
      "Good Heart",
      1
     ],
     [
      "Good Idea",
      5
     ],
     [
      "Goodness",
      20
     ]
    ]
   },
   {
    "name": "Legend route (historical random)",
    "ingredients": [
     [
      "Good Will",
      3
     ],
     [
      "Good Intentions",
      5
     ],
     [
      "Good Heart",
      1
     ],
     [
      "Good Idea",
      5
     ],
     [
      "Goodness",
      20
     ]
    ]
   }
  ],
  "note": "Use structured Items Required not contradictory dialogue; historical random reward.",
  "checked": "2026-11-30"
 },
 {
  "name": "Verick's ID",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/carnage-s-quests",
  "kind": "quest-choice",
  "title": "Click Verick in Swordhaven Sewer for temporary ID objective",
  "ingredients": [],
  "gates": [
   "Requires Scroll Key in inventory"
  ],
  "alternatives": [
   {
    "name": "Click Verick in Swordhaven Sewer for temporary ID objective",
    "ingredients": []
   }
  ],
  "note": "Quest page confirms permanent reward; individual item page redirect loop.",
  "checked": "2026-11-30"
 },
 {
  "name": "Love Locked Token",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/sora-to-hoshi-s-quests",
  "kind": "quest-choice",
  "title": "A Fishy Frenzy (random 1 or 2)",
  "ingredients": [],
  "gates": [
   "Seasonal Love Lockdown; sequential Heart Token progression"
  ],
  "alternatives": [
   {
    "name": "A Fishy Frenzy (random 1 or 2)",
    "ingredients": [
     [
      "Sweeter Fish Swished",
      6
     ]
    ]
   },
   {
    "name": "Socktimus Prime (random 1 or 2)",
    "ingredients": [
     [
      "Left Socktopus Socked",
      1
     ],
     [
      "Heart Token VIII",
      1
     ]
    ]
   }
  ],
  "note": "Selected source-confirmed stages only; other story quests also offer random tokens. Not freely interchangeable or exhaustive.",
  "checked": "2026-11-30"
 },
 {
  "name": "Mayhem Key Fragment",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/jackery-tombstone-s-quests",
  "kind": "quest-choice",
  "title": "Floor 1 (1)",
  "ingredients": [],
  "gates": [
   "Sequential dungeon floors; previous quest requirements; some once per login"
  ],
  "alternatives": [
   {
    "name": "Floor 1 (1)",
    "ingredients": [
     [
      "Dire Muncher Munched",
      12
     ]
    ]
   },
   {
    "name": "Floor 6 (2; once per login)",
    "ingredients": [
     [
      "Torches Placed",
      8
     ],
     [
      "Hulking Dire Wolf Hounded",
      5
     ]
    ]
   },
   {
    "name": "Floor 17 (5; once per login)",
    "ingredients": [
     [
      "Kitty Pet",
      1
     ],
     [
      "Kitty KO'd",
      1
     ]
    ]
   }
  ],
  "note": "Selected verified stages, not exhaustive. Temporary objectives and progression, not independent merge inputs.",
  "checked": "2026-11-30"
 },
 {
  "name": "Presents for Nastasia",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/jagger-s-quests",
  "kind": "quest-choice",
  "title": "Yes We Candle!",
  "ingredients": [],
  "gates": [
   "Hero's Heart Day; previous quest completed at least once"
  ],
  "alternatives": [
   {
    "name": "Yes We Candle!",
    "ingredients": [
     [
      "Fragrant Candle",
      6
     ]
    ]
   },
   {
    "name": "Clock Blocker",
    "ingredients": [
     [
      "Broken Clock",
      3
     ]
    ]
   },
   {
    "name": "Mirror Image",
    "ingredients": [
     [
      "Mirror Shard",
      7
     ]
    ]
   }
  ],
  "note": "Selected verified quest rewards; remaining stages not individually transcribed; no assumption of unrestricted repetition.",
  "checked": "2026-11-30"
 }
];
const miscAuditBatch1=[
  {
    "name": "Radiant Euphoria Blade",
    "type": "Sword",
    "source": "https://aqwwiki.wikidot.com/radiant-euphoria-blade",
    "kind": "merge",
    "title": "Castle Party Gifts",
    "ingredients": [
      [
        "Gold Voucher 100k",
        20
      ],
      [
        "Giftbox Ribbon",
        10
      ],
      [
        "Gleaming Ore",
        10
      ],
      [
        "Golden Euphoria Blade",
        1
      ]
    ],
    "gates": [
      "Confirm seasonal Castle Party Gifts shop access"
    ],
    "note": "Direct merge verified on item page; deeper ingredient routes and current availability not verified."
  },
  {
    "name": "Northlands Dragonsworn",
    "type": "Armor",
    "source": "https://aqwwiki.wikidot.com/northlands-dragonsworn",
    "kind": "merge",
    "title": "Legacy Generosity Shop",
    "ingredients": [
      [
        "Generosity Coin",
        2
      ]
    ],
    "gates": [
      "Confirm seasonal Legacy Generosity Shop access"
    ],
    "note": "Direct merge only; historical gifting claims are separate alternatives, not extra requirements."
  },
  {
    "name": "Northlands Dragonsworn Morph",
    "type": "Helm",
    "source": "https://aqwwiki.wikidot.com/northlands-dragonsworn-morph",
    "kind": "merge",
    "title": "Legacy Generosity Shop",
    "ingredients": [
      [
        "Generosity Coin",
        1
      ]
    ],
    "gates": [
      "Confirm seasonal Legacy Generosity Shop access"
    ],
    "note": "Direct merge only; historical gifting claims are separate alternatives, not extra requirements."
  },
  {
    "name": "Castle Dragon Statue",
    "type": "House Floor Item",
    "source": "https://aqwwiki.wikidot.com/castle-dragon-statue",
    "kind": "merge",
    "title": "Castle Party Gifts",
    "ingredients": [
      [
        "Gold Voucher 100k",
        1
      ],
      [
        "Gleaming Ore",
        50
      ],
      [
        "Castle Courtyard Pool",
        1
      ]
    ],
    "gates": [
      "Confirm seasonal Castle Party Gifts shop access"
    ],
    "note": "Direct merge verified; stacks up to six. Current availability not verified."
  }
];
const reviewedRows=[...miscAuditBatch1,{...SOS,kind:'merge',title:'Lothian Treasury — Queen Iona Challenge Fight',gates:['Reach level 80 (base equip level; confirm in game)','Reach Skye reputation Rank 10'],note:'Direct merge checked; immediate armor branches reviewed separately. Full dependency chain not yet certified.'},...phase3Rows,...phase3bRows,...massiveBatch1,...massiveBatch2,...massiveBatch3,...massiveBatch4,...equipmentBatch1,...remainingClassVariants,...equipmentBatch2,...equipmentBatch3,...equipmentBatch4,...equipmentBatch5,...equipmentBatch6,...equipmentBatch7,...equipmentBatch8,...equipmentBatch9,...equipmentBatch10,...equipmentBatch11,...equipmentBatch12,...equipmentBatch13,...equipmentBatch14,...equipmentBatch15,...equipmentBatch16,...equipmentBatch17,...equipmentBatch18,...equipmentBatch19,...equipmentBatch20,...equipmentBatch21,...equipmentBatch22,...equipmentBatch23,...equipmentBatch24,...equipmentBatch25,...equipmentBatch26,...equipmentBatch27];
const index=new Map();for(const row of reviewedRows)for(const name of [row.name,...(row.aliases||[])])index.set(norm(name),row);
function reviewedData(name){const row=index.get(norm(name));return row?JSON.parse(JSON.stringify(row)):null}
function reviewed(name){const r=reviewedData(name);if(!r)return null;
 const gates=r.gates.map(label=>({label,kind:'manual',source:r.source}));
 const materials=itemSteps(r.ingredients,r.source);
 const finish=r.kind==='quest'?[{label:'Complete '+r.title+' (confirm in game)',kind:'manual',source:r.source}]:[];
 return {name:r.name,type:r.type,coverage:r.ingredients.length?'direct-source-reviewed':'source-reviewed-method',source:r.source,steps:[...gates,...materials,...finish,...(!r.ingredients.length?[{label:'Own '+r.name,kind:'owned',item:r.name,target:1,source:r.source}]:[])]}
}
function reviewedAcquisition(name){const r=reviewedData(name);if(!r)return null;
 return {name:r.name,type:r.type,origin:'reviewed-direct',wiki:r.source,complete:r.kind==='merge'?'final-merge':r.kind==='quest'?'questline':'method-only',ingredients:r.ingredients,methods:[{type:r.kind==='merge'?'Merge/Shop':r.kind==='purchase'?'Shop':r.kind==='legacy'?'Historical':r.kind==='drop'?'Mob Drop':'Quest Reward',title:r.title,url:r.source,details:[...r.gates,r.note,...(r.alternatives||[]).map(a=>'Alternative (choose one eligible route): '+a.name+(a.ingredients?.length?' — '+a.ingredients.map(([item,count])=>item+' ×'+count).join(', '):''))].join(' · ')}]}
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
 if(kept.length===p.steps.length&&kept.every((s,i)=>s===p.steps[i]))return false;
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
