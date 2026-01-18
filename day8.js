const { readFileSync } = require('fs');
const dataRaw = readFileSync('input/day8.txt', 'utf-8').trim();
const data = dataRaw.split('\n').map((line) => line.split(',').map(Number));

function timer(fn, name) {
	return function (...args) {
		const start = process.hrtime.bigint();
		const result = fn(...args);
		const end = process.hrtime.bigint();
		const durationSec = Number(end - start) / 1e9;
		console.log(`[${name}] Result: ${result}`);
		if (durationSec < 1) {
			console.log(
				`[${name}] Time: ${(durationSec * 1000).toFixed(4)} ms`
			);
		} else {
			console.log(`[${name}] Time: ${durationSec.toFixed(4)} s`);
		}
		return result;
	};
}

function distSq(p1, p2) {
	return (p1[0] - p2[0]) ** 2 + (p1[1] - p2[1]) ** 2 + (p1[2] - p2[2]) ** 2;
}

function getPairs(points) {
	const pairs = [];
	for (let i = 0; i < points.length; i++) {
		for (let j = i + 1; j < points.length; j++) {
			pairs.push([distSq(points[i], points[j]), i, j]);
		}
	}
	return pairs;
}

function part_1(data) {
	const points = data;
	const pairs = getPairs(points);
	pairs.sort((a, b) => a[0] - b[0]);
	const topPairs = pairs.slice(0, 1000);

	const components = points.map((_, i) => new Set([i]));

	for (const [, i, j] of topPairs) {
		const idx_i = components.findIndex((c) => c.has(i));
		const idx_j = components.findIndex((c) => c.has(j));
		if (idx_i !== idx_j) {
			for (const v of components[idx_j]) components[idx_i].add(v);
			components.splice(idx_j, 1);
		}
	}

	console.log('Final Components:', components);

	const sizes = components.map((c) => c.size).sort((a, b) => b - a);
	console.log('Component Sizes:', sizes);
	return sizes[0] * sizes[1] * sizes[2];
}

function part_2(data) {
	const points = data;
	const pairs = getPairs(points);
	pairs.sort((a, b) => a[0] - b[0]);

	const components = points.map((_, i) => new Set([i]));

	for (const [, i, j] of pairs) {
		const idx_i = components.findIndex((c) => c.has(i));
		const idx_j = components.findIndex((c) => c.has(j));
		if (idx_i !== idx_j) {
			for (const v of components[idx_j]) components[idx_i].add(v);
			components.splice(idx_j, 1);
			if (components.length === 1) {
				return points[i][0] * points[j][0];
			}
		}
	}
	return 0;
}

const timedPart1 = timer(part_1, 'part_1');
const timedPart2 = timer(part_2, 'part_2');

function main() {
	timedPart1(data);
	timedPart2(data);
}

main();
