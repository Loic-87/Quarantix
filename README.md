# 🛡️ Quarantix

Un démineur sur le thème de la cybersécurité : tu scannes une grille de 9 × 9 cases pour retrouver les **10 virus** cachés, sans en activer un seul. Jouable à la souris sur PC et au doigt sur mobile.

Projet personnel de **Loïc Le Faucheur**, réalisé pour m'entraîner à la logique de jeu en JavaScript et à la gestion d'état avec React.

## Règles du jeu

- **Scanner une case** (clic gauche ou simple tap) : si elle est saine, elle affiche le nombre de virus dans les 8 cases qui l'entourent.
- **Case à 0** : elle ne touche aucun virus, ses voisines s'ouvrent donc automatiquement en cascade.
- **Mettre en quarantaine** (clic droit sur PC, appui long sur mobile) : pose un cadenas 🔒 sur une case suspecte. Une case en quarantaine ne peut pas être scannée par erreur.
- **Victoire** 🏆 : toutes les cases saines sont scannées.
- **Défaite** 💥 : tu scannes un virus. Tous les virus sont alors dévoilés.
- Le compteur « Virus restants » = 10 moins le nombre de cases en quarantaine, et le bouton « Nouvelle partie » génère une nouvelle grille.

## Technologies

| Rôle | Outil |
| --- | --- |
| Interface | React 19 |
| Outil de build | Vite |
| Qualité du code | ESLint |
| Hébergement | Netlify (`netlify.toml`) |

Aucune bibliothèque de jeu : toute la logique est écrite à la main.

## Lancer le projet en local

Il faut [Node.js](https://nodejs.org/) installé.

```bash
git clone https://github.com/Loic-87/Quarantix.git
cd Quarantix
npm install
npm run dev
```

Le jeu s'ouvre sur l'adresse affichée dans le terminal (par défaut `http://localhost:5173`).

| Commande | Effet |
| --- | --- |
| `npm run dev` | serveur de développement |
| `npm run build` | version de production dans `dist/` |
| `npm run preview` | prévisualise la version de production |
| `npm run lint` | vérifie le code avec ESLint |

## Structure du code

```
src/
├── game.js     # logique du jeu, sans aucune dépendance à React
├── App.jsx     # interface : grille, compteur, messages, clics et appui long
├── App.css     # styles du jeu
├── index.css   # styles globaux
└── main.jsx    # point d'entrée React
```

### La logique dans `game.js`

Les fonctions sont séparées de l'affichage, ce qui les rend simples à lire et à tester :

- `createGame()` crée une grille vide, place les virus au hasard, puis calcule le nombre de virus voisins de chaque case.
- `revealCell()` ouvre une case et, si elle ne touche aucun virus, **s'appelle elle-même** sur ses voisines : c'est la cascade (récursivité).
- `checkWin()`, `revealAllViruses()` et `toggleFlag()` gèrent la victoire, la défaite et la quarantaine.

Les réglages (`ROWS`, `COLS`, `VIRUS_COUNT`) sont des constantes en haut du fichier : changer la taille de la grille ou le nombre de virus se fait en une ligne.

### L'interface dans `App.jsx`

- L'état du jeu tient dans deux `useState` : la grille et le statut de la partie (`playing`, `won`, `lost`).
- À chaque action, la grille est copiée avec `structuredClone` avant d'être modifiée, pour que React détecte le changement.
- Sur mobile, l'appui long (450 ms) pose la quarantaine : un `useRef` retient si l'appui long a eu lieu, pour ne pas ouvrir la case au moment où le doigt se lève.

## Pistes d'amélioration

- Garantir que le **premier clic ne tombe jamais sur un virus**.
- Ajouter un chronomètre et plusieurs niveaux de difficulté.
- Écrire des tests unitaires sur `game.js`.

## Licence

© 2026 Loïc Le Faucheur, tous droits réservés. Le code est public pour être consulté dans le cadre de mon portfolio : merci de ne pas le réutiliser sans mon accord.
