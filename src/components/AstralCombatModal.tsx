import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, Zap, Flame, Snowflake, Sun, Moon, Sparkles, Wind, Heart } from 'lucide-react';
import { AstralEntity, Character, GrimoireSpell } from '../data/rpgSystem';
import { audioManager } from '../utils/audio';
import { Symbol } from './Symbol';
import confetti from 'canvas-confetti';

interface AstralCombatModalProps {
  isOpen: boolean;
  onClose: () => void;
  entity: AstralEntity | null;
  character: Character;
  setCharacter: React.Dispatch<React.SetStateAction<Character>>;
  onVictory: (entity: AstralEntity) => void;
}

type CombatOutcome = 'victory' | 'defeat' | null;

const ELEMENTAL_ICONS: Record<string, React.ReactNode> = {
  'feu': <Flame className="w-5 h-5 text-orange-400" />,
  'eau': <Snowflake className="w-5 h-5 text-sky-400" />,
  'terre': <Zap className="w-5 h-5 text-amber-600" />,
  'air': <Wind className="w-5 h-5 text-cyan-300" />,
  'lumière': <Sun className="w-5 h-5 text-yellow-300" />,
  'ombre': <Moon className="w-5 h-5 text-indigo-400" />,
  'étoile': <Sparkles className="w-5 h-5 text-fuchsia-400" />,
  'vide': <Zap className="w-5 h-5 text-purple-400" />
};

const HEAL_ACTION: GrimoireSpell = {
  id: 'action_heal',
  name: 'Soin d\'Urgence',
  rank: 'Apprenti',
  description: 'Un baume d\'urgence tissé d\'éther, accessible à tout initié.',
  manaCost: 8,
  elementalAffinity: 'lumière',
  unlocked: true,
  incantation: 'Lux curat, vita redit.',
  effect: 'Restaure 20 points de vitalité.',
  heal: 20,
  cooldown: 0
};

