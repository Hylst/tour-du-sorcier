import {
  Artifact,
  AstralEntity,
  Character,
  CharacterStats,
  EquipmentSlot,
  INITIAL_ARTIFACTS,
  INITIAL_ASTRAL_ENTITIES,
  INITIAL_SPELLS,
  SPELL_UNLOCK_LEVELS,
  XP_TABLE,
  createInitialCharacter,
} from '../data/rpgSystem';
import {
  INGREDIENTS,
  INITIAL_QUESTS,
  INITIAL_RECIPES,
  PotionRecipe,
  Quest,
} from '../data/fantasyData';
import { INITIAL_RITUALS, INITIAL_TALENTS, Ritual, TalentNode } from '../data/esotericData';

export const SAVE_KEY = 'tour-du-sorcier.save';
const SAVE_VERSION = 1;
const EQUIPMENT_SLOTS: EquipmentSlot[] = ['ring', 'amulet', 'cloak', 'tome'];

export interface GameSnapshot {
  character: Character;
  quests: Quest[];
  talents: TalentNode[];
  rituals: Ritual[];
  recipes: PotionRecipe[];
  entities: AstralEntity[];
  activePotion: PotionRecipe | null;
  ingredientStock: Record<string, number>;
}

export const createIngredientStock = (): Record<string, number> =>
  Object.fromEntries(INGREDIENTS.map(ingredient => [ingredient.id, 3]));

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const readNumber = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const readInt = (value: unknown, fallback: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Math.floor(readNumber(value, fallback))));

const readString = (value: unknown, fallback: string): string =>
  typeof value === 'string' ? value : fallback;

const readIdList = (value: unknown): string[] | null => {
  if (!Array.isArray(value)) return null;
  const ids: string[] = [];
  value.forEach(entry => {
    if (typeof entry === 'string') ids.push(entry);
    else if (isRecord(entry) && typeof entry.id === 'string') ids.push(entry.id);
  });
  return ids;
};

const artifactById = (id: string | null | undefined): Artifact | null =>
  id ? INITIAL_ARTIFACTS.find(artifact => artifact.id === id) ?? null : null;

const readStats = (value: unknown, fallback: CharacterStats): CharacterStats => {
  const raw = isRecord(value) ? value : {};
  return {
    sagesse: readInt(raw.sagesse, fallback.sagesse, 1, 999),
    magie: readInt(raw.magie, fallback.magie, 1, 999),
    intelligence: readInt(raw.intelligence, fallback.intelligence, 1, 999),
    perception: readInt(raw.perception, fallback.perception, 1, 999),
    charisme: readInt(raw.charisme, fallback.charisme, 1, 999),
    chance: readInt(raw.chance, fallback.chance, 1, 999),
  };
};

const readPotion = (value: unknown): PotionRecipe | null => {
  if (!isRecord(value)) return null;
  const id = readString(value.id, '');
  if (!id) return null;
  const known = INITIAL_RECIPES.find(recipe => recipe.id === id);
  if (known) return known;
  if (typeof value.name !== 'string') return null;
  return {
    id,
    name: value.name.slice(0, 80),
    ingredients: [],
    resultColor: readString(value.resultColor, 'linear-gradient(180deg, #D946EF, #38BDF8)'),
    glowColor: readString(value.glowColor, 'rgba(217, 70, 239, 0.9)'),
    description: readString(value.description, 'Une décoction expérimentale.'),
    effect: readString(value.effect, 'Diffuse une brume énigmatique.'),
    icon: readString(value.icon, '🌟'),
    unlocked: true,
  };
};

const migrateLegacySave = (raw: Record<string, unknown>): Record<string, unknown> => ({
  ...raw,
  version: SAVE_VERSION,
  inventory: readIdList(raw.inventory) ?? raw.inventory,
  talents: readIdList(raw.talents) ?? raw.talents,
  rituals: readIdList(raw.rituals) ?? raw.rituals,
  quests: readIdList(raw.quests) ?? raw.quests,
  recipes: readIdList(raw.recipes) ?? raw.recipes,
  entities: readIdList(raw.entities) ?? raw.entities,
  knownSpells: readIdList(raw.knownSpells) ?? raw.knownSpells,
});

const hydrateCharacter = (value: unknown): Character => {
  const base = createInitialCharacter();
  const raw = isRecord(value) ? value : {};
  const level = readInt(raw.level, base.level, 1, 99);
  const maxHealth = readInt(raw.maxHealth, base.maxHealth, 10, 9999);
  const maxMana = readInt(raw.maxMana, base.maxMana, 10, 999);
  const savedSpellIds = readIdList(raw.knownSpells);
  const knownSpells = INITIAL_SPELLS.map(spell => ({
    ...spell,
    unlocked: savedSpellIds
      ? savedSpellIds.includes(spell.id)
      : spell.unlocked || level >= (SPELL_UNLOCK_LEVELS[spell.id] ?? Number.POSITIVE_INFINITY),
  }));

  return {
    ...base,
    level,
    experience: readInt(raw.experience, 0, 0, 999999),
    experienceToNextLevel: XP_TABLE(level),
    mana: readInt(raw.mana, maxMana, 0, maxMana),
    maxMana,
    health: readInt(raw.health, maxHealth, 0, maxHealth),
    maxHealth,
    goldSouls: readInt(raw.goldSouls, base.goldSouls, 0, 999999),
    stats: readStats(raw.stats, base.stats),
    knownSpells,
    essencePoints: readInt(raw.essencePoints, base.essencePoints, 0, 999),
  };
};

