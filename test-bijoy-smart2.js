const bnAnsiToUnicode = require('bn-ansi-to-unicode').default;

function smartBijoyConvert(text) {
    if (!text) return text;
    
    // Protect specific units that follow numbers (with or without space)
    const unitRegex = /(?<=[0-9]\s*)(kg|m3|m\^3|m\/s|ms-1|ms-2|Hz|Pa|cm|mm|km|sec|min|rad|J|N|V|A|C|W|m|s)\b/g;
    
    const protectedUnits = [];
    let protectedText = text.replace(unitRegex, (match) => {
        protectedUnits.push(match);
        return `␢${protectedUnits.length - 1}␢`; // using ␢ (U+2422 Blank Symbol)
    });
    
    // Convert to Unicode
    let converted = bnAnsiToUnicode(protectedText);
    
    // Restore protected units
    protectedUnits.forEach((unit, index) => {
        converted = converted.replace(`␢${index}␢`, unit);
        // also, bnAnsiToUnicode converts '0' to '০' in the placeholder!
        // So `␢0␢` becomes `␢০␢`. We must map Bengali digits back to English to find the index.
    });
    
    // Better: use a placeholder that doesn't use numbers! 
    // Or use an array of unique unicode symbols.
    return converted;
}

const input1 = "†Kv‡bv e¯‘i fi 100kg  1% Ges AvqZb 10 m3 1% n‡j H e¯‘i";
console.log("Input:", input1);

// Let's test what bnAnsiToUnicode does to "␢0␢"
console.log("Converted Placeholder:", bnAnsiToUnicode("␢0␢"));

