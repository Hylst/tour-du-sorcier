import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SAVE_KEY,
  clearGameSave,
  createIngredientStock,
  loadGame,
  saveGame,
  type GameSnapshot,
} from "./saveGame";
import { createInitialCharacter, INITIAL_ARTIFACTS, INITIAL_ASTRAL_ENTITIES, INITIAL_SPELLS } from "../data/rpgSystem";
import { INITIAL_QUESTS, INITIAL_RECIPES, INGREDIENTS } from "../data/fantasyData";
import { INITIAL_RITUALS, INITIAL_TALENTS } from "../data/esotericData";

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    values,
    storage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, String(value)); },
      removeItem: (key: string) => { values.delete(key); },
    },
  };
}

function baseSnapshot(): GameSnapshot {
  const character = createInitialCharacter();
  return {
    character,
    quests: INITIAL_QUESTS.map((quest) => ({ ...quest })),
    talents: INITIAL_TALENTS.map((talent) => ({ ...talent })),
    rituals: INITIAL_RITUALS.map((ritual) => ({ ...ritual })),
    recipes: INITIAL_RECIPES.map((recipe) => ({ ...recipe })),
    entities: INITIAL_ASTRAL_ENTITIES.map((entity) => ({ ...entity })),
    activePotion: null,
    ingredientStock: createIngredientStock(),
  };
}

let memory = memoryStorage();

