// KAMPUS KOMBAT – THE ULTIMATE SHOWDOWN
// Modular character configuration — completely separated from the fighting engine!

// Configurable Special Power Unlock & Damage System (FightKaro-style)
export const UNLOCK_RULES = {
  s1Hits: 3,    // Special 1 unlocks after 3 successful hits
  s2Hits: 6,    // Special 2 unlocks after 6 successful hits
  s3Hits: 10,   // Special 3 unlocks after 10 successful hits
  superMeter: 100,
  cooldowns: { s1: 3.5, s2: 5.0, s3: 7.0 },
};

export const DAMAGE_TABLE = {
  punch: 4,
  kick: 6,
  grab: 12,
  s1: 18,
  s2: 22,
  s3: 28,
  super: 42,
};

export const ARENAS = [
  { id: 'desiGali', name: 'DESI GALI', icon: '🛵', sub: 'Indian Street Showdown', musicStyle: 'street' },
  { id: 'gymArena', name: 'GYM ARENA', icon: '🏋️', sub: 'Iron Temple Underground', musicStyle: 'gym' },
  { id: 'biharStreet', name: 'BIHAR STREET', icon: '🎪', sub: 'Festive Litti Bazaar', musicStyle: 'desi' },
  { id: 'neonBattlefield', name: 'NEON BATTLEFIELD', icon: '⚡', sub: 'Cyber Skyline Rooftop', musicStyle: 'neon' },
];

