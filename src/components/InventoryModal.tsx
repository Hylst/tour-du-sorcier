import React from 'react';
import { motion } from 'framer-motion';
import { X, Package, Gem, Shield, Coins, Layers } from 'lucide-react';
import { Artifact, Character, EquipmentSlot } from '../data/rpgSystem';
import { audioManager } from '../utils/audio';
import { Symbol } from './Symbol';

interface InventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  character: Character;
  setCharacter: React.Dispatch<React.SetStateAction<Character>>;
}

const RARITY_COLORS: Record<string, { border: string; text: string; glow: string; bg: string }> = {
  'commun': { border: 'border-slate-500/40', text: 'text-slate-300', glow: 'shadow-slate-500/20', bg: 'from-slate-900 to-slate-950' },
  'rare': { border: 'border-sky-500/50', text: 'text-sky-300', glow: 'shadow-sky-500/30', bg: 'from-sky-950/50 to-blue-950' },
  'épique': { border: 'border-purple-500/60', text: 'text-purple-300', glow: 'shadow-purple-500/40', bg: 'from-purple-950/50 to-indigo-950' },
  'légendaire': { border: 'border-amber-500/60', text: 'text-amber-300', glow: 'shadow-amber-500/50', bg: 'from-amber-950/40 to-yellow-950' },
  'mythique': { border: 'border-fuchsia-500/70', text: 'text-fuchsia-300', glow: 'shadow-fuchsia-500/60', bg: 'from-fuchsia-950/50 to-purple-950' },
  'divin': { border: 'border-yellow-300/80', text: 'text-yellow-200', glow: 'shadow-yellow-300/70', bg: 'from-yellow-900/50 to-amber-900/40' }
};

const SLOT_INFO: Record<EquipmentSlot, { label: string; icon: string; description: string }> = {
  ring: { label: 'Anneau', icon: '💍', description: 'Canalise la puissance arcanique' },
  amulet: { label: 'Amulette', icon: '📿', description: 'Renforce la protection spirituelle' },
  cloak: { label: 'Cape', icon: '🧥', description: 'Vêtement des maîtres sorciers' },
  tome: { label: 'Tome', icon: '📖', description: 'Source de sagesse ancestrale' }
};

