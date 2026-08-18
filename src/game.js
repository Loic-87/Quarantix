// === Réglages du jeu ===
export const ROWS = 9; // nombre de lignes
export const COLS = 9; // nombre de colonnes
export const VIRUS_COUNT = 10; // nombre de virus à cacher

// Crée une case "vierge" (aucun virus, non scannée, non marquée)
function createCell() {
  return {
    isVirus: false,
    isRevealed: false,
    isFlagged: false,
    adjacentViruses: 0,
  };
}

// Construit une grille vide de ROWS x COLS cases
export function createEmptyGrid() {
  const grid = [];
  for (let row = 0; row < ROWS; row++) {
    const currentRow = [];
    for (let col = 0; col < COLS; col++) {
      currentRow.push(createCell());
    }
    grid.push(currentRow);
  }
  return grid;
}

// Place VIRUS_COUNT virus à des positions aléatoires
export function placeViruses(grid) {
  let placed = 0;
  while (placed < VIRUS_COUNT) {
    const row = Math.floor(Math.random() * ROWS);
    const col = Math.floor(Math.random() * COLS);
    // Si la case n'a pas déjà un virus, on en met un
    if (!grid[row][col].isVirus) {
      grid[row][col].isVirus = true;
      placed++;
    }
  }
}

// Les 8 directions autour d'une case : [décalage ligne, décalage colonne]
const NEIGHBORS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];

// Pour chaque case sans virus, compte les virus voisins
export function computeAdjacency(grid) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (grid[row][col].isVirus) continue; // pas de chiffre sur un virus
      let count = 0;
      for (const [dr, dc] of NEIGHBORS) {
        const r = row + dr;
        const c = col + dc;
        // On ne compte que si la voisine est DANS la grille et contient un virus
        if (r >= 0 && r < ROWS && c >= 0 && c < COLS && grid[r][c].isVirus) {
          count++;
        }
      }
      grid[row][col].adjacentViruses = count;
    }
  }
}

// Crée une grille prête à jouer : vide → virus → chiffres
export function createGame() {
  const grid = createEmptyGrid();
  placeViruses(grid);
  computeAdjacency(grid);
  return grid;
}

// Révèle une case ; si elle est "vide" (0 virus autour), ouvre ses voisines en cascade
export function revealCell(grid, row, col) {
  const cell = grid[row][col];

  // Rien à faire si déjà ouverte ou mise en quarantaine
  if (cell.isRevealed || cell.isFlagged) return;

  cell.isRevealed = true;

  // Si c'est un virus, on s'arrête là (la défaite sera gérée plus tard)
  if (cell.isVirus) return;

  // Case vide : on ouvre les 8 voisines, qui à leur tour peuvent cascader
  if (cell.adjacentViruses === 0) {
    for (const [dr, dc] of NEIGHBORS) {
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
        revealCell(grid, r, c); // la fonction s'appelle elle-même !
      }
    }
  }
}

// Victoire = toutes les cases SANS virus sont révélées
export function checkWin(grid) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const cell = grid[row][col];
      if (!cell.isVirus && !cell.isRevealed) return false; // encore une case saine fermée
    }
  }
  return true;
}

// Défaite : on dévoile tous les virus
export function revealAllViruses(grid) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (grid[row][col].isVirus) {
        grid[row][col].isRevealed = true;
      }
    }
  }
}

// Pose / retire une quarantaine sur une case (interdit si déjà ouverte)
export function toggleFlag(grid, row, col) {
  const cell = grid[row][col];
  if (cell.isRevealed) return; // on ne marque pas une case déjà scannée
  cell.isFlagged = !cell.isFlagged;
}