export const ROSTER = [
  {
    id: 'jeet',
    name: 'JEET',
    title: 'BULLET BABA',
    powerCategory: 'Bullet & GF Power',
    bio: 'Overconfident, fearless, stylish biker who genuinely believes his Royal Enfield Bullet 350 can defeat any superpower on earth.',
    catchphrases: [
      'Bullet se bach ke!',
      'Pyaar bhi, power bhi!',
      '350 CC ka asli baap!',
    ],
    voices: {
      pitch: 1.05,
      rate: 1.08,
      select: ['Side ho jao, Bullet aa rahi hai! 350 CC ka asli baap!'],
      intro: ['Side ho ja bhai, Bullet aa rahi hai!', '350 CC ka asli baap!'],
      s1: ['Side ho ja bhai, Bullet aa rahi hai!'],
      s2: ['Baby, aaj milke dhamaal machate hain!'],
      s3: ['Ab sun meri Bullet ki dahaad!'],
      superStart: ['Pyaar bhi, speed bhi... aur tabahi bhi!'],
      superGf: ['Chalo jaan, uda do! Full speed, main peeche hoon!'],
      superHit: ['BULLET LOVE STORM!'],
      comboFinisher: ['Bullet Combo!'],
      victory: ['Pyaar bhi, power bhi! Bullet jeet gayi!'],
      defeat: ['Bike puncture ho gayi kya...'],
    },
    comboName: 'Bullet Combo',
    specials: {
      s1: { name: 'Bullet Charge', icon: '🏍️', cost: 20, hitsReq: 3, dmg: 18, cooldown: 3.5, type: 'bulletCharge', desc: 'Mounts Bullet & rams opponent backwards with smoke & dust!' },
      s2: { name: 'Pillion Power', icon: '❤️‍🔥', cost: 24, hitsReq: 6, dmg: 22, cooldown: 5.0, type: 'pillionPower', desc: 'GF joins behind him on the Bullet for a coordinated attack!' },
      s3: { name: '350CC Thunder', icon: '⚡', cost: 28, hitsReq: 10, dmg: 28, cooldown: 7.0, type: 'thunderKick', desc: 'Spinning thunder kick with circular shockwave & knockback!' },
    },
    superName: 'BULLET LOVE STORM',
    superIcon: '🔥',
    superVfx: 'bulletUltimate',
    superDesc: 'Jeet & his GF ride through the arena on the Bullet hitting multiple times into a massive explosion!',
    portraitUrl: 'assets/characters/jeet.png',
    cardPortraitUrl: 'assets/characters/jeet_card.png',
    gfPortraitUrl: 'assets/characters/jeet_gf.png',
    sprites: {
      idle: 'assets/sprites/jeet_idle.png',
      special: 'assets/sprites/jeet_bullet.png',
      idleHeight: 3.15,
      specialHeight: 2.95,
      specialStates: ['bulletCharge', 'pillionPower', 'bulletBurnout', 'super', 'victory'],
    },
    bodyBuild: 'biker',
    colors: {
      primary: '#181a20',
      secondary: '#1d2d44',
      accent: '#ff7b00',
      skin: '#d49b72',
      hair: '#241914',
      aura: '#29b6ff',
      boots: '#0e0f12',
    },
    accessory: 'biker',
    companion: 'gfBike',
    scale: 1.0,
    ratings: { strength: 84, speed: 86, defence: 78 },
    stats: { speed: 1.1, power: 1.04, defence: 1.0, reach: 1.04, hp: 100 },
    faceStyle: { glasses: false, brows: '#241914', beard: true, smile: 'smirk' },
  },
  {
    id: 'sumit',
    name: 'SUMIT',
    title: 'DUMBBELL DESTROYER',
    powerCategory: 'Raw Strength',
    bio: 'Gym-obsessed powerhouse who measures friendships in protein scoops and treats heavy steel barbells like foam toys.',
    catchphrases: [
      'Protein ki kami nahi hai!',
      'Tera warm-up abhi shuru hua hai!',
      'Gym mein aaja, pata chalega!',
    ],
    voices: {
      pitch: 0.72,
      rate: 0.96,
      select: ['Bhaiiii, LUCKNOW CHALTE HAI! Warm-up abhi shuru hua hai!'],
      intro: ['Tera warm-up abhi shuru hua hai!', 'Protein ki kami nahi hai!'],
      s1: ['Ab kha asli gym ka power!'],
      s2: ['Protein piya hai bhai, mazaak nahi!'],
      s3: ['Bhai, LUCKNOW CHALTE HAI!'],
      superStart: ['Ab aaya asli beast mode!'],
      superHit: ['BEAST MODE ACTIVATED!'],
      comboFinisher: ['Gym Rage Combo!'],
      victory: ['Protein jeet gaya! Ab Lucknow chalein!'],
      defeat: ['Cheat day le liya tha maine...'],
    },
    comboName: 'Gym Rage Combo',
    specials: {
      s1: { name: 'Dumbbell Smash', icon: '🏋️', cost: 20, hitsReq: 3, dmg: 18, cooldown: 3.5, type: 'dumbbellSmash', desc: 'Throws a heavy glowing red dumbbell through the air!' },
      s2: { name: 'Protein Punch', icon: '🥤', cost: 24, hitsReq: 6, dmg: 22, cooldown: 5.0, type: 'proteinPunch', desc: 'Drinks protein shake, muscles enlarge & unleashes mega punch!' },
      s3: { name: 'Lucknow Chalte Hai!', icon: '🚗', cost: 28, hitsReq: 10, dmg: 28, cooldown: 7.5, type: 'lucknowCar', desc: 'Car speeds in, Sumit throws opponent inside & speeds off!' },
    },
    superName: 'BEAST MODE',
    superIcon: '💥',
    superVfx: 'beastBarbell',
    superDesc: 'Grows giant in red energy aura & slams enormous dumbbells/barbell for a massive quake!',
    portraitUrl: 'assets/characters/sumit.png',
    cardPortraitUrl: 'assets/characters/sumit_card.png',
    sprites: {
      idle: 'assets/sprites/sumit_idle.png',
      special: 'assets/sprites/sumit_beast.png',
      idleHeight: 3.25,
      specialHeight: 3.65,
      specialStates: ['dumbbellSmash', 'super', 'victory'],
    },
    bodyBuild: 'monster',
    colors: {
      primary: '#c01828',
      secondary: '#15171e',
      accent: '#ff3b30',
      skin: '#c28661',
      hair: '#141214',
      aura: '#ff2e2e',
      boots: '#242730',
    },
    accessory: 'fade',
    companion: 'none',
    scale: 1.1,
    ratings: { strength: 94, speed: 70, defence: 90 },
    stats: { speed: 0.94, power: 1.14, defence: 1.08, reach: 1.05, hp: 108 },
    faceStyle: { glasses: false, brows: '#141010', beard: true, smile: 'roar' },
  },
  {
    id: 'durgesh',
    name: 'DURGESH',
    title: 'THE DISTRACTED CODER',
    powerCategory: 'Coder + GF',
    bio: 'Struggling engineering student trying to finish coding and assignments — constantly interrupted by his Bihar wali girlfriend!',
    catchphrases: [
      'Aaj toh coding complete karni hai!',
      'Bhai, assignment pending hai!',
      'Coding baad mein, girlfriend pehle!',
    ],
    voices: {
      pitch: 1.16,
      rate: 1.08,
      select: ['Aaj toh coding complete karni hai... bhai, assignment pending hai!'],
      intro: ['Bhai, assignment pending hai!', 'Aaj toh coding complete karni hai!'],
      s1: ['Bhai, assignment pending hai... par pehle tu!'],
      s2: ['Yeh code chal kyun nahi raha yaar?!'],
      s3: ['Arey ruk, girlfriend ka call aa raha hai!'],
      s3Gf: ['Humse baat karo pehle!'],
      superStart: ['Coding baad mein, girlfriend pehle!'],
      superGf: ['Humra Durgesh sabse best hai!'],
      superHit: ['GIRLFRIEND PRIORITY!'],
      comboFinisher: ['CTRL + Z Combo!'],
      victory: ['Coding baad mein, girlfriend pehle! Jeet gaye!'],
      defeat: ['Syntax error ho gaya yaar...'],
    },
    comboName: 'Coding Combo',
    specials: {
      s1: { name: 'Assignment Pending', icon: '📚', cost: 20, hitsReq: 3, dmg: 18, cooldown: 3.5, type: 'assignmentPending', desc: 'Throws heavy notebooks & flying papers in frustration!' },
      s2: { name: 'Coding Error', icon: '💻', cost: 24, hitsReq: 6, dmg: 22, cooldown: 5.0, type: 'codingError', desc: 'Laptop error pops up, slams it shut & lands a punch!' },
      s3: { name: 'GF Call', icon: '📱', cost: 28, hitsReq: 10, dmg: 28, cooldown: 7.0, type: 'gfCall', desc: 'Bihari GF appears to distract & perform a combined attack!' },
    },
    superName: 'GIRLFRIEND PRIORITY',
    superIcon: '❤️',
    superVfx: 'girlfriendPriority',
    superDesc: 'Distracted by his GF, Durgesh ditches coding for a combined books + code + giant heart explosion!',
    portraitUrl: 'assets/characters/durgesh.png',
    cardPortraitUrl: 'assets/characters/durgesh_card.png',
    sprites: {
      idle: 'assets/sprites/durgesh_idle.png',
      special: null,
      idleHeight: 3.16,
      specialHeight: 3.16,
      specialStates: [],
    },
    bodyBuild: 'coder',
    colors: {
      primary: '#1f5673',   // casual college hoodie
      secondary: '#1e2433', // dark jeans
      accent: '#ff4da6',    // pink GF heart energy
      skin: '#c48966',
      hair: '#1c1614',
      aura: '#00e5a0',      // coding cyan-green glow
      boots: '#2d3436',
    },
    accessory: 'gamchha',
    companion: 'none',
    scale: 1.0,
    ratings: { strength: 80, speed: 84, defence: 80 },
    stats: { speed: 1.06, power: 1.02, defence: 1.0, reach: 1.05, hp: 100 },
    faceStyle: { glasses: false, brows: '#1c1614', beard: true, mustache: true, smile: 'smirk' },
  },
  {
    id: 'adarsh',
    name: 'ADARSH',
    title: 'DOUBLE TROUBLE',
    powerCategory: 'Twin Summon',
    bio: 'Charming, mischievous mastermind whose secret weapon is fighting alongside TWO glowing magical girlfriend companions!',
    catchphrases: [
      'Ek girlfriend se kya hoga?',
      'Dono meri jaan, dono meri shaan!',
      'Bhai, relationship complicated hai!',
    ],
    voices: {
      pitch: 1.18,
      rate: 1.1,
      select: ['Ek girlfriend se kya hoga? Dono meri jaan, dono meri shaan!'],
      intro: ['Dono meri jaan, dono meri shaan!', 'Bhai, relationship complicated hai!'],
      s1: ['Arey bhai, dono ek saath?!'],
      s1Companion: ['Baby, main aa gayi! Ab kya karna hai?'],
      s2: ['Bhai, ab toh gaya main!'],
      s3: ['Arre tum dono shaant ho jao!'],
      superStart: ['Aaj toh dono milke meri jaan logi!'],
      superHit: ['RELATIONSHIP MULTIVERSE!'],
      comboFinisher: ['Double Trouble Combo!'],
      victory: ['Dono ne milke jeeta diya!'],
      defeat: ['Lagta hai breakup ho gaya...'],
    },
    comboName: 'Double Trouble Combo',
    specials: {
      s1: { name: 'Double Call', icon: '📞', cost: 20, hitsReq: 3, dmg: 18, cooldown: 3.5, type: 'doubleCall', desc: 'Both GFs call to distract enemy as Adarsh strikes!' },
      s2: { name: 'Love Triangle', icon: '💕', cost: 24, hitsReq: 6, dmg: 22, cooldown: 5.0, type: 'loveTriangle', desc: 'Both GFs enter from opposite sides for a coordinated hit!' },
      s3: { name: 'Jealousy Attack', icon: '💢', cost: 28, hitsReq: 10, dmg: 28, cooldown: 7.0, type: 'jealousyAttack', desc: 'Both GFs argue & unleash comic fury on the opponent!' },
    },
    superName: 'RELATIONSHIP MULTIVERSE',
    superIcon: '💜',
    superVfx: 'doubleTrouble',
    superDesc: 'Pink & purple portals summon both GFs for a combined mega heart explosion!',
    portraitUrl: 'assets/characters/adarsh.png',
    cardPortraitUrl: 'assets/characters/adarsh_card.png',
    sprites: {
      idle: 'assets/sprites/adarsh_idle.png',
      special: null,
      idleHeight: 3.16,
      specialHeight: 3.16,
      specialStates: [],
    },
    bodyBuild: 'stylish',
    colors: {
      primary: '#3f2b96',
      secondary: '#12131a',
      accent: '#ff4da6',
      skin: '#e2b393',
      hair: '#17161c',
      aura: '#c44dff',
      boots: '#f2f2f7',
    },
    accessory: 'fluffy',
    companion: 'twinGfs',
    scale: 1.0,
    ratings: { strength: 78, speed: 90, defence: 78 },
    stats: { speed: 1.12, power: 1.0, defence: 0.98, reach: 1.04, hp: 100 },
    faceStyle: { glasses: true, glassTint: '#1f0c33', brows: '#17161c', beard: false, mustache: true, smile: 'wink' },
  },
];