export const InventoryModal: React.FC<InventoryModalProps> = ({
  isOpen,
  onClose,
  character,
  setCharacter,
}) => {
  const [activeTab, setActiveTab] = React.useState<'equipment' | 'inventory' | 'relics'>('equipment');

  if (!isOpen) return null;

  const handleEquip = (artifact: Artifact) => {
    if (artifact.slot === 'consumable') {
      // Use consumable
      audioManager.playSpellCast();
      setCharacter(prev => {
        const updatedInventory = prev.inventory.filter(a => a.id !== artifact.id);
        let mana = prev.mana;
        let health = prev.health;
        if (artifact.id === 'potion_mana') {
          mana = Math.min(prev.maxMana, prev.mana + 30);
        }
        if (artifact.id === 'potion_health') {
          health = Math.min(prev.maxHealth, prev.health + 35);
        }
        return { ...prev, inventory: updatedInventory, mana, health };
      });
      return;
    }

    if (!['ring', 'amulet', 'cloak', 'tome'].includes(artifact.slot)) return;

    audioManager.playSpellCast();
    setCharacter(prev => {
      const slot = artifact.slot as EquipmentSlot;
      const currentlyEquipped = prev.equipped[slot];
      let inventory = [...prev.inventory];
      let equipped = { ...prev.equipped };

      // Swap items
      if (currentlyEquipped) {
        inventory = inventory.map(a => a.id === currentlyEquipped.id ? artifact : a);
      } else {
        inventory = inventory.filter(a => a.id !== artifact.id);
      }

      // Mark discovered
      const updatedArtifact = { ...artifact, discovered: true };
      equipped[slot] = updatedArtifact;

      return { ...prev, inventory, equipped };
    });
  };

  const handleUnequip = (slot: EquipmentSlot) => {
    const artifact = character.equipped[slot];
    if (!artifact) return;

    audioManager.playSpellCast();
    setCharacter(prev => {
      const equipped = { ...prev.equipped, [slot]: null };
      const inventory = [...prev.inventory, artifact];
      return { ...prev, equipped, inventory };
    });
  };

  const artifactsBySlot: Record<string, Artifact[]> = {
    ring: character.inventory.filter(a => a.slot === 'ring'),
    amulet: character.inventory.filter(a => a.slot === 'amulet'),
    cloak: character.inventory.filter(a => a.slot === 'cloak'),
    tome: character.inventory.filter(a => a.slot === 'tome'),
    consumable: character.inventory.filter(a => a.slot === 'consumable'),
    relic: character.inventory.filter(a => a.slot === 'relic'),
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Inventaire arcanique" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-3xl bg-[#0a0613] border-2 border-amber-500/40 shadow-[0_0_100px_rgba(251,191,36,0.15)] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-amber-950 via-orange-950 to-purple-950 border-b border-amber-500/30">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center text-2xl shadow-xl shadow-amber-500/40 border border-amber-300/50">
              🎒
            </div>
            <div>
              <h2 className="text-2xl font-bold text-amber-200 font-serif tracking-wide">
                Inventaire Arcanique
              </h2>
              <p className="text-xs text-indigo-300/80 font-sans">
                Gérez vos artéfacts, reliques et onguents mystiques
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              audioManager.playPageTurn();
              onClose();
            }}
            className="min-w-11 min-h-11 p-2 text-amber-200/60 hover:text-amber-300 hover:bg-amber-950/40 transition rounded-xl"
          >
            <span className="sr-only">Fermer</span><X aria-hidden="true" className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex px-6 py-3 bg-slate-950/60 border-b border-slate-800 space-x-2">
          {([
            { id: 'equipment', label: 'Équipement', icon: <Shield className="w-4 h-4" /> },
            { id: 'inventory', label: 'Sac à dos', icon: <Package className="w-4 h-4" /> },
            { id: 'relics', label: 'Reliques', icon: <Gem className="w-4 h-4" /> }
          ] as const).map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                audioManager.playPageTurn();
              }}
              className={`flex items-center space-x-1.5 px-3 sm:px-4 py-2 min-h-11 rounded-xl text-xs sm:text-sm font-bold font-sans whitespace-nowrap transition ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-amber-700 to-yellow-700 text-slate-950 shadow-lg shadow-amber-600/40'
                  : 'bg-slate-900/60 text-slate-400 hover:text-amber-200 hover:bg-slate-800/60'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Contenu de l'inventaire"
          className="flex-1 overflow-y-auto p-6 bg-gradient-to-br from-[#0a0613] to-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-300"
        >
          {activeTab === 'equipment' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(SLOT_INFO) as EquipmentSlot[]).map(slot => {
                const equipped = character.equipped[slot];
                const info = SLOT_INFO[slot];
                const rarity = equipped ? RARITY_COLORS[equipped.rarity] : null;

                return (
                  <div
                    key={slot}
                    className={`p-4 rounded-2xl border-2 ${equipped ? rarity!.border : 'border-slate-700/50'} bg-gradient-to-br ${equipped ? rarity!.bg : 'from-slate-900 to-slate-950'} ${rarity?.glow || ''} transition shadow-xl`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-3xl bg-slate-900/50 border ${equipped ? rarity!.border : 'border-slate-700'}`}>
                          <Symbol icon={info.icon} className="w-8 h-8" />
                        </div>
                        <div>
                          <h3 className="text-xs uppercase tracking-widest text-slate-400 font-sans font-bold">
                            {info.label}
                          </h3>
                          <p className="text-xs text-slate-500 font-sans italic">
                            {info.description}
                          </p>
                        </div>
                      </div>
                      {equipped && (
                        <button
                          onClick={() => handleUnequip(slot)}
                          className="text-[10px] px-2 py-1 bg-slate-900/80 text-slate-400 hover:text-rose-300 rounded-lg border border-slate-700/50"
                        >
                          Retirer
                        </button>
                      )}
                    </div>

                    {equipped ? (
                      <div className="space-y-2 mt-2">
                        <div className="flex items-center space-x-2">
                          <Symbol icon={equipped.icon} className="w-8 h-8" />
                          <div>
                            <div className={`font-bold font-serif ${rarity!.text}`}>
                              {equipped.name}
                            </div>
                            <div className="text-[10px] uppercase tracking-wider font-bold font-sans text-amber-400/80">
                              {equipped.rarity}
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed font-sans">
                          {equipped.description}
                        </p>
                        {equipped.bonus && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {Object.entries(equipped.bonus).map(([stat, value]) => (
                              <span key={stat} className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                +{value} {stat}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-slate-500 italic text-sm font-serif">
                        Aucun artéfact équipé
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {character.inventory.length === 0 ? (
                <div className="col-span-full text-center py-12 text-slate-500 italic font-serif">
                  Votre sac à dos est vide. Partez en quête d'artéfacts !
                </div>
              ) : (
                character.inventory.map(artifact => {
                  const rarity = RARITY_COLORS[artifact.rarity];
                  const isEquippable = ['ring', 'amulet', 'cloak', 'tome'].includes(artifact.slot);

                  return (
                    <motion.div
                      key={artifact.id}
                      whileHover={{ scale: 1.02 }}
                      className={`relative p-4 rounded-2xl border-2 ${rarity.border} bg-gradient-to-br ${rarity.bg} ${rarity.glow} shadow-xl overflow-hidden group`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <Symbol icon={artifact.icon} className="w-9 h-9" />
                        <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-slate-950/50 ${rarity.text}`}>
                          {artifact.rarity}
                        </span>
                      </div>
                      <h3 className={`font-bold font-serif ${rarity.text} text-sm`}>
                        {artifact.name}
                      </h3>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 mt-1 font-sans">
                        {artifact.slot === 'consumable' ? 'Consommable' : artifact.slot}
                      </p>
                      <p className="text-xs text-slate-400 mt-2 leading-relaxed font-sans line-clamp-3">
                        {artifact.description}
                      </p>

                      {artifact.bonus && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {Object.entries(artifact.bonus).map(([stat, value]) => (
                            <span key={stat} className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                              +{value} {stat}
                            </span>
                          ))}
                        </div>
                      )}

                      <button
                        onClick={() => handleEquip(artifact)}
                        className={`mt-3 w-full py-1.5 rounded-lg text-xs font-bold font-sans transition ${
                          artifact.slot === 'consumable'
                            ? 'bg-gradient-to-r from-emerald-700 to-teal-700 text-white hover:from-emerald-600 hover:to-teal-600'
                            : isEquippable
                            ? 'bg-gradient-to-r from-amber-700 to-orange-700 text-white hover:from-amber-600 hover:to-orange-600'
                            : 'bg-slate-800 text-slate-400 cursor-default'
                        }`}
                      >
                        {artifact.slot === 'consumable' ? 'Utiliser' : isEquippable ? 'Équiper' : 'Aucune action'}
                      </button>
                    </motion.div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'relics' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {artifactsBySlot.relic.length === 0 ? (
                <div className="col-span-full text-center py-12 text-slate-500 italic font-serif">
                  Aucune relique dans votre collection.
                </div>
              ) : (
                artifactsBySlot.relic.map(artifact => {
                  const rarity = RARITY_COLORS[artifact.rarity];
                  return (
                    <div key={artifact.id} className={`p-4 rounded-2xl border-2 ${rarity.border} ${rarity.glow} bg-gradient-to-br ${rarity.bg} shadow-xl`}>
                      <div className="flex items-center space-x-3">
                        <Symbol icon={artifact.icon} className="w-10 h-10" />
                        <div>
                          <h3 className={`font-bold font-serif ${rarity.text}`}>
                            {artifact.name}
                          </h3>
                          <p className="text-[10px] uppercase tracking-wider text-amber-400/80 font-sans font-bold">
                            {artifact.rarity}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 mt-2 leading-relaxed font-sans">
                        {artifact.description}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs font-sans">
          <div className="flex items-center space-x-2 text-slate-400">
            <Layers className="w-4 h-4 text-purple-400" />
            <span>{character.inventory.length} artéfacts dans le sac</span>
          </div>
          <div className="flex items-center space-x-2 text-amber-400">
            <Coins className="w-4 h-4" />
            <span className="font-bold">{character.goldSouls} Âmes d'Or</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};