export const AstralCombatModal: React.FC<AstralCombatModalProps> = ({
  isOpen,
  onClose,
  entity,
  character,
  setCharacter,
  onVictory,
}) => {
  const [playerHp, setPlayerHp] = React.useState(character.maxHealth);
  const [entityHp, setEntityHp] = React.useState(entity?.maxHealth ?? 0);
  const [battleLog, setBattleLog] = React.useState<string[]>([]);
  const [isPlayerTurn, setIsPlayerTurn] = React.useState(true);
  const [outcome, setOutcome] = React.useState<CombatOutcome>(null);
  const [showAttackAnimation, setShowAttackAnimation] = React.useState<'player' | 'enemy' | null>(null);

  const playerHpRef = React.useRef(playerHp);
  const entityHpRef = React.useRef(entityHp);
  const battleIdRef = React.useRef(0);
  const turnLockRef = React.useRef(true);
  const victoryDoneRef = React.useRef(false);
  const timersRef = React.useRef<number[]>([]);
  const maxHealthRef = React.useRef(character.maxHealth);
  maxHealthRef.current = character.maxHealth;

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach(timer => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  const schedule = React.useCallback((action: () => void, delay: number) => {
    const timer = window.setTimeout(action, delay);
    timersRef.current.push(timer);
    return timer;
  }, []);

  const handleClose = React.useCallback(() => {
    clearTimers();
    audioManager.playPageTurn();
    onClose();
  }, [clearTimers, onClose]);

  const prepareBattle = React.useCallback(() => {
    if (!entity) return;
    clearTimers();
    battleIdRef.current += 1;
    victoryDoneRef.current = false;
    turnLockRef.current = true;
    setOutcome(null);
    setShowAttackAnimation(null);
    setBattleLog([`Une entité ${entity.nature} apparaît ! ${entity.title} vous défie.`]);
    setPlayerHp(maxHealthRef.current);
    playerHpRef.current = maxHealthRef.current;
    setEntityHp(entity.maxHealth);
    entityHpRef.current = entity.maxHealth;
    setIsPlayerTurn(true);
    setCharacter(prev => ({ ...prev, health: prev.maxHealth }));
  }, [entity, setCharacter, clearTimers]);

  React.useEffect(() => {
    if (!isOpen || !entity) return;
    prepareBattle();
    return clearTimers;
  }, [isOpen, entity, prepareBattle, clearTimers]);

  React.useEffect(() => clearTimers, [clearTimers]);

  const finishVictory = React.useCallback((defeatedEntity: AstralEntity) => {
    if (victoryDoneRef.current) return;
    victoryDoneRef.current = true;
    turnLockRef.current = false;
    setOutcome('victory');
    setShowAttackAnimation(null);
    setIsPlayerTurn(false);

    audioManager.playSuccessFanfare();
    confetti({
      disableForReducedMotion: true,
      particleCount: 120,
      spread: 80,
      origin: { y: 0.5 },
      colors: ['#fbbf24', '#a855f7', '#38bdf8', '#f472b6']
    });

    // Le butin n'est verse qu'une fois : rejouer une entite deja vaincue
    // sert a s'entrainer, pas a farmer l'experience et les ames d'or.
    if (!defeatedEntity.defeated) {
      setCharacter(prev => ({
        ...prev,
        experience: prev.experience + defeatedEntity.rewards.xp,
        goldSouls: prev.goldSouls + (defeatedEntity.rewards.goldSouls || 0)
      }));
    }

    onVictory(defeatedEntity);
    schedule(handleClose, 3500);
  }, [onVictory, setCharacter, schedule, handleClose]);

  const enemyAttack = React.useCallback((entityToFight: AstralEntity, battleId: number) => {
    if (battleId !== battleIdRef.current || victoryDoneRef.current) return;

    setShowAttackAnimation('enemy');
    audioManager.playBubble();

    const damage = Math.max(1, Math.floor(entityToFight.attackPower - character.stats.sagesse / 4));

    schedule(() => {
      if (battleId !== battleIdRef.current || victoryDoneRef.current) return;
      const nextHp = Math.max(0, playerHpRef.current - damage);
      playerHpRef.current = nextHp;
      setPlayerHp(nextHp);
      setShowAttackAnimation(null);
      setBattleLog(prev => [
        ...prev,
        `💀 ${entityToFight.name} attaque ! Vous subissez ${damage} dégâts.`
      ]);

      if (nextHp === 0) {
        turnLockRef.current = false;
        setIsPlayerTurn(false);
        setOutcome('defeat');
        audioManager.playSpellCast();
        setBattleLog(prev => [...prev, '☠️ Vous avez été vaincu... La lumière s\'estompe.']);
        setCharacter(prev => ({ ...prev, health: 0 }));
      } else {
        turnLockRef.current = true;
        setIsPlayerTurn(true);
      }
    }, 600);
  }, [character.stats.sagesse, schedule, setCharacter]);

  const handlePlayerAttack = (spell: GrimoireSpell) => {
    if (!entity || outcome !== null || !turnLockRef.current) return;

    if (character.mana < spell.manaCost) {
      audioManager.playSpellCast();
      setBattleLog(prev => [...prev, `Pas assez d'éther pour lancer ${spell.name} !`]);
      return;
    }

    // Verrou synchrone : un double-clic ne peut pas empiler deux attaques.
    turnLockRef.current = false;
    setIsPlayerTurn(false);
    const battleId = battleIdRef.current;

    setCharacter(prev => ({ ...prev, mana: Math.max(0, prev.mana - spell.manaCost) }));
    setShowAttackAnimation('player');
    audioManager.playSpellCast();

    const isHeal = typeof spell.heal === 'number' && spell.heal > 0;
    const isDamage = !isHeal && typeof spell.damage === 'number' && spell.damage > 0;

    schedule(() => {
      if (battleId !== battleIdRef.current || victoryDoneRef.current) return;

      if (isHeal) {
        const healAmount = Math.floor((spell.heal || 0) + character.stats.magie / 2);
        const nextHp = Math.min(character.maxHealth, playerHpRef.current + healAmount);
        const restored = nextHp - playerHpRef.current;
        playerHpRef.current = nextHp;
        setPlayerHp(nextHp);
        setBattleLog(prev => [
          ...prev,
          `✨ ${spell.name} ! Vous récupérez ${restored} points de vitalité.`
        ]);
      } else if (isDamage) {
        let damage = (spell.damage || 0) + character.level * 2 + Math.floor(character.stats.magie / 2);
        let effectiveness: 'normale' | 'critique' | 'résistée' = 'normale';

        if (entity.weaknesses.includes(spell.elementalAffinity)) {
          damage = Math.floor(damage * 1.5);
          effectiveness = 'critique';
        } else if (entity.resistances.includes(spell.elementalAffinity)) {
          damage = Math.floor(damage * 0.6);
          effectiveness = 'résistée';
        }

        damage = Math.max(1, damage - Math.floor(entity.defensePower / 2));
        const nextHp = Math.max(0, entityHpRef.current - damage);
        entityHpRef.current = nextHp;
        setEntityHp(nextHp);

        setBattleLog(prev => [
          ...prev,
          `${effectiveness === 'critique' ? '⚡' : effectiveness === 'résistée' ? '🛡️' : '✨'} ${spell.name} ! ${effectiveness === 'critique' ? 'Coup critique ! ' : ''}Inflige ${damage} dégâts.`
        ]);

        if (nextHp === 0) {
          setBattleLog(prev => [...prev, `🏆 ${entity.name} se dissipe dans la lumière.`]);
          finishVictory(entity);
          return;
        }
      } else {
        setBattleLog(prev => [...prev, `✨ ${spell.name} ! ${spell.effect}`]);
      }

      setShowAttackAnimation(null);
      schedule(() => enemyAttack(entity, battleId), 1200);
    }, 600);
  };

  if (!isOpen || !entity) return null;

  const entityHpPercent = (entityHp / entity.maxHealth) * 100;
  const playerHpPercent = (playerHp / character.maxHealth) * 100;
  const playerMana = Math.max(0, character.mana);
  const canAct = outcome === null && isPlayerTurn;

  return (
    <div role="dialog" aria-modal="true" aria-label="Combat astral" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-5xl h-[90vh] flex flex-col rounded-3xl bg-gradient-to-br from-[#1a0d2e] via-[#0a0613] to-[#1a0613] border-2 border-rose-500/40 shadow-[0_0_120px_rgba(244,63,94,0.2)] overflow-hidden"
      >
        {/* Battle Header */}
        <div className="flex items-center justify-between px-6 py-3 bg-gradient-to-r from-rose-950 via-purple-950 to-slate-950 border-b border-rose-500/30">
          <div className="flex items-center space-x-3">
            <motion.div
              animate={{ rotate: [0, -5, 5, 0], scale: outcome ? 0.9 : 1 }}
              transition={{ duration: 0.5 }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-600 to-purple-700 flex items-center justify-center text-2xl shadow-xl border border-rose-300/50"
            >
              <Symbol icon={entity.icon} className="w-8 h-8" />
            </motion.div>
            <div>
              <h2 className="text-xl font-bold text-rose-100 font-serif tracking-wide">
                {entity.name}
              </h2>
              <p className="text-xs text-rose-300/80 font-sans italic">
                {entity.title} • Nature {entity.nature}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="min-w-11 min-h-11 p-2 text-rose-200/60 hover:text-rose-300 hover:bg-rose-950/40 transition rounded-xl"
          >
            <span className="sr-only">Fermer</span><X aria-hidden="true" className="w-6 h-6" />
          </button>
        </div>

        {/* Battle Arena */}
        <div className="flex-1 relative bg-[radial-gradient(circle_at_50%_50%,rgba(244,63,94,0.1),transparent_70%)] overflow-hidden flex flex-col">
          {/* Combatants */}
          <div className="flex items-center justify-between px-8 py-6">
            {/* Player */}
            <div className="flex flex-col items-center space-y-2">
              <motion.div
                animate={
                  showAttackAnimation === 'enemy'
                    ? { x: [0, 10, -10, 10, 0], scale: [1, 1.05, 1] }
                    : { y: [0, -5, 0] }
                }
                transition={{ duration: 0.5 }}
                className="w-24 h-24 rounded-2xl bg-gradient-to-br from-amber-600 to-orange-800 flex items-center justify-center text-5xl shadow-2xl shadow-amber-500/30 border-2 border-amber-300/60"
              >
                👤
              </motion.div>
              <div className="text-amber-300 font-bold font-serif text-sm">{character.name}</div>
              <div className="w-32 bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800 p-px">
                <motion.div
                  animate={{ width: `${playerHpPercent}%` }}
                  className="h-full bg-gradient-to-r from-rose-500 to-rose-400"
                />
              </div>
              <div className="text-[10px] text-slate-300">{Math.round(playerHp)}/{character.maxHealth}</div>
            </div>

            {/* VS */}
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-4xl font-black text-rose-500/40 font-serif"
            >
              VS
            </motion.div>

            {/* Enemy */}
            <div className="flex flex-col items-center space-y-2">
              <motion.div
                animate={
                  showAttackAnimation === 'player'
                    ? { x: [0, -15, 15, -15, 0], scale: [1, 0.9, 1], filter: ['brightness(1)', 'brightness(1.5)', 'brightness(1)'] }
                    : { y: [0, -8, 0] }
                }
                transition={{ duration: 0.6 }}
                className="w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-700 to-slate-900 flex items-center justify-center text-5xl shadow-2xl shadow-purple-500/30 border-2 border-purple-400/60"
              >
                <Symbol icon={entity.icon} className="w-16 h-16" />
              </motion.div>
              <div className="text-purple-300 font-bold font-serif text-sm">{entity.name}</div>
              <div className="w-32 bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800 p-px">
                <motion.div
                  animate={{ width: `${entityHpPercent}%` }}
                  className="h-full bg-gradient-to-r from-rose-700 via-purple-500 to-fuchsia-400"
                />
              </div>
              <div className="text-[10px] text-slate-300">{Math.round(entityHp)}/{entity.maxHealth}</div>
            </div>
          </div>

          {/* Status Effects Info */}
          <div className="flex justify-center space-x-4 px-8 py-2">
            <div className="text-[10px] flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-300 font-sans">Faiblesses : </span>
              <div className="flex space-x-1">
                {entity.weaknesses.map(w => (
                  <span key={w} className="w-5 h-5 flex items-center justify-center rounded bg-white/5">
                    {ELEMENTAL_ICONS[w]}
                  </span>
                ))}
              </div>
            </div>
            <div className="text-[10px] flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30">
              <Shield className="w-3 h-3 text-rose-400" />
              <span className="text-rose-300 font-sans">Résistances : </span>
              <div className="flex space-x-1">
                {entity.resistances.map(r => (
                  <span key={r} className="w-5 h-5 flex items-center justify-center rounded bg-white/5">
                    {ELEMENTAL_ICONS[r]}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Battle Log */}
          <div
            className="flex-1 mx-8 mb-4 rounded-xl bg-slate-950/60 border border-slate-800 p-3 overflow-y-auto max-h-24"
            aria-live="polite"
          >
            <div className="space-y-1 text-[11px] font-sans">
              <AnimatePresence>
                {battleLog.slice(-5).map((log, idx) => (
                  <motion.div
                    key={`${log}-${idx}`}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`${
                      log.includes('Coup critique') ? 'text-emerald-300 font-bold' :
                      log.includes('résistée') ? 'text-rose-300' :
                      log.includes('⚡') ? 'text-amber-300' :
                      'text-slate-300'
                    }`}
                  >
                    {log}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Spells / Action Bar */}
          {outcome === null && (
            <div className="px-6 pb-4">
              <div className="flex items-center justify-center space-x-2 flex-wrap gap-2">
                <span className="text-[10px] uppercase tracking-widest font-bold text-purple-300 mr-2">
                  {canAct ? 'À VOTRE TOUR :' : 'L\'entité prépare son attaque...'}
                </span>
                <button
                  type="button"
                  onClick={() => handlePlayerAttack(HEAL_ACTION)}
                  disabled={!canAct || playerMana < HEAL_ACTION.manaCost}
                  className={`flex items-center space-x-2 min-h-11 px-3 py-2 rounded-xl text-xs font-bold font-sans transition ${
                    !canAct || playerMana < HEAL_ACTION.manaCost
                      ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                      : 'bg-gradient-to-r from-emerald-700 to-teal-700 text-white hover:from-emerald-600 hover:to-teal-600 border border-emerald-400/40 shadow-md shadow-emerald-500/30'
                  }`}
                >
                  <Heart className="w-5 h-5 text-emerald-300" />
                  <span>Soigner</span>
                  <span className="text-[9px] opacity-70">({HEAL_ACTION.manaCost} éther)</span>
                </button>
                {character.knownSpells.filter(spell => spell.unlocked).map(spell => (
                  <button
                    key={spell.id}
                    type="button"
                    onClick={() => handlePlayerAttack(spell)}
                    disabled={!canAct || playerMana < spell.manaCost}
                    className={`flex items-center space-x-2 min-h-11 px-3 py-2 rounded-xl text-xs font-bold font-sans transition ${
                      !canAct || playerMana < spell.manaCost
                        ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                        : 'bg-gradient-to-r from-purple-700 to-indigo-700 text-white hover:from-purple-600 hover:to-indigo-600 border border-purple-400/40 shadow-md shadow-purple-500/30'
                    }`}
                  >
                    {ELEMENTAL_ICONS[spell.elementalAffinity]}
                    <span>{spell.name}</span>
                    <span className="text-[9px] opacity-70">({spell.manaCost} éther)</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {outcome !== null && (
            <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center">
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center px-6"
              >
                <div className="text-6xl mb-4">{outcome === 'victory' ? '🏆' : '💀'}</div>
                <h3 className={`text-3xl font-bold font-serif mb-2 ${outcome === 'victory' ? 'text-amber-300' : 'text-rose-300'}`}>
                  {outcome === 'victory' ? 'VICTOIRE !' : 'DÉFAITE...'}
                </h3>
                {outcome === 'victory' ? (
                  entity.defeated ? (
                    <p className="text-amber-200 font-sans">
                      Butin déjà récolté. Ce combat d'entraînement ne rapporte plus rien.
                    </p>
                  ) : (
                    <p className="text-emerald-300 font-sans">
                      +{entity.rewards.xp} expérience • +{entity.rewards.goldSouls || 0} âmes d'or
                    </p>
                  )
                ) : (
                  <p className="text-slate-300 font-sans max-w-md">
                    Vous avez été vaincu. Aucune récompense cette fois : reprenez votre souffle et retentez le combat.
                  </p>
                )}
                <div className="flex items-center justify-center gap-3 mt-6">
                  {outcome === 'defeat' && (
                    <button
                      type="button"
                      onClick={prepareBattle}
                      className="min-h-11 px-5 py-2 rounded-xl bg-gradient-to-r from-rose-700 to-purple-700 text-white font-sans font-bold text-sm hover:from-rose-600 hover:to-purple-600 shadow-lg shadow-rose-500/30 border border-rose-300/40"
                    >
                      Réessayer
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleClose}
                    className="min-h-11 px-5 py-2 rounded-xl bg-slate-900 text-slate-300 font-sans font-bold text-sm hover:bg-slate-800 border border-slate-700"
                  >
                    Fermer
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
