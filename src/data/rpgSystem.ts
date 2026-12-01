// Système RPG ésotérique et lyrique pour La Tour du Sorcier

export type EquipmentSlot = 'ring' | 'amulet' | 'cloak' | 'tome';

export interface CharacterStats {
  sagesse: number;        // Sagesse arcanique
  magie: number;          // Puissance magique
  intelligence: number;   // Intelligence ésotérique
  perception: number;     // Perception astrale
  charisme: number;       // Charisme mystique
  chance: number;         // Chance fatidique
}

export interface Artifact {
  id: string;
  name: string;
  icon: string;
  rarity: 'commun' | 'rare' | 'épique' | 'légendaire' | 'mythique' | 'divin';
  description: string;
  slot: EquipmentSlot | 'consumable' | 'relic';
  bonus?: Partial<CharacterStats>;
  effect?: string;
  elementalAffinity?: 'feu' | 'eau' | 'terre' | 'air' | 'lumière' | 'ombre' | 'étoile' | 'vide';
  discovered: boolean;
}

export interface GrimoireSpell {
  id: string;
  name: string;
  rank: 'Apprenti' | 'Adepte' | 'Expert' | 'Maître' | 'Archimage';
  description: string;
  manaCost: number;
  elementalAffinity: 'feu' | 'eau' | 'terre' | 'air' | 'lumière' | 'ombre' | 'étoile' | 'vide';
  unlocked: boolean;
  incantation: string;
  effect: string;
  damage?: number;
  heal?: number;
  cooldown: number;
}

export interface AstralEntity {
  id: string;
  name: string;
  title: string;
  nature: 'éthérée' | 'céleste' | 'abyssale' | 'élémentaire' | 'draconique';
  description: string;
  icon: string;
  maxHealth: number;
  currentHealth: number;
  attackPower: number;
  defensePower: number;
  weaknesses: ('feu' | 'eau' | 'terre' | 'air' | 'lumière' | 'ombre' | 'étoile' | 'vide')[];
  resistances: ('feu' | 'eau' | 'terre' | 'air' | 'lumière' | 'ombre' | 'étoile' | 'vide')[];
  rewards: { xp: number; artifacts?: string[]; goldSouls?: number };
  defeated: boolean;
  defeatedAt?: number;
}

export interface ActiveBuff {
  id: string;
  name: string;
  description: string;
  duration: number;
  remainingTime: number;
  icon: string;
  statBoosts?: Partial<CharacterStats>;
  manaRegen?: number;
  healthRegen?: number;
}

export interface Character {
  name: string;
  title: string;
  level: number;
  experience: number;
  experienceToNextLevel: number;
  mana: number;
  maxMana: number;
  health: number;
  maxHealth: number;
  goldSouls: number;
  stats: CharacterStats;
  equipped: {
    ring: Artifact | null;
    amulet: Artifact | null;
    cloak: Artifact | null;
    tome: Artifact | null;
  };
  inventory: Artifact[];
  knownSpells: GrimoireSpell[];
  activeBuffs: ActiveBuff[];
  essencePoints: number;
}

export const INITIAL_ARTIFACTS: Artifact[] = [
  {
    id: 'ring_dragon_blood',
    name: "Anneau du Sang Draconique",
    icon: '💍',
    rarity: 'épique',
    description: "Forgé dans le sang du dernier dragon d'Aethelgard. Pulse d'une chaleur ancestrale.",
    slot: 'ring',
    bonus: { magie: 15 },
    elementalAffinity: 'feu',
    discovered: false
  },
  {
    id: 'amulet_cosmic_order',
    name: "Amulette de l'Ordre Cosmique",
    icon: '📿',
    rarity: 'légendaire',
    description: "Renferme un fragment de l'étoile Polaire. Révèle l'harmonie cachée des constellations.",
    slot: 'amulet',
    bonus: { sagesse: 20, perception: 10 },
    elementalAffinity: 'étoile',
    discovered: false
  },
  {
    id: 'cloak_night_sky',
    name: "Cape du Ciel Étoilé",
    icon: '🧥',
    rarity: 'rare',
    description: "Tissée avec la soie des araignées lunaires. Se déploie comme une voûte céleste.",
    slot: 'cloak',
    bonus: { charisme: 12, chance: 8 },
    elementalAffinity: 'lumière',
    discovered: false
  },
  {
    id: 'tome_primordial',
    name: "Tome des Archontes Primordiaux",
    icon: '📖',
    rarity: 'mythique',
    description: "Contient la sagesse des premiers veilleurs de l'Univers. Pèse plus lourd que le temps.",
    slot: 'tome',
    bonus: { intelligence: 25, sagesse: 15 },
    elementalAffinity: 'vide',
    discovered: false
  },
  {
    id: 'potion_mana',
    name: "Fiole d'Éther Astral",
    icon: '🧪',
    rarity: 'commun',
    description: "Distille l'énergie pure des étoiles lointaines. Restaure le réservoir mystique.",
    slot: 'consumable',
    effect: 'Restaure 30 points de Mana',
    discovered: true
  },
  {
    id: 'potion_health',
    name: "Élixir de Vitalité",
    icon: '❤️',
    rarity: 'commun',
    description: "Un baume écarlate infusé de sève de mandragore. Referme les plaies et ranime l'ardeur.",
    slot: 'consumable',
    effect: 'Restaure 35 points de Vitalité',
    discovered: true
  },
  {
    id: 'crystal_soul',
    name: "Cristal d'Âme Enchanté",
    icon: '🔷',
    rarity: 'rare',
    description: "Prison de lumière contenant une étincelle vitale d'une fée oubliée.",
    slot: 'relic',
    bonus: { sagesse: 5 },
    discovered: false
  }
];

