const { readFileSync } = require('fs');
const dataRaw = readFileSync('input/day5.txt', 'utf-8').trim().split('\n');

const emptyIndex = dataRaw.indexOf('');
const ranges = dataRaw.slice(0, emptyIndex).map((r) => {
	return r.split('-').map((i) => Number(i));
});
const ids = dataRaw.slice(emptyIndex + 1).map((i) => Number(i));
const data = { ranges, ids };

console.log(data);

let result1 = 0;
let result2 = 0;

for (const id of data.ids) {
	for (const [min, max] of data.ranges) {
		if (id >= min && id <= max) {
			result1++;
			break;
		}
	}
}

console.log('Result 1:', result1);

const sortedRanges = [...data.ranges].sort((a, b) => a[0] - b[0]);
const mergedRanges = [];
for (const [min, max] of sortedRanges) {
	if (
		mergedRanges.length > 0 &&
		mergedRanges[mergedRanges.length - 1][1] >= min - 1
	) {
		mergedRanges[mergedRanges.length - 1][1] = Math.max(
			mergedRanges[mergedRanges.length - 1][1],
			max
		);
	} else {
		mergedRanges.push([min, max]);
	}
}
for (const [min, max] of mergedRanges) {
	result2 += max - min + 1;
}

console.log('Result 2:', result2);
