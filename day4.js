const { readFileSync } = require('fs');
const dataRaw = readFileSync('input/day4.txt', 'utf-8').trim().split('\n');
const data = dataRaw.map((line) => line.split(''));

let result1 = 0;
let result2 = 0;

const adjacent = [
	[0, 1],
	[1, 0],
	[0, -1],
	[-1, 0],
	[1, 1],
	[1, -1],
	[-1, 1],
	[-1, -1],
];

// Part 1
for (let y = 0; y < data.length; y++) {
	for (let x = 0; x < data[y].length; x++) {
		let cur = data[y][x];
		let adjacentCount = 0;
		if (cur !== '@') continue;
		adjacent.forEach(([dx, dy]) => {
			const nx = x + dx;
			const ny = y + dy;
			if (
				ny >= 0 &&
				ny < data.length &&
				nx >= 0 &&
				nx < data[ny].length
			) {
				if (data[ny][nx] === '@') {
					adjacentCount++;
				}
			}
		});
		if (adjacentCount < 4) {
			result1++;
		}
	}
}

console.log('Result 1:', result1);

// Part 2
let found = true;

while (found) {
	found = false;
	for (let y = 0; y < data.length; y++) {
		for (let x = 0; x < data[y].length; x++) {
			let cur = data[y][x];
			let adjacentCount = 0;
			if (cur !== '@') continue;
			adjacent.forEach(([dx, dy]) => {
				const nx = x + dx;
				const ny = y + dy;
				if (
					ny >= 0 &&
					ny < data.length &&
					nx >= 0 &&
					nx < data[ny].length
				) {
					if (data[ny][nx] === '@') {
						adjacentCount++;
					}
				}
			});
			if (adjacentCount < 4) {
				result2++;
				data[y][x] = '.';
				found = true;
			}
		}
	}
}

console.log('Result 2:', result2);
