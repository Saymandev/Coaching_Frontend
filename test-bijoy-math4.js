const bnAnsiToUnicode = require('bn-ansi-to-unicode').default;

const smartBijoyConvert = (text) => {
    if (!text) return text;
    
    // Protect common physics/math units, options, Delta symbols, math variables, and multiplication signs
    const protectRegex = /(?<=\d\s*)(kg|m3|m\^3|m\/s|ms-1|ms-2|Hz|Pa|cm|mm|km|sec|min|rad|J|N|V|A|C|W|m|s)\b|\b[A-Z]\s*:|∆\s*[A-Za-z0-9]+|\b[A-Za-z]+\d+\b|(?<=\s|^)[A-Z](?=\s|$)|[\(\)]\s*×\s*|\s*×\s*(?=\d)/gm;
    
    const protectedMatches = [];
    let protectedText = text.replace(protectRegex, (match) => {
        protectedMatches.push(match);
        return `␢${protectedMatches.length - 1}␢`;
    });

    let converted = bnAnsiToUnicode(protectedText);

    const bnDigitToEn = (str) => str.replace(/[০-৯]/g, d => String.fromCharCode(d.charCodeAt(0) - 0x09E6 + 48));

    converted = converted.replace(/␢([০-৯]+)␢/g, (match, digits) => {
        const index = parseInt(bnDigitToEn(digits), 10);
        return protectedMatches[index] || match;
    });

    return converted;
  };

const input = `T = 2  86400 = 2  86400 = 1.99 s
86400  10
86410`;

console.log(smartBijoyConvert(input));
