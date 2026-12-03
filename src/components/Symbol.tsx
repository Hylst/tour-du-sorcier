import React from 'react';
import { symbolFile } from '../data/symbols';

interface SymbolProps {
  icon: string;
  alt?: string;
  className?: string;
}

/**
 * Affiche un médaillon WebP quand le symbole est connu, sinon l'emoji
 * historique. Le repli garde les anciennes sauvegardes et les icônes
 * décoratives qui ne font pas partie du jeu de 41 symboles.
 */
export const Symbol: React.FC<SymbolProps> = ({ icon, alt = '', className = 'w-8 h-8' }) => {
  const file = symbolFile(icon);
  if (!file) {
    return <span className={className} aria-hidden={alt ? undefined : true}>{icon}</span>;
  }
  return (
    <img
      src={`symbols/${file}`}
      alt={alt}
      className={`${className} object-contain`}
      width={128}
      height={128}
      decoding="async"
      draggable={false}
    />
  );
};
