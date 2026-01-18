const { readFileSync } = require('fs');
const dataRaw = readFileSync('input/day11.txt', 'utf-8').trim();

function buildGraph(dataRaw) {
	const graph = new Map();
	dataRaw.split(/\r?\n/).forEach((line) => {
		line.trim();
		const [left, right = ''] = line.split(':').map((s) => s.trim());
		const neighbors = right.length ? right.split(/\s+/) : [];
		graph.set(left, neighbors);
	});
	// Ensure all referenced nodes exist
	for (const [, neighbors] of graph) {
		for (const n of neighbors) {
			if (!graph.has(n)) graph.set(n, []); // leafs like "out" might appear only on the right
		}
	}
	return graph;
}

// Part 1: DFS with memoization (assumes DAG)
let result1 = 0;

/**
 * Count paths in a DAG using DFS + memo. Detects cycles:
 * - If a cycle is found, throws an Error so caller can decide what to do.
 */
function countPathsDAG(graph, start, target) {
	const memo = new Map();
	const visiting = new Set();

	function dfs(node) {
		if (node === target) return 1;
		if (memo.has(node)) return memo.get(node);
		if (visiting.has(node)) {
			// cycle detected in a supposed DAG
			throw new Error('Cycle detected');
		}

		visiting.add(node);
		let total = 0;
		for (const nb of graph.get(node) || []) {
			total += dfs(nb);
		}
		visiting.delete(node);
		memo.set(node, total);
		return total;
	}

	return dfs(start);
}

/**
 * Count SIMPLE paths (no node repeats) with DFS + visited set.
 * (Correct even with cycles, but can be expensive for large dense graphs.)
 */
function countSimplePaths(graph, start, target) {
	const visited = new Set();

	function dfs(node) {
		if (node === target) return 1;
		visited.add(node);
		let total = 0;
		for (const nb of graph.get(node) || []) {
			if (!visited.has(nb)) {
				total += dfs(nb);
			}
		}
		visited.delete(node);
		return total;
	}

	return dfs(start);
}

/**
 * Main helper: count paths from 'you' to 'out'.
 * - Tries fast DAG counter first.
 * - If a cycle is detected, falls back to simple-path counting.
 */
function countPathsYouToOut(graph, start = 'you', target = 'out') {
	if (!graph.has(start)) {
		throw new Error(`Start node "${start}" not found in input.`);
	}
	if (!graph.has(target)) {
		// If target never appears, there are zero paths to it
		return 0;
	}

	try {
		// Fast path for DAGs
		return countPathsDAG(graph, start, target);
	} catch (e) {
		if (String(e.message || e).includes('Cycle detected')) {
			// Fall back to counting simple paths
			return countSimplePaths(graph, start, target);
		}
		throw e;
	}
}

const graph = buildGraph(dataRaw);
result1 = countPathsYouToOut(graph, 'you', 'out');
console.log('Part 1:', result1);

// Part 2: Count paths from all nodes to 'out' and sum those reachable from 'you'
let result2 = {};

/* -------------- Simple-path enumeration (works with cycles) ------------- */

function enumerateSimplePaths(graph, start, target) {
	const res = [];
	const path = [];
	const visited = new Set();

	function dfs(u) {
		path.push(u);
		if (u === target) {
			res.push([...path]);
			path.pop();
			return;
		}
		visited.add(u);
		for (const v of graph.get(u) || []) {
			if (!visited.has(v)) dfs(v);
		}
		visited.delete(u);
		path.pop();
	}

	dfs(start);
	return res;
}

// Convenience: count paths between any two nodes (DAG only)
// Throws if a cycle is detected.
function countBetweenDAG(graph, s, t) {
	return countPathsDAG(graph, s, t);
}

function analyzePathsWithMustVisit(graph, start, target, mustVisit = []) {
	// Try fast DAG math first
	try {
		// Count total paths (DAG)
		const total = countBetweenDAG(graph, start, target);

		// If we need both A and B:
		if (mustVisit.length === 2) {
			const [A, B] = mustVisit;
			const sA = countBetweenDAG(graph, start, A);
			const AB = countBetweenDAG(graph, A, B);
			const Bt = countBetweenDAG(graph, B, target);
			const sB = countBetweenDAG(graph, start, B);
			const BA = countBetweenDAG(graph, B, A);
			const At = countBetweenDAG(graph, A, target);

			const withBoth = sA * AB * Bt + sB * BA * At;
			return {
				totalPaths: total,
				pathsVisitingBoth: withBoth,
				paths: null,
			};
		} else {
			// If mustVisit is empty or single node, this is enough; for parity with spec, return total
			return { totalPaths: total, pathsVisitingBoth: null, paths: null };
		}
	} catch {
		// Cycle detected: switch to enumeration of simple paths and filter.
		const paths = enumerateSimplePaths(graph, start, target);
		const total = paths.length;
		let withBoth = null;

		if (mustVisit.length === 2) {
			const [A, B] = mustVisit;
			withBoth = paths.filter(
				(p) => p.includes(A) && p.includes(B)
			).length;
		}

		return { totalPaths: total, pathsVisitingBoth: withBoth, paths };
	}
}

const graph2 = buildGraph(dataRaw);
result2 = analyzePathsWithMustVisit(graph2, 'svr', 'out', ['dac', 'fft']);
console.log('Part 2:', result2.pathsVisitingBoth);
