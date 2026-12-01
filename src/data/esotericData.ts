// Données ésotériques enrichies - Tarot, Constellations, Talents, Rituels, Journal

export interface TarotCard {
  id: string;
  name: string;
  arcana: 'majeur' | 'mineur';
  suit?: 'bâtons' | 'coupes' | 'épées' | 'pentacles';
  number: number;
  icon: string;
  meaning: string;
  reversed: string;
  element: 'feu' | 'eau' | 'air' | 'terre';
  description: string;
  prophecyEffect: string;
}

export interface Constellation {
  id: string;
  name: string;
  stars: { x: number; y: number; brightness: number }[];
  lines: [number, number][]; // indices des étoiles connectées
  myth: string;
  power: string;
  seasonInfluence: string;
}

export interface TalentNode {
  id: string;
  name: string;
  description: string;
  icon: string;
  cost: number;
  prerequisites: string[];
  tier: 1 | 2 | 3 | 4 | 5;
  branch: 'élémentaire' | 'divinatoire' | 'alchimique' | 'invocation' | 'illusion';
  effect: {
    manaBonus?: number;
    healthBonus?: number;
    magicBonus?: number;
    wisdomBonus?: number;
    perceptionBonus?: number;
    charismeBonus?: number;
    spellDamageBonus?: number;
    critChanceBonus?: number;
    manaRegenBonus?: number;
  };
  unlocked: boolean;
}

export interface Ritual {
  id: string;
  name: string;
  description: string;
  icon: string;
  requiredLevel: number;
  requiredIngredients: string[]; // ids
  requiredSpells: string[]; // ids
  duration: number; // en secondes
  reward: {
    experience?: number;
    goldSouls?: number;
    permanentBuff?: {
      name: string;
      description: string;
      statBoosts?: { magic?: number; wisdom?: number; intelligence?: number; perception?: number };
      duration?: number; // permanent si undefined
    };
    artifact?: string;
  };
  steps: {
    description: string;
    action: 'incantation' | 'ingredient' | 'meditation' | 'drawing';
  }[];
  completed: boolean;
}

