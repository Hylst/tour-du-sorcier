import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Sparkles, BookOpen } from 'lucide-react';
import { SPELL_BOOKS, SpellBookInfo } from '../data/fantasyData';
import { audioManager } from '../utils/audio';

interface SpellBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedBookId?: string | null;
}

export const SpellBookModal: React.FC<SpellBookModalProps> = ({
  isOpen,
  onClose,
  selectedBookId,
}) => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);

  // If selectedBookId is passed, jump to it
  React.useEffect(() => {
    if (selectedBookId) {
      const idx = SPELL_BOOKS.findIndex((b) => b.id === selectedBookId);
      if (idx !== -1) {
        setActiveTab(idx);
        setActivePageIndex(0);
      }
    }
  }, [selectedBookId]);

  if (!isOpen) return null;

  const currentBook: SpellBookInfo = SPELL_BOOKS[activeTab] || SPELL_BOOKS[0];
  const currentPage = currentBook.pages[activePageIndex] || currentBook.pages[0];

  const handleNextPage = () => {
    if (activePageIndex < currentBook.pages.length - 1) {
      setActivePageIndex(activePageIndex + 1);
      audioManager.playPageTurn();
    }
  };

  const handlePrevPage = () => {
    if (activePageIndex > 0) {
      setActivePageIndex(activePageIndex - 1);
      audioManager.playPageTurn();
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Grimoires" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-[#1e132b] border-2 border-amber-500/40 shadow-2xl overflow-hidden font-serif"
      >
        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between px-6 py-4 bg-gradient-to-r from-purple-950 via-indigo-950 to-slate-950 border-b border-amber-500/30">
          <div className="flex items-center space-x-3">
            <BookOpen className="w-6 h-6 text-amber-400 animate-pulse" />
            <h2 className="text-xl font-bold tracking-wide text-amber-200">
              Bibliothèque des Grimoires Flottants
            </h2>
          </div>
          <button
            onClick={() => {
              audioManager.playPageTurn();
              onClose();
            }}
            className="min-w-11 min-h-11 p-2 text-indigo-300 hover:text-amber-300 transition rounded-xl hover:bg-indigo-900/50"
          >
            <span className="sr-only">Fermer</span><X aria-hidden="true" className="w-6 h-6" />
          </button>
        </div>

        {/* Book Selector Tabs */}
        <div className="flex shrink-0 overflow-x-auto border-b border-indigo-900/60 bg-indigo-950/40 p-2 space-x-2 scrollbar-none">
          {SPELL_BOOKS.map((book, idx) => (
            <button
              key={book.id}
              onClick={() => {
                setActiveTab(idx);
                setActivePageIndex(0);
                audioManager.playPageTurn();
              }}
              className={`flex min-h-11 shrink-0 items-center space-x-2 px-4 py-2.5 rounded-2xl text-sm font-medium tracking-wide transition-all whitespace-nowrap ${
                activeTab === idx
                  ? 'bg-gradient-to-r from-purple-800 to-indigo-800 text-amber-200 shadow-lg shadow-purple-900/50 border border-amber-400/40 font-bold scale-105'
                  : 'text-indigo-300 hover:text-amber-200 hover:bg-indigo-900/40'
              }`}
            >
              <span className="text-lg">{book.coverSymbol}</span>
              <span>{book.title}</span>
            </button>
          ))}
        </div>

        {/* Book Content Area (Parchment style) */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Contenu du grimoire"
          className="flex-1 p-6 md:p-10 bg-[#f4e4c1] text-[#3e2723] overflow-y-auto relative shadow-[inset_0_0_60px_rgba(141,110,99,0.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-700"
        >
          {/* Decorative Corner Filigree */}
          <div className="absolute top-4 left-4 text-2xl text-amber-900/30 select-none">❧</div>
          <div className="absolute top-4 right-4 text-2xl text-amber-900/30 select-none">❧</div>
          <div className="absolute bottom-4 left-4 text-2xl text-amber-900/30 select-none">❧</div>
          <div className="absolute bottom-4 right-4 text-2xl text-amber-900/30 select-none">❧</div>

          <div className="max-w-2xl mx-auto py-2">
            {/* Book Subtitle */}
            <div className="text-center mb-8 border-b-2 border-amber-900/20 pb-4">
              <span className="text-xs tracking-widest uppercase font-bold text-amber-900/70 font-sans">
                {currentBook.subtitle}
              </span>
              <h3 className="text-3xl font-extrabold tracking-wide text-[#2e1810] mt-1">
                {currentPage.heading}
              </h3>
            </div>

            {/* Page Body Text */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activePageIndex}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6 text-lg leading-relaxed first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:text-amber-900 first-letter:font-serif"
              >
                <p>{currentPage.text}</p>
                
                {currentPage.hint && (
                  <div className="mt-8 p-4 rounded-2xl bg-amber-900/10 border border-amber-900/20 flex items-start space-x-3 shadow-sm font-sans">
                    <Sparkles className="w-5 h-5 text-amber-800 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-950">
                        Formule Alchimique Secrète
                      </h4>
                      <p className="text-sm font-medium text-amber-900 mt-0.5">
                        {currentPage.hint}
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Modal Footer & Page Navigation */}
        <div className="flex items-center justify-between px-8 py-4 bg-[#e8d4a8] border-t border-amber-900/20 text-amber-950 font-sans">
          <button
            onClick={handlePrevPage}
            disabled={activePageIndex === 0}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-sm transition-all ${
              activePageIndex === 0
                ? 'opacity-30 cursor-not-allowed'
                : 'bg-amber-900 text-amber-100 hover:bg-amber-800 shadow-md hover:scale-105'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Page Précédente</span>
          </button>

          <span className="text-sm font-bold font-serif tracking-widest text-amber-900/80">
            Page {activePageIndex + 1} sur {currentBook.pages.length}
          </span>

          <button
            onClick={handleNextPage}
            disabled={activePageIndex === currentBook.pages.length - 1}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-sm transition-all ${
              activePageIndex === currentBook.pages.length - 1
                ? 'opacity-30 cursor-not-allowed'
                : 'bg-amber-900 text-amber-100 hover:bg-amber-800 shadow-md hover:scale-105'
            }`}
          >
            <span>Page Suivante</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};