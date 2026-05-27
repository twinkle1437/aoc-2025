# Advent of Code 2025

Solutions for [Advent of Code 2025](https://adventofcode.com/) written in
JavaScript for Node.js.

Each day is implemented as a standalone script named `dayN.js`. Inputs are read
from `input/dayN.txt`, and each script prints the answers for both parts.

## Running

```sh
node day1.js
```

Replace `day1.js` with the day you want to run.

Most solutions only use built-in Node.js modules. Day 10 also uses
`javascript-lp-solver`, so install it before running that day:

```sh
npm install javascript-lp-solver
node day10.js
```

## Solution Index

| Day | File | Approach |
| --- | --- | --- |
| 1 | `day1.js` | Simulates left and right moves around a 100-position dial, tracking zero hits and full rotations crossed. |
| 2 | `day2.js` | Scans numeric ranges for repeated digit patterns: exact two-half repeats for part 1 and any repeated substring period for part 2. |
| 3 | `day3.js` | Extracts digits from each line and greedily chooses the largest valid subsequences needed for the calibration totals. |
| 4 | `day4.js` | Processes a grid of `@` cells, counting sparse cells by eight-neighbor adjacency, then repeatedly removes cells that fall below the neighbor threshold. |
| 5 | `day5.js` | Checks IDs against allowed ranges, then sorts and merges overlapping or adjacent ranges to count the total covered IDs. |
| 6 | `day6.js` | Evaluates column-based arithmetic expressions, first using parsed columns and then rebuilding multi-digit values from fixed-width input columns. |
| 7 | `day7.js` | Simulates beam paths through splitter rows, using a set for reachable beam positions and a position-count map for multiplicity. |
| 8 | `day8.js` | Builds all 3D point pairs by squared distance, then uses component merging to solve clustering and final connection calculations. |
| 9 | `day9.js` | Finds maximum inclusive rectangle area from point pairs, then validates rectangles inside an orthogonal polygon with precomputed scanline intervals. |
| 10 | `day10.js` | Uses bitmask BFS for light toggles in part 1 and integer linear programming for minimum button presses in part 2. |
| 11 | `day11.js` | Builds a directed graph and counts paths with memoized DFS, falling back to simple-path enumeration when cycles appear. |
| 12 | `day12.js` | Parses polyomino-like shapes, generates unique rotations/reflections, and uses bitset-backed backtracking to test whether regions can be tiled. |

## Repository Layout

```text
.
├── day1.js ... day12.js
├── input/
│   └── day1.txt ... day12.txt
└── README.md
```