export const TAROT_DECK: TarotCard[] = [
  {
    id: 'le_mat',
    name: "Le Mat",
    arcana: 'majeur',
    number: 0,
    icon: '🃏',
    meaning: "Commencement, innocence, voyage spirituel",
    reversed: "Témérité, imprudence, manque de direction",
    element: 'air',
    description: "Le fou sacré qui marche vers l'abîme sans crainte, porté par la foi pure.",
    prophecyEffect: "Une nouvelle ère commence pour vous. Osez le saut dans l'inconnu."
  },
  {
    id: 'la_lune',
    name: "La Lune",
    arcana: 'majeur',
    number: 18,
    icon: '🌙',
    meaning: "Illusion, intuition, inconscient, rêves",
    reversed: "Confusion, peurs irrationnelles, mensonges",
    element: 'eau',
    description: "Bâtisseuse des mirages, elle révèle ce qui se cache derrière le voile de la réalité.",
    prophecyEffect: "Fiez-vous à votre intuition. Les rêves de cette nuit portent un message crucial."
  },
  {
    id: 'le_soleil',
    name: "Le Soleil",
    arcana: 'majeur',
    number: 19,
    icon: '☀️',
    meaning: "Joie, succès, vitalité, vérité éclatante",
    reversed: "Bonheur retardé, pessimisme, manque de confiance",
    element: 'feu',
    description: "L'astre radieux qui dissipe toutes les ombres et réchauffe les âmes endormies.",
    prophecyEffect: "La lumière triomphera. Vos projets les plus chers verront le jour."
  },
  {
    id: 'lempereur',
    name: "L'Empereur",
    arcana: 'majeur',
    number: 4,
    icon: '👑',
    meaning: "Autorité, structure, maîtrise, discipline",
    reversed: "Tyrannie, rigidité, manque d'autorité",
    element: 'terre',
    description: "Le bâtisseur de royaumes, celui qui transforme la vision en pierres et lois.",
    prophecyEffect: "Prenez les rênes. Votre leadership façonnera les événements à venir."
  },
  {
    id: 'la_mort',
    name: "La Mort",
    arcana: 'majeur',
    number: 13,
    icon: '💀',
    meaning: "Transformation, fin d'un cycle, renaissance",
    reversed: "Résistance au changement, stagnation",
    element: 'eau',
    description: "La faux inévitable qui moissonne le passé pour féconder l'avenir.",
    prophecyEffect: "Une ère se termine. Laissez mourir ce qui doit mourir pour renaître plus fort."
  },
  {
    id: 'letoile',
    name: "L'Étoile",
    arcana: 'majeur',
    number: 17,
    icon: '⭐',
    meaning: "Espoir, inspiration, sérénité, guidage céleste",
    reversed: "Désespoir, découragement, perte de foi",
    element: 'air',
    description: "L'étoile polaire qui guide les âmes perdues vers leur destin étoilé.",
    prophecyEffect: "Ne perdez pas espoir. Une aide inattendue viendra des étoiles."
  },
  {
    id: 'letower',
    name: "La Tour",
    arcana: 'majeur',
    number: 16,
    icon: '🗼',
    meaning: "Changement brutal, effondrement, révélation soudaine",
    reversed: "Évitement de la crise, peur du changement",
    element: 'feu',
    description: "La foudre qui frappe l'édifice illusoire pour en libérer les vérités cachées.",
    prophecyEffect: "Une vérité éclatera comme l'éclair. Préparez-vous à voir le monde différemment."
  },
  {
    id: 'lependu',
    name: "Le Pendu",
    arcana: 'majeur',
    number: 12,
    icon: '🙃',
    meaning: "Sacrifice, suspension, nouvelle perspective",
    reversed: "Stagnation, attachement, refus de lâcher prise",
    element: 'eau',
    description: "L'initié suspendu qui contemple l'univers à l'envers, dans une sagesse silencieuse.",
    prophecyEffect: "Acceptez le sacrifice nécessaire. La patience révèlera une vérité inattendue."
  },
  {
    id: 'lareine_coupes',
    name: "La Reine de Coupes",
    arcana: 'mineur',
    suit: 'coupes',
    number: 13,
    icon: '🏆',
    meaning: "Amour, compassion, intuition émotionnelle",
    reversed: "Dépendance émotionnelle, manipulation",
    element: 'eau',
    description: "La gardienne des eaux intérieures, maîtresse des courants du cœur.",
    prophecyEffect: "Écoutez votre cœur. Une rencontre émotionnelle bouleversera votre équilibre."
  },
  {
    id: 'assez_batons',
    name: "As de Bâtons",
    arcana: 'mineur',
    suit: 'bâtons',
    number: 1,
    icon: '🔥',
    meaning: "Inspiration créative, nouvelle entreprise, énergie",
    reversed: "Retards, manque de motivation, projets avortés",
    element: 'feu',
    description: "L'étincelle primordiale, la flamme de la création qui embrase le monde.",
    prophecyEffect: "Une passion nouvelle vous consumer. Lancez-vous sans hésiter."
  }
];

export const CONSTELLATIONS: Constellation[] = [
  {
    id: 'great_dragon',
    name: "Le Grand Dragon d'Aethelgard",
    stars: [
      { x: 20, y: 30, brightness: 1 },
      { x: 35, y: 20, brightness: 0.8 },
      { x: 50, y: 15, brightness: 0.9 },
      { x: 65, y: 25, brightness: 0.7 },
      { x: 75, y: 40, brightness: 1 },
      { x: 60, y: 55, brightness: 0.8 },
      { x: 45, y: 60, brightness: 0.6 }
    ],
    lines: [[0,1], [1,2], [2,3], [3,4], [4,5], [5,6], [6,2]],
    myth: "Gardien céleste des temps premiers, il veille sur les âmes perdues.",
    power: "Accorde la force du feu draconique",
    seasonInfluence: "Domine l'hiver mystique"
  },
  {
    id: 'lunar_serpent',
    name: "Le Serpent Lunaire",
    stars: [
      { x: 30, y: 50, brightness: 0.7 },
      { x: 40, y: 45, brightness: 0.9 },
      { x: 55, y: 40, brightness: 1 },
      { x: 70, y: 35, brightness: 0.8 },
      { x: 80, y: 30, brightness: 0.6 }
    ],
    lines: [[0,1], [1,2], [2,3], [3,4]],
    myth: "Créature d'argent qui dévore la lune lors des éclipses sacrées.",
    power: "Révèle les secrets enfouis",
    seasonInfluence: "Influence les marées astrales"
  },
  {
    id: 'phoenix_crown',
    name: "La Couronne du Phénix",
    stars: [
      { x: 50, y: 20, brightness: 1 },
      { x: 40, y: 25, brightness: 0.8 },
      { x: 45, y: 35, brightness: 0.9 },
      { x: 55, y: 35, brightness: 0.9 },
      { x: 60, y: 25, brightness: 0.8 }
    ],
    lines: [[0,1], [1,2], [2,3], [3,4], [4,0]],
    myth: "Diadème céleste du seigneur oiseau de feu, renouvelé à chaque aube.",
    power: "Offre la renaissance après l'épreuve",
    seasonInfluence: "Protège du déclin spirituel"
  }
];

