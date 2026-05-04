const bnAnsiToUnicode = require('bn-ansi-to-unicode').default;

const smartBijoyConvert = (text) => {
    if (!text) return text;
    
    // Protect common physics/math units when they immediately follow a number
    const unitRegex = /(kg|m3|m\^3|m\/s|ms-1|ms-2|Hz|Pa|cm|mm|km|sec|min|rad|J|N|V|A|C|W|m|s)\b/gi;
    const parts = text.split(unitRegex);
    let result = '';
    
    for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 0) {
            result += bnAnsiToUnicode(parts[i]);
        } else {
            const prevPart = parts[i - 1];
            if (/\d\s*$/.test(prevPart)) {
                result += parts[i]; // Keep unit exactly as typed
            } else {
                result += bnAnsiToUnicode(parts[i]);
            }
        }
    }
    return result;
  };

const input = `.e¨vL¨v C: ÎæwU =(
∆M
M
+
∆V1
V100
)× 100% = (
1
+
10
)× 100% = 11%`;

console.log(smartBijoyConvert(input));
