/* Confere as respostas dos geradores de exercícios com contas numéricas feitas à parte
   (integrais por quadratura, derivadas por diferenças, limites com k grande, amostragem).
   Cada gerador devolve os parâmetros em «_p»; aqui recalcula-se a resposta sem usar as fórmulas do gerador.
   Correr com: node testes/geradores.js [vezes] */
const fs = require('fs'), path = require('path'), vm = require('vm');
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
const C = ctx.CDI, EX = ctx.EX;
const N = +process.argv[2] || 150;

/* ---------- ler respostas como a app ---------- */
function valores(txt) {
  const partes = [];
  let nivel = 0, cur = '';
  for (const ch of String(txt).replace(/\s+e\s+/g, ' ; ')) { if (ch === '(') nivel++; if (ch === ')') nivel--; if (ch === ';' && nivel === 0) { partes.push(cur); cur = ''; } else cur += ch; }
  partes.push(cur);
  return partes.map((x) => x.trim()).filter(Boolean).map((x) => { const v = EX.ler(x, []).f(); return Array.isArray(v) ? v : [v]; });
}
const resp = (ex) => [].concat(ex.resposta).flatMap((c) => valores(c));
/* compara duas listas de valores (a ordem dos valores não conta) */
function iguais(A, B, tol = 1e-5) {
  if (A.length !== B.length) return false;
  const usado = new Set();
  const ig = (a, b) => a.length === b.length && a.every((x, k) => Math.abs(x - b[k]) <= tol * Math.max(1, Math.abs(b[k])));
  return A.every((a) => { const k = B.findIndex((b, j) => !usado.has(j) && ig(a, b)); if (k < 0) return false; usado.add(k); return true; });
}
const unicos = (L, tol = 1e-6) => L.filter((a, i) => L.findIndex((b) => a.every((x, k) => Math.abs(x - b[k]) < tol)) === i);

