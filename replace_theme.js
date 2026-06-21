const fs = require('fs');
const path = require('path');

function replaceInDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceInDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('emerald-')) {
        content = content.replace(/emerald-/g, 'brand-');
        fs.writeFileSync(fullPath, content);
      }
    }
  }
}

replaceInDir('./app');
replaceInDir('./components');
replaceInDir('./modules');
console.log('Replaced emerald- with brand- across frontend.');
