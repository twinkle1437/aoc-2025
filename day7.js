const { readFileSync } = require('fs');
const dataRaw = readFileSync('input/day7.txt', 'utf-8').split('\n');
const data = dataRaw.map((line) => line.split(''));

// Part 1
let result1 = 0;
let beams = [data[0].indexOf('S')];
for (let line of data) {
	let newBeams = new Set();
	for (let y of beams) {
		if (line[y] === '^') {
			newBeams.add(y - 1);
			newBeams.add(y + 1);
			result1++;
		} else {
			newBeams.add(y);
		}
		beams = Array.from(newBeams);
	}
}

console.log('Part 1 Result:', result1);

// Part 2
let beamsMap = {};
beamsMap[data[0].indexOf('S')] = 1;
let result2 = 1;
for (let line of data) {
	let newBeamsMap = {};
	for (let i = 0; i < line.length; i++) {
		newBeamsMap[i] = 0;
	}
	for (let y in beamsMap) {
		if (line[y] === '^') {
			newBeamsMap[+y - 1] += beamsMap[y];
			newBeamsMap[+y + 1] += beamsMap[y];
			result2 += beamsMap[y];
		} else {
			newBeamsMap[y] += beamsMap[y];
		}
	}
	beamsMap = newBeamsMap;
}

console.log('Part 2 Result:', result2);
