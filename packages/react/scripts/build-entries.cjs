const fs = require('node:fs');

// Keep the browser's automatic styles without asking Node/SSR to load CSS.
fs.copyFileSync('src/styles.css', 'dist/styles.css');
fs.writeFileSync('dist/browser.js', "import './styles.css';\nexport * from './index.js';\n");
fs.writeFileSync('dist/cjs/package.json', '{"type":"commonjs"}\n');
