# La Tour du Sorcier

Laboratoire enchanté servi sur https://games.hylst.fr/tour-du-sorcier/.

## Contenu

Une tour interactive à explorer : quatre grimoires, un chaudron à potions, une
boule de cristal, un bestiaire astral, un tirage de tarot, un arbre de talents,
un sanctuaire de rituels, un familier, une baguette et un journal de quêtes.
Les combats astraux ont une victoire et une défaite distinctes, une action de
soin, des sorts débloqués par niveau et des récompenses de quêtes réelles. Les
rituels vérifient et consomment leurs ingrédients. La partie est sauvegardée
dans le navigateur, avec un bouton de réinitialisation. Les polices Cinzel et
Plus Jakarta Sans sont servies localement.

## Build

```bash
npm ci
npm run build
```

Le build est dans `dist/`, avec un `index.html` mono-fichier, les polices, les
icônes et l'image Open Graph. Aucune ressource externe n'est chargée au runtime.

## Crédits

Créé par Geoffroy Streit (Hylst), avec l'aide d'une IA. Graphismes et audio
générés par IA. Les 41 symboles sont des médaillons vectoriels dérivés de Lucide
(ISC).

## Licence

AGPL-3.0-or-later. Voir `LICENSE`. Les polices Cinzel et Plus Jakarta Sans sont
sous OFL, avec leurs licences dans `public/fonts/licenses/`.
