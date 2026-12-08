const fs = require('fs'), vm = require('vm');
const dir = require('path').resolve(process.argv[2] || __dirname + '/web');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(dir + '/model.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync(dir + '/model-data.js', 'utf8'), ctx);
const Q = require(dir + '/predict.js')(ctx.window.QABLAK_MODEL), D = ctx.window.QABLAK_MODEL_DATA;
const f2 = (n) => (n >= 0 ? '+' : '') + n.toFixed(2);
for (const [name, r] of Object.entries(D.room)) {
  const e = Q.explain(r), d = e.decision, rd = Q.rounds(r);
  console.log(`\n== ${name}: ${d.cause} | ثقة ${(d.confidence * 100).toFixed(2)}% | ${d.authority} | ${d.action}`);
  console.log('   score', e.score.toFixed(3), 'base', e.base.toFixed(3), '| bySource', e.bySource.map((s) => `${s.name} ${Math.round(s.share * 100)}%`).join('، '));
  console.log('   مع:', e.supports.slice(0, 5).map((i) => `${i.text} [${f2(i.push)}]`).join(' | '));
  console.log('   ضد:', e.against.slice(0, 3).map((i) => `${i.text} [${f2(i.push)}]`).join(' | ') || '—');
  console.log('   rounds:', [1, 5, 10, 20, 50, 105].map((n) => `${n}:${(rd.confidence[n - 1] * 100).toFixed(1)}%`).join(' '));
  const t = Q.trace(r, 1);
  console.log('   شجرة 1:', t.steps.map((s) => `${s.label} ≤ ${s.threshold}؟ ${s.answer} (${s.value})`).join(' → '), '=> يضيف', f2(t.adds));
}
// consistency: explain().score must equal the raw score implied by proba; and timing
let worst = 0; const t0 = Date.now();
for (const c of D.cases) { const e = Q.explain(c.readings); const p = Q.proba(c.readings); const k = Q.classes.indexOf(e.causeKey);
  // rebuild raw for class k through log-odds difference vs another class explanation
  const j = (k + 1) % Q.classes.length, ej = Q.explain(c.readings, Q.classes[j]);
  worst = Math.max(worst, Math.abs((e.score - ej.score) - Math.log(p[k] / Math.max(p[j], 1e-300)))); }
console.log('\nmax |score diff − log-odds| over', D.cases.length, 'cases:', worst.toExponential(2), '| explain ms/case', ((Date.now() - t0) / D.cases.length / 2).toFixed(2));
