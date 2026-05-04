const bnAnsiToUnicode = require('bn-ansi-to-unicode').default;

function smartBijoyConvert(text) {
    if (!text) return text;
    
    // We want to split the string keeping the protected units.
    // The regex matches any of the units IF they are preceded by a digit and optional space.
    // However, JS split with lookbehind works. Let's just match the digits AND the unit.
    // But we only want to protect the unit part.
    // Let's use a simpler approach:
    
    // Regex for physics units. Adding word boundary \b to prevent matching "kg" inside a word.
    const unitRegex = /(kg|m3|m\^3|m\/s|ms-1|ms-2|Hz|Pa|cm|mm|km|sec|min|rad|J|N|V|A|C|W)\b/g;
    
    // Let's split by the unitRegex.
    const parts = text.split(unitRegex);
    let result = '';
    
    for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 0) {
            // Normal text, convert it
            result += bnAnsiToUnicode(parts[i]);
        } else {
            // It's a protected unit!
            // Wait, what if it's "kg" but it's part of a Bijoy word?
            // To be safe, we only protect it if the preceding part ends with a digit (and optional spaces).
            const prevPart = parts[i - 1];
            if (/\d\s*$/.test(prevPart)) {
                result += parts[i]; // keep it as is
            } else {
                // it wasn't preceded by a digit, so maybe it's a Bijoy word, convert it
                result += bnAnsiToUnicode(parts[i]);
            }
        }
    }
    return result;
}

const input1 = "†Kv‡bv e¯‘i fi 100kg  1% Ges AvqZb 10 m3 1% n‡j H e¯‘i";
const input2 = "100 kg Kg"; // Kg might mean "kom" or just kg

console.log("Input 1:", input1);
console.log("Output 1:", smartBijoyConvert(input1));
console.log("Input 2:", input2);
console.log("Output 2:", smartBijoyConvert(input2));