const hydrate = (raw: Record<string, unknown>): GameSnapshot => {
  const character = hydrateCharacter(raw.character);

  const inventoryIds = readIdList(raw.inventory);
  if (inventoryIds) {
    character.inventory = inventoryIds
      .map(artifactById)
      .filter((artifact): artifact is Artifact => artifact !== null)
      .map(artifact => ({ ...artifact, discovered: true }));
  }

  const equippedRaw = isRecord(raw.equipped) ? raw.equipped : {};
  const equipped = { ...character.equipped };
  EQUIPMENT_SLOTS.forEach(slot => {
    const id = equippedRaw[slot];
    equipped[slot] = typeof id === 'string' ? artifactById(id) : null;
  });
  character.equipped = equipped;

  const talentIds = readIdList(raw.talents);
  const talents = INITIAL_TALENTS.map(talent => ({
    ...talent,
    unlocked: talentIds ? talentIds.includes(talent.id) : talent.unlocked,
  }));

  const ritualIds = readIdList(raw.rituals);
  const rituals = INITIAL_RITUALS.map(ritual => ({
    ...ritual,
    completed: ritualIds ? ritualIds.includes(ritual.id) : ritual.completed,
  }));

  const questIds = readIdList(raw.quests);
  const quests = INITIAL_QUESTS.map(quest => ({
    ...quest,
    completed: questIds ? questIds.includes(quest.id) : quest.completed,
  }));

  const recipeIds = readIdList(raw.recipes);
  const recipes = INITIAL_RECIPES.map(recipe => ({
    ...recipe,
    unlocked: recipeIds ? recipeIds.includes(recipe.id) : recipe.unlocked,
  }));

  const defeatedIds = readIdList(raw.entities);
  const entities = INITIAL_ASTRAL_ENTITIES.map(entity => ({
    ...entity,
    defeated: defeatedIds ? defeatedIds.includes(entity.id) : entity.defeated,
  }));

  const stockRaw = isRecord(raw.ingredientStock) ? raw.ingredientStock : {};
  const ingredientStock = Object.fromEntries(
    INGREDIENTS.map(ingredient => [
      ingredient.id,
      readInt(stockRaw[ingredient.id], 3, 0, 99),
    ]),
  );

  return {
    character,
    quests,
    talents,
    rituals,
    recipes,
    entities,
    activePotion: readPotion(raw.activePotion),
    ingredientStock,
  };
};

export const loadGame = (): GameSnapshot | null => {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem(SAVE_KEY);
    if (!stored) return null;
    const parsed: unknown = JSON.parse(stored);
    if (!isRecord(parsed)) return null;
    const version = typeof parsed.version === 'number' ? parsed.version : 0;
    if (version > SAVE_VERSION) return null;
    const data = version < SAVE_VERSION ? migrateLegacySave(parsed) : parsed;
    return hydrate(data);
  } catch {
    return null;
  }
};

export const saveGame = (snapshot: GameSnapshot): void => {
  if (typeof window === 'undefined') return;
  const payload = {
    version: SAVE_VERSION,
    character: {
      level: snapshot.character.level,
      experience: snapshot.character.experience,
      mana: snapshot.character.mana,
      maxMana: snapshot.character.maxMana,
      health: snapshot.character.health,
      maxHealth: snapshot.character.maxHealth,
      goldSouls: snapshot.character.goldSouls,
      essencePoints: snapshot.character.essencePoints,
      stats: snapshot.character.stats,
      knownSpells: snapshot.character.knownSpells.filter(spell => spell.unlocked).map(spell => spell.id),
    },
    inventory: snapshot.character.inventory.map(artifact => artifact.id),
    equipped: {
      ring: snapshot.character.equipped.ring?.id ?? null,
      amulet: snapshot.character.equipped.amulet?.id ?? null,
      cloak: snapshot.character.equipped.cloak?.id ?? null,
      tome: snapshot.character.equipped.tome?.id ?? null,
    },
    talents: snapshot.talents.filter(talent => talent.unlocked).map(talent => talent.id),
    rituals: snapshot.rituals.filter(ritual => ritual.completed).map(ritual => ritual.id),
    quests: snapshot.quests.filter(quest => quest.completed).map(quest => quest.id),
    recipes: snapshot.recipes.filter(recipe => recipe.unlocked).map(recipe => recipe.id),
    entities: snapshot.entities.filter(entity => entity.defeated).map(entity => entity.id),
    activePotion: snapshot.activePotion,
    ingredientStock: snapshot.ingredientStock,
  };
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // Sauvegarde indisponible (mode privé, quota plein) : la partie continue en mémoire.
  }
};

export const clearGameSave = (): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Rien à effacer si le stockage est bloqué.
  }
};
