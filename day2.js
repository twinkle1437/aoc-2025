const { readFileSync } = require('fs');
const dataRaw = readFileSync('input/day2.txt', 'utf-8').trim();

const data = dataRaw.split(',').map((pair) => {
	const [start, end] = pair.split('-');
	return [Number(start), Number(end)];
});

let result1 = 0;
let result2 = 0;

data.forEach((pair) => {
	for (let i = pair[0]; i <= pair[1]; i++) {
		const digits = String(i).split('');
		if (digits.length % 2 === 0) {
			const mid = digits.length / 2;
			const firstHalf = digits.slice(0, mid).join('');
			const secondHalf = digits.slice(mid).join('');
			if (firstHalf === secondHalf) {
				result1 += i;
			}
		}
	}
});

console.log('Result 1:', result1);

data.forEach((pair) => {
	for (let i = pair[0]; i <= pair[1]; i++) {
		const str = String(i);
		for (let len = 1; len <= Math.floor(str.length / 2); len++) {
			if (str.length % len === 0) {
				const seq = str.slice(0, len);
				if (seq.repeat(str.length / len) === str) {
					result2 += i;
					break;
				}
			}
		}
	}
});

console.log('Result 2:', result2);
