/* Conjuntos escritos pelo aluno: leitura (notação do caderno), pertença, fronteira, topologia numérica
   e superfícies de fronteira em ℝ³ (tetraedros em marcha). Global: CJ. */
(function () {
  const VARS = ['x', 'y', 'z', 'r', 'ρ', 'θ', 'φ'];
  const PI = Math.PI;
  const fin = (v) => typeof v === 'number' && isFinite(v);
  const FECHA = { '<=': 1, '>=': 1, '=': 1 }, ABRE = { '<': 1, '>': 1, '!=': 1 };

  /* ---------- notação: {(x;y): …}, vírgulas, intervalos, produtos, bolas, ∧ ∨ ¬ ---------- */
  const INT = /([\[\]])\s*([^;\[\]]+?)\s*;\s*([^;\[\]]+?)\s*([\[\]])/;
  const intervalo = (m, v) => `${m[2]} ${m[1] === '[' ? '≤' : '<'} ${v} ${m[4] === ']' ? '≤' : '<'} ${m[3]}`;
  function normalizar(src) {
    let s = String(src || '').trim();
    s = s.replace(/[∧&]+/g, ' e ').replace(/[∨|]{2}|∨/g, ' ou ').replace(/¬/g, ' não ');
    s = s.replace(/^\{\s*/, '').replace(/\s*\}\s*$/, '');
    s = s.replace(/^\(?\s*[xyz](\s*[;,]\s*[xyz])*\s*\)?\s*((∈|\bem\b)\s*(ℝ|IR|R)\s*(\^?\s*[23²³])?\s*)?[:|]\s*/i, '');
    /* produto de intervalos: [a;b]×[c;d]×[e;f] */
    const partes = s.split(/\s*×\s*/);
    if (partes.length > 1 && partes.length <= 3 && partes.every((p) => new RegExp('^' + INT.source + '$').test(p.trim()))) {
      s = partes.map((p, i) => intervalo(p.trim().match(INT), 'xyz'[i])).join(' e ');
    } else if (partes.length === 1 && new RegExp('^' + INT.source + '$').test(s)) s = intervalo(s.match(INT), 'x');
    /* x ∈ [a;b] */
    s = s.replace(new RegExp('([xyzrθφρ])\\s*∈\\s*' + INT.source, 'g'), (t, v, a, b, c, d) => intervalo([t, a, b, c, d], v));
    /* bolas: B_r(a), B(a;r) */
    const bola = (r, c, estrita) => {
      const cs = String(c).trim().replace(/^\(|\)$/g, '').split(';').map((x) => x.trim());
      const vs = cs.length === 1 && cs[0] === '0' ? (/z/.test(s) ? ['0', '0', '0'] : ['0', '0']) : cs;
      return '(' + vs.map((a, i) => `(${'xyz'[i]}-(${a}))^2`).join('+') + (estrita ? ' < ' : ' ≤ ') + `(${r})^2)`;
    };
    s = s.replace(/B_\{?([^{}()\s]+)\}?\s*\(\s*(\([^()]*\)|[^()]*)\s*\)/g, (t, r, c) => bola(r, c, true));
    s = s.replace(/B\s*\(\s*(\([^()]*\)|[^;()]+)\s*;\s*([^()]+)\)/g, (t, c, r) => bola(r, c, true));
    /* vírgula entre dois algarismos é decimal; as outras separam condições */
    s = s.replace(/(\d),(\d)/g, '$1\u0000$2').replace(/,/g, ' e ').replace(/\u0000/g, ',');
    return s.replace(/\s+/g, ' ').trim();
  }

  /* comparações de tuplos → componentes */
  function expandir(n) {
    if (!n || typeof n !== 'object') return n;
    if (n.t === 'cmp' && n.a.t === 'tup' && n.b.t === 'tup') {
      const iguais = n.a.it.map((x, i) => ({ t: 'cmp', o: '=', a: x, b: n.b.it[i] })).reduce((p, c) => ({ t: 'e', a: p, b: c }));
      return n.o === '!=' ? { t: 'nao', a: iguais } : iguais;
    }
    if (n.t === 'e' || n.t === 'ou') return { t: n.t, a: expandir(n.a), b: expandir(n.b) };
    if (n.t === 'nao') return { t: 'nao', a: expandir(n.a) };
    return n;
  }
  /* funções contínuas em todo o ℝⁿ (para garantir aberto/fechado) */
  const SEGURAS = new Set(['sin', 'cos', 'exp', 'abs', 'atan', 'sinh', 'cosh', 'tanh', 'max', 'min']);
  function continua(n) {
    if (!n || typeof n !== 'object') return true;
    if (n.t === 'div') return false;
    if (n.t === 'var' && (n.n === 'θ' || n.n === 'φ')) return false;
    if (n.t === 'fn' && !SEGURAS.has(n.f)) return false;
    if (n.t === 'pow' && !(n.b.t === 'num' && Number.isInteger(n.b.v) && n.b.v >= 0)) return false;
    return ['a', 'b'].every((k) => continua(n[k])) && (n.args || []).every(continua) && (n.it || []).every(continua);
  }

  function ler(src) {
    const txt = normalizar(src);
    const R = EX.ler(txt, VARS, { condicao: true });
    const usa = R.usa;
    const dim = usa.includes('z') || usa.includes('φ') ? 3 : usa.some((v) => ['y', 'r', 'ρ', 'θ'].includes(v)) ? 2 : 1;
    const ast = expandir(R.ast);
    const atomos = [];
    let cont = true, fecha = true, abre = true;
    (function rec(n, par) {
      if (n.t === 'e' || n.t === 'ou') { rec(n.a, par); rec(n.b, par); return; }
      if (n.t === 'nao') { rec(n.a, !par); return; }
      n._i = atomos.length;
      const dif = { t: 'sub', a: n.a, b: n.b };
      atomos.push({ o: n.o, d: EX.compilar(dif, VARS), tex: EX.tex(n), igual: n.o === '=' });
      if (!continua(n.a) || !continua(n.b)) cont = false;
      const f = par ? ABRE[n.o] : FECHA[n.o], a = par ? FECHA[n.o] : ABRE[n.o];
      if (!f) fecha = false;
      if (!a) abre = false;
    })(ast, false);
    const usaTh = usa.includes('θ');
    const args = (x, y, z, k) => {
      const r3 = Math.hypot(x, y, z), r2 = Math.hypot(x, y);
      let th = Math.atan2(y, x); if (th < 0) th += 2 * PI;
      return [x, y, z, dim === 3 ? r3 : r2, r2, th + 2 * PI * k, r3 > 0 ? Math.acos(Math.max(-1, Math.min(1, z / r3))) : 0];
    };
    const teste = (o, d) => (o === '<' ? d < 0 : o === '<=' ? d <= 1e-12 : o === '>' ? d > 0 : o === '>=' ? d >= -1e-12 : o === '=' ? Math.abs(d) < 1e-9 : Math.abs(d) >= 1e-9);
    /* modo: null (o conjunto), 'int' (interior) ou 'fecho' — para funções contínuas */
    const testeModo = (o, d, modo) => {
      if (!modo) return teste(o, d);
      if (modo === 'int') return o === '<' || o === '<=' ? d < 0 : o === '>' || o === '>=' ? d > 0 : o === '=' ? false : Math.abs(d) > 0;
      return o === '<' || o === '<=' ? d <= 1e-9 : o === '>' || o === '>=' ? d >= -1e-9 : o === '=' ? Math.abs(d) < 1e-3 : true;
    };
    const aval = (n, ds, forc, modo) => {
      if (n.t === 'e') return aval(n.a, ds, forc, modo) && aval(n.b, ds, forc, modo);
      if (n.t === 'ou') return aval(n.a, ds, forc, modo) || aval(n.b, ds, forc, modo);
      if (n.t === 'nao') return !aval(n.a, ds, forc, modo === 'int' ? 'fecho' : modo === 'fecho' ? 'int' : modo);
      if (forc && forc[n._i] != null) return forc[n._i];
      const d = ds[n._i];
      return fin(d) && testeModo(n.o, d, modo);
    };
    const valores = (x, y, z, k) => { const a = args(x, y, z, k); return atomos.map((at) => at.d(...a)); };
    const pert = (x, y = 0, z = 0, forc, modo) => {
      if (aval(ast, valores(x, y, z, 0), forc, modo)) return true;
      return usaTh ? aval(ast, valores(x, y, z, -1), forc, modo) : false;
    };
    /* valor do átomo i (com o θ que melhor serve) */
    const atomo = (i, x, y, z) => { const v = atomos[i].d(...args(x, y, z, 0)); return v; };
    return { src, txt, tex: R.tex, dim, atomos, pert, atomo, usa, garantido: cont ? (fecha && abre ? 'ambos' : fecha ? 'fechado' : abre ? 'aberto' : null) : null };
  }

  /* ---------- tetraedros em marcha: superfície F = 0 em [-L;L]³ ---------- */
  const TETS = [[0, 5, 1, 6], [0, 1, 2, 6], [0, 2, 3, 6], [0, 3, 7, 6], [0, 7, 4, 6], [0, 4, 5, 6]];
  const CUBO = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
  function marchar(F, L, n) {
    const N = n + 1, h = (2 * L) / n, V = new Float64Array(N * N * N);
    const id = (i, j, k) => (i * N + j) * N + k;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) V[id(i, j, k)] = F(-L + i * h, -L + j * h, -L + k * h);
    const out = [];
    const P = new Array(8), W = new Array(8);
    const corta = (a, b) => { const t = W[a] / (W[a] - W[b]); return [P[a][0] + t * (P[b][0] - P[a][0]), P[a][1] + t * (P[b][1] - P[a][1]), P[a][2] + t * (P[b][2] - P[a][2])]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
      let ok = true, neg = 0;
      for (let c = 0; c < 8; c++) {
        const q = CUBO[c], v = V[id(i + q[0], j + q[1], k + q[2])];
        if (!fin(v)) { ok = false; break; }
        W[c] = v; P[c] = [-L + (i + q[0]) * h, -L + (j + q[1]) * h, -L + (k + q[2]) * h];
        if (v < 0) neg++;
      }
      if (!ok || neg === 0 || neg === 8) continue;
      for (const t of TETS) {
        const dentro = t.filter((c) => W[c] < 0), fora = t.filter((c) => W[c] >= 0);
        if (dentro.length === 0 || dentro.length === 4) continue;
        if (dentro.length === 1 || dentro.length === 3) {
          const [a] = dentro.length === 1 ? dentro : fora, outros = t.filter((c) => c !== a);
          out.push(corta(a, outros[0]), corta(a, outros[1]), corta(a, outros[2]));
        } else {
          const [a, b] = dentro, [c, d] = fora;
          const p1 = corta(a, c), p2 = corta(a, d), p3 = corta(b, d), p4 = corta(b, c);
          out.push(p1, p2, p3, p1, p3, p4);
        }
      }
    }
    return out;
  }

  /* pedaços da fronteira do conjunto em ℝ³: um por átomo, com incluído/excluído */
  function fronteira3(C, L, n = 34) {
    const pecas = [];
    C.atomos.forEach((at, i) => {
      const tri = marchar((x, y, z) => C.atomo(i, x, y, z), L, n);
      const sim = [], nao = [];
      for (let t = 0; t < tri.length; t += 3) {
        const a = tri[t], b = tri[t + 1], c = tri[t + 2];
        const m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(...nn) || 1, e = (0.6 * L) / n;
        nn = nn.map((q) => (q / l) * e);
        let fr;
        if (at.igual) fr = C.pert(m[0], m[1], m[2], { [i]: true });
        else fr = C.pert(m[0] + nn[0], m[1] + nn[1], m[2] + nn[2]) !== C.pert(m[0] - nn[0], m[1] - nn[1], m[2] - nn[2]);
        if (!fr) continue;
        /* se, neste ponto, o conjunto não depende deste átomo, a fronteira aqui é de outro (cantos, uniões) */
        if (!at.igual && C.pert(m[0], m[1], m[2], { [i]: true }) === C.pert(m[0], m[1], m[2], { [i]: false })) continue;
        const inc = C.pert(m[0], m[1], m[2], { [i]: !!FECHA[at.o] });
        (inc ? sim : nao).push(...a, ...b, ...c);
      }
      if (sim.length || nao.length) pecas.push({ i, tex: at.tex, sim: new Float32Array(sim), nao: new Float32Array(nao), tri });
    });
    return pecas;
  }
  /* curvas onde duas superfícies da fronteira se cortam */
  function intersecoes(C, pecas) {
    const segs = [];
    pecas.forEach((P) => pecas.forEach((Q) => {
      if (Q.i <= P.i) return;
      const tri = P.tri;
      for (let t = 0; t < tri.length; t += 3) {
        const pts = [tri[t], tri[t + 1], tri[t + 2]], w = pts.map((p) => C.atomo(Q.i, ...p));
        if (!w.every(fin)) continue;
        const cr = [];
        for (let a = 0; a < 3; a++) { const b = (a + 1) % 3; if ((w[a] < 0) !== (w[b] < 0)) { const s = w[a] / (w[a] - w[b]); cr.push(pts[a].map((x, k) => x + s * (pts[b][k] - x))); } }
        if (cr.length !== 2) continue;
        const m = cr[0].map((x, k) => (x + cr[1][k]) / 2);
        if (C.pert(m[0], m[1], m[2], { [P.i]: true, [Q.i]: true })) segs.push(cr);
      }
    }));
    return segs;
  }

  /* ---------- topologia numérica ---------- */
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  /* caixa que contém o conjunto (procurada em [-12;12]ⁿ) e se parece ilimitado */
  function extensao(C) {
    const d = C.dim;
    let m = 0, longe = false, algum = false;
    for (const R of [12, 4, 1.5]) {
      for (let i = 1; i <= 9000; i++) {
        const p = [halton(i, 2), halton(i, 3), halton(i, 5)].map((x) => -R + 2 * R * x);
        if (d < 3) p[2] = 0;
        if (d < 2) p[1] = 0;
        if (!C.pert(...p)) continue;
        algum = true;
        const nrm = Math.max(...p.map(Math.abs));
        m = Math.max(m, nrm);
        if (R === 12 && nrm > 0.85 * R) longe = true;
      }
    }
    const curva = !algum && C.atomos.some((a) => a.igual);
    return { vazio: !algum && !curva, curva, ilimitado: longe, L: longe ? 3 : curva ? 2 : Math.min(10, Math.max(1.2, m * 1.25)) };
  }
  /* componentes conexas por arcos (numérico, numa grelha) */
  function componentes(C, L) {
    const d = C.dim, n = d === 3 ? 30 : d === 2 ? 140 : 800, h = (2 * L) / n;
    const N = n + 1, cel = d === 3 ? N * N * N : d === 2 ? N * N : N, M = new Int32Array(cel).fill(-1);
    const coord = (q) => d === 3 ? [Math.floor(q / (N * N)), Math.floor(q / N) % N, q % N] : d === 2 ? [Math.floor(q / N), q % N, 0] : [q, 0, 0];
    for (let q = 0; q < cel; q++) { const c = coord(q); if (C.pert(-L + c[0] * h, d > 1 ? -L + c[1] * h : 0, d > 2 ? -L + c[2] * h : 0)) M[q] = 0; }
    let k = 0;
    const viz = d === 3 ? [N * N, -N * N, N, -N, 1, -1] : d === 2 ? [N, -N, 1, -1] : [1, -1];
    for (let q = 0; q < cel; q++) {
      if (M[q] !== 0) continue;
      k++; M[q] = k;
      const pilha = [q];
      while (pilha.length) {
        const a = pilha.pop(), ca = coord(a);
        for (const s of viz) {
          const b = a + s;
          if (b < 0 || b >= cel || M[b] !== 0) continue;
          const cb = coord(b);
          if (Math.abs(cb[0] - ca[0]) + Math.abs(cb[1] - ca[1]) + Math.abs(cb[2] - ca[2]) !== 1) continue;
          M[b] = k; pilha.push(b);
        }
      }
    }
    return k;
  }
  /* comparar dois conjuntos (Monte Carlo): fração da união que está só num deles */
  function comparar(A, B, L, NP = 20000) {
    const d = Math.max(A.dim, B.dim);
    let nA = 0, nB = 0, nAB = 0;
    for (let i = 1; i <= NP; i++) {
      const p = [halton(i, 2), halton(i, 3), halton(i, 5)].map((x) => -L + 2 * L * x);
      if (d < 3) p[2] = 0;
      if (d < 2) p[1] = 0;
      const a = A.pert(...p), b = B.pert(...p);
      if (a) nA++; if (b) nB++; if (a && b) nAB++;
    }
    const uni = nA + nB - nAB;
    return { dif: uni ? (uni - nAB) / uni : 0, vazioA: !nA, vazioB: !nB };
  }

  /* ---------- um conjunto feito de vários (como uma função por ramos): a união dos pedaços ----------
     Cada pedaço é lido à parte (para as cores e para os erros dizerem qual é) e depois junta-se tudo
     numa só fonte já normalizada, «(…) ou (…)», que também serve ao Worker. Os átomos ficam pela ordem
     dos pedaços: o pedaço k tem os átomos i0 … i0 + n − 1. */
  function lerUniao(fontes) {
    const fs = (fontes || []).map((f) => String(f == null ? '' : f).trim()).filter(Boolean);
    if (!fs.length) throw new Error('Escreve pelo menos um conjunto.');
    const sep = fs.map((f, k) => { try { return ler(f); } catch (e) { throw new Error(`Conjunto ${k + 1}: ${e.message || 'não percebi.'}`); } });
    const C = fs.length === 1 ? sep[0] : ler(fs.map((f) => '(' + normalizar(f) + ')').join(' ou '));
    let i0 = 0;
    C.pecas = sep.map((P, k) => { const r = { i0, n: P.atomos.length, src: fs[k], tex: P.tex, dim: P.dim, C: P }; i0 += P.atomos.length; return r; });
    if (i0 !== C.atomos.length) C.pecas = null;
    if (fs.length > 1) C.tex = sep.map((P) => `\\{${P.tex}\\}`).join('\\ \\cup\\ ');
    /* de que pedaço é o átomo i */
    C.pecaDe = (i) => { if (!C.pecas) return 0; for (let k = C.pecas.length - 1; k >= 0; k--) if (i >= C.pecas[k].i0) return k; return 0; };
    return C;
  }

  window.CJ = { VARS, normalizar, ler, lerUniao, marchar, fronteira3, intersecoes, extensao, componentes, comparar, halton, FECHA };
})();
