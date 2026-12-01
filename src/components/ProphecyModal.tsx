import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Eye } from 'lucide-react';
import { audioManager } from '../utils/audio';

interface ProphecyModalProps {
  isOpen: boolean;
  onClose: () => void;
  prophecyText: string;
}

export const ProphecyModal: React.FC<ProphecyModalProps> = ({
  isOpen,
  onClose,
  prophecyText,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div role="dialog" aria-modal="true" aria-label="Voyance" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-lg font-serif">
        <motion.div
          initial={{ scale: 0.5, opacity: 0, rotate: -5 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ scale: 0.5, opacity: 0, rotate: 5 }}
          transition={{ duration: 0.6, type: 'spring', damping: 20 }}
          className="relative w-full max-w-xl p-8 md:p-12 text-center rounded-3xl bg-gradient-to-b from-[#1b2a4a] via-[#101b3b] to-[#0a0f24] border-2 border-sky-400/50 shadow-[0_0_100px_rgba(56,189,248,0.4)] overflow-hidden"
        >
          {/* Ethereal animated glow lights behind text */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-sky-500/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl pointer-events-none animate-ping duration-1000" />

          {/* Magical Header Icon */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="mx-auto w-20 h-20 rounded-full bg-gradient-to-tr from-sky-400 via-indigo-500 to-purple-500 p-0.5 shadow-xl shadow-sky-500/50 mb-8"
          >
            <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
              <Eye className="w-10 h-10 text-sky-300 animate-pulse" />
            </div>
          </motion.div>

          <span className="text-xs font-bold uppercase tracking-widest text-sky-400 font-sans">
            La Boule de Cristal a parlé
          </span>

          <h3 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-wide mt-2 mb-8 leading-relaxed">
            « {prophecyText} »
          </h3>

          <div className="flex items-center justify-center space-x-2 text-amber-300/90 text-sm mb-8 font-sans">
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>Gardez cette prophétie dans votre cœur</span>
          </div>

          <button
            onClick={() => {
              audioManager.playSpellCast();
              onClose();
            }}
            className="relative px-8 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-sans font-bold text-sm tracking-wider shadow-lg shadow-sky-500/40 hover:scale-105 active:scale-95 transition-all overflow-hidden group"
          >
            <span className="absolute inset-0 w-full h-full bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            Remercier la Sphère
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};