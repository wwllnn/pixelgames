import { Injectable } from '@angular/core';
import { Tile, Direction } from './game-2048.types';

@Injectable({ providedIn: 'root' })
export class Game2048Service {
  private uniqueIdCounter = 0;
  private size = 4;

  initGame(): Tile[] {
    const grid: Tile[] = [];
    this.spawnTile(grid);
    this.spawnTile(grid);
    return grid;
  }

  spawnTile(grid: Tile[]) {
    const emptyCells = [];
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (!grid.find(t => t.row === r && t.col === c)) {
          emptyCells.push({ r, c });
        }
      }
    }

    if (emptyCells.length > 0) {
      const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      grid.push({
        id: this.uniqueIdCounter++,
        row: r,
        col: c,
        value: Math.random() < 0.9 ? 2 : 4,
        isNew: true,
        isMerged: false
      });
    }
  }

  move(grid: Tile[], direction: Direction): { grid: Tile[], moved: boolean, scoreIncrease: number } {
    let moved = false;
    let scoreIncrease = 0;
    
    // Reset merge flags
    grid.forEach(t => { t.isMerged = false; t.isNew = false; });

    // Define traversal order based on direction
    const rows = Array.from({ length: 4 }, (_, i) => i);
    const cols = Array.from({ length: 4 }, (_, i) => i);

    if (direction === 'right') cols.reverse();
    if (direction === 'down') rows.reverse();

    // Process
    for (const r of rows) {
      for (const c of cols) {
        const tile = grid.find(t => t.row === r && t.col === c);
        if (!tile) continue;

        let nextR = r;
        let nextC = c;
        
        // Find furthest valid position
        while (true) {
          const checkR = nextR + (direction === 'down' ? 1 : direction === 'up' ? -1 : 0);
          const checkC = nextC + (direction === 'right' ? 1 : direction === 'left' ? -1 : 0);

          if (checkR < 0 || checkR >= 4 || checkC < 0 || checkC >= 4) break;

          const occupant = grid.find(t => t.row === checkR && t.col === checkC);
          
          if (!occupant) {
            nextR = checkR;
            nextC = checkC;
          } else if (occupant.value === tile.value && !occupant.isMerged && occupant !== tile) {
            // Merge
            grid = grid.filter(t => t !== tile && t !== occupant); // Remove both old tiles
            grid.push({
              id: this.uniqueIdCounter++,
              row: checkR,
              col: checkC,
              value: tile.value * 2,
              isNew: false,
              isMerged: true
            });
            scoreIncrease += tile.value * 2;
            moved = true;
            break; // Stop processing this tile
          } else {
            break; // Blocked by different value or merged tile
          }
        }

        // Just moving into empty space
        if (grid.includes(tile)) { // If tile wasn't merged/removed
          if (tile.row !== nextR || tile.col !== nextC) {
            tile.row = nextR;
            tile.col = nextC;
            moved = true;
          }
        }
      }
    }

    return { grid, moved, scoreIncrease };
  }

  checkGameOver(grid: Tile[]): boolean {
    if (grid.length < 16) return false; // Empty spaces exist

    // Check adjacent matches
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const val = grid.find(t => t.row === r && t.col === c)?.value;
        if (!val) continue;

        const neighbors = [
          grid.find(t => t.row === r + 1 && t.col === c)?.value,
          grid.find(t => t.row === r && t.col === c + 1)?.value
        ];

        if (neighbors.includes(val)) return false; // Move possible
      }
    }
    return true;
  }
}