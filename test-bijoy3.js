const bnAnsiToUnicode = require('bn-ansi-to-unicode').default;
const input = "†Kv‡bv e¯‘i fi 100kg  1% Ges AvqZb 10 m3 1% n‡j H e¯‘i";
console.log("Input:", input);
console.log("Output:", bnAnsiToUnicode(input));
