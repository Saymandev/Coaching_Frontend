const bnAnsiToUnicode = require('bn-ansi-to-unicode').default;

console.log("English 'Hello':", bnAnsiToUnicode("Hello"));
console.log("English 'Apple':", bnAnsiToUnicode("Apple"));
console.log("Unicode 'বাংলাদেশ':", bnAnsiToUnicode("বাংলাদেশ"));
console.log("Bijoy 'evsjv‡`k':", bnAnsiToUnicode("evsjv‡`k"));
