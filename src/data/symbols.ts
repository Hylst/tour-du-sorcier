// Correspondance entre les symboles emoji historiques et les médaillons WebP.
// Les fichiers sont dans public/symbols, dessinés à partir des icônes Lucide
// (licence ISC, voir public/symbols/LICENSE.txt).
export const SYMBOL_FILES: Record<string, string> = {
  '🃏': '00-joker.webp',
  '🌙': '01-moon.webp',
  '☀️': '02-sun.webp',
  '👑': '03-crown.webp',
  '💀': '04-skull.webp',
  '⭐': '05-star.webp',
  '🗼': '06-tower.webp',
  '🙃': '07-hanged.webp',
  '🏆': '08-trophy.webp',
  '🔥': '09-fire.webp',
  '💧': '10-water.webp',
  '⚡': '11-lightning.webp',
  '🛡️': '12-shield.webp',
  '🌈': '13-rainbow.webp',
  '👁️': '14-eye.webp',
  '🔮': '15-crystal-ball.webp',
  '🧵': '16-thread.webp',
  '⚗️': '17-alembic.webp',
  '✨': '18-sparkles.webp',
  '💎': '19-gem.webp',
  '👻': '20-ghost.webp',
  '📜': '21-scroll.webp',
  '👼': '22-angel.webp',
  '🌫️': '23-mist.webp',
  '🌑': '24-dark-moon.webp',
  '🌀': '25-spiral.webp',
  '🐉': '26-dragon.webp',
  '🌌': '27-cosmos.webp',
  '🌿': '28-leaf.webp',
  '🪶': '29-feather.webp',
  '🍄': '30-mushroom.webp',
  '⏳': '31-hourglass.webp',
  '👁️‍🗨️': '32-eye-speech.webp',
  '💍': '33-ring.webp',
  '📿': '34-amulet.webp',
  '🧥': '35-cloak.webp',
  '📖': '36-book.webp',
  '🧪': '37-potion.webp',
  '❤️': '38-heart.webp',
  '🔷': '39-crystal.webp',
  '🕷️': '40-spider.webp',
};

export function symbolFile(icon: string): string | null {
  if (!icon) return null;
  if (SYMBOL_FILES[icon]) return SYMBOL_FILES[icon];
  const withoutVariation = icon.replace(/\uFE0F/g, '');
  if (SYMBOL_FILES[withoutVariation]) return SYMBOL_FILES[withoutVariation];
  const withoutJoiners = withoutVariation.replace(/\u200D/g, '');
  return SYMBOL_FILES[withoutJoiners] ?? null;
}
