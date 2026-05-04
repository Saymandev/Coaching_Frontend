const bnAnsiToUnicode = require('bn-ansi-to-unicode').default;

const smartBijoyConvert = (text) => {
    if (!text) return text;
    
    // Protect units if they follow a digit (with optional spaces)
    const unitRegex = /(kg|m3|m\^3|m\/s|ms-1|ms-2|Hz|Pa|cm|mm|km|sec|min|rad|J|N|V|A|C|W|m|s)\b/gi;
    const parts = text.split(unitRegex);
    let result = '';
    
    for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 0) {
            result += bnAnsiToUnicode(parts[i]);
        } else {
            const prevPart = parts[i - 1];
            if (/\d\s*$/.test(prevPart)) {
                result += parts[i]; // keep protected unit
            } else {
                result += bnAnsiToUnicode(parts[i]);
            }
        }
    }
    return result;
};

const input1 = "†Kv‡bv e¯‘i fi 100kg  1% Ges AvqZb 10 m3 1% n‡j H e¯‘i";
console.log("Output 1:", smartBijoyConvert(input1));
