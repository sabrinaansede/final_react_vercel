const fs = require('fs');
const p = process.argv[2];
const rep = JSON.parse(process.argv[3]);
let s = fs.readFileSync(p, 'utf8');
for (const [a, b] of rep) {
  s = s.replace(new RegExp('\\b' + a + '\\b', 'g'), b);
}
fs.writeFileSync(p, s);
console.log('done', p);
