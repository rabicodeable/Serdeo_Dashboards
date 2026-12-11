// Assembles each prototype into dist/<name>, the folder that gets published. Run: node design/prototype/build.js
const fs = require('fs'), path = require('path'), at = (...p) => path.join(__dirname, ...p);
for (const app of ['business', 'admin', 'kit']) {
  if (!fs.existsSync(at(app, 'index.html'))) continue;
  fs.cpSync(at(app), at('dist', app), { recursive: true });
  fs.cpSync(at('shared'), at('dist', app), { recursive: true });
  console.log('built', app, fs.readdirSync(at('dist', app)).join(' '));
}