export const INITIAL_TALENTS: TalentNode[] = [
  // Branche Élémentaire
  {
    id: 'elemental_mastery',
    name: "Maîtrise Élémentaire",
    description: "Augmente les dégâts de vos sorts élémentaires de 15%.",
    icon: '🔥',
    cost: 1,
    prerequisites: [],
    tier: 1,
    branch: 'élémentaire',
    effect: { spellDamageBonus: 15 },
    unlocked: false
  },
  {
    id: 'mana_channeling',
    name: "Canalisation d'Éther",
    description: "Augmente votre réserve maximale de Mana de 25 points.",
    icon: '💧',
    cost: 1,
    prerequisites: [],
    tier: 1,
    branch: 'élémentaire',
    effect: { manaBonus: 25 },
    unlocked: false
  },
  {
    id: 'ether_convergence',
    name: "Convergence d'Éther",
    description: "La régénération de Mana est doublée.",
    icon: '⚡',
    cost: 2,
    prerequisites: ['mana_channeling'],
    tier: 2,
    branch: 'élémentaire',
    effect: { manaRegenBonus: 1 },
    unlocked: false
  },
  {
    id: 'arcane_adamant',
    name: "Adamant Arcanique",
    description: "Augmente votre Vitalité maximale de 30 points.",
    icon: '🛡️',
    cost: 1,
    prerequisites: [],
    tier: 1,
    branch: 'élémentaire',
    effect: { healthBonus: 30 },
    unlocked: false
  },
  {
    id: 'elemental_fusion',
    name: "Fusion Élémentaire",
    description: "Permet de combiner deux sorts pour créer des effets uniques.",
    icon: '🌈',
    cost: 3,
    prerequisites: ['elemental_mastery'],
    tier: 3,
    branch: 'élémentaire',
    effect: { spellDamageBonus: 25, magicBonus: 10 },
    unlocked: false
  },
  // Branche Divinatoire
  {
    id: 'third_eye',
    name: "Œil du Sage",
    description: "Augmente votre Perception astrale de 8 points.",
    icon: '👁️',
    cost: 1,
    prerequisites: [],
    tier: 1,
    branch: 'divinatoire',
    effect: { perceptionBonus: 8 },
    unlocked: false
  },
  {
    id: 'prophetic_vision',
    name: "Vision Prophétique",
    description: "Les prophéties de la Boule de Cristal révèlent plus de vérités.",
    icon: '🔮',
    cost: 2,
    prerequisites: ['third_eye'],
    tier: 2,
    branch: 'divinatoire',
    effect: { wisdomBonus: 5, perceptionBonus: 5 },
    unlocked: false
  },
  {
    id: 'fate_weaver',
    name: "Tisseur de Destins",
    description: "Augmente votre Chance fatidique de 10 points.",
    icon: '🧵',
    cost: 2,
    prerequisites: ['prophetic_vision'],
    tier: 3,
    branch: 'divinatoire',
    effect: { charismeBonus: 5, magicBonus: 8 },
    unlocked: false
  },
  // Branche Alchimique
  {
    id: 'alchemical_precision',
    name: "Précision Alchimique",
    description: "Augmente votre Intelligence ésotérique de 8 points.",
    icon: '⚗️',
    cost: 1,
    prerequisites: [],
    tier: 1,
    branch: 'alchimique',
    effect: { wisdomBonus: 8 },
    unlocked: false
  },
  {
    id: 'transmutation_master',
    name: "Maître de la Transmutation",
    description: "Les préparations alchimiques rapportent le double d'or.",
    icon: '✨',
    cost: 2,
    prerequisites: ['alchemical_precision'],
    tier: 2,
    branch: 'alchimique',
    effect: { wisdomBonus: 10 },
    unlocked: false
  },
  {
    id: 'philosopher_stone',
    name: "Pierre Philosophale",
    description: "Débloque la création d'artéfacts légendaires.",
    icon: '💎',
    cost: 3,
    prerequisites: ['transmutation_master'],
    tier: 3,
    branch: 'alchimique',
    effect: { magicBonus: 15, wisdomBonus: 15 },
    unlocked: false
  },
  // Branche Invocation
  {
    id: 'spirit_whisper',
    name: "Chuchotement Spirituel",
    description: "Vous pouvez communiquer avec les entités astrales mineures.",
    icon: '👻',
    cost: 1,
    prerequisites: [],
    tier: 1,
    branch: 'invocation',
    effect: { charismeBonus: 8 },
    unlocked: false
  },
  {
    id: 'summoning_pact',
    name: "Pacte d'Invocation",
    description: "Les entités invoquées vous accordent des faveurs durables.",
    icon: '📜',
    cost: 2,
    prerequisites: ['spirit_whisper'],
    tier: 2,
    branch: 'invocation',
    effect: { charismeBonus: 12, perceptionBonus: 8 },
    unlocked: false
  },
  {
    id: 'archon_summoning',
    name: "Invocation d'Archontes",
    description: "Permet d'invoquer des entités célestes pour des batailles épiques.",
    icon: '👼',
    cost: 3,
    prerequisites: ['summoning_pact'],
    tier: 3,
    branch: 'invocation',
    effect: { magicBonus: 20, charismeBonus: 10 },
    unlocked: false
  },
  // Branche Illusion
  {
    id: 'veil_walker',
    name: "Marcheur du Voile",
    description: "Augmente votre Sagesse arcanique de 10 points.",
    icon: '🌫️',
    cost: 1,
    prerequisites: [],
    tier: 1,
    branch: 'illusion',
    effect: { wisdomBonus: 10 },
    unlocked: false
  },
  {
    id: 'shadow_dance',
    name: "Danse de l'Ombre",
    description: "Vous pouvez traverser les murs de la tour dans certaines conditions.",
    icon: '🌑',
    cost: 2,
    prerequisites: ['veil_walker'],
    tier: 2,
    branch: 'illusion',
    effect: { perceptionBonus: 10, charismeBonus: 5 },
    unlocked: false
  },
  {
    id: 'reality_bend',
    name: "Flexion de la Réalité",
    description: "Modifiez temporairement les lois de la physique dans votre tour.",
    icon: '🌀',
    cost: 3,
    prerequisites: ['shadow_dance'],
    tier: 3,
    branch: 'illusion',
    effect: { magicBonus: 25, wisdomBonus: 10 },
    unlocked: false
  },
  // Talents ultimes (tier 4-5)
  {
    id: 'archimage_ascension',
    name: "Ascension d'Archimage",
    description: "Accédez au rang suprême. Toutes vos statistiques augmentent de 20%.",
    icon: '👑',
    cost: 5,
    prerequisites: ['elemental_fusion', 'fate_weaver', 'philosopher_stone', 'archon_summoning', 'reality_bend'],
    tier: 5,
    branch: 'élémentaire',
    effect: { magicBonus: 30, wisdomBonus: 20, perceptionBonus: 20, charismeBonus: 20 },
    unlocked: false
  }
];

