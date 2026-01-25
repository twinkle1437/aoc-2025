const { readFileSync } = require('fs');
const data = readFileSync('input/day1.txt', 'utf-8').trim().split('\n');

const rotations = data.map((entry) => {
	if (!/^[LR]\d+$/.test(entry)) {
		throw new Error(`Invalid entry: ${entry}`);
	}
	const direction = entry.charAt(0);
	const magnitude = parseInt(entry.slice(1), 10);
	return direction === 'L' ? -magnitude : magnitude;
});

let dialPoint1 = 50;
let result1 = 0;

rotations.forEach((move) => {
	dialPoint1 += move;
	dialPoint1 = dialPoint1 % 100;
	if (dialPoint1 < 0) {
		dialPoint1 += 100;
	}
	if (dialPoint1 === 0) {
		result1 += 1;
	}
});

console.log(`Part 1: ${result1}`);

let dialPoint2 = 50;
let result2 = 0;

rotations.forEach((move) => {
	let start = dialPoint2;
	dialPoint2 += move;
	if (start !== 0 && dialPoint2 <= 0) result2++;
	result2 += Math.floor(Math.abs(dialPoint2) / 100);
	dialPoint2 = dialPoint2 % 100;
	if (dialPoint2 < 0) {
		dialPoint2 += 100;
	}
});

console.log(`Part 2: ${result2}`);
