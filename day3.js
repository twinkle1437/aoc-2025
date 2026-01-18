const { readFileSync } = require('fs');
const dataRaw = readFileSync('input/day3.txt', 'utf-8').trim().split('\n');

let result1 = 0;
let result2 = 0;

// Part 1
dataRaw.forEach((line) => {
	const digits = line.match(/\d/g);
	if (digits && digits.length >= 2) {
		let largest1 = -1;
		let largest2 = -1;

		for (let i = 0; i < digits.length; i++) {
			const digit = parseInt(digits[i]);
			if (i !== digits.length - 1 && digit > largest1) {
				largest1 = digit;
				largest2 = parseInt(digits[i + 1]);
			} else if (digit > largest2) {
				largest2 = digit;
			}
		}

		result1 += parseInt([largest1, largest2].join(''));
	}
});

console.log('Result 1:', result1);

// Part 2
dataRaw.forEach((line) => {
	const digits = line.match(/\d/g);
	if (digits && digits.length >= 12) {
		// Keep 12 digits by greedily selecting the largest digit at each position
		let result = [];
		let start = 0;

		for (let i = 0; i < 12; i++) {
			let maxDigit = -1;
			let maxIndex = -1;
			// Search from start to length - remaining digits needed
			for (let j = start; j <= digits.length - (12 - i); j++) {
				if (parseInt(digits[j]) > maxDigit) {
					maxDigit = parseInt(digits[j]);
					maxIndex = j;
				}
			}
			result.push(maxDigit);
			start = maxIndex + 1;
		}

		result2 += parseInt(result.join(''));
	}
});

console.log('Result 2:', result2);
