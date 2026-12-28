// Static definitions for Solo Leveling [SYSTEM] OS v4.0

const SYSTEM_DATA = {
  RANKS: [
    { minLevel: 1, label: 'E-RANK', css: 'rank-e', job: 'None', title: 'Awakened Weakest' },
    { minLevel: 3, label: 'D-RANK', css: 'rank-d', job: 'Fighter', title: 'Wolf Slayer' },
    { minLevel: 6, label: 'C-RANK', css: 'rank-c', job: 'Assassin', title: 'Dungeon Survivor' },
    { minLevel: 10, label: 'B-RANK', css: 'rank-b', job: 'Shadow Striker', title: 'Demon Castle Challenger' },
    { minLevel: 15, label: 'A-RANK', css: 'rank-a', job: 'Necromancer', title: 'One Who Overcame Adversity' },
    { minLevel: 22, label: 'S-RANK', css: 'rank-s', job: 'Shadow Monarch', title: 'Monarch of Shadows' },
    { minLevel: 35, label: 'NATIONAL LEVEL', css: 'rank-monarch', job: 'Sovereign of Shadows', title: 'The System Architect' }
  ],

  ATTRIBUTES: [
    { key: 'STR', name: 'STR', desc: 'Strength · Physical Power' },
    { key: 'AGI', name: 'AGI', desc: 'Agility · Speed & Consistency' },
    { key: 'VIT', name: 'VIT', desc: 'Vitality · Health & Stamina' },
    { key: 'INT', name: 'INT', desc: 'Intelligence · Study & Code' },
    { key: 'PER', name: 'PER', desc: 'Perception · Deep Focus' }
  ],

  QUEST_REWARDS: {
    E: { exp: 40, gold: 30, statGain: 1 },
    D: { exp: 75, gold: 60, statGain: 1 },
    C: { exp: 120, gold: 100, statGain: 2 },
    B: { exp: 200, gold: 180, statGain: 2 },
    A: { exp: 350, gold: 320, statGain: 3 },
    S: { exp: 600, gold: 600, statGain: 5 }
  },

  DEFAULT_DAILIES: [
    { id: 'pushups', name: '💪 Push-ups (Chest & Arms)', target: 100, current: 0, step: 10, unit: 'reps' },
    { id: 'situps', name: '🔥 Sit-ups / Core (Abs)', target: 100, current: 0, step: 10, unit: 'reps' },
    { id: 'squats', name: '🦵 Squats (Legs & Power)', target: 100, current: 0, step: 10, unit: 'reps' },
    { id: 'pullups', name: '🏋️ Pull-ups / Rows (Back)', target: 40, current: 0, step: 5, unit: 'reps' },
    { id: 'run', name: '⚡ Sprint / Running (Stamina)', target: 10, current: 0, step: 1, unit: 'km' },
    { id: 'hydration', name: '💧 Hydration & Protein Goal', target: 4, current: 0, step: 1, unit: 'L' }
  ],

  INITIAL_MISSIONS: [
    {
      id: 'm_e_temple',
      title: 'Double Dungeon: Survive the Cartenon Temple',
      rank: 'E',
      stat: 'PER',
      done: false
    },
    {
      id: 'm_c_kasaka',
      title: 'Instant Dungeon: Defeat Blue Venom-Fanged Kasaka',
      rank: 'C',
      stat: 'AGI',
      done: false
    },
    {
      id: 'm_b_igris',
      title: 'Job Change Quest: Defeat Blood-Red Commander Igris',
      rank: 'B',
      stat: 'STR',
      done: false
    },
    {
      id: 'm_a_redgate',
      title: 'Red Gate Survival: Conquer the Ice Elves',
      rank: 'A',
      stat: 'VIT',
      done: false
    },
    {
      id: 'm_s_jeju',
      title: 'S-Rank Jeju Island Raid: Defeat the Ant King Beru',
      rank: 'S',
      stat: 'STR',
      done: false
    },
    {
      id: 'm_s_monarch',
      title: 'S-Rank Awakening: Ascend as True Shadow Monarch',
      rank: 'S',
      stat: 'INT',
      done: false
    }
  ],

  SHADOWS: [
    {
      id: 'igris',
      icon: '⚔',
      name: 'IGRIS',
      grade: 'KNIGHT GRADE',
      unlockLevel: 3,
      bonusText: '+10% EXP from all Quests',
      expMultiplier: 0.10,
      desc: 'The Blood-Red Commander. Loyal vanguard of your Shadow Army.'
    },
    {
      id: 'tank',
      icon: '🐻',
      name: 'TANK',
      grade: 'ELITE GRADE',
      unlockLevel: 6,
      bonusText: '+20 Max HP & +5 VIT',
      statBonus: { VIT: 5 },
      desc: 'Alpha Ice Bear shadow. Grants immense physical endurance.'
    },
    {
      id: 'iron',
      icon: '🛡',
      name: 'IRON',
      grade: 'ELITE KNIGHT',
      unlockLevel: 10,
      bonusText: '+5 STR & +10% Gold Gain',
      statBonus: { STR: 5 },
      goldMultiplier: 0.10,
      desc: 'Heavy armored shadow warrior who shatters obstacles.'
    },
    {
      id: 'tusk',
      icon: '🔥',
      name: 'TUSK',
      grade: 'COMMANDER GRADE',
      unlockLevel: 15,
      bonusText: '+8 INT & +30 Max MP',
      statBonus: { INT: 8 },
      desc: 'High Orc Shaman wielding the Hymn of Giants.'
    },
    {
      id: 'kaisel',
      icon: '🐉',
      name: 'KAISEL',
      grade: 'COMMANDER GRADE',
      unlockLevel: 20,
      bonusText: '+8 AGI & +15% Gate Timer EXP',
      statBonus: { AGI: 8 },
      desc: 'Shadow Wyvern. Accelerates daily momentum and Gate clears.'
    },
    {
      id: 'beru',
      icon: '👑',
      name: 'BERU',
      grade: 'MARSHAL GRADE',
      unlockLevel: 25,
      bonusText: '+10 ALL STATS & +20% EXP',
      statBonus: { STR: 10, AGI: 10, VIT: 10, INT: 10, PER: 10 },
      expMultiplier: 0.20,
      desc: 'Former Ant King of Jeju Island. Supreme Marshal of the Shadow Army.'
    }
  ],

  SHOP_ITEMS: [
    {
      id: 'potion_fatigue',
      icon: '🧪',
      name: 'Fatigue Recovery Potion',
      type: 'consumable',
      price: 80,
      desc: 'Reduces Fatigue to 0% and restores full HP & MP.'
    },
    {
      id: 'elixir_xp',
      icon: '⚡',
      name: 'Double EXP Elixir (1 Charge)',
      type: 'consumable',
      price: 150,
      desc: 'Doubles EXP earned from your next Quest or Gate clear.'
    },
    {
      id: 'kasaka_fang',
      icon: '🗡',
      name: "Kasaka's Venom Fang",
      type: 'relic',
      price: 300,
      desc: 'Relic Dagger: Permanently grants +4 STR and +4 AGI.',
      bonus: { STR: 4, AGI: 4 }
    },
    {
      id: 'demon_orb',
      icon: '🔮',
      name: 'Orb of Avarice',
      type: 'relic',
      price: 500,
      desc: 'Relic: Permanently boosts +8 INT and +25% Gold from all sources.',
      bonus: { INT: 8 }
    },
    {
      id: 'kamish_wrath',
      icon: '⚔',
      name: "Kamish's Wrath",
      type: 'relic',
      price: 1200,
      desc: 'Mythic Relic: Permanently grants +12 STR, +12 AGI, +10 PER.',
      bonus: { STR: 12, AGI: 12, PER: 10 }
    }
  ],

  MONARCH_SKILLS: [
    {
      id: 'rulers_authority',
      name: "Ruler's Authority",
      maxLevel: 5,
      desc: 'Telekinetic force that increases Boss Raid Strike damage by +25% per level.'
    },
    {
      id: 'shadow_exchange',
      name: 'Shadow Exchange',
      maxLevel: 5,
      desc: 'Instant spatial swap that boosts Quest EXP gain by +8% per level.'
    },
    {
      id: 'domain_monarch',
      name: 'Domain of the Monarch',
      maxLevel: 5,
      desc: 'Empowers your Shadow Army, granting +2 ALL STATS per skill level.'
    },
    {
      id: 'mutilate',
      name: 'Mutilate (Vital Strike)',
      maxLevel: 5,
      desc: 'Critical dagger flurry that increases Gold drops by +10% per level.'
    }
  ],

  SRANK_HUNTERS: [
    {
      name: 'Cha Hae-In',
      rank: 'S-RANK',
      title: 'The Dancer · Swordswoman',
      guild: 'Hunters Guild Vice-Master',
      power: 450,
      icon: '⚔'
    },
    {
      name: 'Baek Yoon-Ho',
      rank: 'S-RANK',
      title: 'Silver Mane · Beast Transformation',
      guild: 'White Tiger Guild Master',
      power: 480,
      icon: '🐯'
    },
    {
      name: 'Choi Jong-In',
      rank: 'S-RANK',
      title: 'The Ultimate Soldier · Flame Mage',
      guild: 'Hunters Guild Master',
      power: 510,
      icon: '🔥'
    },
    {
      name: 'Go Gun-Hee',
      rank: 'S-RANK',
      title: 'Brightest Fragment · Chairman',
      guild: 'Korean Hunters Association',
      power: 750,
      icon: '🏛'
    },
    {
      name: 'Liu Zhigang',
      rank: 'NATIONAL LEVEL',
      title: 'Seven-Star Hunter',
      guild: 'China Association',
      power: 1100,
      icon: '🌟'
    },
    {
      name: 'Thomas Andre',
      rank: 'NATIONAL LEVEL',
      title: 'The Goliath · Reinforcement',
      guild: 'Scavenger Guild Master',
      power: 1350,
      icon: '🛡'
    }
  ],

  RAID_BOSSES: [
    { name: 'BLOOD-RED COMMANDER IGRIS', rank: 'B-RANK RAID', sub: 'Job Change Dungeon · Complete quests or strike to defeat!', maxHp: 400, exp: 250, gold: 200 },
    { name: 'ICE ELF BARUKA', rank: 'A-RANK RAID', sub: 'Red Gate Boss · High agility threat!', maxHp: 750, exp: 420, gold: 350 },
    { name: 'ANT KING BERU', rank: 'S-RANK RAID', sub: 'Jeju Island S-Rank Gate · Apex Predator!', maxHp: 1200, exp: 750, gold: 650 },
    { name: 'MONARCH OF DESTRUCTION ANTARES', rank: 'MONARCH RAID', sub: 'Final Sovereign War · Ultimate Trial!', maxHp: 2500, exp: 1500, gold: 1500 }
  ]
};
