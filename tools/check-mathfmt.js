// OpenStax-style equations check: node tools/check-mathfmt.js
// Runs the page's own MMD (Exam Practice explanation formatter) with the shared games/brand/mathfmt.v1.js
// over every Final Boss item in the page. Fails if the wording changes (ddMath.verify), an equation line is empty,
// a letter is set in italic (no variables here), an explanation WITHOUT a molar-mass sum is changed,
// or a molar-mass explanation does not get its centered line.
const fs = require('fs'), path = require('path');
const ddMath = require('../../games/brand/mathfmt.v1.js');
const src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const line = src.match(/^const MMD=.*$/m); if (!line) { console.log('FAIL: const MMD not found in index.html'); process.exit(1); }
const window = { ddMath }; const MMD = new Function('window', 'ddMath', line[0] + '\nreturn MMD;')(window, ddMath);
const d = JSON.parse(src.match(/<script type="application\/json" id="fbxItems">([\s\S]*?)<\/script>/)[1]);
const MM = /\d\((?:1\.008|12\.01|14\.01|16\.00|32\.07|35\.45|19\.00|79\.90)\)/;
let n = 0, eqs = 0, fail = 0, mm = 0; const bad = m => { fail++; console.log('FAIL', m); };
for (const it of d.items) {
  const w = it.w; if (!w) continue; n++;
  const o = MMD(w), v = ddMath.verify(w, o);
  if (v.length) bad(`${it.id}: ${v.join('; ')}`);
  if (/<span class="dd-eq">\s*(<span class="dd-nw">\s*<\/span>)?\s*<\/span>/.test(o)) bad(`${it.id}: empty equation`);
  if (/<i class="dd-v">/.test(o)) bad(`${it.id}: italic letter`);
  if (MM.test(w)) { mm++; if (!/class="dd-eq"/.test(o)) bad(`${it.id}: molar-mass sum not centered`); }
  else if (o !== w) bad(`${it.id}: changed but has no molar-mass sum`);
  eqs += (o.match(/class="dd-eq"/g) || []).length;
}
console.log(`mathfmt: ${d.items.length} Exam Practice items, ${n} explanations, ${mm} molar-mass sums, ${eqs} centered lines, ${fail} failures`);
process.exit(fail ? 1 : 0);
