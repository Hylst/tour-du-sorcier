import React from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Plus, Info } from 'lucide-react';
import { INGREDIENTS, Ingredient } from '../data/fantasyData';
import { audioManager } from '../utils/audio';
import { Symbol } from './Symbol';

interface IngredientShelfModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddIngredient: (ingredient: Ingredient) => void;
  cauldronIngredients: Ingredient[];
  ingredientStock: Record<string, number>;
}

export const IngredientShelfModal: React.FC<IngredientShelfModalProps> = ({
  isOpen,
  onClose,
  onAddIngredient,
  cauldronIngredients,
  ingredientStock,
}) => {
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');

  if (!isOpen) return null;

  const filteredIngredients = selectedCategory === 'all'
    ? INGREDIENTS
    : INGREDIENTS.filter(i => i.category === selectedCategory);

  return (
    <div role="dialog" aria-modal="true" aria-label="Ingrédients" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border-2 border-purple-500/40 shadow-2xl overflow-hidden font-sans"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-950 border-b border-purple-500/30">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-400/30">
              <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-wide text-amber-200 font-serif">
                Étagère aux Ingrédients Magiques
              </h2>
              <p className="text-xs text-indigo-300">
                Sélectionnez les ingrédients à faire fondre dans le chaudron du maître.
              </p>
            </div>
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

        {/* Current Cauldron State Bar */}
        <div className="px-6 py-3 bg-indigo-950/80 border-b border-indigo-800/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="text-xs uppercase font-bold tracking-wider text-indigo-300">
              Dans le Chaudron ({cauldronIngredients.length}/3) :
            </span>
            <div className="flex items-center space-x-2">
              {cauldronIngredients.length === 0 ? (
                <span className="text-sm font-medium text-slate-500 italic">Vide... Prêt pour la décoction</span>
              ) : (
                cauldronIngredients.map((ing, idx) => (
                  <div
                    key={`${ing.id}-${idx}`}
                    className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-indigo-900/60 border border-indigo-700 text-xs text-amber-200 font-medium"
                  >
                    <Symbol icon={ing.icon} className="w-4 h-4" />
                    <span>{ing.name}</span>
                  </div>
                ))
              )}
            </div>
          </div>
          
          {cauldronIngredients.length === 3 && (
            <span className="text-xs font-bold text-amber-300 animate-pulse flex items-center space-x-1">
              <span>⚗️ Capacité maximale atteinte</span>
            </span>
          )}
        </div>

        {/* Category Filters */}
        <div className="flex px-6 py-3 bg-slate-900/80 border-b border-slate-800 space-x-2 overflow-x-auto scrollbar-none">
          {[
            { id: 'all', label: 'Tous les artéfacts' },
            { id: 'astral', label: '✨ Astral' },
            { id: 'creature', label: '🪶 Créatures' },
            { id: 'botanical', label: '🌿 Botanique' },
            { id: 'mineral', label: '💎 Minéraux' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                audioManager.playPageTurn();
              }}
              className={`min-h-11 px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-wide transition-all whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Ingredients Grid */}
        <div className="flex-1 p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/60">
          {filteredIngredients.map((ingredient) => {
            const isFull = cauldronIngredients.length >= 3;
            const ritualStock = ingredientStock[ingredient.id] ?? 0;
            return (
              <motion.div
                key={ingredient.id}
                whileHover={{ scale: 1.02 }}
                className="flex items-start justify-between p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950/50 border border-indigo-900/50 hover:border-purple-500/50 transition-all shadow-lg group relative"
              >
                <div className="flex items-start space-x-4">
                  <div
                    className="flex items-center justify-center w-14 h-14 rounded-2xl text-3xl shadow-inner flex-shrink-0"
                    style={{ background: `radial-gradient(circle, ${ingredient.color}33, ${ingredient.color}11)` }}
                  >
                    <Symbol icon={ingredient.icon} className="w-10 h-10" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-100 font-serif group-hover:text-amber-300 transition">
                        {ingredient.name}
                      </h3>
                      <span
                        className={`text-[10px] font-sans font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                          ritualStock > 1
                            ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/40'
                            : ritualStock === 1
                            ? 'text-amber-300 bg-amber-500/10 border-amber-500/40'
                            : 'text-rose-300 bg-rose-500/10 border-rose-500/40'
                        }`}
                        title="Reserve disponible pour les rituels du sanctuaire"
                      >
                        Rituels : {ritualStock}
                      </span>
                    </div>
                    <p className="text-xs text-indigo-300/80 mt-1 leading-relaxed">
                      {ingredient.description}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onAddIngredient(ingredient);
                  }}
                  disabled={isFull}
                  className={`flex items-center space-x-1 min-h-11 px-3 py-2 rounded-xl text-xs font-bold transition-all ml-4 flex-shrink-0 ${
                    isFull
                      ? 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700/50'
                      : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md shadow-purple-600/30 border border-purple-400/40 hover:scale-105 active:scale-95'
                  }`}
                  title={isFull ? "Chaudron plein (3/3)" : "Ajouter cet ingrédient au chaudron"}
                >
                  <Plus className="w-4 h-4" />
                  <span>Jeter</span>
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="px-6 py-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <Info className="w-4 h-4 text-purple-400" />
            <span>Astuce : combinez 3 ingrédients pour préparer une potion. Le compteur « Rituels » indique la réserve rare consommée au sanctuaire.</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};