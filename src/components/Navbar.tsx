import React from 'react';
import { Volume2, VolumeX, BookOpen, Scroll, Award, Wand2, Swords, Crown, Star, Flame, Bird, Eye } from 'lucide-react';
import { audioManager } from '../utils/audio';
import { Symbol } from './Symbol';

interface NavbarProps {
  onOpenBooks: () => void;
  onOpenIngredients: () => void;
  onOpenQuests: () => void;
  isWandActive: boolean;
  onToggleWand: () => void;
  activePotionName: string | null;
  onResetPotion: () => void;
  isMusicPlaying: boolean;
  setIsMusicPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  onOpenEntities: () => void;
  onOpenTarot: () => void;
  onOpenTalents: () => void;
  onOpenRituals: () => void;
  onToggleFamiliar: () => void;
  isFamiliarActive: boolean;
  familiarName: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenBooks,
  onOpenIngredients,
  onOpenQuests,
  isWandActive,
  onToggleWand,
  activePotionName,
  onResetPotion,
  isMusicPlaying,
  setIsMusicPlaying,
  onOpenEntities,
  onOpenTarot,
  onOpenTalents,
  onOpenRituals,
  onToggleFamiliar,
  isFamiliarActive,
  familiarName,
}) => {
  const [isMuted, setIsMuted] = React.useState(audioManager.getMuted());

  const handleToggleAudio = () => {
    if (isMusicPlaying && !isMuted) {
      audioManager.setMuted(true);
      audioManager.stopAmbientMusic();
      setIsMuted(true);
      setIsMusicPlaying(false);
    } else {
      audioManager.setMuted(false);
      audioManager.startAmbientMusic();
      setIsMuted(false);
      setIsMusicPlaying(true);
    }
  };

  const iconButton = 'flex items-center justify-center w-11 h-11 rounded-xl transition-all shadow-md';

  return (
    <header className="absolute top-0 left-0 right-0 z-40 flex flex-wrap items-center justify-between gap-2 px-3 md:px-6 py-2 md:py-4 bg-slate-950/85 backdrop-blur-md border-b border-indigo-900/50 shadow-2xl">
      <div className="flex items-center space-x-2 md:space-x-4 min-w-0">
        <div className="flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-indigo-600 via-purple-700 to-fuchsia-800 shadow-lg shadow-purple-500/30 border border-purple-400/40">
          <Crown className="w-5 h-5 md:w-6 md:h-6 text-amber-300 animate-pulse" />
        </div>
        <div className="min-w-0">
          <h1 className="text-lg md:text-2xl font-extrabold tracking-wider bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent font-serif drop-shadow-md">
            La Tour du Sorcier
          </h1>
          <p className="text-[9px] md:text-xs font-medium text-indigo-300/90 font-sans tracking-wide">
            Créateur : <span className="text-amber-300 font-semibold">Geoffroy Streit (Hylst)</span> ✦ IA
          </p>
          <p className="text-[8px] md:text-[9px] font-medium text-indigo-400/70 font-sans tracking-wide">
            Graphismes et audio générés par IA
          </p>
        </div>
      </div>

      {activePotionName && (
        <div className="order-last w-full max-w-full sm:order-none sm:w-auto flex items-center justify-center space-x-2 sm:space-x-3 px-3 sm:px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-900/60 to-indigo-900/60 border border-purple-400/40 shadow-lg">
          <span className="text-xs sm:text-sm font-serif text-amber-300 font-semibold tracking-wide truncate min-w-0">
            <Symbol icon="⚗️" className="inline-block w-4 h-4 align-[-2px]" /> Aura : {activePotionName}
          </span>
          <button
            type="button"
            onClick={onResetPotion}
            className="shrink-0 min-h-11 text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500/40 transition border border-rose-500/30 font-sans"
          >
            Dissiper
          </button>
        </div>
      )}

      <div className="flex items-center gap-1.5 flex-wrap justify-center md:justify-end">
        <button
          type="button"
          onClick={() => {
            onToggleWand();
            audioManager.playWandSparkle();
          }}
          aria-label={isWandActive ? 'Ranger la baguette magique' : 'Équiper la baguette magique'}
          aria-pressed={isWandActive}
          className={`${iconButton} ${
            isWandActive
              ? 'bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 shadow-amber-500/50 ring-2 ring-amber-300'
              : 'bg-indigo-950/60 text-indigo-200 hover:bg-indigo-900/80 border border-indigo-700/50'
          }`}
          title="Baguette Magique"
        >
          <Wand2 className={`w-5 h-5 ${isWandActive ? 'animate-spin' : ''}`} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleFamiliar}
          aria-label={`${isFamiliarActive ? 'Renvoyer' : 'Appeler'} le familier ${familiarName}`}
          aria-pressed={isFamiliarActive}
          className={`${iconButton} ${
            isFamiliarActive
              ? 'bg-gradient-to-r from-amber-700 to-orange-700 text-white shadow-amber-500/50 ring-2 ring-amber-300'
              : 'bg-indigo-950/60 text-indigo-200 hover:bg-indigo-900/80 border border-indigo-700/50'
          }`}
          title={`Familier : ${familiarName}`}
        >
          <Bird className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenEntities();
            audioManager.playWandSparkle();
          }}
          aria-label="Ouvrir le bestiaire céleste"
          className={`${iconButton} bg-gradient-to-r from-rose-900/60 to-purple-900/60 text-rose-200 hover:from-rose-800/80 hover:to-purple-800/80 hover:text-amber-200 border border-rose-500/40`}
          title="Bestiaire Céleste"
        >
          <Swords className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenTarot();
            audioManager.playWandSparkle();
          }}
          aria-label="Ouvrir le tirage des arcanes"
          className={`${iconButton} bg-gradient-to-r from-purple-900/60 to-fuchsia-900/60 text-purple-200 hover:from-purple-800/80 hover:to-fuchsia-800/80 hover:text-amber-200 border border-purple-500/40`}
          title="Tirage des Arcanes"
        >
          <Eye className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenTalents();
            audioManager.playWandSparkle();
          }}
          aria-label="Ouvrir l'arbre des talents"
          className={`${iconButton} bg-gradient-to-r from-amber-900/60 to-yellow-900/60 text-amber-200 hover:from-amber-800/80 hover:to-yellow-800/80 hover:text-amber-100 border border-amber-500/40`}
          title="Arbre des Talents"
        >
          <Star className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenRituals();
            audioManager.playWandSparkle();
          }}
          aria-label="Ouvrir le sanctuaire des rituels"
          className={`${iconButton} bg-gradient-to-r from-fuchsia-900/60 to-purple-900/60 text-fuchsia-200 hover:from-fuchsia-800/80 hover:to-purple-800/80 hover:text-amber-200 border border-fuchsia-500/40`}
          title="Sanctuaire des Rituels"
        >
          <Flame className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenQuests();
            audioManager.playPageTurn();
          }}
          aria-label="Ouvrir les quêtes"
          className={`${iconButton} bg-indigo-950/60 hover:bg-indigo-900/80 text-indigo-200 hover:text-amber-300 border border-indigo-700/50`}
          title="Quêtes"
        >
          <Award className="w-5 h-5 text-emerald-400" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenIngredients();
            audioManager.playPageTurn();
          }}
          aria-label="Ouvrir les ingrédients"
          className={`${iconButton} hidden sm:flex bg-indigo-950/60 hover:bg-indigo-900/80 text-indigo-200 hover:text-amber-300 border border-indigo-700/50`}
          title="Ingrédients"
        >
          <Scroll className="w-5 h-5 text-purple-400" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenBooks();
            audioManager.playPageTurn();
          }}
          aria-label="Ouvrir les grimoires"
          className={`${iconButton} hidden md:flex bg-indigo-950/60 hover:bg-indigo-900/80 text-indigo-200 hover:text-amber-300 border border-indigo-700/50`}
          title="Grimoires"
        >
          <BookOpen className="w-5 h-5 text-amber-400" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleToggleAudio}
          aria-label={!isMuted && isMusicPlaying ? 'Couper la musique et les effets' : 'Activer la musique et les effets'}
          aria-pressed={!isMuted && isMusicPlaying}
          className={`${iconButton} border ${
            !isMuted && isMusicPlaying
              ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500/50 shadow-emerald-500/30'
              : 'bg-rose-950/50 text-rose-300 border-rose-800/50'
          }`}
          title={!isMuted && isMusicPlaying ? 'Couper la musique & SFX' : 'Activer la musique mystique & SFX'}
        >
          {!isMuted && isMusicPlaying ? <Volume2 className="w-5 h-5 animate-pulse" aria-hidden="true" /> : <VolumeX className="w-5 h-5" aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
};
