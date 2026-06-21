const fs = require('fs');
const path = require('path');

const replacements = [
  { search: /bg-\[#0a0a0a\]/g, replace: 'bg-card' },
  { search: /bg-\[#111111\]/g, replace: 'bg-background' },
  { search: /bg-\[#1a1a1a\]/g, replace: 'bg-muted' },
  { search: /bg-\[#2a2a2a\]/g, replace: 'bg-accent' },
  { search: /bg-white\/5/g, replace: 'bg-muted/50' },
  { search: /bg-white\/10/g, replace: 'bg-muted' },
  { search: /bg-white\/20/g, replace: 'bg-accent' },
  { search: /bg-white\/\[0\.01\]/g, replace: 'bg-muted/30' },
  { search: /bg-white\/\[0\.02\]/g, replace: 'bg-muted/50' },
  { search: /bg-white\/\[0\.05\]/g, replace: 'bg-muted' },
  { search: /border-white\/5/g, replace: 'border-border/50' },
  { search: /border-white\/10/g, replace: 'border-border' },
  { search: /border-white\/20/g, replace: 'border-border' },
  { search: /text-white\/40/g, replace: 'text-muted-foreground/50' },
  { search: /text-white\/60/g, replace: 'text-muted-foreground' },
  { search: /text-white\/80/g, replace: 'text-foreground/80' },
  // Be careful with text-white! Replace it with text-foreground, but NOT if it's preceded by bg-brand, bg-blue, bg-rose, etc.
  { search: /(?<!bg-[a-z]+-\d{3}.{0,20})text-white(?!\/)/g, replace: 'text-foreground' },
  // text-black should become something adaptable or be left alone. Actually, if they used text-black on a brand button, we should leave it.
  { search: /border-white\/\[0\.05\]/g, replace: 'border-border/50' },
];

function replaceInDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceInDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let changed = false;
      
      for (const r of replacements) {
        if (content.match(r.search)) {
          content = content.replace(r.search, r.replace);
          changed = true;
        }
      }
      
      if (changed) {
        fs.writeFileSync(fullPath, content);
      }
    }
  }
}

try {
  replaceInDir('./app');
  replaceInDir('./components');
  replaceInDir('./modules');
  console.log('Successfully refactored hardcoded dark theme classes across the entire frontend.');
} catch (error) {
  console.error('Error during refactor:', error);
}
