const bnAnsiToUnicode = require('bn-ansi-to-unicode').default;

const smartBijoyConvert = (text) => {
    if (!text) return text;
    
    // Protect units, math symbols, and mixed letter-number words
    // 1. Math units following numbers
    // 2. Option letters (e.g. A:, C:)
    // 3. Delta symbol followed by word (∆M)
    // 4. Letter-number combinations (V1, V100, M1)
    // 5. Standalone single uppercase letters on their own line or space (M, V)
    // 6. Multiplication sign next to numbers or parentheses
    const protectRegex = /(?<=\d\s*)(kg|m3|m\^3|m\/s|ms-1|ms-2|Hz|Pa|cm|mm|km|sec|min|rad|J|N|V|A|C|W|m|s)\b|\b[A-Z]\s*:|∆\s*[A-Za-z0-9]+|\b[A-Za-z]+\d+\b|(?<=\s|^)[A-Z](?=\s|$)|[\(\)]\s*×\s*|\s*×\s*(?=\d)/gm;
    
    const parts = text.split(protectRegex);
    let result = '';
    
    // Notice that split with capture groups includes ALL capture groups in the output array.
    // Wait! In JavaScript, if the regex has multiple capture groups or alternations, 
    // it's better to NOT use capture groups in split, or be careful because split includes undefined for non-matched capture groups.
    // Let's use replace instead!

    const protectedMatches = [];
    const placeholder = (index) => `␢${index}␢`; // use rare symbol

    let protectedText = text.replace(protectRegex, (match) => {
        protectedMatches.push(match);
        return placeholder(protectedMatches.length - 1);
    });

    let converted = bnAnsiToUnicode(protectedText);

    // bnAnsiToUnicode will convert the numbers in our placeholder to Bengali digits!
    // So ␢0␢ becomes ␢০␢. We need a function to convert Bengali digits back to English to find the index.
    const bnDigitToEn = (str) => str.replace(/[০-৯]/g, d => String.fromCharCode(d.charCodeAt(0) - 0x09E6 + 48));

    // Restore protected matches using a regex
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
