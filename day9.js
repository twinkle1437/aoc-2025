const { readFileSync } = require('fs');
const dataRaw = readFileSync('input/day9.txt', 'utf-8').trim();
const data = dataRaw.split('\n').map((line) => line.split(',').map(Number));

// Part 1
let result1 = 0;
for (let i = 0; i < data.length; i++) {
	const [x1, y1] = data[i];
	for (let j = i + 1; j < data.length; j++) {
		const [x2, y2] = data[j];
		const width = Math.abs(x1 - x2) + 1;
		const height = Math.abs(y1 - y2) + 1;
		const area = width * height;
		if (area > result1) result1 = area;
	}
}
console.log(`Part 1 Result: ${result1}`);

// Part 2
let result2 = 0;

// Build vertical and horizontal polygon edges (normalized so min..max)
function buildEdges(P) {
	const n = P.length;
	const vEdges = []; // {x, y1, y2} with y1<y2
	const hEdges = []; // {y, x1, x2} with x1<x2
	for (let i = 0; i < n; i++) {
		const [x1, y1] = P[i];
		const [x2, y2] = P[(i + 1) % n];
		if (x1 === x2) {
			const ylo = Math.min(y1, y2);
			const yhi = Math.max(y1, y2);
			if (ylo !== yhi) vEdges.push({ x: x1, y1: ylo, y2: yhi });
		} else if (y1 === y2) {
			const xlo = Math.min(x1, x2);
			const xhi = Math.max(x1, x2);
			if (xlo !== xhi) hEdges.push({ y: y1, x1: xlo, x2: xhi });
		} else {
			throw new Error(
				`Non-orthogonal edge: (${x1},${y1})->(${x2},${y2})`
			);
		}
	}
	return { vEdges, hEdges };
}

// For a given y0, compute the *inside* x-intervals along that scanline,
// using vertical edges and the half-open rule: include edges with y1 <= y0 < y2.
function xIntervalsAtY(y0, vEdges) {
	const xs = [];
	for (let i = 0; i < vEdges.length; i++) {
		const e = vEdges[i];
		if (e.y1 <= y0 && y0 < e.y2) xs.push(e.x);
	}
	if (xs.length === 0) return [];
	xs.sort((a, b) => a - b);
	const intervals = [];
	for (let i = 0; i + 1 < xs.length; i += 2) {
		intervals.push([xs[i], xs[i + 1]]); // closed interval on boundary
	}
	return intervals; // disjoint, sorted by start
}

// For a given x0, compute the *inside* y-intervals along that scanline,
// using horizontal edges and the half-open rule: include edges with x1 <= x0 < x2.
function yIntervalsAtX(x0, hEdges) {
	const ys = [];
	for (let i = 0; i < hEdges.length; i++) {
		const e = hEdges[i];
		if (e.x1 <= x0 && x0 < e.x2) ys.push(e.y);
	}
	if (ys.length === 0) return [];
	ys.sort((a, b) => a - b);
	const intervals = [];
	for (let i = 0; i + 1 < ys.length; i += 2) {
		intervals.push([ys[i], ys[i + 1]]);
	}
	return intervals;
}

// Given sorted disjoint intervals [l,r] and a query segment [a,b] (a<=b),
// return true iff there exists an interval that fully covers [a,b].
function coveredByOneInterval(intervals, a, b) {
	// Binary search rightmost interval with start <= a
	let lo = 0,
		hi = intervals.length - 1,
		idx = -1;
	while (lo <= hi) {
		const mid = (lo + hi) >> 1;
		if (intervals[mid][0] <= a) {
			idx = mid;
			lo = mid + 1;
		} else {
			hi = mid - 1;
		}
	}
	if (idx < 0) return false;
	return intervals[idx][1] >= b;
}

const n = data.length;
if (n < 2) return 0;

// Deduplicate red data; also gather unique x and y for which we must precompute intervals
const seen = new Set();
const reds = [];
const xSet = new Set();
const ySet = new Set();
for (const [x, y] of data) {
	const key = x + ',' + y;
	if (!seen.has(key)) {
		seen.add(key);
		reds.push([x, y]);
		xSet.add(x);
		ySet.add(y);
	}
}

const { vEdges, hEdges } = buildEdges(data);

// Precompute intervals for every unique y (using vertical edges) and unique x (using horizontal edges)
const yVals = Array.from(ySet).sort((a, b) => a - b);
const xVals = Array.from(xSet).sort((a, b) => a - b);

const xIntervalsMap = new Map(); // y -> intervals in x
for (let i = 0; i < yVals.length; i++) {
	const y0 = yVals[i];
	xIntervalsMap.set(y0, xIntervalsAtY(y0, vEdges));
}

const yIntervalsMap = new Map(); // x -> intervals in y
for (let i = 0; i < xVals.length; i++) {
	const x0 = xVals[i];
	yIntervalsMap.set(x0, yIntervalsAtX(x0, hEdges));
}

// Check all red pairs
const R = reds.length;
for (let i = 0; i < R; i++) {
	const [x1, y1] = reds[i];
	for (let j = i + 1; j < R; j++) {
		const [x2, y2] = reds[j];
		const xa = Math.min(x1, x2),
			xb = Math.max(x1, x2);
		const ya = Math.min(y1, y2),
			yb = Math.max(y1, y2);

		// Degenerate 1x1 (same point) can't happen since i<j; 1xN and Nx1 are allowed.
		// Validate all four sides are fully inside/boundary:
		const ivYmin = xIntervalsMap.get(ya);
		const ivYmax = xIntervalsMap.get(yb);
		if (!ivYmin || !ivYmax) continue;
		if (!coveredByOneInterval(ivYmin, xa, xb)) continue;
		if (!coveredByOneInterval(ivYmax, xa, xb)) continue;

		const ivXmin = yIntervalsMap.get(xa);
		const ivXmax = yIntervalsMap.get(xb);
		if (!ivXmin || !ivXmax) continue;
		if (!coveredByOneInterval(ivXmin, ya, yb)) continue;
		if (!coveredByOneInterval(ivXmax, ya, yb)) continue;

		// Rectangle is valid; area counts tiles inclusively
		const area = (xb - xa + 1) * (yb - ya + 1);
		if (area > result2) result2 = area;
	}
}
console.log(`Part 2 Result: ${result2}`);
