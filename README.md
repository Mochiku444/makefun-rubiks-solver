# Six-View Two-Phase — a Rubik's Cube solver

[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Mochiku444/makefun-rubiks-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Mochiku444/makefun-rubiks-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

A deterministic two-phase (Kociemba) solver for the make.fun "Build the best
Rubik's Cube solver" bounty, in dependency-free Node (`main.ts`, plain
JavaScript with erasable-type syntax only). It reads each scrambled cube from
`/input/<id>/cube.txt` and writes a half-turn-metric solution to
`/output/<id>/solution.txt`.

How it works:

- **Coordinates and tables built at startup** — twist, flip and slice
  coordinates for phase 1; corner permutation, UD-edge permutation and
  slice permutation for phase 2; BFS pruning tables over the paired
  coordinates (twist×slice, flip×slice, corner×slice, edge×slice). Nothing
  is shipped as data: the tables are rebuilt from the six basic turns on
  every run, so the repository stays a few dozen kilobytes.
- **Optimisation loop** — after a first solution (at most 22 moves), the
  search repeats with a shrinking length cap under a fixed **node budget**:
  the budget is counted in search nodes, never in time, so two runs of the
  program produce byte-identical answers.
- **Six views of every cube** — the two-phase search runs on three phase
  axes (the cube rotated so U, F or R is the phase axis; the rotations are
  derived from the net's 3D geometry) times the cube and its inverse, and
  the shortest solution found wins.

Measured on the kit's practice set: **666,633** against the house baseline's
564,967 (solutions average about 19 moves against the baseline's 21–22), the
whole set solved in roughly 25 seconds of the 60-second wall, and identical
output across repeated runs. On 30 random 16–18-move scrambles it solved
every cube, averaging 18.2 moves (worst 21).

Run it locally:

```
mkdir -p out
MAKEFUN_INPUT_DIR=<practice>/input MAKEFUN_OUTPUT_DIR=out node main.ts
```
