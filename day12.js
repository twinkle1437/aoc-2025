// solve.js
// Node 18+
//
// Reads day12.txt, counts how many regions are feasible.
//
// Strategy:
//  - Parse shapes and regions
//  - Precompute unique orientations per shape (dihedral group D4)
//  - For each region:
//      - Enumerate all placements for every shape type
//      - Backtracking to pick exactly the requested counts without overlap

const fs = require('fs');

// ---------- Utilities ----------
function rotate90(cells) {
	// cells: array of [x,y]
	// rotate around origin then re-normalize
	let rotated = cells.map(([x, y]) => [-y, x]);
	return normalize(rotated);
}
function flipH(cells) {
	// horizontal flip across y-axis
	let flipped = cells.map(([x, y]) => [-x, y]);
	return normalize(flipped);
}
function normalize(cells) {
	// shift so min x = 0, min y = 0; sort for stable dedupe
	let minX = Math.min(...cells.map((c) => c[0]));
	let minY = Math.min(...cells.map((c) => c[1]));
	let norm = cells.map(([x, y]) => [x - minX, y - minY]);
	norm.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
	return norm;
}
function keyOf(cells) {
	return cells.map(([x, y]) => `${x},${y}`).join(';');
}

function dihedralVariants(base) {
	// generate up to 8 variants (R0..R270 × optional flip)
	// dedupe by key
	const seen = new Set();
	const out = [];

	const add = (cells) => {
		const k = keyOf(cells);
		if (!seen.has(k)) {
			seen.add(k);
			out.push(cells);
		}
	};

	let r0 = normalize(base);
	let r1 = rotate90(r0);
	let r2 = rotate90(r1);
	let r3 = rotate90(r2);

	[r0, r1, r2, r3].forEach((r) => add(r));

	// horizontal flips of each rotation
	[r0, r1, r2, r3].forEach((r) => add(normalize(flipH(r))));

	return out;
}

// A compact bitset: Uint32Array covering W*H bits.
// index of cell (x,y) = y*W + x
function makeBitset(numBits) {
	const n = Math.ceil(numBits / 32);
	return new Uint32Array(n);
}
function bsClone(bs) {
	return new Uint32Array(bs);
}
function bsOrInPlace(target, src) {
	for (let i = 0; i < target.length; i++) target[i] |= src[i];
}
function bsIntersects(a, b) {
	for (let i = 0; i < a.length; i++) if (a[i] & b[i]) return true;
	return false;
}
function bsFromCells(cells, W, H) {
	const bs = makeBitset(W * H);
	for (const idx of cells) {
		const word = idx >>> 5;
		const bit = idx & 31;
		bs[word] |= 1 << bit;
	}
	return bs;
}

// ---------- Parse input ----------
function parseInput(txt) {
	// Input format:
	// <index>:
	// rows...
	// (blank)
	// ...
	// Then many lines like "WxH: c0 c1 c2 ..."
	//
	const lines = txt.replace(/\r/g, '').split('\n');

	const shapes = [];
	let i = 0;

	// parse shapes
	while (i < lines.length) {
		const line = lines[i].trim();
		if (line === '') {
			i++;
			continue;
		}

		// shape header like "0:"
		const m = line.match(/^(\d+):\s*$/);
		if (!m) break;

		const idx = Number(m[1]);
		i++;

		// read shape rows until blank or next header
		const rows = [];
		while (
			i < lines.length &&
			lines[i].trim() !== '' &&
			!/^\d+:$/.test(lines[i].trim())
		) {
			rows.push(lines[i]);
			i++;
		}

		const cells = [];
		for (let y = 0; y < rows.length; y++) {
			const row = rows[y];
			for (let x = 0; x < row.length; x++) {
				if (row[x] === '#') cells.push([x, y]);
			}
		}
		shapes[idx] = normalize(cells);
	}

	// parse regions
	const regions = [];
	for (; i < lines.length; i++) {
		const s = lines[i].trim();
		if (!s) continue;
		const m = s.match(/^(\d+)x(\d+):\s+(.+)$/);
		if (!m) continue;
		const W = Number(m[1]);
		const H = Number(m[2]);
		const counts = m[3].trim().split(/\s+/).map(Number);
		regions.push({ W, H, counts });
	}

	return { shapes, regions };
}

