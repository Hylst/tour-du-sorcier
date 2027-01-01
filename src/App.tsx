import { useState, useEffect, useCallback, useRef } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { TowerScene } from './components/TowerScene';
import { SpellBookModal } from './components/SpellBookModal';
import { IngredientShelfModal } from './components/IngredientShelfModal';
import { QuestModal } from './components/QuestModal';
import { ProphecyModal } from './components/ProphecyModal';
import { WandEffect } from './components/WandEffect';
import { RPGHUD } from './components/RPGHUD';
import { InventoryModal } from './components/InventoryModal';
import { SpellBookRPGModal } from './components/SpellBookRPGModal';
import { CharacterStatsModal } from './components/CharacterStatsModal';
import { AstralCombatModal } from './components/AstralCombatModal';
import { AstralEntitiesPanel } from './components/AstralEntitiesPanel';
import { TarotModal } from './components/TarotModal';
import { TalentTreeModal } from './components/TalentTreeModal';
import { RitualModal } from './components/RitualModal';
import { FamiliarCompanion } from './components/FamiliarCompanion';
import { SigilDrawing } from './components/SigilDrawing';
import { CauldronSmoke } from './components/CauldronSmoke';
import { Ingredient, PotionRecipe, Quest, INITIAL_QUESTS, INITIAL_RECIPES, PROPHECIES } from './data/fantasyData';
import { AstralEntity, Character, CharacterStats, INITIAL_ARTIFACTS, INITIAL_ASTRAL_ENTITIES, SPELL_UNLOCK_LEVELS, XP_TABLE, createInitialCharacter } from './data/rpgSystem';
import { TalentNode, Ritual, INITIAL_TALENTS, INITIAL_RITUALS, FAMILIAR_NAMES } from './data/esotericData';
import { clearGameSave, createIngredientStock, loadGame, saveGame } from './utils/saveGame';
import confetti from 'canvas-confetti';
import './wizard-tower.css';
import { audioManager } from './utils/audio';

type QuestReward =
  | { kind: 'experience'; amount: number }
  | { kind: 'stat'; stat: keyof CharacterStats; amount: number }
  | { kind: 'unlock_recipe'; recipeId: string }
  | { kind: 'consumable'; artifactId: string };

const QUEST_REWARDS: Record<string, QuestReward[]> = {
  quest_music: [{ kind: 'experience', amount: 20 }],
  quest_book: [{ kind: 'experience', amount: 50 }],
  quest_brew: [{ kind: 'unlock_recipe', recipeId: 'potion_wisdom' }],
  quest_crystal: [
    { kind: 'stat', stat: 'sagesse', amount: 2 },
    { kind: 'consumable', artifactId: 'potion_health' }
  ]
};