/* ---------- ferramentas numéricas ---------- */
const GL = (() => { /* Gauss–Legendre com 20 nós em [-1;1] */
  const n = 20, x = [], w = [];
  for (let i = 1; i <= n; i++) {
    let z = Math.cos((Math.PI * (i - 0.25)) / (n + 0.5)), pp;
    for (let it = 0; it < 100; it++) { let p1 = 1, p2 = 0; for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; } pp = (n * (z * p1 - p2)) / (z * z - 1); const z1 = z; z = z1 - p1 / pp; if (Math.abs(z - z1) < 1e-15) break; }
    x.push(z); w.push(2 / ((1 - z * z) * pp * pp));
  }
  return { x, w };
})();
/* integral em [a;b], partido em m bocados */
function int1(f, a, b, m = 16) { let s = 0; const h = (b - a) / m; for (let k = 0; k < m; k++) { const c = a + (k + 0.5) * h; for (let i = 0; i < GL.x.length; i++) s += GL.w[i] * f(c + (GL.x[i] * h) / 2); } return (s * h) / 2; }
/* integrais iterados: limites podem depender das variáveis de fora */
const int2 = (f, a, b, c, d, m = 8) => int1((x) => int1((y) => f(x, y), c(x), d(x), m), a, b, m);
const int3 = (f, a, b, c, d, e, g, m = 4) => int1((x) => int1((y) => int1((z) => f(x, y, z), e(x, y), g(x, y), m), c(x), d(x), m), a, b, m);
const dd = (f, x, h = 1e-4) => (f(x + h) - f(x - h)) / (2 * h);
const gradN = (f, p, h = 1e-5) => p.map((_, i) => { const a = p.slice(), b = p.slice(); a[i] += h; b[i] -= h; return (f(...a) - f(...b)) / (2 * h); });
/* mínimo de uma função de uma variável por amostragem fina e refinamento */
function minAmostra(f, a, b, n = 4000) { let best = Infinity, tb = a; for (let i = 0; i <= n; i++) { const t = a + ((b - a) * i) / n, v = f(t); if (v < best) { best = v; tb = t; } } let h = (b - a) / n; for (let r = 0; r < 60; r++) { for (const t of [tb - h, tb + h]) { if (t >= a && t <= b) { const v = f(t); if (v < best) { best = v; tb = t; } } } h *= 0.7; } return best; }
/* máximo de f em [-L;L]^n: muitos pontos ao acaso e depois procura por padrões */
function maxN(f, n, L = 3, starts = 12) {
  let best = -Infinity, bp = null;
  for (let s = 0; s < starts; s++) { let x = Array.from({ length: n }, () => (Math.random() * 2 - 1) * L), v = f(...x), h = L / 4; while (h > 1e-9) { let mel = false; for (let i = 0; i < n; i++) for (const sg of [1, -1]) { const y = x.slice(); y[i] += sg * h; if (Math.abs(y[i]) > L) continue; const w = f(...y); if (w > v) { v = w; x = y; mel = true; } } if (!mel) h /= 2; } if (v > best) { best = v; bp = x; } }
  return [best, bp];
}
/* zeros de g em [a;b] por mudança de sinal e bisseção */
function zeros(g, a, b, n = 2000) { const z = []; let ta = a, ga = g(a); for (let i = 1; i <= n; i++) { const tb = a + ((b - a) * i) / n, gb = g(tb); if (ga === 0) z.push(ta); else if (ga * gb < 0) { let lo = ta, hi = tb; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; } z.push((lo + hi) / 2); } ta = tb; ga = gb; } return z; }
/* pontos críticos de f(x;y) em [-L;L]^2: Newton a partir de uma grelha de pontos */
function criticos(f, L = 3, n = 14) {
  const out = [], h = 1e-4;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
    let x = -L + (2 * L * i) / n + 0.0123, y = -L + (2 * L * j) / n + 0.0071;
    for (let it = 0; it < 80; it++) {
      const g = gradN(f, [x, y]), g1 = gradN(f, [x + h, y]), g0 = gradN(f, [x - h, y]), k1 = gradN(f, [x, y + h]), k0 = gradN(f, [x, y - h]);
      const a = (g1[0] - g0[0]) / (2 * h), b = (k1[0] - k0[0]) / (2 * h), c = (g1[1] - g0[1]) / (2 * h), d = (k1[1] - k0[1]) / (2 * h), det = a * d - b * c;
      if (Math.abs(det) < 1e-14) break;
      const dx = (d * g[0] - b * g[1]) / det, dy = (-c * g[0] + a * g[1]) / det;
      x -= dx; y -= dy;
      if (!isFinite(x) || Math.abs(x) + Math.abs(y) > 20 * L || Math.abs(dx) + Math.abs(dy) < 1e-13) break;
    }
    if (isFinite(x) && Math.hypot(...gradN(f, [x, y])) < 1e-6 && Math.abs(x) <= L + 1 && Math.abs(y) <= L + 1) out.push([x, y]);
  }
  return unicos(out.map((q) => q.map((v) => Math.round(v * 1e4) / 1e4)), 1e-3);
}
/* um ponto é sela se f-f(P) toma os dois sinais numa bola pequena */
const ehSela = (f, P, r = 1e-3) => { const v0 = f(...P); let mais = false, menos = false; for (let k = 0; k < 64; k++) for (const s of [1, 0.3]) { const t = (2 * Math.PI * k) / 64, d = f(P[0] + s * r * Math.cos(t), P[1] + s * r * Math.sin(t)) - v0; if (d > 1e-14) mais = true; if (d < -1e-14) menos = true; } return mais && menos; };
/* função a partir de texto da app (para usar o que o aluno vê) */
const fn = (src, vars) => { const r = EX.ler(src, vars); return (...a) => r.f(...a); };

