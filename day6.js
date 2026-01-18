const { readFileSync } = require('fs');
const dataRaw = readFileSync('input/day6.txt', 'utf-8').split('\n');

const data = dataRaw.map((line) => line.split(' ').filter((c) => c !== ''));

// part 1
let result1 = 0;

const cal = {
	'+': (a, b) => a + b,
	'*': (a, b) => a * b,
};

for (let i = 0; i < data[0].length; i++) {
	const op = data[data.length - 1][i];
	let res = Number(data[0][i]);
	for (let j = 1; j < data.length - 1; j++) {
		let cur = Number(data[j][i]);
		res = cal[op](res, cur);
	}
	result1 += res;
}

console.log('result1', result1);

// part 2
let result2 = 0;
const lineLength = dataRaw[0].length;
const ops = dataRaw[dataRaw.length - 1];
let opNums = [];
for (let i = lineLength - 1; i >= 0; i--) {
	let op = ops[i];
	let numStr = '';
	for (let j = 0; j < dataRaw.length - 1; j++) {
		numStr += dataRaw[j][i];
	}
	console.log('numStr', numStr);
	opNums.push(Number(numStr.trim()));
	if (op !== ' ') {
		console.log('opNums', opNums, 'op', op);
		result2 += eval(opNums.join(op));
		opNums = [];
		i--;
	}
}

console.log('result2', result2);
