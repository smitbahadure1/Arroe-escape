export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Position {
  r: number;
  c: number;
}

export interface Arrow {
  id: string;
  r: number; // Head position
  c: number;
  dir: 'up' | 'down' | 'left' | 'right';
  path: Position[];
  colorIndex: number;
  cleared: boolean;
  shakeCount?: number; // Trigger for shake animation
}

export type Grid = (Arrow | null)[][];

const DIRECTIONS: Direction[] = ['up', 'down', 'left', 'right'];

export const getGridDimensionsForLevel = (level: number): { rows: number, cols: number } => {
  if (level <= 5) return { rows: 7, cols: 5 };
  if (level <= 15) return { rows: 8, cols: 6 };
  if (level <= 30) return { rows: 10, cols: 7 };
  if (level <= 60) return { rows: 12, cols: 8 };
  return { rows: 14, cols: 9 };
};

export const getTargetDensityForLevel = (level: number): number => {
  // Always aim to fill the board completely (100% density).
  // The generator will pack as many arrows as physically possible.
  // Difficulty naturally scales up because the grid gets larger at higher levels.
  return 1.0;
};

export const generateLevel = (level: number): { grid: Grid; initialArrows: Arrow[] } => {
  const { rows, cols } = getGridDimensionsForLevel(level);
  
  let density = getTargetDensityForLevel(level);
  if (level >= 100) density = 1.0; 
  
  const targetCells = Math.floor(rows * cols * density);
  const totalCells = rows * cols;
  const gapCount = totalCells - targetCells;

  const grid: Grid = Array(rows).fill(null).map(() => Array(cols).fill(null));
  const arrows: Arrow[] = [];

  const assigned: boolean[][] = Array(rows).fill(false).map(() => Array(cols).fill(false));

  let gapsPlaced = 0;
  while (gapsPlaced < gapCount) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (!assigned[r][c]) {
      assigned[r][c] = true;
      gapsPlaced++;
    }
  }

  let unassignedCount = targetCells;

  const getOpposite = (d: Direction): Direction => d === 'up' ? 'down' : d === 'down' ? 'up' : d === 'left' ? 'right' : 'left';

  while (unassignedCount > 0) {
    const validCandidates: { r: number, c: number, dirs: Direction[] }[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!assigned[r][c]) {
          const validDirs: Direction[] = [];
          for (const dir of DIRECTIONS) {
            let isClear = true;
            let currR = r;
            let currC = c;
            
            while (true) {
              if (dir === 'up') currR--;
              else if (dir === 'down') currR++;
              else if (dir === 'left') currC--;
              else if (dir === 'right') currC++;
              
              if (currR < 0 || currR >= rows || currC < 0 || currC >= cols) break;
              if (assigned[currR][currC]) {
                isClear = false;
                break;
              }
            }
            if (!isClear) continue;

            // Ensure we can build at least one cell backwards to align body with arrowhead
            const opp = getOpposite(dir);
            const backR = r + (opp === 'up' ? -1 : opp === 'down' ? 1 : 0);
            const backC = c + (opp === 'left' ? -1 : opp === 'right' ? 1 : 0);

            if (backR >= 0 && backR < rows && backC >= 0 && backC < cols && !assigned[backR][backC]) {
                validDirs.push(dir);
            }
          }
          if (validDirs.length > 0) {
            validCandidates.push({ r, c, dirs: validDirs });
          }
        }
      }
    }

    if (validCandidates.length === 0) break; // Board is too packed

    const cand = validCandidates[Math.floor(Math.random() * validCandidates.length)];
    const chosenExitDir = cand.dirs[Math.floor(Math.random() * cand.dirs.length)];
    const opp = getOpposite(chosenExitDir);

    const head = { r: cand.r, c: cand.c };
    const path: Position[] = [head];
    assigned[head.r][head.c] = true;
    unassignedCount--;

    let currentR = head.r + (opp === 'up' ? -1 : opp === 'down' ? 1 : 0);
    let currentC = head.c + (opp === 'left' ? -1 : opp === 'right' ? 1 : 0);
    path.push({ r: currentR, c: currentC });
    assigned[currentR][currentC] = true;
    unassignedCount--;

    let targetLength = Math.floor(Math.random() * 6) + 3; // 3 to 8 cells
    let backwardDir = opp;
    let turnCount = 0;

    for (let i = 2; i < targetLength; i++) {
      if (unassignedCount <= 0) break;

      const validDirs: Direction[] = [];
      for (const d of DIRECTIONS) {
         if (d === getOpposite(backwardDir)) continue; // Can't double back
         
         const isTurn = d !== backwardDir;
         if (isTurn && turnCount >= 3) continue; // Max 3 turns

         const nextR = currentR + (d === 'up' ? -1 : d === 'down' ? 1 : 0);
         const nextC = currentC + (d === 'left' ? -1 : d === 'right' ? 1 : 0);
         
         if (nextR < 0 || nextR >= rows || nextC < 0 || nextC >= cols) continue;
         if (assigned[nextR][nextC]) continue;
         
         // Must not block the exit ray of the head!
         let rayBlocked = false;
         let rayR = head.r;
         let rayC = head.c;
         while (true) {
           if (chosenExitDir === 'up') rayR--;
           else if (chosenExitDir === 'down') rayR++;
           else if (chosenExitDir === 'left') rayC--;
           else if (chosenExitDir === 'right') rayC++;
           if (rayR < 0 || rayR >= rows || rayC < 0 || rayC >= cols) break;
           if (nextR === rayR && nextC === rayC) { rayBlocked = true; break; }
         }
         if (rayBlocked) continue;

         validDirs.push(d);
      }

      if (validDirs.length === 0) break; // Trapped, stop growing

      let chosenD;
      const turnDirs = validDirs.filter(d => d !== backwardDir);
      // Force a turn if we haven't turned yet and are nearing end of length
      if (turnCount === 0 && i >= targetLength - 2 && turnDirs.length > 0) {
         chosenD = turnDirs[Math.floor(Math.random() * turnDirs.length)];
      } else {
         chosenD = validDirs[Math.floor(Math.random() * validDirs.length)];
      }

      if (chosenD !== backwardDir) turnCount++;
      backwardDir = chosenD;

      currentR += (chosenD === 'up' ? -1 : chosenD === 'down' ? 1 : 0);
      currentC += (chosenD === 'left' ? -1 : chosenD === 'right' ? 1 : 0);
      path.push({ r: currentR, c: currentC });
      assigned[currentR][currentC] = true;
      unassignedCount--;
    }

    const arrow: Arrow = {
      id: `arrow-${cand.r}-${cand.c}`,
      r: cand.r,
      c: cand.c,
      path: path,
      dir: chosenExitDir,
      colorIndex: Math.floor(Math.random() * 5),
      cleared: false,
    };
    arrows.push(arrow);
    for (const pos of path) {
      grid[pos.r][pos.c] = arrow;
    }
  }

  return { grid, initialArrows: arrows.reverse() };
};

export const isPathClear = (grid: Grid, arrow: Arrow): boolean => {
  const { path, dir } = arrow;
  const rows = grid.length;
  const cols = grid[0].length;
  
  const ownCells = new Set(path.map(p => `${p.r},${p.c}`));
  
  const head = path[0];
  let r = head.r;
  let c = head.c;

  while (true) {
    if (dir === 'up') r--;
    else if (dir === 'down') r++;
    else if (dir === 'left') c--;
    else if (dir === 'right') c++;

    if (r < 0 || r >= rows || c < 0 || c >= cols) {
      return true; // Reached the edge safely
    }

    if (!ownCells.has(`${r},${c}`)) {
      const cell = grid[r][c];
      if (cell !== null && !cell.cleared) {
        return false; // Ray is blocked
      }
    }
  }
};
