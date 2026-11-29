// Cubie model of the 3x3x3 in the competition's own convention (Kociemba facelet order,
// corners URF UFL ULB UBR DFR DLF DBL DRB, edges UR UF UL UB DR DF DL DB FR FL BL BR),
// with the coordinate systems and move/pruning tables of the two-phase algorithm.
// Tables are built deterministically at startup from the six basic turns.

export const FACES = 'URFDLB';
const [URF, UFL, ULB, UBR, DFR, DLF, DBL, DRB] = [0, 1, 2, 3, 4, 5, 6, 7];
const [UR, UF, UL, UB, DR, DF, DL, DB, FR, FL, BL, BR] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

// The six clockwise face turns as cubie permutations/orientation deltas (the spec's BASIC).
export const BASIC = [
  { cp: [UBR, URF, UFL, ULB, DFR, DLF, DBL, DRB], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [UB, UR, UF, UL, DR, DF, DL, DB, FR, FL, BL, BR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [DFR, UFL, ULB, URF, DRB, DLF, DBL, UBR], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [FR, UF, UL, UB, BR, DF, DL, DB, DR, FL, BL, UR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [UFL, DLF, ULB, UBR, URF, DFR, DBL, DRB], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [UR, FL, UL, UB, DR, FR, DL, DB, UF, DF, BL, BR], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  { cp: [URF, UFL, ULB, UBR, DLF, DBL, DRB, DFR], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [UR, UF, UL, UB, DF, DL, DB, DR, FR, FL, BL, BR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [URF, ULB, DBL, UBR, DFR, UFL, DLF, DRB], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [UR, UF, BL, UB, DR, DF, FL, DB, FR, UL, DL, BR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [URF, UFL, UBR, DRB, DFR, DLF, ULB, DBL], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [UR, UF, UL, BR, DR, DF, DL, BL, FR, FL, UB, DB], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];

const f = (face, n) => 9 * FACES.indexOf(face) + n - 1;
const CORNER_FACELET = [
  [f('U', 9), f('R', 1), f('F', 3)], [f('U', 7), f('F', 1), f('L', 3)],
  [f('U', 1), f('L', 1), f('B', 3)], [f('U', 3), f('B', 1), f('R', 3)],
  [f('D', 3), f('F', 9), f('R', 7)], [f('D', 1), f('L', 9), f('F', 7)],
  [f('D', 7), f('B', 9), f('L', 7)], [f('D', 9), f('R', 9), f('B', 7)],
];
const EDGE_FACELET = [
  [f('U', 6), f('R', 2)], [f('U', 8), f('F', 2)], [f('U', 4), f('L', 2)], [f('U', 2), f('B', 2)],
  [f('D', 6), f('R', 8)], [f('D', 2), f('F', 8)], [f('D', 4), f('L', 8)], [f('D', 8), f('B', 8)],
  [f('F', 6), f('R', 4)], [f('F', 4), f('L', 6)], [f('B', 6), f('L', 4)], [f('B', 4), f('R', 6)],
];
const CORNER_COLOR = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGE_COLOR = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];

export class Cube {
  constructor(o) {
    this.cp = o ? o.cp.slice() : [0, 1, 2, 3, 4, 5, 6, 7];
    this.co = o ? o.co.slice() : [0, 0, 0, 0, 0, 0, 0, 0];
    this.ep = o ? o.ep.slice() : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    this.eo = o ? o.eo.slice() : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  }
  clone() { return new Cube(this); }
  multiply(m) {
    const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
    for (let to = 0; to < 8; to++) { const fr = m.cp[to]; cp[to] = this.cp[fr]; co[to] = (this.co[fr] + m.co[to]) % 3; }
    for (let to = 0; to < 12; to++) { const fr = m.ep[to]; ep[to] = this.ep[fr]; eo[to] = (this.eo[fr] + m.eo[to]) % 2; }
    this.cp = cp; this.co = co; this.ep = ep; this.eo = eo;
    return this;
  }
  turn(m) {
    const face = BASIC[(m / 3) | 0];
    for (let k = 0; k <= m % 3; k++) this.multiply(face);
    return this;
  }
  apply(moves) { for (const m of moves) this.turn(m); return this; }
  isSolved() {
    for (let i = 0; i < 8; i++) if (this.cp[i] !== i || this.co[i] !== 0) return false;
    for (let i = 0; i < 12; i++) if (this.ep[i] !== i || this.eo[i] !== 0) return false;
    return true;
  }
  inverse() {
    // The inverse cube: applying it after this cube solves the cube.
    const inv = new Cube();
    for (let i = 0; i < 8; i++) inv.cp[this.cp[i]] = i;
    for (let i = 0; i < 8; i++) inv.co[i] = (3 - this.co[inv.cp[i]]) % 3;
    for (let i = 0; i < 12; i++) inv.ep[this.ep[i]] = i;
    for (let i = 0; i < 12; i++) inv.eo[i] = this.eo[inv.ep[i]];
    return inv;
  }
  static fromFacelets(s) {
    const c = new Cube();
    for (let i = 0; i < 8; i++) {
      let ori = 0;
      while (ori < 3 && s[CORNER_FACELET[i][ori]] !== 'U' && s[CORNER_FACELET[i][ori]] !== 'D') ori++;
      const col1 = s[CORNER_FACELET[i][(ori + 1) % 3]];
      const col2 = s[CORNER_FACELET[i][(ori + 2) % 3]];
      const j = CORNER_COLOR.findIndex((cc) => cc[0] === s[CORNER_FACELET[i][ori]] && cc[1] === col1 && cc[2] === col2);
      c.cp[i] = j; c.co[i] = ori;
    }
    for (let i = 0; i < 12; i++) {
      const a = s[EDGE_FACELET[i][0]], b = s[EDGE_FACELET[i][1]];
      let j = EDGE_COLOR.findIndex((ec) => ec[0] === a && ec[1] === b);
      let o = 0;
      if (j < 0) { j = EDGE_COLOR.findIndex((ec) => ec[0] === b && ec[1] === a); o = 1; }
      c.ep[i] = j; c.eo[i] = o;
    }
    return c;
  }
}

// ---------- coordinates ----------
export const twistCoord = (c) => { let x = 0; for (let i = 0; i < 7; i++) x = x * 3 + c.co[i]; return x; };
export const flipCoord = (c) => { let x = 0; for (let i = 0; i < 11; i++) x = x * 2 + c.eo[i]; return x; };
const CNK = [[1], [1, 1]];
for (let n = 2; n <= 12; n++) { CNK[n] = [1]; for (let k = 1; k < n; k++) CNK[n][k] = CNK[n - 1][k - 1] + CNK[n - 1][k]; CNK[n][n] = 1; }
const cnk = (n, k) => (k < 0 || k > n ? 0 : CNK[n][k]);
export function sliceCoord(c) {
  let x = 0, k = 0;
  for (let i = 0; i < 12; i++) if (c.ep[i] >= 8) { k++; x += cnk(i, k); }
  return x;
}
export const SLICE_SOLVED = 494;
function permCoord(p) { // Lehmer code of a permutation array
  let x = 0;
  for (let i = 0; i < p.length - 1; i++) {
    let s = 0;
    for (let j = i + 1; j < p.length; j++) if (p[j] < p[i]) s++;
    x = x * (p.length - i) + s;
  }
  return x;
}
export const cornerPermCoord = (c) => permCoord(c.cp);
export const udEdgePermCoord = (c) => permCoord(c.ep.slice(0, 8));
export const slicePermCoord = (c) => permCoord(c.ep.slice(8, 12).map((e) => e - 8));

// ---------- move tables ----------
function buildMoveTables() {
  const T = {};
  const mk = (coordFn, size, base) => {
    const tab = new Uint16Array(size * 18);
    for (let x = 0; x < size; x++) {
      const cube = base(x);
      for (let m = 0; m < 18; m++) tab[x * 18 + m] = coordFn(cube.clone().turn(m));
    }
    return tab;
  };
  const fromTwist = (x) => { const c = new Cube(); for (let i = 6; i >= 0; i--) { c.co[i] = x % 3; x = (x / 3) | 0; } let s = 0; for (let i = 0; i < 7; i++) s += c.co[i]; c.co[7] = (3 - (s % 3)) % 3; return c; };
  const fromFlip = (x) => { const c = new Cube(); let s = 0; for (let i = 10; i >= 0; i--) { c.eo[i] = x % 2; x = (x / 2) | 0; s += c.eo[i]; } c.eo[11] = s % 2; return c; };
  T.twist = mk(twistCoord, 2187, fromTwist);
  T.flip = mk(flipCoord, 2048, fromFlip);
  // slice representatives by enumerating combinations of 4 positions out of 12
  {
    const tab = new Uint16Array(495 * 18);
    const reps = new Array(495);
    for (let a = 0; a < 9; a++) for (let b = a + 1; b < 10; b++) for (let cc = b + 1; cc < 11; cc++) for (let d = cc + 1; d < 12; d++) {
      const c = new Cube();
      const others = [0, 1, 2, 3, 4, 5, 6, 7];
      let oi = 0;
      const at = [a, b, cc, d];
      for (let i = 0; i < 12; i++) c.ep[i] = at.includes(i) ? 8 + at.indexOf(i) : others[oi++];
      reps[sliceCoord(c)] = c;
    }
    for (let x = 0; x < 495; x++) for (let m = 0; m < 18; m++) tab[x * 18 + m] = sliceCoord(reps[x].clone().turn(m));
    T.slice = tab;
  }
  const fromPerm = (get, set) => (x) => {
    const c = new Cube();
    const p = get(c);
    const n = p.length;
    const avail = Array.from({ length: n }, (_, i) => i);
    for (let i = 0; i < n; i++) {
      const f = FACT[n - 1 - i];
      const idx = (x / f) | 0;
      x -= idx * f;
      p[i] = avail.splice(idx, 1)[0];
    }
    set(c, p);
    return c;
  };
  const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];
  T.cornerPerm = mk(cornerPermCoord, 40320, fromPerm((c) => c.cp, (c, p) => { c.cp = p; }));
  T.udEdgePerm = mk(udEdgePermCoord, 40320, fromPerm((c) => c.ep.slice(0, 8), (c, p) => { for (let i = 0; i < 8; i++) c.ep[i] = p[i]; }));
  T.slicePerm = mk(slicePermCoord, 24, fromPerm((c) => c.ep.slice(8, 12).map((e) => e - 8), (c, p) => { for (let i = 0; i < 4; i++) c.ep[8 + i] = p[i] + 8; }));
  return T;
}
// ---------- pruning tables (BFS from the solved coordinate) ----------
function buildPruning(size, coordSolved, moveTab, moves) {
  const tab = new Uint8Array(size).fill(255);
  tab[coordSolved] = 0;
  let frontier = [coordSolved];
  let depth = 0;
  while (frontier.length > 0) {
    depth++;
    const next = [];
    for (const x of frontier) {
      const base = x * 18;
      for (const m of moves) {
        const y = moveTab[base + m];
        if (tab[y] === 255) { tab[y] = depth; next.push(y); }
      }
    }
    frontier = next;
  }
  return tab;
}
function buildPairPruning(sizeA, sizeB, solvedA, solvedB, tabA, tabB, moves) {
  // state = a * sizeB + b
  const size = sizeA * sizeB;
  const tab = new Uint8Array(size).fill(255);
  const start = solvedA * sizeB + solvedB;
  tab[start] = 0;
  let frontier = [start];
  let depth = 0;
  while (frontier.length > 0) {
    depth++;
    const next = [];
    for (const s of frontier) {
      const a = (s / sizeB) | 0, b = s % sizeB;
      const ba = a * 18, bb = b * 18;
      for (const m of moves) {
        const y = tabA[ba + m] * sizeB + tabB[bb + m];
        if (tab[y] === 255) { tab[y] = depth; next.push(y); }
      }
    }
    frontier = next;
  }
  return tab;
}

export const ALL_MOVES = Array.from({ length: 18 }, (_, i) => i);
export const PHASE2_MOVES = [0, 1, 2, 9, 10, 11, 4, 13, 16, 7]; // U U2 U' D D2 D' R2 F2 L2 B2 (move = face*3+power)

let TABLES = null;
export function initTables() {
  if (TABLES) return TABLES;
  const mv = buildMoveTables();
  const prune = {
    twistSlice: buildPairPruning(2187, 495, 0, SLICE_SOLVED, mv.twist, mv.slice, ALL_MOVES),
    flipSlice: buildPairPruning(2048, 495, 0, SLICE_SOLVED, mv.flip, mv.slice, ALL_MOVES),
    cornerSlice: buildPairPruning(40320, 24, 0, 0, mv.cornerPerm, mv.slicePerm, PHASE2_MOVES),
    edgeSlice: buildPairPruning(40320, 24, 0, 0, mv.udEdgePerm, mv.slicePerm, PHASE2_MOVES),
  };
  TABLES = { mv, prune };
  return TABLES;
}