export const INITIAL_RITUALS: Ritual[] = [
  {
    id: 'ritual_lunar_blessing',
    name: "Rituel de la Bénédiction Lunaire",
    description: "Invoquez la grâce de la Lune pour bénéficier de ses bienfaits durant trois lunes.",
    icon: '🌙',
    requiredLevel: 3,
    requiredIngredients: ['moon_fern', 'mermaid_tear'],
    requiredSpells: ['spell_lumina_heal'],
    duration: 5,
    reward: {
      experience: 200,
      permanentBuff: {
        name: "Bénédiction Lunaire",
        description: "+5 Sagesse et +5 Perception durant 3 lunes réelles",
        statBoosts: { wisdom: 5, perception: 5 }
      }
    },
    steps: [
      { description: "Allumez le chaudron avec la Fougère de Lune", action: 'ingredient' },
      { description: "Versez trois gouttes de Larme de Sirène", action: 'ingredient' },
      { description: "Récitez l'incantation : 'Luna argentea, benedic animam'", action: 'incantation' },
      { description: "Méditez face à la fenêtre jusqu'à ce que la lune vous touche", action: 'meditation' },
      { description: "Tracez un sceau lunar dans l'air avec votre baguette", action: 'drawing' }
    ],
    completed: false
  },
  {
    id: 'ritual_dragon_pact',
    name: "Pacte du Sang Draconique",
    description: "Scellez un pacte avec l'esprit du Dragon Cendré pour embraser votre magie.",
    icon: '🐉',
    requiredLevel: 8,
    requiredIngredients: ['dragon_eye', 'phoenix_feather', 'time_sand'],
    requiredSpells: ['spell_phoenix_breath'],
    duration: 8,
    reward: {
      experience: 500,
      goldSouls: 200,
      permanentBuff: {
        name: "Pacte Draconique",
        description: "Vos sorts de Feu infligent 50% de dégâts supplémentaires",
        statBoosts: { magic: 15 }
      },
      artifact: 'ring_dragon_blood'
    },
    steps: [
      { description: "Mélangez Œil de Dragon, Plume de Phénix et Sables du Temps", action: 'ingredient' },
      { description: "Lancez le Souffle de Phénix à trois reprises", action: 'incantation' },
      { description: "Tracez un cercle de protection draconique", action: 'drawing' },
      { description: "Pactisez avec l'esprit ancien", action: 'meditation' },
      { description: "Marquez votre paume du sceau flamboyant", action: 'drawing' }
    ],
    completed: false
  },
  {
    id: 'ritual_void_gateway',
    name: "Ouverture du Portail du Vide",
    description: "Entrouvrez les portes du néant pour contempler l'infini.",
    icon: '🌀',
    requiredLevel: 12,
    requiredIngredients: ['shadow_crystal', 'time_sand'],
    requiredSpells: ['spell_void_gate'],
    duration: 12,
    reward: {
      experience: 1000,
      permanentBuff: {
        name: "Communion au Vide",
        description: "Votre magie Void inflige 100% de dégâts supplémentaires",
        statBoosts: { wisdom: 20, intelligence: 15 }
      }
    },
    steps: [
      { description: "Placez le Cristal d'Ombre au centre du pentacle", action: 'ingredient' },
      { description: "Formez un cercle avec les Sables du Temps", action: 'drawing' },
      { description: "Lancez le Portail du Vide Primordial", action: 'incantation' },
      { description: "Contemplez l'abîme sans ciller", action: 'meditation' },
      { description: "Refermez le portail avant qu'il ne vous consume", action: 'drawing' }
    ],
    completed: false
  },
  {
    id: 'ritual_cosmic_insight',
    name: "Rituel de l'Insight Cosmique",
    description: "Synchronisez votre esprit avec le tissu de l'univers pour recevoir une vérité absolue.",
    icon: '🌌',
    requiredLevel: 6,
    requiredIngredients: ['stardust', 'shadow_crystal'],
    requiredSpells: ['spell_arcan_bolt'],
    duration: 6,
    reward: {
      experience: 350,
      goldSouls: 100,
      permanentBuff: {
        name: "Insight Cosmique",
        description: "+10 Intelligence, +5 à toutes les stats pendant 24 heures",
        statBoosts: { wisdom: 10, magic: 5, intelligence: 5, perception: 5 }
      }
    },
    steps: [
      { description: "Parsemez de Poussière d'Étoile le sol de la tour", action: 'ingredient' },
      { description: "Placez le Cristal d'Ombre comme point focal", action: 'ingredient' },
      { description: "Lancez Projectile Arcanique vers les 4 points cardinaux", action: 'incantation' },
      { description: "Méditez en contemplant la voûte céleste", action: 'meditation' }
    ],
    completed: false
  }
];

export const FAMILIAR_NAMES = [
  "Noctis", "Lune-d'Argent", "Cendre", "Étoile-du-Soir", "Myrrhe",
  "Brume-Auodacieuse", "Pépin", "Frodon", "Gandalf-le-Gris"
];
