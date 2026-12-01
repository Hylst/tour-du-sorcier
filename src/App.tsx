import { useState, useEffect, useCallback } from 'react';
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
import { Ingredient, PotionRecipe, Quest, INITIAL_QUESTS, PROPHECIES } from './data/fantasyData';
import { AstralEntity, Character, INITIAL_ARTIFACTS, INITIAL_ASTRAL_ENTITIES, INITIAL_SPELLS, XP_TABLE } from './data/rpgSystem';
import { TalentNode, Ritual, INITIAL_TALENTS, INITIAL_RITUALS, FAMILIAR_NAMES } from './data/esotericData';
import confetti from 'canvas-confetti';
import './wizard-tower.css';
import { audioManager } from './utils/audio';

const createInitialCharacter = (): Character => ({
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
  inventory: INITIAL_ARTIFACTS.filter(a => a.slot === 'consumable' || a.id === 'potion_mana'),
  knownSpells: INITIAL_SPELLS,
  activeBuffs: [],
  essencePoints: 5
});

export default function App() {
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
  const [activePotion, setActivePotion] = useState<PotionRecipe | null>(null);
  const [isWandActive, setIsWandActive] = useState<boolean>(false);
  const [isFamiliarActive, setIsFamiliarActive] = useState<boolean>(false);
  const [familiarName, setFamiliarName] = useState<string>('Noctis');
  const [currentProphecy, setCurrentProphecy] = useState<string>(PROPHECIES[0]);
  const [quests, setQuests] = useState<Quest[]>(INITIAL_QUESTS);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const [character, setCharacter] = useState<Character>(createInitialCharacter());
  const [combatEntity, setCombatEntity] = useState<AstralEntity | null>(null);
  const [entities, setEntities] = useState<AstralEntity[]>([...INITIAL_ASTRAL_ENTITIES]);
  const [discoveredArtifacts] = useState(INITIAL_ARTIFACTS);
  const [talents, setTalents] = useState<TalentNode[]>(INITIAL_TALENTS);
  const [rituals, setRituals] = useState<Ritual[]>(INITIAL_RITUALS);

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
      if (event.key === 'Escape') closeAllModals();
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

  // Quest Helper Validation
  const completeQuest = useCallback((questId: string) => {
    setQuests(prevQuests =>
      prevQuests.map(q => {
        if (q.id === questId && !q.completed) {
          return { ...q, completed: true };
        }
        return q;
      })
    );
  }, []);

  useEffect(() => {
    if (isMusicPlaying) completeQuest('quest_music');
  }, [isMusicPlaying, completeQuest]);

  useEffect(() => {
    if (isBooksOpen) completeQuest('quest_book');
  }, [isBooksOpen, completeQuest]);

  useEffect(() => {
    if (activePotion) completeQuest('quest_brew');
  }, [activePotion, completeQuest]);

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

  const handleFinishBrew = (recipe: PotionRecipe) => {
    setActivePotion(recipe);
    setCauldronIngredients([]);
    setIsIngredientsOpen(false);

    setCharacter(prev => ({
      ...prev,
      experience: prev.experience + 30,
      goldSouls: prev.goldSouls + 10
    }));
  };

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
            if (prev.inventory.find(a => a.id === artifact.id)) return prev;
            return { ...prev, inventory: [...prev.inventory, artifact] };
          });
        }
      });
    }
  };

  const handleSigilCompleted = (_sigilName: string) => {
    setCharacter(prev => ({
      ...prev,
      experience: prev.experience + 5,
      goldSouls: prev.goldSouls + 2
    }));
    completeQuest('quest_book');
  };

  const handleRitualComplete = (ritual: Ritual) => {
    if (ritual.reward.experience) {
      setCharacter(prev => ({ ...prev, experience: prev.experience + ritual.reward.experience! }));
    }
    if (ritual.reward.goldSouls) {
      setCharacter(prev => ({ ...prev, goldSouls: prev.goldSouls + ritual.reward.goldSouls! }));
    }
    if (ritual.reward.permanentBuff) {
      const buff = ritual.reward.permanentBuff;
      // Apply permanent buff
      setCharacter(prev => {
        let newStats = { ...prev.stats };
        if (buff.statBoosts) {
          if (buff.statBoosts.magic) newStats.magie += buff.statBoosts.magic;
          if (buff.statBoosts.wisdom) newStats.sagesse += buff.statBoosts.wisdom;
          if (buff.statBoosts.intelligence) newStats.intelligence += buff.statBoosts.intelligence;
          if (buff.statBoosts.perception) newStats.perception += buff.statBoosts.perception;
        }
        return { ...prev, stats: newStats };
      });
    }
    if (ritual.reward.artifact) {
      const artifact = discoveredArtifacts.find(a => a.id === ritual.reward.artifact);
      if (artifact && !character.inventory.find(a => a.id === artifact.id)) {
        setCharacter(prev => ({ ...prev, inventory: [...prev.inventory, artifact] }));
      }
    }
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="relative w-full h-[100dvh] overflow-hidden bg-slate-950 font-sans select-none">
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
      <TowerScene
        onOpenBook={(bookId) => handleOpenBook(bookId)}
        onOpenIngredients={() => setIsIngredientsOpen(true)}
        onConsultCrystal={handleConsultCrystal}
        cauldronIngredients={cauldronIngredients}
        onFinishBrew={handleFinishBrew}
        activePotion={activePotion}
        onToggleWand={handleToggleWand}
        isWandActive={isWandActive}
        onOpenEntities={() => setIsEntitiesPanelOpen(true)}
      />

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
        onSigilCompleted={handleSigilCompleted}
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
        characterLevel={character.level}
        onComplete={handleRitualComplete}
      />
    </div>
    </MotionConfig>
  );
}