export function pickCatchphrase(config) {
  if (config.catchphrases?.length) {
    return config.catchphrases[Math.floor(Math.random() * config.catchphrases.length)];
  }
  return config.catchphrase || 'BOOM!';
}

export function pickVoiceLine(config, eventKey) {
  const list = config.voices?.[eventKey];
  if (!list || !list.length) return null;
  return list[Math.floor(Math.random() * list.length)];
}

export function createCustomFighter({ name, title, catchphrase, superName, superVfx, accessory, primary, accent, skin, portraitUrl }) {
  const safeName = (name || 'HERO').trim().toUpperCase();
  const id = 'custom_' + Date.now() + '_' + Math.floor(Math.random() * 999);
  const phrase = (catchphrase || 'BOOM!').trim();
  return {
    id,
    name: safeName,
    title: (title || 'CUSTOM CHALLENGER').trim().toUpperCase(),
    powerCategory: 'Custom Power',
    bio: 'A brand-new contender joining Kampus Kombat – The Ultimate Showdown!',
    catchphrases: [phrase],
    voices: {
      pitch: 1.0, rate: 1.04,
      select: [phrase], intro: [phrase],
      s1: [phrase], s2: [phrase], s3: [phrase],
      superStart: [phrase], superHit: [superName || 'MEGA FINISH'],
      comboFinisher: ['Custom Combo!'], victory: [phrase], defeat: ['Agli baar dekhunga!'],
    },
    comboName: 'Custom Combo',
    specials: {
      s1: { name: 'Power Blast', icon: '⚡', cost: 20, type: 'loveBlast', desc: 'Energy heart projectile.' },
      s2: { name: 'Heavy Toss', icon: '💥', cost: 24, type: 'dumbbellSmash', desc: 'Spinning dumbbell throw.' },
      s3: { name: 'Swag Shock', icon: '🔥', cost: 24, type: 'swagSlap', desc: 'High-impact shockwave slap.' },
    },
    superName: (superName || 'MEGA FINISH').trim().toUpperCase(),
    superIcon: '⚡',
    superVfx: superVfx || 'lightning',
    superDesc: 'Unleashes a custom cinematic ultimate energy attack!',
    portraitUrl: portraitUrl || null,
    cardPortraitUrl: portraitUrl || null,
    sprites: null,
    bodyBuild: 'stylish',
    colors: { primary: primary || '#ff4757', secondary: '#1c2030', accent: accent || '#ffd32a', skin: skin || '#d9a075', hair: '#1a1a22', aura: accent || '#ffd32a' },
    accessory: accessory || 'none',
    companion: 'none',
    scale: 1.0,
    ratings: { strength: 84, speed: 84, defence: 82 },
    stats: { speed: 1.06, power: 1.04, defence: 1.0, reach: 1.02, hp: 100 },
    faceStyle: { glasses: false, brows: '#1a1a22', beard: false, smile: 'smirk' },
    isCustom: true,
  };
}
