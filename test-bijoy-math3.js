const bnAnsiToUnicode = require('bn-ansi-to-unicode').default;

const smartBijoyConvert = (text) => {
    if (!text) return text;
    
    // Protect units, math symbols, and mixed letter-number words
    // 1. Math units following numbers (e.g. 10 kg, 5m/s)
    // 2. Option letters (e.g. A:, C:)
    // 3. Delta symbol followed by word (∆M)
    // 4. Letter-number combinations (V1, V100, M1)
    // 5. Standalone single uppercase letters on their own line or space (M, V)
    // 6. Multiplication sign next to numbers or parentheses
    const protectRegex = /(?<=\d\s*)(kg|m3|m\^3|m\/s|ms-1|ms-2|Hz|Pa|cm|mm|km|sec|min|rad|J|N|V|A|C|W|m|s)\b|\b[A-Z]\s*:|∆\s*[A-Za-z0-9]+|\b[A-Za-z]+\d+\b|(?<=\s|^)[A-Z](?=\s|$)|[\(\)]\s*×\s*|\s*×\s*(?=\d)/gm;
    
    const protectedMatches = [];
    // We use a special unicode block symbol ␢ to ensure it doesn't collide with user text
    let protectedText = text.replace(protectRegex, (match) => {
        protectedMatches.push(match);
        return `␢${protectedMatches.length - 1}␢`;
    });

    let converted = bnAnsiToUnicode(protectedText);

    // bnAnsiToUnicode translates english digits (0-9) to bengali digits (০-৯).
    // Our placeholders like ␢0␢ become ␢০␢. We must translate the digits back to English to find the array index.
    const bnDigitToEn = (str) => str.replace(/[০-৯]/g, d => String.fromCharCode(d.charCodeAt(0) - 0x09E6 + 48));

    // Restore the protected math strings exactly as they were
    converted = converted.replace(/␢([০-৯]+)␢/g, (match, digits) => {
        const index = parseInt(bnDigitToEn(digits), 10);
        return protectedMatches[index];
    });

    return converted;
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
