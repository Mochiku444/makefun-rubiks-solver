// Rubik's Cube solver entry: reads every instance under /input, solves each cube with a
// two-phase search that keeps optimising under a fixed node budget (deterministic: the
// budget is counted in search nodes, never in time), and writes /output/<id>/solution.txt.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FACES, initTables } from './cube.mjs';
import { solveAll } from './solver.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODE_BUDGET_PER_CUBE = 50000000;

const tables = initTables();
const moveName = (m) => FACES[(m / 3) | 0] + ['', '2', "'"][m % 3];
for (const id of readdirSync(I).sort()) {
  const s = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const sol = solveAll(s, tables, NODE_BUDGET_PER_CUBE);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (sol ?? []).map(moveName).join(' ') + '\n');
}