export default function App() {
  const [restored] = useState(() => loadGame());

  // Game Modals States
  const [isBooksOpen, setIsBooksOpen] = useState<boolean>(false);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [isIngredientsOpen, setIsIngredientsOpen] = useState<boolean>(false);
  const [isQuestsOpen, setIsQuestsOpen] = useState<boolean>(false);
  const [isProphecyOpen, setIsProphecyOpen] = useState<boolean>(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState<boolean>(false);
  const [isSpellsOpen, setIsSpellsOpen] = useState<boolean>(false);
  const [isStatsOpen, setIsStatsOpen] = useState<boolean>(false);
  const [isEntitiesPanelOpen, setIsEntitiesPanelOpen] = useState<boolean>(false);
  const [isCombatOpen, setIsCombatOpen] = useState<boolean>(false);
  const [isTarotOpen, setIsTarotOpen] = useState<boolean>(false);
  const [isTalentTreeOpen, setIsTalentTreeOpen] = useState<boolean>(false);
  const [isRitualsOpen, setIsRitualsOpen] = useState<boolean>(false);

  // Magic Interactive States
  const [cauldronIngredients, setCauldronIngredients] = useState<Ingredient[]>([]);
  const [activePotion, setActivePotion] = useState<PotionRecipe | null>(() => restored?.activePotion ?? null);
  const [isWandActive, setIsWandActive] = useState<boolean>(false);
  const [isFamiliarActive, setIsFamiliarActive] = useState<boolean>(false);
  const [familiarName, setFamiliarName] = useState<string>('Noctis');
  const [currentProphecy, setCurrentProphecy] = useState<string>(PROPHECIES[0]);
  const [quests, setQuests] = useState<Quest[]>(() => restored?.quests ?? INITIAL_QUESTS.map(quest => ({ ...quest })));
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const [character, setCharacter] = useState<Character>(() => restored?.character ?? createInitialCharacter());
  const [combatEntity, setCombatEntity] = useState<AstralEntity | null>(null);
  const [entities, setEntities] = useState<AstralEntity[]>(() => restored?.entities ?? INITIAL_ASTRAL_ENTITIES.map(entity => ({ ...entity })));
  const [discoveredArtifacts] = useState(INITIAL_ARTIFACTS);
  const [talents, setTalents] = useState<TalentNode[]>(() => restored?.talents ?? INITIAL_TALENTS.map(talent => ({ ...talent })));
  const [rituals, setRituals] = useState<Ritual[]>(() => restored?.rituals ?? INITIAL_RITUALS.map(ritual => ({ ...ritual })));
  const [recipes, setRecipes] = useState<PotionRecipe[]>(() => restored?.recipes ?? INITIAL_RECIPES.map(recipe => ({ ...recipe })));
  const [ingredientStock, setIngredientStock] = useState<Record<string, number>>(
    () => restored?.ingredientStock ?? createIngredientStock()
  );

  const claimedQuestsRef = useRef<Set<string>>(
    new Set((restored?.quests ?? INITIAL_QUESTS).filter(quest => quest.completed).map(quest => quest.id))
  );
  const saveTimerRef = useRef<number | null>(null);

  const closeAllModals = useCallback(() => {
    setIsBooksOpen(false);
    setSelectedBookId(null);
    setIsIngredientsOpen(false);
    setIsQuestsOpen(false);
    setIsProphecyOpen(false);
    setIsInventoryOpen(false);
    setIsSpellsOpen(false);
    setIsStatsOpen(false);
    setIsEntitiesPanelOpen(false);
    setIsCombatOpen(false);
    setIsTarotOpen(false);
    setIsTalentTreeOpen(false);
    setIsRitualsOpen(false);
  }, []);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsWandActive(false);
      closeAllModals();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [closeAllModals]);

  // Choose familiar name at start
  useEffect(() => {
    const randomFamiliar = FAMILIAR_NAMES[Math.floor(Math.random() * FAMILIAR_NAMES.length)];
    setFamiliarName(randomFamiliar);
  }, []);

  // Level up logic
  useEffect(() => {
    if (character.experience >= character.experienceToNextLevel) {
      const newLevel = character.level + 1;
      const newExp = character.experience - character.experienceToNextLevel;
      setCharacter(prev => ({
        ...prev,
        level: newLevel,
        experience: newExp,
        experienceToNextLevel: XP_TABLE(newLevel),
        essencePoints: prev.essencePoints + 3,
        maxHealth: prev.maxHealth + 10,
        health: Math.min(prev.maxHealth + 10, prev.health + 20),
        maxMana: prev.maxMana + 5,
        mana: Math.min(prev.maxMana + 5, prev.mana + 15)
      }));

      confetti({
        disableForReducedMotion: true,
        particleCount: 150,
        spread: 100,
        origin: { y: 0.3 }
      });

      audioManager.playSuccessFanfare();
    }
  }, [character.experience, character.experienceToNextLevel, character.level]);

  // Déblocage des sorts par le niveau (Portail du Vide, Souffle du Phénix)
  useEffect(() => {
    setCharacter(prev => {
      let changed = false;
      const knownSpells = prev.knownSpells.map(spell => {
        const unlockLevel = SPELL_UNLOCK_LEVELS[spell.id];
        if (!spell.unlocked && unlockLevel !== undefined && prev.level >= unlockLevel) {
          changed = true;
          return { ...spell, unlocked: true };
        }
        return spell;
      });
      return changed ? { ...prev, knownSpells } : prev;
    });
  }, [character.level]);

  // Sauvegarde locale versionnée (hors état transitoire des modales)
  useEffect(() => {
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      saveGame({ character, quests, talents, rituals, recipes, entities, activePotion, ingredientStock });
    }, 300);
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [character, quests, talents, rituals, recipes, entities, activePotion, ingredientStock]);

  // Quest Helper Validation
  const grantQuestRewards = useCallback((questId: string) => {
    const rewards = QUEST_REWARDS[questId] ?? [];

    rewards.forEach(reward => {
      if (reward.kind === 'experience') {
        setCharacter(prev => ({ ...prev, experience: prev.experience + reward.amount }));
        return;
      }
      if (reward.kind === 'stat') {
        setCharacter(prev => ({
          ...prev,
          stats: { ...prev.stats, [reward.stat]: prev.stats[reward.stat] + reward.amount }
        }));
        return;
      }
      if (reward.kind === 'unlock_recipe') {
        setRecipes(prev => prev.map(recipe =>
          recipe.id === reward.recipeId ? { ...recipe, unlocked: true } : recipe
        ));
        return;
      }
      const artifact = INITIAL_ARTIFACTS.find(entry => entry.id === reward.artifactId);
      if (!artifact) return;
      setCharacter(prev => {
        const owned = prev.inventory.some(item => item.id === artifact.id)
          || Object.values(prev.equipped).some(item => item?.id === artifact.id);
        if (owned) return prev;
        return { ...prev, inventory: [...prev.inventory, { ...artifact, discovered: true }] };
      });
    });
  }, []);

  const completeQuest = useCallback((questId: string) => {
    if (claimedQuestsRef.current.has(questId)) return;
    claimedQuestsRef.current.add(questId);
    grantQuestRewards(questId);
    setQuests(prevQuests =>
      prevQuests.map(q => {
        if (q.id === questId && !q.completed) {
          return { ...q, completed: true };
        }
        return q;
      })
    );
  }, [grantQuestRewards]);

  useEffect(() => {
    if (isMusicPlaying) completeQuest('quest_music');
  }, [isMusicPlaying, completeQuest]);

  useEffect(() => {
    if (isBooksOpen) completeQuest('quest_book');
  }, [isBooksOpen, completeQuest]);

  useEffect(() => {
    if (isProphecyOpen) completeQuest('quest_crystal');
  }, [isProphecyOpen, completeQuest]);

  // Auto mana regen
  useEffect(() => {
    const interval = setInterval(() => {
      setCharacter(prev => {
        if (prev.mana < prev.maxMana) {
          return { ...prev, mana: Math.min(prev.maxMana, prev.mana + 1) };
        }
        return prev;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Handlers
  const handleOpenBook = (bookId?: string | null) => {
    if (bookId) setSelectedBookId(bookId);
    setIsBooksOpen(true);
  };

  const handleAddIngredient = (ingredient: Ingredient) => {
    if (cauldronIngredients.length < 3) {
      audioManager.playSplash();
      setCauldronIngredients(prev => [...prev, ingredient]);
    }
  };

  const handleFinishBrew = useCallback((recipe: PotionRecipe) => {
    setActivePotion(recipe);
    setCauldronIngredients([]);
    setIsIngredientsOpen(false);

    if (recipe.id === 'potion_levitation') {
      completeQuest('quest_brew');
    }
  }, [completeQuest]);

  const handleConsultCrystal = () => {
    const randomText = PROPHECIES[Math.floor(Math.random() * PROPHECIES.length)];
    setCurrentProphecy(randomText);
    setIsProphecyOpen(true);
  };

  const handleResetPotion = () => {
    setActivePotion(null);
    audioManager.playSpellCast();
  };

  const handleToggleWand = () => {
    setIsWandActive(prev => !prev);
  };

  const handleToggleFamiliar = () => {
    setIsFamiliarActive(prev => !prev);
    audioManager.playWandSparkle();
  };

  const handleSelectEntity = (entity: AstralEntity) => {
    setCombatEntity(entity);
    setIsCombatOpen(true);
  };

  const handleVictory = (entity: AstralEntity) => {
    setEntities(prev =>
      prev.map(e =>
        e.id === entity.id ? { ...e, defeated: true, defeatedAt: Date.now() } : e
      )
    );

    if (entity.rewards.artifacts && entity.rewards.artifacts.length > 0) {
      entity.rewards.artifacts.forEach(artifactId => {
        const artifact = discoveredArtifacts.find(a => a.id === artifactId);
        if (artifact) {
          setCharacter(prev => {
            const owned = prev.inventory.some(a => a.id === artifact.id)
              || Object.values(prev.equipped).some(item => item?.id === artifact.id);
            if (owned) return prev;
            return { ...prev, inventory: [...prev.inventory, { ...artifact, discovered: true }] };
          });
        }
      });
    }
  };

  const handleRitualComplete = (ritual: Ritual) => {
    // Les composants sont consommés une seule fois, à l'accomplissement du rituel.
    setIngredientStock(prev => {
      const next = { ...prev };
      ritual.requiredIngredients.forEach(id => {
        next[id] = Math.max(0, (next[id] ?? 0) - 1);
      });
      return next;
    });

    setCharacter(prev => {
      const next: Character = { ...prev, stats: { ...prev.stats } };
      if (ritual.reward.experience) next.experience += ritual.reward.experience;
      if (ritual.reward.goldSouls) next.goldSouls += ritual.reward.goldSouls;

      const boosts = ritual.reward.permanentBuff?.statBoosts;
      if (boosts) {
        next.stats.magie += boosts.magic ?? 0;
        next.stats.sagesse += boosts.wisdom ?? 0;
        next.stats.intelligence += boosts.intelligence ?? 0;
        next.stats.perception += boosts.perception ?? 0;
      }

      if (ritual.reward.artifact) {
        const artifact = discoveredArtifacts.find(a => a.id === ritual.reward.artifact);
        if (artifact) {
          const owned = next.inventory.some(a => a.id === artifact.id)
            || Object.values(next.equipped).some(item => item?.id === artifact.id);
          if (!owned) next.inventory = [...next.inventory, { ...artifact, discovered: true }];
        }
      }

      return next;
    });
  };

  const handleResetGame = () => {
    clearGameSave();
    claimedQuestsRef.current = new Set();
    setCharacter(createInitialCharacter());
    setQuests(INITIAL_QUESTS.map(quest => ({ ...quest })));
    setTalents(INITIAL_TALENTS.map(talent => ({ ...talent })));
    setRituals(INITIAL_RITUALS.map(ritual => ({ ...ritual })));
    setRecipes(INITIAL_RECIPES.map(recipe => ({ ...recipe })));
    setEntities(INITIAL_ASTRAL_ENTITIES.map(entity => ({ ...entity })));
    setIngredientStock(createIngredientStock());
    setActivePotion(null);
    setCauldronIngredients([]);
    setIsWandActive(false);
    setCombatEntity(null);
    closeAllModals();
    audioManager.playPageTurn();
  };

  return (
    <MotionConfig reducedMotion="user">
    <main className="relative flex w-full h-[100dvh] flex-col overflow-hidden bg-slate-950 font-sans select-none">
      {/* Cinematic film grain overlay */}
      <div className="film-grain" />

      {/* Navigation header */}
      <Navbar
        onOpenBooks={() => handleOpenBook(null)}
        onOpenIngredients={() => setIsIngredientsOpen(true)}
        onOpenQuests={() => setIsQuestsOpen(true)}
        isWandActive={isWandActive}
        onToggleWand={handleToggleWand}
        activePotionName={activePotion ? activePotion.name : null}
        onResetPotion={handleResetPotion}
        isMusicPlaying={isMusicPlaying}
        setIsMusicPlaying={setIsMusicPlaying}
        onOpenEntities={() => setIsEntitiesPanelOpen(true)}
        onOpenTarot={() => setIsTarotOpen(true)}
        onOpenTalents={() => setIsTalentTreeOpen(true)}
        onOpenRituals={() => setIsRitualsOpen(true)}
        onToggleFamiliar={handleToggleFamiliar}
        isFamiliarActive={isFamiliarActive}
        familiarName={familiarName}
      />

      {/* Main Interactive Tower Environment */}
      <div className="relative min-h-0 flex-1">
        <TowerScene
          onOpenBook={(bookId) => handleOpenBook(bookId)}
          onOpenIngredients={() => setIsIngredientsOpen(true)}
          onConsultCrystal={handleConsultCrystal}
          cauldronIngredients={cauldronIngredients}
          onFinishBrew={handleFinishBrew}
          activePotion={activePotion}
          recipes={recipes}
          onToggleWand={handleToggleWand}
          isWandActive={isWandActive}
          onOpenEntities={() => setIsEntitiesPanelOpen(true)}
        />
      </div>

      {/* Cauldron Smoke Effect */}
      <CauldronSmoke
        isActive={cauldronIngredients.length > 0 || !!activePotion}
        activePotionColor={activePotion?.glowColor}
      />

      {/* Wand Mouse Trail */}
      <WandEffect isActive={isWandActive} />

      {/* Sigil Drawing Canvas (when wand active) */}
      <SigilDrawing
        isActive={isWandActive}
        onDeactivate={() => setIsWandActive(false)}
      />

      {/* Familiar Companion */}
      <FamiliarCompanion
        name={familiarName}
        isActive={isFamiliarActive}
        onToggle={handleToggleFamiliar}
      />

      {/* RPG HUD */}
      <RPGHUD
        character={character}
        onOpenInventory={() => {
          audioManager.playPageTurn();
          setIsInventoryOpen(true);
        }}
        onOpenSpells={() => {
          audioManager.playPageTurn();
          setIsSpellsOpen(true);
        }}
        onOpenStats={() => {
          audioManager.playPageTurn();
          setIsStatsOpen(true);
        }}
      />

      {/* Modals */}
      <SpellBookModal
        isOpen={isBooksOpen}
        onClose={() => {
          setIsBooksOpen(false);
          setSelectedBookId(null);
        }}
        selectedBookId={selectedBookId}
      />

      <IngredientShelfModal
        isOpen={isIngredientsOpen}
        onClose={() => setIsIngredientsOpen(false)}
        onAddIngredient={handleAddIngredient}
        cauldronIngredients={cauldronIngredients}
        ingredientStock={ingredientStock}
      />

      <QuestModal
        isOpen={isQuestsOpen}
        onClose={() => setIsQuestsOpen(false)}
        quests={quests}
      />

      <ProphecyModal
        isOpen={isProphecyOpen}
        onClose={() => setIsProphecyOpen(false)}
        prophecyText={currentProphecy}
      />

      <InventoryModal
        isOpen={isInventoryOpen}
        onClose={() => setIsInventoryOpen(false)}
        character={character}
        setCharacter={setCharacter}
      />

      <SpellBookRPGModal
        isOpen={isSpellsOpen}
        onClose={() => setIsSpellsOpen(false)}
        knownSpells={character.knownSpells}
        character={character}
        setCharacter={setCharacter}
      />

      <CharacterStatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        character={character}
        setCharacter={setCharacter}
        onResetGame={handleResetGame}
      />

      <AstralEntitiesPanel
        isOpen={isEntitiesPanelOpen}
        onClose={() => setIsEntitiesPanelOpen(false)}
        entities={entities}
        onSelectEntity={handleSelectEntity}
        playerLevel={character.level}
      />

      <AstralCombatModal
        isOpen={isCombatOpen}
        onClose={() => setIsCombatOpen(false)}
        entity={combatEntity}
        character={character}
        setCharacter={setCharacter}
        onVictory={handleVictory}
      />

      <TarotModal
        isOpen={isTarotOpen}
        onClose={() => setIsTarotOpen(false)}
        characterLevel={character.level}
      />

      <TalentTreeModal
        isOpen={isTalentTreeOpen}
        onClose={() => setIsTalentTreeOpen(false)}
        talents={talents}
        setTalents={setTalents}
        availablePoints={character.essencePoints}
        setAvailablePoints={(setter) => {
          setCharacter(prev => ({
            ...prev,
            essencePoints: typeof setter === 'function' ? setter(prev.essencePoints) : setter
          }));
        }}
        character={character}
        setCharacter={setCharacter}
      />

      <RitualModal
        isOpen={isRitualsOpen}
        onClose={() => setIsRitualsOpen(false)}
        rituals={rituals}
        setRituals={setRituals}
        character={character}
        ingredientStock={ingredientStock}
        onComplete={handleRitualComplete}
      />
    </main>
    </MotionConfig>
  );
}
