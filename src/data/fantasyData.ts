export interface Ingredient {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  category: 'mineral' | 'botanical' | 'creature' | 'astral';
}

export interface PotionRecipe {
  id: string;
  name: string;
  ingredients: string[]; // ids of 3 ingredients
  resultColor: string;
  glowColor: string;
  description: string;
  effect: string;
  icon: string;
  unlocked: boolean;
}

export interface SpellBookInfo {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  textColor: string;
  coverSymbol: string;
  pages: {
    heading: string;
    text: string;
    hint?: string;
  }[];
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  reward: string;
}

export const INGREDIENTS: Ingredient[] = [
  {
    id: 'stardust',
    name: "Poussière d'Étoile",
    icon: '✨',
    color: '#FDE047', // yellow-300
    description: "Récoltée lors du passage de la Comète d'Aethelgard. Scintille d'une lueur éternelle.",
    category: 'astral'
  },
  {
    id: 'dragon_eye',
    name: "Œil de Dragon Rubis",
    icon: '👁️',
    color: '#EF4444', // red-500
    description: "Un joyau cristallisé imprégné de la chaleur ardente des anciens volcans.",
    category: 'creature'
  },
  {
    id: 'moon_fern',
    name: "Fougère de Lune",
    icon: '🌿',
    color: '#10B981', // emerald-500
    description: "Pousse uniquement sous la lumière argentée de la pleine lune dans la forêt d'Elvenia.",
    category: 'botanical'
  },
  {
    id: 'shadow_crystal',
    name: "Cristal d'Ombre",
    icon: '💎',
    color: '#8B5CF6', // purple-500
    description: "Absorbe la lumière environnante pour la transformer en énergie arcanique pure.",
    category: 'mineral'
  },
  {
    id: 'phoenix_feather',
    name: "Plume de Phénix",
    icon: '🪶',
    color: '#F97316', // orange-500
    description: "Chaude au toucher, cette plume ne se consume jamais et réveille les feux mourants.",
    category: 'creature'
  },
  {
    id: 'mermaid_tear',
    name: "Larme de Sirène",
    icon: '💧',
    color: '#38BDF8', // sky-400
    description: "Perle d'eau salée aux reflets d'opale, réputée pour clarifier les visions spirituelles.",
    category: 'creature'
  },
  {
    id: 'glowing_mushroom',
    name: "Champignon Luminescent",
    icon: '🍄',
    color: '#D946EF', // fuchsia-500
    description: "Pousse dans le donjon profond de la tour. Dégage une brume violette enivrante.",
    category: 'botanical'
  },
  {
    id: 'time_sand',
    name: "Sables du Sablier Éternel",
    icon: '⏳',
    color: '#D97706', // amber-600
    description: "Grains d'or flottant à l'envers. Permet de plier l'espace et les minutes.",
    category: 'mineral'
  }
];

export const INITIAL_RECIPES: PotionRecipe[] = [
  {
    id: 'potion_levitation',
    name: "Potion de Lévitation Stellaire",
    ingredients: ['stardust', 'moon_fern', 'mermaid_tear'],
    resultColor: 'linear-gradient(180deg, #38BDF8, #8B5CF6)',
    glowColor: 'rgba(56, 189, 248, 0.9)',
    description: "Permet de flotter librement comme un grimoire dans la bibliothèque du maître.",
    effect: "Fait flotter des bulles dorées et allège la gravité de la pièce !",
    icon: '🌌',
    unlocked: true
  },
  {
    id: 'potion_fire',
    name: "Élixir du Feu Sacré",
    ingredients: ['dragon_eye', 'phoenix_feather', 'stardust'],
    resultColor: 'linear-gradient(180deg, #EF4444, #F97316)',
    glowColor: 'rgba(239, 68, 68, 0.9)',
    description: "Une décoction bouillonnante capable de raviver les flammes les plus anciennes.",
    effect: "Déclenche une pluie d'étincelles ardentes et illumine la tour en rouge flamboyant !",
    icon: '🔥',
    unlocked: true
  },
  {
    id: 'potion_shadow',
    name: "Essence des Mystères Arcaniques",
    ingredients: ['shadow_crystal', 'glowing_mushroom', 'time_sand'],
    resultColor: 'linear-gradient(180deg, #5B21B6, #2E1065)',
    glowColor: 'rgba(139, 92, 246, 0.9)',
    description: "Ouvre l'esprit aux dimensions invisibles et révèle les secrets cachés des ombres.",
    effect: "Assombrit la pièce en faisant scintiller des auras violettes intenses !",
    icon: '🔮',
    unlocked: false
  },
  {
    id: 'potion_wisdom',
    name: "Nectar de Clairvoyance",
    ingredients: ['mermaid_tear', 'moon_fern', 'time_sand'],
    resultColor: 'linear-gradient(180deg, #10B981, #06B6D4)',
    glowColor: 'rgba(16, 185, 129, 0.9)',
    description: "Amplifie le pouvoir de la Boule de Cristal pour des prophéties d'une clarté absolue.",
    effect: "Fait résonner la Boule de Cristal avec une aura émeraude spectaculaire !",
    icon: '👁️‍🗨️',
    unlocked: false
  }
];

