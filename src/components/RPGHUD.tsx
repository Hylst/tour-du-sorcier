import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Heart, Droplets, Star, Coins, Package, Wand2, User } from 'lucide-react';
import { Character } from '../data/rpgSystem';
import { audioManager } from '../utils/audio';
import { Symbol } from './Symbol';

interface RPGHUDProps {
  character: Character;
  onOpenInventory: () => void;
  onOpenSpells: () => void;
  onOpenStats: () => void;
}

export const RPGHUD: React.FC<RPGHUDProps> = ({
  character,
  onOpenInventory,
  onOpenSpells,
  onOpenStats,
}) => {
  const manaPercent = (character.mana / character.maxMana) * 100;
  const hpPercent = (character.health / character.maxHealth) * 100;
  const expPercent = (character.experience / character.experienceToNextLevel) * 100;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 p-2 md:p-4 pointer-events-none">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-2 md:gap-4 max-w-[1600px] mx-auto">
        {/* Desktop character panel */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="hidden md:flex flex-1 max-w-md bg-slate-950/85 backdrop-blur-md rounded-2xl border border-indigo-700/40 shadow-2xl p-4 pointer-events-auto flex-col"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 via-yellow-600 to-amber-700 flex items-center justify-center text-2xl shadow-lg shadow-amber-500/30 border border-amber-300/50">
                👤
              </div>
              <div>
                <p className="font-serif font-bold text-amber-300 text-base tracking-wide leading-tight">
                  {character.name}
                </p>
                <p className="text-[10px] uppercase tracking-widest text-indigo-400 font-sans font-semibold">
                  {character.title}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-gradient-to-r from-purple-900/80 to-indigo-900/80 rounded-lg border border-purple-500/40">
              <Star className="w-3.5 h-3.5 text-yellow-400" />
              <span className="text-yellow-300 font-bold text-sm font-sans">{character.level}</span>
            </div>
          </div>

          <div className="space-y-1 mb-2.5">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
              <span className="text-rose-400 flex items-center space-x-1">
                <Heart className="w-3 h-3" />
                <span>Vitalité</span>
              </span>
              <span className="text-slate-300 font-sans">
                {character.health} / {character.maxHealth}
              </span>
            </div>
            <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-px">
              <motion.div
                animate={{ width: `${hpPercent}%` }}
                transition={{ duration: 0.5 }}
                className="h-full bg-gradient-to-r from-rose-700 via-rose-500 to-rose-400 rounded-full shadow-[0_0_10px_rgba(251,113,133,0.5)]"
              />
            </div>
          </div>

          <div className="space-y-1 mb-2.5">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
              <span className="text-sky-400 flex items-center space-x-1">
                <Droplets className="w-3 h-3" />
                <span>Éther Astral</span>
              </span>
              <span className="text-slate-300 font-sans">
                {character.mana} / {character.maxMana}
              </span>
            </div>
            <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-px">
              <motion.div
                animate={{ width: `${manaPercent}%` }}
                transition={{ duration: 0.5 }}
                className="h-full bg-gradient-to-r from-blue-700 via-sky-500 to-cyan-400 rounded-full shadow-[0_0_10px_rgba(56,189,248,0.5)]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
              <span className="text-purple-400 flex items-center space-x-1">
                <Sparkles className="w-3 h-3" />
                <span>Poussière d'Expérience</span>
              </span>
              <span className="text-slate-300 font-sans">
                {character.experience} / {character.experienceToNextLevel}
              </span>
            </div>
            <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-px">
              <motion.div
                animate={{ width: `${expPercent}%` }}
                transition={{ duration: 0.5 }}
                className="h-full bg-gradient-to-r from-purple-700 via-purple-500 to-fuchsia-400 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"
              />
            </div>
          </div>
        </motion.div>

        {/* Mobile compact strip : masque pour laisser la scene respirer */}
        <div className="hidden items-center justify-between gap-2 bg-slate-950/90 backdrop-blur-md rounded-xl border border-indigo-700/40 px-3 py-2 shadow-xl pointer-events-auto">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg" aria-hidden="true">👤</span>
            <div className="min-w-0">
              <div className="text-amber-300 font-serif text-sm font-bold truncate">{character.name}</div>
              <div className="text-[9px] uppercase tracking-wider text-indigo-300 truncate">{character.title}</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] whitespace-nowrap">
            <span className="text-rose-300">❤ {character.health}</span>
            <span className="text-sky-300">✦ {character.mana}</span>
            <span className="text-yellow-300">Niv. {character.level}</span>
          </div>
        </div>

        {/* Active buffs, desktop only */}
        {character.activeBuffs.length > 0 && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="hidden md:flex flex-col items-center space-y-2 pointer-events-auto"
          >
            {character.activeBuffs.slice(0, 3).map((buff) => (
              <motion.div
                key={buff.id}
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex items-center space-x-2 px-3 py-1.5 bg-slate-950/80 rounded-xl border border-emerald-500/40 shadow-lg"
                title={`${buff.name} - ${buff.description}`}
              >
                <Symbol icon={buff.icon} className="w-5 h-5" />
                <div>
                  <div className="text-xs font-bold text-emerald-300 font-serif">{buff.name}</div>
                  <div className="text-[10px] text-emerald-500/80 font-sans">
                    {Math.ceil(buff.remainingTime)}s restantes
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Quick actions */}
        <motion.div
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-wrap md:flex-col items-center md:items-end justify-center md:justify-start gap-2 pointer-events-auto w-full md:w-auto"
        >
          <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-amber-900/80 to-yellow-900/80 rounded-xl border border-amber-500/40 shadow-lg">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="text-amber-200 font-bold text-sm font-sans">{character.goldSouls}</span>
            <span className="text-[10px] uppercase text-amber-500/80 font-bold tracking-wider">Âmes</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                audioManager.playPageTurn();
                onOpenStats();
              }}
              aria-label="Ouvrir les caractéristiques : Stats"
              className="group flex items-center space-x-1.5 sm:space-x-2 min-h-11 px-2.5 sm:px-3 py-2 bg-slate-950/85 hover:bg-slate-900/90 rounded-xl border border-slate-700 hover:border-amber-500/50 transition shadow-lg"
              title="Caractéristiques & Essence"
            >
              <User className="w-4 h-4 text-amber-400 group-hover:scale-110 transition" />
              <span className="text-xs font-bold text-amber-200 font-sans">Stats</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioManager.playPageTurn();
                onOpenSpells();
              }}
              aria-label="Ouvrir le grimoire des sorts"
              className="group flex items-center space-x-1.5 sm:space-x-2 min-h-11 px-2.5 sm:px-3 py-2 bg-slate-950/85 hover:bg-slate-900/90 rounded-xl border border-slate-700 hover:border-sky-500/50 transition shadow-lg"
              title="Grimoire des Incantations"
            >
              <Wand2 className="w-4 h-4 text-sky-400 group-hover:scale-110 transition" />
              <span className="text-xs font-bold text-sky-200 font-sans">Sorts</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioManager.playPageTurn();
                onOpenInventory();
              }}
              aria-label="Ouvrir l'inventaire"
              className="group flex items-center space-x-1.5 sm:space-x-2 min-h-11 px-2.5 sm:px-3 py-2 bg-slate-950/85 hover:bg-slate-900/90 rounded-xl border border-slate-700 hover:border-purple-500/50 transition shadow-lg"
              title="Inventaire & Équipement"
            >
              <Package className="w-4 h-4 text-purple-400 group-hover:scale-110 transition" />
              <span className="text-xs font-bold text-purple-200 font-sans">Inventaire</span>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
