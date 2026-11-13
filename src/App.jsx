import { useState, useRef } from "react";
import "./App.css";
import {
  createGame,
  revealCell,
  checkWin,
  revealAllViruses,
  toggleFlag,
  COLS,
  VIRUS_COUNT,
} from "./game.js";

// Décide ce qu'on affiche DANS une case selon son état
function renderCell(cell) {
  if (cell.isFlagged) return "🔒";
  if (!cell.isRevealed) return ""; // case fermée : rien
  if (cell.isVirus) return "🦠";
  if (cell.adjacentViruses > 0) return cell.adjacentViruses;
  return ""; // case ouverte et vide
}

function App() {
  const [grid, setGrid] = useState(() => createGame());
  const [status, setStatus] = useState("playing"); // 'playing' | 'won' | 'lost'
  const longPressTimer = useRef(null); // stocke le minuteur en cours
  const longPressFired = useRef(false); // l'appui long a-t-il été déclenché ?
  function handleCellClick(rowIndex, colIndex) {
    if (longPressFired.current) {
      longPressFired.current = false; // on consomme le drapeau
      return; // c'était un appui long, pas un tap : ne rien ouvrir
    }
    if (status !== "playing") return; // partie finie : on ignore les clics
    if (grid[rowIndex][colIndex].isFlagged) return; // case verrouillée : on n'ouvre pas

    const newGrid = structuredClone(grid);
    revealCell(newGrid, rowIndex, colIndex);

    const clicked = newGrid[rowIndex][colIndex];
    if (clicked.isVirus) {
      revealAllViruses(newGrid);
      setStatus("lost");
    } else if (checkWin(newGrid)) {
      setStatus("won");
    }

    setGrid(newGrid);
  }

  function handleCellRightClick(event, rowIndex, colIndex) {
    event.preventDefault(); // empêche le menu clic droit du navigateur
    if (status !== "playing") return;

    const newGrid = structuredClone(grid);
    toggleFlag(newGrid, rowIndex, colIndex);
    setGrid(newGrid);
  }

  function handleTouchStart(rowIndex, colIndex) {
    longPressFired.current = false;
    longPressTimer.current = setTimeout(() => {
      longPressFired.current = true; // on note que c'était un appui long
      if (status !== "playing") return;
      const newGrid = structuredClone(grid);
      toggleFlag(newGrid, rowIndex, colIndex);
      setGrid(newGrid);
    }, 450); // 450 ms = seuil de l'appui long
  }

  function handleTouchEnd() {
    clearTimeout(longPressTimer.current); // le doigt se lève : on annule le chrono
  }

  function newGame() {
    setGrid(createGame());
    setStatus("playing");
  }

  const flagsCount = grid.flat().filter((cell) => cell.isFlagged).length;
  const virusesLeft = VIRUS_COUNT - flagsCount;

  return (
    <div className="app">
      <h1>🛡️ Quarantix</h1>

      <p className="counter">🦠 Virus restants : {virusesLeft}</p>

      {status === "lost" && (
        <p className="message lost">
          💥 Système compromis ! Un virus a été activé.
        </p>
      )}
      {status === "won" && (
        <p className="message won">🏆 Système nettoyé ! Bravo. 🎉</p>
      )}

      <button className="new-game" onClick={newGame}>
        Nouvelle partie
      </button>

      <div
        className="board"
        style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
      >
        {grid.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={`cell ${cell.isRevealed ? "revealed" : ""} ${
                cell.isRevealed && cell.isVirus ? "virus" : ""
              }`}
              onClick={() => handleCellClick(rowIndex, colIndex)}
              onContextMenu={(event) =>
                handleCellRightClick(event, rowIndex, colIndex)
              }
              onTouchStart={() => handleTouchStart(rowIndex, colIndex)}
              onTouchEnd={handleTouchEnd}
              onTouchMove={handleTouchEnd}
            >
              {renderCell(cell)}
            </div>
          )),
        )}
      </div>

      <p className="copyright">© 2026 Quarantix — Tous droits réservés</p>
    </div>
  );
}

export default App;