/* ---------- verificações por gerador: devolvem a lista de valores esperada, ou true/false ---------- */
const CHK = {
  /* 1. Topologia */
  'topologia.bolaab': ({ _p: p }) => { const x = [p.a1 + p.u, p.a2 + p.v]; return [[minAmostra((t) => Math.hypot(p.a1 + p.R * Math.cos(t) - x[0], p.a2 + p.R * Math.sin(t) - x[1]), 0, 2 * Math.PI)]]; },
  'topologia.isolados': ({ _p: p }) => { const xk = (k) => ({ 1: [p.a + 1 / k, p.b], 2: [p.a + (-1) ** k / k, p.b + 1 / k], 3: [p.a + 1 / k, p.b + (-1) ** k], 4: [p.a + (-1) ** k, p.b + 2 / k] }[p.f]); return unicos([xk(1e7), xk(1e7 + 1)].map((v) => v.map((x) => Math.round(x * 1e4) / 1e4))); },
  'topologia.bolas2': ({ _p: p }) => { const b = [p.a1 + p.u, p.a2 + p.v]; return [[minAmostra((t) => Math.hypot(b[0] + p.s * Math.cos(t) - p.a1, b[1] + p.s * Math.sin(t) - p.a2), 0, 2 * Math.PI)]]; },
  'topologia.interior': ({ _p: p }) => {
    if (p.t === 'ret') { const lados = [(t) => [p.x1, t], (t) => [p.x2, t], (t) => [t, p.y1], (t) => [t, p.y2]], lim = [[p.y1, p.y2], [p.y1, p.y2], [p.x1, p.x2], [p.x1, p.x2]]; return [[Math.min(...lados.map((L, i) => minAmostra((t) => Math.hypot(L(t)[0] - p.p1, L(t)[1] - p.p2), lim[i][0], lim[i][1])))]]; }
    const q = [p.c1 + p.u, p.c2 + p.v]; return [[minAmostra((t) => Math.hypot(p.c1 + p.r * Math.cos(t) - q[0], p.c2 + p.r * Math.sin(t) - q[1]), 0, 2 * Math.PI)]];
  },
  'topologia.bw': ({ _p: p }) => { const xk = (k) => (p.v === 1 ? [p.al * (-1) ** k + 1 / k, p.be * Math.sin((k * Math.PI) / 2)] : [p.al * Math.cos((k * Math.PI) / 2), p.be * (-1) ** k + 2 / k]); return unicos([1, 2, 3, 4].map((r) => xk(4e6 + r).map((x) => Math.round(x * 1e4) / 1e4))); },
  /* 2. Campos */
  'campos.reta': (ex) => { const f = fn(ex.estado.f, ['x', 'y']), [p1, p2] = ex.estado.p, [gx, gy] = gradN(f, [p1, p2]); return C.confereExpr(ex.resposta, `${gx}*(x-(${p1}))+${gy}*(y-(${p2}))=0`, 'eq'); },
  'campos.limex': (ex) => { const f = fn(ex._f, ['x', 'y']), r = ex._p.v === 1 ? 1e-7 : 1e-4, vs = [0.3, 1.1, 2.5, 4].map((t) => f(r * Math.cos(t), r * Math.sin(t))); if (Math.max(...vs) - Math.min(...vs) > 1e-4) return [[NaN]]; return [[vs[0]]]; },
  'campos.dcampo': ({ _p: p }) => { const F = (x, y) => [x * x * y + p.a * x, x * y * y + p.b * y], h = 1e-5, A = F(p.p1 + h * p.v1, p.p2 + h * p.v2), B = F(p.p1 - h * p.v1, p.p2 - h * p.v2); return [A.map((a, i) => (a - B[i]) / (2 * h))]; },
  'campos.plano': (ex) => { const { a, b } = ex._p, g = gradN((x, y, z) => x * x + a * y * y + b * z * z, [1, 1, 1]); return C.confereExpr(ex.resposta, `${g[0]}*(x-1)+${g[1]}*(y-1)+${g[2]}*(z-1)=0`, 'eq'); },
  'campos.cadeia': ({ _p: p }) => { const f = (u, v) => p.a * u + p.b * (v - 1); return [gradN((x, y) => f(x * x - y, x * y), [1, 1])]; },
  'campos.direcao': ({ _p: p }) => [[Math.hypot(...gradN((x, y) => x * x + p.a * x * y, [1, 1]))]],
  /* 3. Valor intermédio */
  'tvi.circ': ({ _p: p }) => [[p.vals.filter((v, i) => Math.sign(v) !== Math.sign(p.vals[(i + 1) % p.vals.length])).length]],
  'tvi.imagem': (ex) => { const n = /z/.test(ex.estado.f) ? 3 : 2, f = fn(ex.estado.f, ['x', 'y', 'z'].slice(0, n)); return [[maxN(f, n)[0]], [-maxN((...a) => -f(...a), n)[0]]]; },
  'tvi.bissec': ({ _p: p }) => { const t = zeros((t) => t ** 3 + p.b * t * t + p.a * t - p.c, 0, 1)[0], lo = Math.floor(t * 4) / 4; return [[lo], [lo + 0.25]]; },
  'tvi.antip': ({ _p: p }) => { const f = (x, y) => p.c * x * x + p.a * x + p.b * y + p.d * y * y + p.e; return zeros((t) => f(Math.cos(t), Math.sin(t)) - f(-Math.cos(t), -Math.sin(t)), 1e-3, 2 * Math.PI + 1e-3).map((t) => [Math.cos(t), Math.sin(t)]); },
  'tvi.esfera': ({ _p: p }) => { const B = p.q.map((x) => p.m * x), R2 = (p.r * p.N) ** 2, t = zeros((t) => B.reduce((s, x) => s + (t * x) ** 2, 0) - R2, 0, 1)[0]; return [B.map((x) => t * x)]; },
  /* 4. Schwarz e extremos */
  'extremos.cruz': ({ _p: p }) => { const f = (x, y) => (x || y ? (p.a * x ** 3 * y - p.b * x * y ** 3) / (x * x + y * y) : 0), h = 1e-7, t = 1e-3; const fx = (y) => (f(h, y) - f(-h, y)) / (2 * h), fy = (x) => (f(x, h) - f(x, -h)) / (2 * h); return [[(fx(t) - fx(-t)) / (2 * t), (fy(t) - fy(-t)) / (2 * t)]]; },
  'extremos.sela': ({ _p: p }) => criticos((x, y) => x ** 3 + y ** 3 - 3 * p.a * x * y, 4),
  'extremos.linha': (ex) => { const f = fn(ex.estado.f, ['x', 'y']), p = ex._p, sel = []; for (let w = -4; w <= 4.0001; w += 0.01) { const P = p.o ? [w, p.h] : [p.h, w]; if (ehSela(f, P, 1e-3)) sel.push(P.map((v) => Math.round(v))); } return unicos(sel); },
  'extremos.minimo': (ex) => { const p = ex._p, pp = p.r - p.a * p.y0, f = (x, y) => (x - p.a * y - pp) ** 2 + p.b * (x - p.r) ** 4, [P] = resp(ex); if (f(...P) > 1e-12) return false; for (let x = -5; x <= 5; x += 0.05) for (let y = -5; y <= 5; y += 0.05) if (Math.hypot(x - P[0], y - P[1]) > 0.04 && f(x, y) <= 0) return false; return true; },
  'extremos.ordem3': ({ _p: p }) => { const f = (x, y) => x ** p.m * y ** p.n + Math.exp(y * y) * Math.cos(y ** 3) + Math.log(1 + x ** 4), h = 1e-3, [x, y] = [p.p1, p.p2]; const fyy = (x) => (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / (h * h); return [[(fyy(x + h) - fyy(x - h)) / (2 * h)]]; },
  'extremos.crit2': ({ _p: p }) => { const g = (u, w) => u ** 3 - 3 * p.k * p.k * u + w * w - 2 * p.b * w; return criticos(p.o ? (x, y) => g(y, x) : g, 3); },
  'extremos.maxexp': ({ _p: p }) => { const a = [0.5, 1, 2][p.ai]; return [[maxN((x, y) => p.k * x * y * Math.exp(-a * (x * x + y * y)), 2, 3)[0]]]; },
};

/* ---------- correr ---------- */
let erros = 0, feitos = 0;
const semVer = [];
for (const m of C.materias) {
  for (const [k, g] of Object.entries(m.geradores || {})) {
    const chave = m.id + '.' + k, chk = CHK[chave];
    if (process.env.SO && !chave.startsWith(process.env.SO)) continue;
    if (!chk) { semVer.push(chave); continue; }
    const t0 = Date.now();
    let mal = 0;
    for (let i = 0; i < N && mal < 3; i++) {
      const ex = g();
      let ok;
      try { const e = chk(ex); ok = e === true || (Array.isArray(e) && iguais(resp(ex), e, 1e-4)); if (!ok) console.log(`ERRO  ${chave}: resposta ${JSON.stringify(ex.resposta)} ≠ ${JSON.stringify(e)} com ${JSON.stringify(ex._p)}`); }
      catch (er) { ok = false; console.log(`ERRO  ${chave}: ${er.message} com ${JSON.stringify(ex._p)}`); }
      if (!ok) { mal++; erros++; }
    }
    feitos++;
    if (process.env.TEMPO) console.log(`${chave}: ${Date.now() - t0} ms`);
  }
}
console.log(`\n${feitos} geradores conferidos ${N} vezes cada${semVer.length ? `; sem conferência numérica (${semVer.length}): ${semVer.join(', ')}` : ''}`);
console.log(erros ? `${erros} erros` : 'respostas dos geradores certas');
process.exit(erros ? 1 : 0);