beforeEach(() => {
  memory = memoryStorage();
  vi.stubGlobal("window", { localStorage: memory.storage });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("createIngredientStock", () => {
  it("donne trois doses de chaque ingredient", () => {
    const stock = createIngredientStock();
    expect(Object.keys(stock)).toHaveLength(INGREDIENTS.length);
    for (const ingredient of INGREDIENTS) expect(stock[ingredient.id]).toBe(3);
  });
});

describe("loadGame", () => {
  it("renvoie null sans sauvegarde", () => {
    expect(loadGame()).toBeNull();
  });

  it("tolere un JSON invalide ou un format inattendu", () => {
    memory.storage.setItem(SAVE_KEY, "{casse");
    expect(loadGame()).toBeNull();
    memory.storage.setItem(SAVE_KEY, "[]");
    expect(loadGame()).toBeNull();
    memory.storage.setItem(SAVE_KEY, '"texte"');
    expect(loadGame()).toBeNull();
  });

  it("refuse une version future", () => {
    memory.storage.setItem(SAVE_KEY, JSON.stringify({ version: 99, character: { level: 4 } }));
    expect(loadGame()).toBeNull();
  });

  it("hydrate une ancienne sauvegarde sans version", () => {
    memory.storage.setItem(SAVE_KEY, JSON.stringify({
      character: { level: 3, goldSouls: 77 },
      inventory: ["ring_dragon_blood"],
      quests: ["quest_music"],
    }));
    const loaded = loadGame();
    expect(loaded).not.toBeNull();
    expect(loaded?.character.level).toBe(3);
    expect(loaded?.character.goldSouls).toBe(77);
    expect(loaded?.character.inventory.some((item) => item.id === "ring_dragon_blood")).toBe(true);
    expect(loaded?.quests.find((quest) => quest.id === "quest_music")?.completed).toBe(true);
  });

  it("borne le stock, les stats et les listes inconnues", () => {
    memory.storage.setItem(SAVE_KEY, JSON.stringify({
      version: 1,
      character: { level: 500, stats: { sagesse: 9999, magie: -3 }, knownSpells: ["inconnu"] },
      ingredientStock: { [INGREDIENTS[0].id]: 500, [INGREDIENTS[1].id]: -4 },
      inventory: ["inconnu", "ring_dragon_blood"],
    }));
    const loaded = loadGame();
    expect(loaded?.character.level).toBe(99);
    expect(loaded?.character.stats.sagesse).toBe(999);
    expect(loaded?.character.stats.magie).toBe(1);
    expect(loaded?.character.inventory.map((item) => item.id)).toEqual(["ring_dragon_blood"]);
    expect(loaded?.ingredientStock[INGREDIENTS[0].id]).toBe(99);
    expect(loaded?.ingredientStock[INGREDIENTS[1].id]).toBe(0);
    expect(loaded?.character.knownSpells.every((spell) => !spell.unlocked)).toBe(true);
  });
});

describe("saveGame et loadGame", () => {
  it("restaure un instantane complet", () => {
    const snapshot = baseSnapshot();
    snapshot.character.level = 5;
    snapshot.character.goldSouls = 42;
    snapshot.character.inventory = [{ ...INITIAL_ARTIFACTS[0], discovered: true }];
    snapshot.character.knownSpells = snapshot.character.knownSpells.map((spell, index) => ({
      ...spell,
      unlocked: index === 0,
    }));
    snapshot.talents = snapshot.talents.map((talent, index) => ({ ...talent, unlocked: index === 0 }));
    snapshot.rituals = snapshot.rituals.map((ritual, index) => ({ ...ritual, completed: index === 0 }));
    snapshot.quests = snapshot.quests.map((quest, index) => ({ ...quest, completed: index === 0 }));
    snapshot.recipes = snapshot.recipes.map((recipe, index) => ({ ...recipe, unlocked: index === 0 }));
    snapshot.entities = snapshot.entities.map((entity, index) => ({ ...entity, defeated: index === 0 }));
    snapshot.activePotion = { ...INITIAL_RECIPES[0] };
    snapshot.ingredientStock = { ...createIngredientStock(), [INGREDIENTS[0].id]: 7 };

    saveGame(snapshot);
    const loaded = loadGame();
    expect(loaded).not.toBeNull();
    expect(loaded?.character.level).toBe(5);
    expect(loaded?.character.goldSouls).toBe(42);
    expect(loaded?.character.inventory.map((item) => item.id)).toEqual([INITIAL_ARTIFACTS[0].id]);
    expect(loaded?.character.knownSpells.filter((spell) => spell.unlocked).map((spell) => spell.id)).toEqual([
      INITIAL_SPELLS[0].id,
    ]);
    expect(loaded?.talents.filter((talent) => talent.unlocked).map((talent) => talent.id)).toEqual([
      INITIAL_TALENTS[0].id,
    ]);
    expect(loaded?.rituals.filter((ritual) => ritual.completed).map((ritual) => ritual.id)).toEqual([
      INITIAL_RITUALS[0].id,
    ]);
    expect(loaded?.quests.filter((quest) => quest.completed).map((quest) => quest.id)).toEqual([INITIAL_QUESTS[0].id]);
    expect(loaded?.recipes.filter((recipe) => recipe.unlocked).map((recipe) => recipe.id)).toEqual([
      INITIAL_RECIPES[0].id,
    ]);
    expect(loaded?.entities.filter((entity) => entity.defeated).map((entity) => entity.id)).toEqual([
      INITIAL_ASTRAL_ENTITIES[0].id,
    ]);
    expect(loaded?.activePotion?.id).toBe(INITIAL_RECIPES[0].id);
    expect(loaded?.ingredientStock[INGREDIENTS[0].id]).toBe(7);
  });

  it("efface la sauvegarde sans erreur si le stockage est vide", () => {
    saveGame(baseSnapshot());
    expect(memory.values.has(SAVE_KEY)).toBe(true);
    clearGameSave();
    expect(memory.values.has(SAVE_KEY)).toBe(false);
    expect(loadGame()).toBeNull();
  });

  it("ne leve pas si le stockage est bloque", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => { throw new Error("refuse"); },
        setItem: () => { throw new Error("refuse"); },
        removeItem: () => { throw new Error("refuse"); },
      },
    });
    expect(loadGame()).toBeNull();
    expect(() => saveGame(baseSnapshot())).not.toThrow();
    expect(() => clearGameSave()).not.toThrow();
  });
});
