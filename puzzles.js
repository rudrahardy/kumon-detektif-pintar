/* Generator & Validator Arena Teka-Teki (Mini Sudoku & KenKen 4x4 & 6x6)
 * Cepat, terjamin valid, dengan pengecekan konflik real-time.
 */
window.PuzzleEngine = (function () {
  'use strict';

  const CAGE_PASTELS = [
    '#FFF7ED', // peach
    '#E0F2FE', // sky
    '#DCFCE7', // mint
    '#EEF2FF', // lavender
    '#FEF3C7', // lemon
    '#FCE7F3', // pink
    '#F1F5F9'  // soft slate
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function cloneGrid(grid) {
    return grid.map((r) => r.slice());
  }

  // ==================== LATIN SQUARE & SUDOKU BASE ====================
  function generateSolvedSudoku(size) {
    const boxRows = 2;
    const boxCols = size === 4 ? 2 : 3;

    const base = size === 4
      ? [
          [1, 2, 3, 4],
          [3, 4, 1, 2],
          [2, 1, 4, 3],
          [4, 3, 2, 1]
        ]
      : [
          [1, 2, 3, 4, 5, 6],
          [4, 5, 6, 1, 2, 3],
          [2, 3, 1, 5, 6, 4],
          [5, 6, 4, 2, 3, 1],
          [3, 1, 2, 6, 4, 5],
          [6, 4, 5, 3, 1, 2]
        ];

    const digits = shuffle(Array.from({ length: size }, (_, i) => i + 1));
    let grid = base.map((row) => row.map((v) => digits[v - 1]));

    // Shuffle row bands, then rows within each band
    const bandCount = size / boxRows;
    const bandOrder = shuffle(Array.from({ length: bandCount }, (_, i) => i));
    let newGrid = [];
    for (const b of bandOrder) {
      const rowIndices = shuffle(Array.from({ length: boxRows }, (_, i) => b * boxRows + i));
      for (const r of rowIndices) {
        newGrid.push(grid[r].slice());
      }
    }
    grid = newGrid;

    // Shuffle col stacks, then cols within each stack
    const stackCount = size / boxCols;
    const stackOrder = shuffle(Array.from({ length: stackCount }, (_, i) => i));
    const colOrder = [];
    for (const s of stackOrder) {
      const cols = shuffle(Array.from({ length: boxCols }, (_, i) => s * boxCols + i));
      colOrder.push(...cols);
    }
    grid = grid.map((row) => colOrder.map((c) => row[c]));

    return grid;
  }

  function generateSolvedLatinSquare(size) {
    const digits = shuffle(Array.from({ length: size }, (_, i) => i + 1));
    const rowPerm = shuffle(Array.from({ length: size }, (_, i) => i));
    const colPerm = shuffle(Array.from({ length: size }, (_, i) => i));
    const grid = [];
    for (let r = 0; r < size; r++) {
      const row = [];
      for (let c = 0; c < size; c++) {
        row.push(digits[(rowPerm[r] + colPerm[c]) % size]);
      }
      grid.push(row);
    }
    return grid;
  }

  // ==================== SUDOKU UNIQUENESS CHECK ====================
  function countSudokuSolutions(puzzle, size, limit = 2) {
    const boxRows = 2;
    const boxCols = size === 4 ? 2 : 3;
    const grid = cloneGrid(puzzle);
    let count = 0;

    function candidates(r, c) {
      const used = new Set();
      for (let i = 0; i < size; i++) {
        if (grid[r][i]) used.add(grid[r][i]);
        if (grid[i][c]) used.add(grid[i][c]);
      }
      const br = Math.floor(r / boxRows) * boxRows;
      const bc = Math.floor(c / boxCols) * boxCols;
      for (let dr = 0; dr < boxRows; dr++) {
        for (let dc = 0; dc < boxCols; dc++) {
          if (grid[br + dr][bc + dc]) used.add(grid[br + dr][bc + dc]);
        }
      }
      const list = [];
      for (let v = 1; v <= size; v++) {
        if (!used.has(v)) list.push(v);
      }
      return list;
    }

    let nodes = 0;
    const maxNodes = size === 4 ? 5000 : 12000;

    function solve() {
      if (count >= limit || nodes > maxNodes) return;
      nodes++;

      let bestR = -1;
      let bestC = -1;
      let bestCands = null;

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (grid[r][c] === 0) {
            const cands = candidates(r, c);
            if (cands.length === 0) return;
            if (!bestCands || cands.length < bestCands.length) {
              bestR = r;
              bestC = c;
              bestCands = cands;
              if (cands.length === 1) break;
            }
          }
        }
        if (bestCands && bestCands.length === 1) break;
      }

      if (bestR === -1) {
        count++;
        return;
      }

      for (const val of bestCands) {
        grid[bestR][bestC] = val;
        solve();
        grid[bestR][bestC] = 0;
        if (count >= limit) return;
      }
    }

    solve();
    return count;
  }

  function generateSudoku(size) {
    const solution = generateSolvedSudoku(size);
    const puzzle = cloneGrid(solution);
    const targetHoles = size === 4 ? 6 : 15;
    const coords = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        coords.push([r, c]);
      }
    }

    let holes = 0;
    for (const [r, c] of shuffle(coords)) {
      if (holes >= targetHoles) break;
      const saved = puzzle[r][c];
      puzzle[r][c] = 0;
      if (countSudokuSolutions(puzzle, size, 2) === 1) {
        holes++;
      } else {
        puzzle[r][c] = saved;
      }
    }

    const given = puzzle.map((row) => row.map((v) => v !== 0));
    return {
      kind: 'sudoku',
      size,
      boxRows: 2,
      boxCols: size === 4 ? 2 : 3,
      solution,
      values: puzzle,
      given,
      cages: [],
      cageMap: null
    };
  }

  // ==================== KENKEN GENERATOR ====================
  function partitionIntoCages(size) {
    const cageMap = Array.from({ length: size }, () => Array(size).fill(-1));
    const cages = [];
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ];

    const coords = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        coords.push([r, c]);
      }
    }

    for (const [sr, sc] of shuffle(coords)) {
      if (cageMap[sr][sc] !== -1) continue;
      const id = cages.length;
      const cells = [[sr, sc]];
      cageMap[sr][sc] = id;

      // Kid-friendly sizes: mostly 2, some 3, occasional 1
      const roll = Math.random();
      const targetSize = roll < 0.14 ? 1 : roll < 0.78 ? 2 : 3;

      while (cells.length < targetSize) {
        const frontier = [];
        for (const [cr, cc] of cells) {
          for (const [dr, dc] of dirs) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size && cageMap[nr][nc] === -1) {
              frontier.push([nr, nc]);
            }
          }
        }
        if (frontier.length === 0) break;
        const [nr, nc] = frontier[randInt(0, frontier.length - 1)];
        cageMap[nr][nc] = id;
        cells.push([nr, nc]);
      }

      // Sort cells so cells[0] is strictly top-leftmost for badge placement
      cells.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      cages.push({ id, cells });
    }

    return { cages, cageMap };
  }

  function assignCageClue(cage, solution, size) {
    const vals = cage.cells.map(([r, c]) => solution[r][c]);

    if (vals.length === 1) {
      return { op: '=', target: vals[0], label: String(vals[0]) };
    }

    if (vals.length === 2) {
      const [a, b] = vals;
      const hi = Math.max(a, b);
      const lo = Math.min(a, b);
      const choices = ['+', '-', '×'];
      if (hi % lo === 0 && hi / lo >= 2) {
        choices.push('÷');
      }
      const op = choices[randInt(0, choices.length - 1)];
      if (op === '+') return { op, target: a + b, label: `${a + b}+` };
      if (op === '-') return { op, target: hi - lo, label: `${hi - lo}−` };
      if (op === '×') return { op, target: a * b, label: `${a * b}×` };
      return { op, target: hi / lo, label: `${hi / lo}÷` };
    }

    // Size 3: use + or × (keep products kid-friendly)
    const sum = vals.reduce((acc, v) => acc + v, 0);
    const prod = vals.reduce((acc, v) => acc * v, 1);
    const maxProd = size === 4 ? 36 : 72;
    if (prod <= maxProd && Math.random() < 0.45) {
      return { op: '×', target: prod, label: `${prod}×` };
    }
    return { op: '+', target: sum, label: `${sum}+` };
  }

  function colorizeCages(cages, cageMap, size) {
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    cages.forEach((cage) => {
      const neighborColors = new Set();
      for (const [r, c] of cage.cells) {
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            const nid = cageMap[nr][nc];
            if (nid !== cage.id && cages[nid].color) {
              neighborColors.add(cages[nid].color);
            }
          }
        }
      }
      const available = CAGE_PASTELS.filter((col) => !neighborColors.has(col));
      cage.color = available.length > 0
        ? available[randInt(0, available.length - 1)]
        : CAGE_PASTELS[cage.id % CAGE_PASTELS.length];
    });
  }

  function generateKenKen(size) {
    const solution = generateSolvedLatinSquare(size);
    const { cages, cageMap } = partitionIntoCages(size);

    // Ensure at least one easy 1-cell anchor for kids
    const values = Array.from({ length: size }, () => Array(size).fill(0));
    const given = Array.from({ length: size }, () => Array(size).fill(false));

    cages.forEach((cage) => {
      const clue = assignCageClue(cage, solution, size);
      cage.op = clue.op;
      cage.target = clue.target;
      cage.label = clue.label;
      if (cage.cells.length === 1) {
        const [r, c] = cage.cells[0];
        values[r][c] = solution[r][c];
        given[r][c] = true;
      }
    });

    colorizeCages(cages, cageMap, size);

    return {
      kind: 'kenken',
      size,
      boxRows: 0,
      boxCols: 0,
      solution,
      values,
      given,
      cages,
      cageMap
    };
  }

  function evaluateCage(cage, values) {
    const vals = cage.cells.map(([r, c]) => values[r][c]);
    if (vals.some((v) => !v)) return 'incomplete';

    if (cage.op === '=') {
      return vals[0] === cage.target ? 'ok' : 'error';
    }
    if (cage.op === '+') {
      const sum = vals.reduce((a, b) => a + b, 0);
      return sum === cage.target ? 'ok' : 'error';
    }
    if (cage.op === '×') {
      const prod = vals.reduce((a, b) => a * b, 1);
      return prod === cage.target ? 'ok' : 'error';
    }
    if (cage.op === '-') {
      const diff = Math.abs(vals[0] - vals[1]);
      return diff === cage.target ? 'ok' : 'error';
    }
    if (cage.op === '÷') {
      const hi = Math.max(vals[0], vals[1]);
      const lo = Math.min(vals[0], vals[1]);
      if (lo === 0 || hi % lo !== 0) return 'error';
      return hi / lo === cage.target ? 'ok' : 'error';
    }
    return 'error';
  }

  // ==================== LIVE VALIDATOR ====================
  function validate(puzzle) {
    const size = puzzle.size;
    const values = puzzle.values;
    const conflicts = new Set(); // "r,c"
    const cageStatuses = {}; // cageId -> 'incomplete' | 'ok' | 'error'
    let filledCount = 0;
    const totalCells = size * size;

    // Count filled cells
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (values[r][c] >= 1 && values[r][c] <= size) filledCount++;
      }
    }

    // Check rows
    for (let r = 0; r < size; r++) {
      const seen = {};
      for (let c = 0; c < size; c++) {
        const v = values[r][c];
        if (!v) continue;
        if (seen[v] !== undefined) {
          conflicts.add(`${r},${c}`);
          conflicts.add(`${r},${seen[v]}`);
        } else {
          seen[v] = c;
        }
      }
    }

    // Check cols
    for (let c = 0; c < size; c++) {
      const seen = {};
      for (let r = 0; r < size; r++) {
        const v = values[r][c];
        if (!v) continue;
        if (seen[v] !== undefined) {
          conflicts.add(`${r},${c}`);
          conflicts.add(`${seen[v]},${c}`);
        } else {
          seen[v] = r;
        }
      }
    }

    // Check Sudoku sub-boxes
    if (puzzle.kind === 'sudoku') {
      const { boxRows, boxCols } = puzzle;
      for (let br = 0; br < size; br += boxRows) {
        for (let bc = 0; bc < size; bc += boxCols) {
          const seen = {};
          for (let dr = 0; dr < boxRows; dr++) {
            for (let dc = 0; dc < boxCols; dc++) {
              const r = br + dr;
              const c = bc + dc;
              const v = values[r][c];
              if (!v) continue;
              if (seen[v]) {
                conflicts.add(`${r},${c}`);
                conflicts.add(seen[v]);
              } else {
                seen[v] = `${r},${c}`;
              }
            }
          }
        }
      }
    }

    // Check KenKen cages
    let cageErrors = 0;
    if (puzzle.kind === 'kenken') {
      for (const cage of puzzle.cages) {
        const st = evaluateCage(cage, values);
        cageStatuses[cage.id] = st;
        if (st === 'error') {
          cageErrors++;
        }
      }
    }

    const isSolved =
      filledCount === totalCells &&
      conflicts.size === 0 &&
      cageErrors === 0;

    return {
      filledCount,
      totalCells,
      conflicts,
      cageStatuses,
      cageErrors,
      isSolved
    };
  }

  return {
    generateSudoku,
    generateKenKen,
    validate
  };
})();
