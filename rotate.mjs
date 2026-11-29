// Whole-cube rotations, derived from the net's geometry: every facelet gets a 3D
// position and an outward normal; a rotation (a signed permutation matrix) moves each
// sticker to the facelet whose position and normal are the rotated ones. Solving a
// rotated cube and mapping each move's face back through the rotation solves the
// original, which gives the two-phase search three different axes to work on.

const FACE_NORMAL = {
  U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1],
};
// Facelet (face, row, col), row/col 0..2 as the face is seen from outside (the net in
// checker/cube.mjs's header), to its 3D position on the surface.
function faceletPos(face, row, col) {
  switch (face) {
    case 'U': return [col - 1, 1, row - 1];
    case 'D': return [col - 1, -1, 1 - row];
    case 'F': return [col - 1, 1 - row, 1];
    case 'B': return [1 - col, 1 - row, -1];
    case 'R': return [1, 1 - row, 1 - col];
    case 'L': return [-1, 1 - row, col - 1];
  }
}
const FACES = 'URFDLB';
const KEY = (p, n) => p.join(',') + '|' + n.join(',');
const BY_KEY = new Map();
for (const face of FACES) {
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
    const idx = FACES.indexOf(face) * 9 + row * 3 + col;
    BY_KEY.set(KEY(faceletPos(face, row, col), FACE_NORMAL[face]), idx);
  }
}

// A rotation is a function on [x, y, z]. Returns { perm, faceBack }: perm[i] is where the
// sticker at facelet i moves to; faceBack maps a face of the rotated cube to the face of
// the original cube a turn of it corresponds to.
export function makeRotation(fn) {
  const perm = new Array(54);
  for (const face of FACES) {
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      const idx = FACES.indexOf(face) * 9 + row * 3 + col;
      const p = fn(faceletPos(face, row, col));
      const n = fn(FACE_NORMAL[face]);
      perm[idx] = BY_KEY.get(KEY(p, n));
    }
  }
  const faceBack = {};
  for (const face of FACES) {
    const n = fn(FACE_NORMAL[face]);
    for (const g of FACES) if (FACE_NORMAL[g].join(',') === n.join(',')) faceBack[g] = face;
  }
  return { perm, faceBack };
}

export const ROTATIONS = [
  makeRotation(([x, y, z]) => [x, y, z]),          // U stays the phase axis
  makeRotation(([x, y, z]) => [x, z, -y]),         // F moves to U
  makeRotation(([x, y, z]) => [-y, x, z]),         // R moves to U
];

export function rotateFacelets(s, perm) {
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[perm[i]] = s[i];
  return out.join('');
}

export function mapMovesBack(moves, faceBack) {
  return moves.map((m) => {
    const face = FACES[(m / 3) | 0];
    const back = faceBack[face];
    return FACES.indexOf(back) * 3 + (m % 3);
  });
}