export const SPELL_BOOKS: SpellBookInfo[] = [
  {
    id: 'book_alchemy',
    title: "Grimoire de l'Alchimie Suprême",
    subtitle: "Tome I : Les Nectars & Élixirs",
    color: 'from-amber-800 to-yellow-900',
    textColor: 'text-amber-200',
    coverSymbol: '⚗️',
    pages: [
      {
        heading: "Le Secret de la Lévitation",
        text: "Pour vaincre la gravité terrestre et élever la matière, l'alchimiste doit unir la pureté céleste de la Poussière d'Étoile à la délicatesse de la Fougère de Lune, sans oublier de lier le tout avec une Larme de Sirène.",
        hint: "Recette : Poussière d'Étoile + Fougère de Lune + Larme de Sirène"
      },
      {
        heading: "L'Éveil de la Flamme",
        text: "La chaleur primitive sommeille dans les restes des grands reptiles. Combinez un Œil de Dragon avec l'immortelle Plume de Phénix, et saupoudrez de Poussière d'Étoile pour créer l'Élixir du Feu Sacré.",
        hint: "Recette : Œil de Dragon + Plume de Phénix + Poussière d'Étoile"
      }
    ]
  },
  {
    id: 'book_arcane',
    title: "Les Secrets de l'Invisible",
    subtitle: "Tome II : Ombres & Illusions",
    color: 'from-indigo-950 to-slate-900',
    textColor: 'text-indigo-200',
    coverSymbol: '🔮',
    pages: [
      {
        heading: "Maîtrise du Voile Arcanique",
        text: "Ceux qui cherchent à percer les ténèbres doivent savoir écouter le silence. Le Cristal d'Ombre, infusé avec les spores du Champignon Luminescent et stabilisé par les Sables du Sablier Éternel, ouvrira la Porte.",
        hint: "Recette secrète : Cristal d'Ombre + Champignon Luminescent + Sables du Sablier"
      },
      {
        heading: "L'Art de l'Incantation",
        text: "Brandissez la Baguette d'Ancien Chêne vers les cieux. Un esprit concentré suffit à catalyser les flux de magie primordiale présents dans cette Tour du Sorcier."
      }
    ]
  },
  {
    id: 'book_prophecy',
    title: "Chroniques de la Sphère de Voyance",
    subtitle: "Tome III : Passé, Présent & Futurs",
    color: 'from-emerald-950 to-teal-900',
    textColor: 'text-emerald-200',
    coverSymbol: '👁️',
    pages: [
      {
        heading: "Résonance de la Sphère",
        text: "La Boule de Cristal posée sur son piédestal n'est pas un simple miroir. C'est un lac d'énergies figeant le temps. Touchez-la avec douceur pour entendre la mélodie de l'avenir.",
        hint: "Cliquez sur la Boule de Cristal au centre de la tour pour obtenir une prophétie."
      },
      {
        heading: "Nectar de Clairvoyance",
        text: "Pour clarifier les brumes de la voyance, mélangez une Larme de Sirène, une Fougère de Lune et les Sables du Sablier. Buvez ce Nectar et vos yeux verront par-delà les nuages de notre royaume.",
        hint: "Recette secrète : Larme de Sirène + Fougère de Lune + Sables du Sablier"
      }
    ]
  },
  {
    id: 'book_creatures',
    title: "Encyclopédie des Artéfacts",
    subtitle: "Tome IV : Reliques Enchantées",
    color: 'from-rose-950 to-red-950',
    textColor: 'text-rose-200',
    coverSymbol: '✨',
    pages: [
      {
        heading: "La Baguette du Maître",
        text: "Taillée dans le cœur d'un Arbre-Monde touché par la foudre, la Baguette canalise votre volonté. En l'équipant, vos mouvements se transforment en poussière d'étoiles arcaniques."
      },
      {
        heading: "Le Piédestal de la Nuit",
        text: "Cette tour, construite au sommet du Mont Aethelgard par le grand Archimage Geoffroy, repose sur un carrefour tellurique. Chaque particule qui flotte ici témoigne de la puissance de ses fondations."
      }
    ]
  }
];

export const INITIAL_QUESTS: Quest[] = [
  {
    id: 'quest_music',
    title: "Éveiller la Magie Sonore",
    description: "Activez la musique d'ambiance de la tour en cliquant sur le bouton audio.",
    completed: false,
    reward: "+20 Poussière d'Expérience"
  },
  {
    id: 'quest_book',
    title: "Soif de Savoir",
    description: "Ouvrez et consultez au moins un des grimoires flottants pour étudier les formules alchimiques.",
    completed: false,
    reward: "+50 Poussière d'Expérience"
  },
  {
    id: 'quest_brew',
    title: "Premier Chaudron",
    description: "Jetez 3 ingrédients dans le chaudron et réussissez la Potion de Lévitation Stellaire.",
    completed: false,
    reward: "Recette du Nectar de Clairvoyance révélée"
  },
  {
    id: 'quest_crystal',
    title: "Voix du Destin",
    description: "Consultez la Boule de Cristal pour entendre sa résonance et lire une prophétie.",
    completed: false,
    reward: "+2 Sagesse Arcanique et un Élixir de Vitalité"
  }
];

export const PROPHECIES: string[] = [
  "La brume se dissipe... Les étoiles indiquent un triomphe éclatant pour votre prochaine création !",
  "Une grande alliance entre la sagesse humaine et l'esprit des machines forgera des merveilles inattendues.",
  "Un ingrédient inattendu viendra bientôt enrichir vos futures potions d'alchimie.",
  "Les vents magiques soufflent en votre faveur. Vos projets s'élèveront plus haut que la plus haute flèche de cette tour.",
  "Le Chaudron murmure des secrets oubliés... Tentez de nouvelles combinaisons pour découvrir l'essence des mystères."
];