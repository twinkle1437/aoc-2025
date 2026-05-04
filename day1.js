const { readFileSync } = require('fs');
const data = readFileSync('input/day1.txt', 'utf8').trim().split(/\r?\n/);

const moves = data.map((entry) => {
	if (!entry || entry.length < 2) throw new Error(`Invalid entry: ${entry}`);
	const dir = entry[0];
	const n = Number(entry.slice(1));
	if (!(dir === 'L' || dir === 'R') || !Number.isInteger(n))
		throw new Error(`Invalid entry: ${entry}`);
	return dir === 'L' ? -n : n;
});

let absPos = 50;
let part1 = 0;
let part2 = 0;

for (const move of moves) {
	const prev = absPos;
	absPos += move;
	const norm = ((absPos % 100) + 100) % 100;
	if (norm === 0) part1++;
	part2 += Math.abs(Math.floor(absPos / 100) - Math.floor(prev / 100));
}

console.log(`Part 1: ${part1}`);
console.log(`Part 2: ${part2}`);
