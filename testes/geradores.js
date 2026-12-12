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
/* Hessiana 2×2 por diferenças centradas com extrapolação de Richardson */
function hess2(f, x, y, h = 2e-3) {
  const D = (h) => [(f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / h / h, (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / 4 / h / h, (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / h / h];
  const A = D(h), B = D(h / 2);
  return B.map((b, i) => (4 * b - A[i]) / 3); /* [fxx, fxy, fyy] */
}
/* raiz de g perto de x0 (Newton com derivada numérica) */
function raiz(g, x0) { let x = x0; for (let i = 0; i < 100; i++) { const d = dd(g, x, 1e-6), dx = g(x) / d; x -= dx; if (Math.abs(dx) < 1e-14) break; } return x; }
/* sistema 2×2 G(u;v)=0 perto de (u0;v0) */
function raiz2(G, u0, v0) { let u = u0, v = v0; for (let i = 0; i < 100; i++) { const g = G(u, v), h = 1e-7, gu = G(u + h, v), gv = G(u, v + h); const a = (gu[0] - g[0]) / h, b = (gv[0] - g[0]) / h, c = (gu[1] - g[1]) / h, d = (gv[1] - g[1]) / h, det = a * d - b * c; const du = (d * g[0] - b * g[1]) / det, dv = (-c * g[0] + a * g[1]) / det; u -= du; v -= dv; if (Math.abs(du) + Math.abs(dv) < 1e-14) break; } return [u, v]; }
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
  'topologia.sucessao': ({ _p: p }) => { const k = 1e7; return [[(p.b * k + 1) / k, Math.exp(k * Math.log1p((p.s * p.a) / k))]]; },
  /* 2. Campos */
  'campos.reta': (ex) => { const f = fn(ex.estado.f, ['x', 'y']), [p1, p2] = ex.estado.p, [gx, gy] = gradN(f, [p1, p2]); return C.confereExpr(ex.resposta, `(${gx})*(x-(${p1}))+(${gy})*(y-(${p2}))=0`, 'eq'); },
  'campos.limex': (ex) => { const f = fn(ex._f, ['x', 'y']), r = ex._p.v === 1 ? 1e-7 : 1e-4, vs = [0.3, 1.1, 2.5, 4].map((t) => f(r * Math.cos(t), r * Math.sin(t))); if (Math.max(...vs) - Math.min(...vs) > 1e-4) return [[NaN]]; return [[vs[0]]]; },
  'campos.dcampo': ({ _p: p }) => { const F = (x, y) => [x * x * y + p.a * x, x * y * y + p.b * y], h = 1e-5, A = F(p.p1 + h * p.v1, p.p2 + h * p.v2), B = F(p.p1 - h * p.v1, p.p2 - h * p.v2); return [A.map((a, i) => (a - B[i]) / (2 * h))]; },
  'campos.plano': (ex) => { const { a, b } = ex._p, g = gradN((x, y, z) => x * x + a * y * y + b * z * z, [1, 1, 1]); return C.confereExpr(ex.resposta, `(${g[0]})*(x-1)+(${g[1]})*(y-1)+(${g[2]})*(z-1)=0`, 'eq'); },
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
  /* 5. Weierstrass, Taylor, Hessiana, Lagrange */
  'taylor.disco': ({ _p: p }) => { const R = p.Rr, f = (u, v) => { const r = (R * (u + 1)) / 2, t = Math.PI * (v + 1); const x = r * Math.cos(t), y = r * Math.sin(t); return x * x + y * y - 2 * p.a * x; }; return [[maxN(f, 2, 1)[0]], [-maxN((u, v) => -f(u, v), 2, 1)[0]]]; },
  'taylor.hessiana': ({ _p: p }) => { const f = (x, y) => x ** 3 - 3 * p.a * p.a * x + y * y - 2 * p.b * y, h = 1e-3; return criticos(f, 4).filter(([x, y]) => { const fxx = (f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / h / h, fyy = (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / h / h, fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / 4 / h / h; return fxx > 0 && fxx * fyy - fxy * fxy > 0; }); },
  'taylor.taylor': (ex) => { const f = fn(ex.estado.f, ['x', 'y']), g = gradN(f, [0, 0], 1e-6), [fxx, fxy, fyy] = hess2(f, 0, 0); return C.confereExpr(ex.resposta, `(${f(0, 0)})+(${g[0]})*x+(${g[1]})*y+((${fxx})*x^2+2*(${fxy})*x*y+(${fyy})*y^2)/2`, 'fn'); },
  'taylor.lagrange': ({ _p: p }) => { const v = (t) => p.a * 2 * Math.cos(t) * Math.sin(t); return [[-minAmostra((t) => -v(t), 0, 2 * Math.PI)], [minAmostra(v, 0, 2 * Math.PI)]]; },
  'taylor.plano3': ({ _p: p }) => { const X = (y, z) => (p.d - p.b * y - p.c * z) / p.a; const [, q] = maxN((y, z) => -(X(y, z) ** 2 + y * y + z * z), 2, 25); return [[X(...q), q[0], q[1]].map((v) => Math.round(v * 1e3) / 1e3)]; },
  'taylor.sup': ({ _p: p }) => { const L = [[1, 1], [3, 4], [1, 2], [2, -1], [-3, 4], [1, -1], [1, 3]], [a, b] = L[p.i]; return [[-minAmostra((t) => -(a * p.r * Math.cos(t) + b * p.r * Math.sin(t)), 0, 2 * Math.PI)]]; },
  'taylor.duas': ({ _p: p }) => { const z = (t) => p.d - p.a * p.r * Math.cos(t) - p.b * p.r * Math.sin(t); return [[-minAmostra((t) => -z(t), 0, 2 * Math.PI)], [minAmostra(z, 0, 2 * Math.PI)]]; },
  'taylor.param': ({ _p: p }) => { const det = (k) => { const f = (x, y) => p.a * x * x + k * x * y + p.b * y * y + x ** 4 + y ** 4, h = 1e-3; const fxx = (f(h, 0) - 2 * f(0, 0) + f(-h, 0)) / h / h, fyy = (f(0, h) - 2 * f(0, 0) + f(0, -h)) / h / h, fxy = (f(h, h) - f(h, -h) - f(-h, h) + f(-h, -h)) / 4 / h / h; return fxx * fyy - fxy * fxy; }; return zeros(det, -20.01, 20).map((k) => [k]); },
  /* 6. Função inversa e implícita */
  'inversa.inversa': ({ _p: p }) => { const F = (x, y) => [x + p.a * y * y, x * x - p.b * y], h = 1e-6, A = F(1 + h, 1), B = F(1 - h, 1), C2 = F(1, 1 + h), D = F(1, 1 - h); const m = [(A[0] - B[0]) / 2 / h, (C2[0] - D[0]) / 2 / h, (A[1] - B[1]) / 2 / h, (C2[1] - D[1]) / 2 / h], det = m[0] * m[3] - m[1] * m[2]; return [[m[3] / det, -m[1] / det, -m[2] / det, m[0] / det]]; },
  'inversa.implicita': ({ _p: p }) => { const g = (x) => raiz((y) => p.a * x * x * y + y ** 3 - (p.a + 1), 1); return [[dd(g, 1, 1e-5)]]; },
  'inversa.zfun': ({ _p: p }) => { const z = (x, y) => raiz((z) => x * z + p.a * y * z ** 3 + p.b * x * y - (1 + p.a + p.b), 1); return [gradN(z, [1, 1])]; },
  'inversa.periodo': ({ _p: p }) => { const f = (x, y) => [Math.exp(p.a * x) * Math.cos(p.b * y), Math.exp(p.a * x) * Math.sin(p.b * y)], d = (T) => Math.hypot(...f(0.3, 0.7 + T).map((v, i) => v - f(0.3, 0.7)[i])); for (let T = 0.05; T < 7; T += 1e-3) if (d(T) < 5e-3) { let lo = T - 0.01, hi = T + 0.01; for (let k = 0; k < 200; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (d(m1) < d(m2)) hi = m2; else lo = m1; } return [[(lo + hi) / 2]]; } return [[NaN]]; },
  'inversa.duaseq': ({ _p: p }) => { const s = p.a * p.p1 + p.p2 + p.p3, q = p.p1 ** 2 + p.p2 ** 2 + p.p3 ** 2, yz = (x) => raiz2((y, z) => [p.a * x + y + z - s, x * x + y * y + z * z - q], p.p2, p.p3), h = 1e-5, A = yz(p.p1 + h), B = yz(p.p1 - h); return [[(A[0] - B[0]) / 2 / h, (A[1] - B[1]) / 2 / h]]; },
  'inversa.horiz': ({ _p: p }) => { const c = (p.x0 ** 2 * (4 * p.b - p.a ** 2)) / p.a ** 2, X = Math.sqrt((4 * p.b * c) / (4 * p.b - p.a ** 2)), y = (s) => (x) => (-p.a * x + s * Math.sqrt(Math.max(0, p.a * p.a * x * x - 4 * p.b * (x * x - c)))) / (2 * p.b); const out = []; for (const s of [1, -1]) { const g = y(s), sg = -s; let best = Infinity, bx = 0; for (let i = 1; i < 20000; i++) { const x = -X + (2 * X * i) / 20000, v = sg * g(x); if (v < best) { best = v; bx = x; } } const xr = raiz((x) => dd(g, x, 1e-6), bx); out.push([xr, g(xr)]); } return out; },
  /* lê o F do modelo (o mesmo sistema do enunciado) e resolve numericamente */
  'inversa.quem': (ex) => { const F = EX.ler(ex.estado.F, ['x', 'y', 'z']).f, d = ['x', 'y', 'z'].indexOf(ex._p.d), I = [0, 1, 2].filter((k) => k !== d); const dep = (a, b) => raiz((v) => { const q = [0, 0, 0]; q[d] = v; q[I[0]] = a; q[I[1]] = b; return F(...q); }, 1); return [gradN(dep, [1, 1])]; },
  'inversa.sistz': (ex) => { const F = EX.ler(ex.estado.F, ['x', 'y', 'z']).f, t = ['x', 'y', 'z'].indexOf(ex.estado.d2), P = ex.estado.p; const nomes = ex.enunciado.match(/\$([xyz])\$ e \$([xyz])\$ como funções/); const ordem = [nomes[1], nomes[2]].map((c) => ['x', 'y', 'z'].indexOf(c)); const sol = (s) => { const r = raiz2((a, b) => { const q = [0, 0, 0]; q[t] = s; q[ordem[0]] = a; q[ordem[1]] = b; return F(...q); }, P[ordem[0]], P[ordem[1]]); return r; }; const h = 1e-3, A = sol(h), B = sol(-h), O = sol(0); return [[(A[0] - B[0]) / 2 / h, (A[1] - B[1]) / 2 / h, (A[0] - 2 * O[0] + B[0]) / h / h]]; },
  'inversa.polar': ({ _p: p }) => [gradN((x, y) => Math.atan2(p.x0 * y - p.y0 * x, p.x0 * x + p.y0 * y), [p.x0, p.y0])],
  /* 7. Integrais múltiplos */
  'integrais.ordem': ({ _p: p }) => [[int1((x) => x - x ** p.n, 0, 1)]],
  'integrais.entre': ({ _p: p }) => [[int2((x, y) => x * y, 0, 1, (x) => x ** p.p, (x) => x)]],
  'integrais.tetra': ({ _p: p }) => [[int3(() => 1, 0, p.a, () => 0, (x) => p.b * (1 - x / p.a), () => 0, (x, y) => Math.max(0, p.c * (1 - x / p.a - y / p.b)))]],
  'integrais.tetra3': (ex) => { const up = fn(ex.estado.lh, ['theta', 'phi']); return [[int2((t, ph) => int1((r) => r * r * Math.sin(ph), 0, up(t, ph), 4), 0, Math.PI / 2, () => 0, () => Math.PI / 2)]]; },
  'integrais.cmassa': ({ _p: p }) => { const [t0, t1] = { 1: [0, Math.PI], 2: [-Math.PI / 2, Math.PI / 2], 3: [0, Math.PI / 2] }[p.v], I = (g) => int2((t, r) => g(r * Math.cos(t), r * Math.sin(t)) * r, t0, t1, () => 0, () => p.R), A = I(() => 1); return [[I((x) => x) / A, I((x, y) => y) / A].map((v) => (Math.abs(v) < 1e-12 ? 0 : v))]; },
  'integrais.facil': ({ _p: p }) => [[int2((x, y) => x * Math.exp(x * y), 0, p.a, () => 0, () => p.b)]],
  'integrais.media': ({ _p: p }) => { const f = { 1: (x, y) => x + y, 2: (x, y) => x * y, 3: (x, y) => x * x + y * y, 4: (x, y) => y }[p.v]; return [[int2(f, 0, p.a, () => 0, (x) => x) / ((p.a * p.a) / 2)]]; },
  'integrais.encaixe': ({ _p: p }) => [[int3((x, y, z) => x ** p.p * y ** p.q * z ** p.r, 0, p.a, () => 0, (x) => x, () => 0, (x, y) => y)]],
  /* 7′. Mudança de variáveis (contas em cartesianas, sem o jacobiano) */
  'variaveis.parab': ({ _p: p }) => { const R = Math.sqrt(p.b / (2 * p.a)); return [[int2((x, y) => p.b - 2 * p.a * (x * x + y * y), -R, R, (x) => -Math.sqrt(Math.max(0, R * R - x * x)), (x) => Math.sqrt(Math.max(0, R * R - x * x)), 16)]]; },
  'variaveis.gelado': ({ _p: p }) => { const al = { 'pi/6': Math.PI / 6, 'pi/4': Math.PI / 4, 'pi/3': Math.PI / 3 }[p.ang], R = p.Rr; return [[2 * Math.PI * int1((r) => r * (Math.sqrt(R * R - r * r) - r / Math.tan(al)), 0, R * Math.sin(al))]]; },
  'variaveis.gauss': ({ _p: p }) => { const R = p.Rr; return [[int2((x, y) => Math.exp(-(x * x + y * y)), -R, R, (x) => -Math.sqrt(Math.max(0, R * R - x * x)), (x) => Math.sqrt(Math.max(0, R * R - x * x)), 16)]]; },
  'variaveis.coroa': ({ _p: p }) => [[4 * int2((x, y) => 1 / (x * x + y * y), 0, p.k, (x) => (x < 1 ? Math.sqrt(1 - x * x) : 0), (x) => Math.sqrt(p.k * p.k - x * x), 24)]],
  'variaveis.linear': ({ _p: p }) => { const f = (x, y) => (x + y) ** p.m * Math.exp(x - y); return [[int1((x) => { const lo = Math.max(-x, x - p.B), hi = Math.min(p.A - x, x); return hi > lo ? int1((y) => f(x, y), lo, hi, 4) : 0; }, 0, (p.A + p.B) / 2, 64)]]; },
  'variaveis.bola': ({ _p: p }) => { const R = p.R, s = (v) => Math.sqrt(Math.max(0, v)); return [[int3((x, y, z) => Math.hypot(x, y, z) ** p.k, -R, R, (x) => -s(R * R - x * x), (x) => s(R * R - x * x), (x, y) => -s(R * R - x * x - y * y), (x, y) => s(R * R - x * x - y * y), 8)]]; },
  'variaveis.cilindro': ({ _p: p }) => { const f = { 1: (x, y, z) => z * (x * x + y * y), 2: (x, y) => Math.hypot(x, y), 3: (x, y, z) => z }[p.v], R = p.R, s = (v) => Math.sqrt(Math.max(0, v)); return [[int3(f, -R, R, (x) => -s(R * R - x * x), (x) => s(R * R - x * x), () => 0, () => p.h, 8)]]; },
  'variaveis.elipse': ({ _p: p }) => { const q = (x, y) => (x * x) / (p.a * p.a) + (y * y) / (p.b * p.b), f = { 1: () => 1, 2: q, 3: (x, y) => Math.exp(-q(x, y)) }[p.v], s = (x) => p.b * Math.sqrt(Math.max(0, 1 - (x * x) / (p.a * p.a))); return [[int2(f, -p.a, p.a, (x) => -s(x), s, 16)]]; },
  /* 8. Curvas e integrais de linha (pela definição, com a curva da app) */
  'linha.helice': (ex) => linhaEsc(ex), 'linha.massa': (ex) => linhaEsc(ex), 'linha.cicloide': (ex) => linhaEsc(ex), 'linha.grafico': (ex) => linhaEsc(ex), 'linha.segmento': (ex) => linhaEsc(ex),
  'linha.parabola': (ex) => trabalho(ex), 'linha.helice2': (ex) => trabalho(ex),
  'linha.caminho': (ex) => { const p = ex._p, F = (x, y) => [p.a * y + x * x, p.b * x]; const W = (g, dg, a, b) => int1((t) => { const q = g(t), v = F(...q), d = dg(t); return v[0] * d[0] + v[1] * d[1]; }, a, b); return [[W((t) => [t, 0], () => [1, 0], 0, p.c) + W((t) => [p.c, t], () => [0, 1], 0, p.d)], [W((t) => [p.c * t, p.d * t], () => [p.c, p.d], 0, 1)]]; },
  /* 9. TFC (trabalho calculado pela definição) */
  'tfc.potencial': (ex) => trabalho(ex), 'tfc.complicado': (ex) => trabalho(ex), 'tfc.pot3': (ex) => trabalho(ex),
  'tfc.naograd': (ex) => trabalho(ex),
  'tfc.nula': ({ _p: p }) => { const k = p.k, F = { 1: (x, y) => [k * y * Math.cos(k * x * y), k * x * Math.cos(k * x * y)], 2: (x, y) => [k * y * Math.exp(k * x * y), k * x * Math.exp(k * x * y)], 3: (x, y) => [2 * x * y ** (k + 1), (k + 1) * x * x * y ** k] }[p.v]; return [[int1((t) => { const x = 1 + 0.7 * Math.cos(t), y = 0.4 + 0.5 * Math.sin(t), v = F(x, y); return -v[0] * 0.7 * Math.sin(t) + v[1] * 0.5 * Math.cos(t); }, 0, 2 * Math.PI, 64)]]; },
  'tfc.vortice': ({ _p: p }) => { const F = (x, y) => [-y / (x * x + y * y), x / (x * x + y * y)], circ = (cx, cy, r) => int1((t) => { const v = F(cx + r * Math.cos(t), cy + r * Math.sin(t)); return -v[0] * r * Math.sin(t) + v[1] * r * Math.cos(t); }, 0, 2 * Math.PI, 64); return [[circ(0, 0, p.R1)], [Math.abs(circ(p.c1, p.c2, p.r)) < 1e-9 ? 0 : circ(p.c1, p.c2, p.r)]]; },
  'tfc.central': ({ _p: p }) => { const L = [[[1, 2, 2], 3], [[2, 1, 2], 3], [[0, 3, 4], 5], [[2, 3, 6], 7], [[0, 0, 1], 1], [[1, 4, 8], 9], [[4, 0, 3], 5], [[2, 2, 1], 3]], P = L[p.i][0], Q = L[p.j][0]; return [[int1((t) => { const x = P.map((v, i) => v + t * (Q[i] - v) + 0.3 * Math.sin(Math.PI * t)), d = P.map((v, i) => Q[i] - v + 0.3 * Math.PI * Math.cos(Math.PI * t)), r = Math.hypot(...x); return x.reduce((s, xi, i) => s + (xi / r ** p.m) * d[i], 0); }, 0, 1, 64)]]; },
  'tfc.buraco': (ex) => { const L = [[3, 4], [0, 2], [-3, 4], [1, 0], [0, -3], [4, 3], [-2, 0], [5, 12]], p = ex._p, P = L[p.i], Q = L[p.j], F = (x, y) => [(2 * x) / (x * x + y * y), (2 * y) / (x * x + y * y)]; /* caminho: arco de raio variável pelo ângulo, sem passar pela origem */ const a0 = Math.atan2(P[1], P[0]); let a1 = Math.atan2(Q[1], Q[0]); const r0 = Math.hypot(...P), r1 = Math.hypot(...Q); const W = int1((t) => { const r = r0 + (r1 - r0) * t, a = a0 + (a1 - a0) * t, x = r * Math.cos(a), y = r * Math.sin(a), dx = (r1 - r0) * Math.cos(a) - r * (a1 - a0) * Math.sin(a), dy = (r1 - r0) * Math.sin(a) + r * (a1 - a0) * Math.cos(a), v = F(x, y); return v[0] * dx + v[1] * dy; }, 0, 1, 64); return [[Math.abs(trabalho(ex)[0][0]) < 1e-9 ? 0 : NaN], [W]]; },
  /* 10. Green (contas feitas pelo integral de linha, sem Green) */
  'green.circ': ({ _p: p }) => [[circula((x, y) => [x * x - p.a * y, p.b * x + y ** 3], (t) => [p.r * Math.cos(t), p.r * Math.sin(t)], 0, 2 * Math.PI)]],
  'green.cicl': ({ _p: p }) => [[-circula((x, y) => [y, 0], (t) => [p.r * (t - Math.sin(t)), p.r * (1 - Math.cos(t))], 2 * Math.PI, 0)]],
  'green.astroide': ({ _p: p }) => [[0.5 * circula((x, y) => [-y, x], (t) => [p.a * Math.cos(t) ** 3, p.a * Math.sin(t) ** 3], 0, 2 * Math.PI)]],
  'green.velipse': ({ _p: p }) => { const v = circula((x, y) => [-y / (x * x + y * y), x / (x * x + y * y)], (t) => [p.h + p.a * Math.cos(t), p.b * Math.sin(t)], 0, 2 * Math.PI); return [[Math.abs(v) < 1e-9 ? 0 : v]]; },
  'green.quadrado': ({ _p: p }) => { const F = (x, y) => [p.a * x * y, p.b * x * x], c = p.c, lados = [[(t) => [t, 0], 0, c], [(t) => [c, t], 0, c], [(t) => [t, c], c, 0], [(t) => [0, t], c, 0]]; return [[lados.reduce((s, [g, a, b]) => s + circula(F, g, a, b), 0)]]; },
  'green.poligono': ({ _p: p }) => { const L = [[[0, 0], [4, 0], [0, 3]], [[0, 0], [3, 1], [1, 2]], [[1, 0], [4, 2], [0, 3]], [[0, 0], [2, 0], [3, 2], [0, 2]], [[-1, -1], [3, 0], [2, 3], [-1, 2]], [[0, 0], [5, 1], [2, 4]], [[1, 1], [4, 1], [4, 3], [2, 4]]], V = L[p.i].map(([x, y]) => [x + p.dx, y + p.dy]); /* área por amostragem numa grelha fina com o teste de ponto no polígono */ let n = 0; const N = 800, xs = V.map((q) => q[0]), ys = V.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / N, y = y0 + ((j + 0.5) * (y1 - y0)) / N; let dentro = false; for (let k = 0, m = V.length - 1; k < V.length; m = k++) { const [xi, yi] = V[k], [xj, yj] = V[m]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro; } if (dentro) n++; } const A = (n * (x1 - x0) * (y1 - y0)) / N / N; return [[Math.round(A * 2) / 2]]; },
  'green.coroa': ({ _p: p }) => { const ex = [() => 0, (x) => x * x, (x) => Math.exp(x)][p.e], eq = [() => 0, (y) => y * y, (y) => Math.cos(y)][p.e], F = (x, y) => [-p.a * y ** 3 + ex(x), p.a * x ** 3 + eq(y)]; return [[circula(F, (t) => [p.r2 * Math.cos(t), p.r2 * Math.sin(t)], 0, 2 * Math.PI) - circula(F, (t) => [p.r1 * Math.cos(t), p.r1 * Math.sin(t)], 0, 2 * Math.PI)]]; },
  'green.maxcirc': ({ _p: p }) => { const F = (x, y) => [(-p.c / 2) * y + y ** 3 / (3 * p.b * p.b), (p.c / 2) * x - x ** 3 / (3 * p.a * p.a)], k = Math.sqrt(p.c), v = circula(F, (t) => [p.a * k * Math.cos(t), p.b * k * Math.sin(t)], 0, 2 * Math.PI); /* e outras elipses parecidas dão menos */ const w = [0.9, 1.1].map((s) => circula(F, (t) => [s * p.a * k * Math.cos(t), s * p.b * k * Math.sin(t)], 0, 2 * Math.PI)); return w.every((x) => x < v) ? [[v]] : [[NaN]]; },
  /* 11. Campos gradientes */
  'gradientes.exp': (ex) => trabalho(ex), 'gradientes.fechado3': (ex) => trabalho(ex),
  'gradientes.parametro': ({ _p: p }) => { const W = (a) => circula3((x, y, z) => [a * x * y + z * z, p.k * x * x + z, 2 * x * z + y], (t) => [1 + Math.cos(t), 1 + Math.sin(t), 0.5]); const w0 = W(0), w1 = W(1); return [[-w0 / (w1 - w0)]]; },
  'gradientes.forarig': (ex) => { const F = ex.estado.F.replace(/^\(|\)$/g, '').split(';').map((t) => fn(t, ['x', 'y'])), phi = fn(ex.resposta, ['x', 'y']); return [[0.7, -1.3], [2, 0.4], [-0.5, -0.6]].every((q) => { const g = gradN(phi, q, 1e-6); return F.every((Fi, i) => Math.abs(Fi(...q) - g[i]) < 1e-6 * Math.max(1, Math.abs(g[i]))); }); },
  'gradientes.anula': (ex) => { const p = ex._p, F = (x, y) => [2 * p.a * x * y + p.b, p.a * x * x + 3 * p.c * y * y + p.d], phi = fn(ex.resposta, ['x', 'y']); return [[1, 2], [-1.5, 0.5], [0.3, -2]].every(([X, Y]) => Math.abs(int1((t) => { const v = F(t * X, t * Y); return v[0] * X + v[1] * Y; }, 0, 1) - phi(X, Y)) < 1e-8); },
  'gradientes.dois': ({ _p: p }) => { const F = (a, b) => (x, y, z) => [a * x * y + p.m * z * z, p.k * x * x + p.n * z, 2 * p.m * x * z + b * y]; const L1 = (t) => [1 + Math.cos(t), 2 + Math.sin(t), 0.7], L2 = (t) => [0.4, 1 + Math.cos(t), -1 + Math.sin(t)]; const a0 = circula3(F(0, 0), L1), a1 = circula3(F(1, 0), L1), b0 = circula3(F(0, 0), L2), b1 = circula3(F(0, 1), L2); return [[-a0 / (a1 - a0), -b0 / (b1 - b0)]]; },
  'gradientes.buracos': ({ _p: p }) => { const V = (cx) => (x, y) => [-y / ((x - cx) ** 2 + y * y), (x - cx) / ((x - cx) ** 2 + y * y)], F = (x, y) => { const u = V(1)(x, y), w = V(-1)(x, y); return [u[0] + p.k * w[0], u[1] + p.k * w[1]]; }; const c1 = circula(F, (t) => [2 * Math.cos(t), 2 * Math.sin(t)], 0, 2 * Math.PI), c2 = circula(F, (t) => [1 + 0.5 * Math.cos(t), 0.5 * Math.sin(t)], 0, 2 * Math.PI); return [[Math.abs(c1) < 1e-9 ? 0 : c1], [c2]]; },
  'gradientes.angulo': ({ _p: p }) => { const L = [[1, 0], [1, 1], [0, 2], [-1, 1], [-1, -1], [0, -1], [2, -2], [3, 0], [0, 3]], P = L[p.i], Q = L[p.j], F = (x, y) => [-y / (x * x + y * y), x / (x * x + y * y)], seg = (A, B) => circula(F, (t) => [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])], 0, 1); return [[seg(P, [2, 0]) + seg([2, 0], Q)]]; },
  /* 0. Conjuntos */
  'conjuntos.sombra': ({ _p: p }) => { const R = zeros((r) => p.a * r * r - p.h, 0, 10)[0]; return [[int2(() => 1, -R, R, (x) => -Math.sqrt(Math.max(0, R * R - x * x)), (x) => Math.sqrt(Math.max(0, R * R - x * x)), 16)]]; },
  'conjuntos.cone': ({ _p: p }) => [[zeros((z) => 2 * z * z - 2 * p.c * p.c, 0, 10)[0]]],
  'conjuntos.lente': ({ _p: p }) => { const L = [[1, 1], [2, 2], [5, 4], [5, 2], [10, 2], [4, 2], [10, 6]], [r2, d] = L[p.i], G = (x, y) => [x * x + y * y - r2, (x - d) ** 2 + y * y - r2]; return [raiz2(G, d / 2 + 0.3, 2), raiz2(G, d / 2 - 0.2, -2)]; },
  'conjuntos.sector': ({ _p: p }) => { const L = [[0, 2], [0, 4], [2, 4], [0, 1], [1, 2], [-2, 2]], [a4, b4] = L[p.i], r2 = p.r1 + p.d; const ok = (x, y) => { const r = Math.hypot(x, y); let t = Math.atan2(y, x); if (t < (a4 * Math.PI) / 4 - 1e-12) t += 2 * Math.PI; return r >= p.r1 && r <= r2 && t <= (b4 * Math.PI) / 4 + 1e-12; }; const N = 1200; let n = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (ok(-r2 + ((i + 0.5) * 2 * r2) / N, -r2 + ((j + 0.5) * 2 * r2) / N)) n++; const v = (n * 4 * r2 * r2) / N / N; return [[(Math.round((v * 8) / Math.PI) / 8) * Math.PI]]; },
  'conjuntos.limsol': ({ _p: p }) => { const R = Math.sqrt(p.h / p.a); return [[int2((x, y) => p.h - p.a * (x * x + y * y), -R, R, (x) => -Math.sqrt(Math.max(0, R * R - x * x)), (x) => Math.sqrt(Math.max(0, R * R - x * x)), 16)]]; },
  'conjuntos.sombraxz': ({ _p: p }) => { const h = p.k * p.k; return [[int1((x) => h - x * x, -p.k, p.k)]]; },
  'conjuntos.parareta': ({ _p: p }) => { const s = p.n - p.m, c = p.m * p.n, [x1, x2] = zeros((x) => s * x + c - x * x, -10, 10.003); return [[int1((x) => s * x + c - x * x, x1, x2)]]; },
  /* 12. Superfícies (área pela parametrização, com derivadas numéricas) */
  'superficies.grafico': (ex) => { const { a, b } = ex._p, g = gradN((x, y) => x * x + y * y, [a, b]); return C.confereExpr(ex.resposta, `z=${a * a + b * b}+(${g[0]})*(x-(${a}))+(${g[1]})*(y-(${b}))`, 'eq'); },
  'superficies.normalp': (ex) => { const p = ex._p, g = (u, v) => [u + v, u - v, u * v + p.c], h = 1e-6, gu = g(p.u + h, p.v).map((x, i) => (x - g(p.u - h, p.v)[i]) / 2 / h), gv = g(p.u, p.v + h).map((x, i) => (x - g(p.u, p.v - h)[i]) / 2 / h), n = [gu[1] * gv[2] - gu[2] * gv[1], gu[2] * gv[0] - gu[0] * gv[2], gu[0] * gv[1] - gu[1] * gv[0]], P = g(p.u, p.v); return C.confereExpr(ex.resposta, `(${n[0]})*(x-(${P[0]}))+(${n[1]})*(y-(${P[1]}))+(${n[2]})*(z-(${P[2]}))=0`, 'eq'); },
  'superficies.esfera': ({ _p: p }) => [[areaSup((t, f) => [p.R * Math.sin(f) * Math.cos(t), p.R * Math.sin(f) * Math.sin(t), p.R * Math.cos(f)], 0, 2 * Math.PI, 0, Math.PI)]],
  'superficies.paraboloide': ({ _p: p }) => { const R = Math.sqrt((p.k * p.k - 1) / 4); return [[areaSup((r, t) => [r * Math.cos(t), r * Math.sin(t), r * r], 0, R, 0, 2 * Math.PI)]]; },
  'superficies.plano': ({ _p: p }) => [[areaSup((r, t) => [r * Math.cos(t), r * Math.sin(t), p.a * r * Math.cos(t) + p.b * r * Math.sin(t) + p.c], 0, p.R, 0, 2 * Math.PI)]],
  'superficies.cone': ({ _p: p }) => { const k = p.kp / p.kq; return [[areaSup((r, t) => [r * Math.cos(t), r * Math.sin(t), k * r], 0, p.h / k, 0, 2 * Math.PI)]]; },
  'superficies.toro': ({ _p: p }) => [[areaSup((t, f) => [(p.R + p.r * Math.cos(f)) * Math.cos(t), (p.R + p.r * Math.cos(f)) * Math.sin(t), p.r * Math.sin(f)], 0, 2 * Math.PI, 0, 2 * Math.PI)]],
  'superficies.zona': ({ _p: p }) => [[areaSup((t, f) => [p.R * Math.sin(f) * Math.cos(t), p.R * Math.sin(f) * Math.sin(t), p.R * Math.cos(f)], 0, 2 * Math.PI, Math.acos(p.b / p.R), Math.acos(p.a / p.R))]],
};
/* área de uma superfície g(u;v), u ∈ [a;b], v ∈ [c;d], com ‖g_u × g_v‖ por diferenças */
function areaSup(g, a, b, c, d) { const h = 1e-6; return int2((u, v) => { const gu = g(u + h, v).map((x, i) => (x - g(u - h, v)[i]) / 2 / h), gv = g(u, v + h).map((x, i) => (x - g(u, v - h)[i]) / 2 / h); return Math.hypot(gu[1] * gv[2] - gu[2] * gv[1], gu[2] * gv[0] - gu[0] * gv[2], gu[0] * gv[1] - gu[1] * gv[0]); }, a, b, () => c, () => d, 12); }
/* ∮ F·dr em ℝ³ numa curva fechada g(t), t ∈ [0;2π] */
function circula3(F, g) { return int1((t) => { const q = g(t), d = [0, 1, 2].map((i) => dd((s) => g(s)[i], t, 1e-6)), v = F(...q); return v[0] * d[0] + v[1] * d[1] + v[2] * d[2]; }, 0, 2 * Math.PI, 64); }
/* ∮ F·dr numa curva g(t), t de a a b, com derivada numérica */
function circula(F, g, a, b) { return int1((t) => { const q = g(t), d = [dd((s) => g(s)[0], t, 1e-6), dd((s) => g(s)[1], t, 1e-6)], v = F(...q); return v[0] * d[0] + v[1] * d[1]; }, a, b, 64); }
/* ∫ ρ ds e ∫ F·dr com a curva escrita no estado do modelo (texto da app) */
function curva(ex) { const parts = ex.estado.g.replace(/^\(|\)$/g, '').split(';'), gs = parts.map((s) => fn(s, ['t'])), a = fn(ex.estado.ga, [])(), b = fn(ex.estado.gb, [])(); return { gs, a, b, g: (t) => gs.map((h) => h(t)), dg: (t) => gs.map((h) => dd(h, t, 1e-6)) }; }
function linhaEsc(ex) { const c = curva(ex), vs = ['x', 'y', 'z'].slice(0, c.gs.length), rho = fn(ex.estado.rho, vs); return [[int1((t) => rho(...c.g(t)) * Math.hypot(...c.dg(t)), c.a, c.b, 64)]]; }
function trabalho(ex) { const c = curva(ex), vs = ['x', 'y', 'z'].slice(0, c.gs.length), Fs = ex.estado.F.replace(/^\(|\)$/g, '').split(';').map((s) => fn(s, vs)); return [[int1((t) => { const q = c.g(t), d = c.dg(t); return Fs.reduce((s, F, i) => s + F(...q) * d[i], 0); }, c.a, c.b, 64)]]; }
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
