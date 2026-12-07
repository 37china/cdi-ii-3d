/* Confere que todas as fórmulas dos exercícios (e de muitas versões geradas) compõem sem erro no KaTeX.
   Correr com: node testes/tex.js [vezes] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const katex = require(path.join(__dirname, '..', 'vendor/katex/katex.min.js'));
const ctx = { console, Math, JSON, globalThis: null };
ctx.globalThis = ctx;
ctx.window = ctx;
vm.createContext(ctx);
const ler = (f) => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
ler('js/math.js');
ler('js/expr.js');
ctx.CDI = { materias: [], modelos: {}, antigos: {}, materia(m) { this.materias.push(m); }, modelosDe(g, o) { o.modelos.forEach((md) => (this.modelos[g + '.' + md.id] = md)); this.antigos[g] = o; } };
ler('js/livre.js');
ler('js/conjuntos.js');
const lista = (d) => fs.readdirSync(path.join(__dirname, '..', d)).filter((f) => f.endsWith('.js')).sort().map((f) => d + '/' + f);
lista('js/modelos').forEach(ler);
lista('js/materias').forEach(ler);
const N = +process.argv[2] || 30;
const ent = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
let erros = 0, formulas = 0;
const vistos = new Set();
function confere(txt, tag) {
  if (!txt) return;
  String(txt).replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => { um(m, true, tag); return ''; }).replace(/\$([^$]+?)\$/g, (_, m) => { um(m, false, tag); return ''; });
}
function um(m, display, tag) {
  formulas++;
  try { katex.renderToString(ent(m), { throwOnError: true, displayMode: display, strict: 'ignore' }); }
  catch (e) { const k = tag + m; if (!vistos.has(k)) { vistos.add(k); erros++; if (erros < 40) console.log(`ERRO  ${tag}: ${e.message.slice(0, 120)}\n      ${m.slice(0, 160)}`); } }
}
const textos = (ex) => [ex.enunciado, ex.solucao, ex.formato].concat(ex.dicas || [], ex.passos || []);
for (const m of C()) {
  (m.exercicios || []).forEach((ex, i) => {
    textos(ex).forEach((t) => confere(t, `${m.id} ex ${i + 1}`));
    const g = ex.gerar && m.geradores && m.geradores[ex.gerar];
    if (g) for (let k = 0; k < N; k++) textos(g()).forEach((t) => confere(t, `${m.id} gerador ${ex.gerar}`));
  });
}
function C() { return ctx.CDI.materias; }
console.log(`${formulas} fórmulas compostas`);
console.log(erros ? `${erros} erros` : 'fórmulas dos exercícios certas');
process.exit(erros ? 1 : 0);
