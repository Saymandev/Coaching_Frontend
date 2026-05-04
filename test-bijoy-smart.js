const bnAnsiToUnicode = require('bn-ansi-to-unicode').default;

function smartBijoyConvert(text) {
    if (!text) return text;
    
    // Protect specific units that follow numbers (with or without space)
    const unitRegex = /(?<=[0-9]\s*)(kg|m3|m\^3|m\/s|ms-1|ms-2|Hz|Pa|cm|mm|km|sec|min|rad|J|N|V|A|C|W|m|s)\b/g;
    
    const protectedUnits = [];
    let protectedText = text.replace(unitRegex, (match) => {
        protectedUnits.push(match);
        return `__UNIT_${protectedUnits.length - 1}__`;
    });
    
    // Convert to Unicode
    let converted = bnAnsiToUnicode(protectedText);
    
    // Restore protected units
    protectedUnits.forEach((unit, index) => {
        converted = converted.replace(`__UNIT_${index}__`, unit);
    });
    
    return converted;
}

const input1 = "†Kv‡bv e¯‘i fi 100kg  1% Ges AvqZb 10 m3 1% n‡j H e¯‘i";
const input2 = "weKí A: 10 m/s";

console.log("Input 1:", input1);
console.log("Output 1:", smartBijoyConvert(input1));
console.log("Input 2:", input2);
console.log("Output 2:", smartBijoyConvert(input2));