// ---------- Placement generation ----------
function placementsForShapeInRegion(shapeOrientations, W, H) {
	// Return an array of placements, each is a prebuilt bitset
	// We generate placements for a single shape TYPE across all its orientations,
	// but we don't distinguish which orientation later (rotation/flip is allowed).
	const placements = [];

	for (const orient of shapeOrientations) {
		// bounding box
		const maxX = Math.max(...orient.map((c) => c[0]));
		const maxY = Math.max(...orient.map((c) => c[1]));
		for (let oy = 0; oy + maxY < H; oy++) {
			for (let ox = 0; ox + maxX < W; ox++) {
				const absIdx = [];
				let ok = true;
				for (const [dx, dy] of orient) {
					const x = ox + dx,
						y = oy + dy;
					if (x < 0 || y < 0 || x >= W || y >= H) {
						ok = false;
						break;
					}
					absIdx.push(y * W + x);
				}
				if (!ok) continue;
				placements.push(bsFromCells(absIdx, W, H));
			}
		}
	}
	return placements;
}

// ---------- Solver (backtracking with pruning) ----------
function canFitRegion(W, H, counts, shapeOrientations) {
	const totalAreaNeeded = counts.reduce(
		(acc, c, t) => acc + c * shapeOrientations[t][0].length,
		0
	);
	if (totalAreaNeeded > W * H) return false; // area necessary condition

	// Generate candidate placement sets for each type
	const perTypePlacements = shapeOrientations.map((orients, t) => {
		if (!counts[t]) return []; // not needed
		return placementsForShapeInRegion(orients, W, H);
	});

	// Quick feasibility: enough placements to even pick count[t]
	for (let t = 0; t < counts.length; t++) {
		if (counts[t] > 0 && perTypePlacements[t].length < counts[t])
			return false;
	}

	// Order shape types by increasing branching factor (more constrained first)
	const typesOrder = counts
		.map((c, t) => ({
			t,
			c,
			n: perTypePlacements[t] ? perTypePlacements[t].length : 0,
			area: shapeOrientations[t]?.[0]?.length || 0,
		}))
		.filter((x) => x.c > 0)
		.sort((a, b) => {
			// primary: fewer candidates per required piece
			const ra = a.n / a.c,
				rb = b.n / b.c;
			if (ra !== rb) return ra - rb;
			// tie-breaker: larger area first (tends to prune earlier)
			if (b.area !== a.area) return b.area - a.area;
			return a.t - b.t;
		})
		.map((x) => x.t);

	// Precompute per-type arrays sorted by how early they collide (heuristic):
	// For speed, just leave as is; real tuning can sort by density.

	const occupied0 = makeBitset(W * H);

	// We'll pick exactly count[t] placements from perTypePlacements[t] without overlaps.
	function dfs(typeIdx, occupied) {
		if (typeIdx === typesOrder.length) return true; // all types placed

		const t = typesOrder[typeIdx];
		const need = counts[t];
		const candidates = perTypePlacements[t];

		// Early pruning: if even placing the smallest 'need' non-overlapping is impossible
		// we don't have a fast bound; we rely on overlap checks below.

		// Choose placements recursively. We need to pick `need` of them.
		// Simple combination backtracking with overlap checks.
		return pickKNonOverlapping(0, 0, occupied);

		function pickKNonOverlapping(startIdx, picked, occ) {
			if (picked === need) {
				// move to next type
				return dfs(typeIdx + 1, occ);
			}
			// Not enough remaining candidates to finish?
			if (candidates.length - startIdx < need - picked) return false;

			// Branch: try each remaining candidate
			for (let i = startIdx; i < candidates.length; i++) {
				const p = candidates[i];
				if (bsIntersects(occ, p)) continue;
				const nextOcc = bsClone(occ);
				bsOrInPlace(nextOcc, p);
				if (pickKNonOverlapping(i + 1, picked + 1, nextOcc))
					return true;
			}
			return false;
		}
	}

	return dfs(0, occupied0);
}

// ---------- Main ----------
function main() {
	const raw = fs.readFileSync('input/day12.txt', 'utf8');
	const { shapes, regions } = parseInput(raw);

	// Build unique orientations for every shape index present.
	const shapeOrientations = shapes.map((base) => dihedralVariants(base));

	let feasibleCount = 0;

	for (let r = 0; r < regions.length; r++) {
		const { W, H, counts } = regions[r];
		// Normalize counts length to number of shapes
		const normalized = counts.slice();
		while (normalized.length < shapeOrientations.length) normalized.push(0);

		const ok = canFitRegion(W, H, normalized, shapeOrientations);
		if (ok) feasibleCount++;
	}

	console.log(feasibleCount);
}

if (require.main === module) {
	main();
}
