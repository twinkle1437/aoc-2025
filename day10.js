const { readFileSync } = require('fs');
const solver = require('javascript-lp-solver');
const dataRaw = readFileSync('input/day10.txt', 'utf-8').trim().split('\n');

// Part 1: BFS
let result1 = 0;

function toBitmask(indices) {
	let m = 0n;
	for (const i of indices) {
		m |= 1n << BigInt(i);
	}
	return m;
}

function parseListToken(token) {
	// token looks like "[1,2,3]" or "[]"
	const inner = token.slice(1, -1).trim();
	if (inner === '') return [];
	return inner.split(',').map((s) => Number(s.trim()));
}

for (const line of dataRaw) {
	const parts = line.trim().split(/\s+/);
	const lightsTok = parts[0];
	const wiring = parts.slice(1, parts.length - 1);
	// last token exists in original python but end is hardcoded to 0

	const lightsStr = lightsTok.slice(1, -1);
	const n = lightsStr.length;
	const startIndices = [];
	for (let i = 0; i < n; i++) {
		if (lightsStr[i] === '#') startIndices.push(i);
	}

	const buttonsLists = wiring.map(parseListToken);
	const startMask = toBitmask(startIndices);
	const buttons = buttonsLists.map((lst) => toBitmask(lst));
	const end = 0n;

	let current = new Set([startMask]);
	let iterations = 0;
	const seen = new Set();
	// BFS layers until end in current
	while (!current.has(end)) {
		const nx = new Set();
		for (const c of current) {
			for (const button of buttons) {
				nx.add(c ^ button);
			}
		}
		// avoid infinite loops: detect if we've seen this layer set before by serializing
		const key = Array.from(nx)
			.map((x) => x.toString())
			.sort()
			.join(',');
		if (seen.has(key)) {
			// no progress possible
			console.log('Unreachable end for line:', line);
			iterations = 0;
			break;
		}
		seen.add(key);
		current = nx;
		iterations += 1;
	}

	result1 += iterations;
}

console.log('Part 1 result:', result1);

// Part 2: Using LP solver
let result2 = 0;

for (const line of dataRaw) {
	// split by whitespace (handles multiple spaces)
	const parts = line.trim().split(/\s+/);
	if (parts.length < 2) continue;

	const lights = parts[0];
	const wiring = parts.slice(1, parts.length - 1);
	const joltage = parts[parts.length - 1];

	const lightsArr = lights
		.slice(1, -1)
		.split('')
		.map((c) => c === '#');
	const n = lightsArr.length;

	// parse buttons: strings like "[1,2,3]"
	const buttons = wiring.map((w) => {
		const inner = w.slice(1, -1).trim();
		if (inner === '') return [];
		return inner.split(',').map((s) => Number(s.trim()));
	});

	// parse end/joltage: something like "[1,2,3]"
	const endInner = joltage.slice(1, -1).trim();
	const end =
		endInner === '' ? [] : endInner.split(',').map((s) => Number(s.trim()));

	// build counter -> buttons mapping
	const countersToButtons = {};
	for (let i = 0; i < buttons.length; i++) {
		for (const flip of buttons[i]) {
			if (!countersToButtons[flip]) countersToButtons[flip] = [];
			countersToButtons[flip].push(i);
		}
	}

	// Build LP model for javascript-lp-solver
	// Minimize total presses: sum of button variables (integers >= 0)
	const model = {
		optimize: 'presses',
		opType: 'min',
		constraints: {},
		variables: {},
		ints: {},
	};

	// For each counter create a constraint: sum(buttons affecting it) == end[counter]
	for (let c = 0; c < end.length; c++) {
		model.constraints['c' + c] = { equal: end[c] };
	}

	// Create variables for each button
	for (let b = 0; b < buttons.length; b++) {
		const varName = 'b' + b;
		const varObj = { presses: 1 };
		// for each counter affected by this button, add coefficient 1 in that constraint
		for (let c = 0; c < end.length; c++) {
			if (countersToButtons[c] && countersToButtons[c].includes(b)) {
				varObj['c' + c] = 1;
			}
		}
		model.variables[varName] = varObj;
		model.ints[varName] = 1; // enforce integer solution
	}

	// Solve
	let presses = null;
	try {
		const result = solver.Solve(model);
		// If solver didn't find a feasible solution, result.feasible may be falsey
		if (!result || result.feasible === false) {
			console.log('No solution for line:', line);
			presses = 0;
		} else {
			// Sum button variables from the returned solution (safe fallback)
			let sum = 0;
			for (let b = 0; b < buttons.length; b++) {
				const v = result['b' + b];
				if (typeof v === 'number') sum += v;
			}
			// If solver returns result (objective), prefer it when present
			if (typeof result.result === 'number')
				presses = Math.round(result.result);
			else presses = sum;
		}
	} catch (e) {
		console.error('Solver error for line:', line, e && e.message);
		presses = 0;
	}

	result2 += Number(presses || 0);
}

console.log('Part 2 result:', result2);