export const INITIAL_SPELLS: GrimoireSpell[] = [
  {
    id: 'spell_arcan_bolt',
    name: "Projectile Arcanique",
    rank: 'Apprenti',
    description: "Tir d'énergie magique pure concentrée. Le sort fondamental de tout initié.",
    manaCost: 5,
    elementalAffinity: 'étoile',
    unlocked: true,
    incantation: "Stella, lux, projectio !",
    effect: "Inflige 15 dégâts arcaniques à une entité.",
    damage: 15,
    cooldown: 2
  },
  {
    id: 'spell_lumina_heal',
    name: "Lumina Sanatio",
    rank: 'Apprenti',
    description: "Bénédiction de lumière stellaire qui restaure les forces vitales par la grâce céleste.",
    manaCost: 10,
    elementalAffinity: 'lumière',
    unlocked: true,
    incantation: "Lumina de caelis, sana animam meam.",
    effect: "Restaure 25 points de santé.",
    heal: 25,
    cooldown: 3
  },
  {
    id: 'spell_void_gate',
    name: "Portail du Vide Primordial",
    rank: 'Expert',
    description: "Ouvre une faille vers les royaumes antérieurs à la création. Le silence fait rage.",
    manaCost: 25,
    elementalAffinity: 'vide',
    unlocked: false,
    incantation: "Ante principium, ante lucem, porta vacui aperitur !",
    effect: "Inflige 40 dégâts d'ombre et paralyse l'adversaire.",
    damage: 40,
    cooldown: 8
  },
  {
    id: 'spell_phoenix_breath',
    name: "Souffle de la Rencontre Phénix",
    rank: 'Maître',
    description: "Invoque le souffle purificateur de l'oiseau de feu éternel. Réduit en cendres les ténèbres.",
    manaCost: 35,
    elementalAffinity: 'feu',
    unlocked: false,
    incantation: "Per ignem renascor, per flammam vindico !",
    effect: "Inflige 60 dégâts de feu et brûle l'ennemi.",
    damage: 60,
    cooldown: 12
  }
];

export const SPELL_UNLOCK_LEVELS: Record<string, number> = {
  spell_void_gate: 6,
  spell_phoenix_breath: 10
};

export const INITIAL_ASTRAL_ENTITIES: AstralEntity[] = [
  {
    id: 'entity_wraith_initiate',
    name: "Spectre Apprenti",
    title: "Ombre hésitante du seuil",
    nature: 'abyssale',
    description: "Résidu d'une âme qui n'a pas franchi le voile. Cherche la chaleur des vivants.",
    icon: '👻',
    maxHealth: 60,
    currentHealth: 60,
    attackPower: 8,
    defensePower: 3,
    weaknesses: ['lumière', 'feu'],
    resistances: ['ombre', 'vide'],
    rewards: { xp: 80, goldSouls: 20 },
    defeated: false
  },
  {
    id: 'entity_stellar_seraph',
    name: "Séraphin Stellaire",
    title: "Gardien céleste des constellations",
    nature: 'céleste',
    description: "Entité bénie née de la lumière d'étoiles lointaines. Juge les âmes impures.",
    icon: '👼',
    maxHealth: 100,
    currentHealth: 100,
    attackPower: 14,
    defensePower: 8,
    weaknesses: ['ombre', 'vide'],
    resistances: ['lumière', 'étoile'],
    rewards: { xp: 200, goldSouls: 50, artifacts: ['amulet_cosmic_order'] },
    defeated: false
  },
  {
    id: 'entity_void_weaver',
    name: "Tisseur du Vide",
    title: "Entité antérieure à la lumière",
    nature: 'abyssale',
    description: "Existence antinomique tissée dans les plis du néant. Suggère la folie par son silence.",
    icon: '🕷️',
    maxHealth: 180,
    currentHealth: 180,
    attackPower: 26,
    defensePower: 18,
    weaknesses: ['lumière', 'étoile'],
    resistances: ['ombre', 'vide', 'eau'],
    rewards: { xp: 500, goldSouls: 120, artifacts: ['tome_primordial', 'crystal_soul'] },
    defeated: false
  },
  {
    id: 'entity_ancient_dragon',
    name: "Dragon Cendré d'Aethelgard",
    title: "Dernier géant des temps premiers",
    nature: 'draconique',
    description: "Gardien ancestral de la tour. Son souffle réduit les montagnes en verre fumant.",
    icon: '🐉',
    maxHealth: 300,
    currentHealth: 300,
    attackPower: 32,
    defensePower: 22,
    weaknesses: ['eau', 'ombre'],
    resistances: ['feu', 'terre'],
    rewards: { xp: 1200, goldSouls: 350, artifacts: ['ring_dragon_blood', 'cloak_night_sky'] },
    defeated: false
  }
];

export const XP_TABLE = (level: number): number => {
  return Math.floor(100 * Math.pow(1.4, level - 1));
};

export const createInitialCharacter = (): Character => ({
  name: 'Aethelgard',
  title: 'Apprenti Sorcier',
  level: 1,
  experience: 0,
  experienceToNextLevel: XP_TABLE(1),
  mana: 50,
  maxMana: 50,
  health: 100,
  maxHealth: 100,
  goldSouls: 50,
  stats: {
    sagesse: 10,
    magie: 8,
    intelligence: 10,
    perception: 5,
    charisme: 7,
    chance: 5
  },
  equipped: {
    ring: null,
    amulet: null,
    cloak: null,
    tome: null
  },
  inventory: INITIAL_ARTIFACTS.filter(a => a.id === 'potion_mana').map(a => ({ ...a })),
  knownSpells: INITIAL_SPELLS.map(s => ({ ...s })),
  activeBuffs: [],
  essencePoints: 5
});
