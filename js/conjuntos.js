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

  /* ---------- parâmetros: «{…} (a > 0)», «S = {…}, com a, b > 0» ---------- */
  /* separa o conjunto das condições sobre os parâmetros escritas depois da chaveta */
  function separarPar(src) {
    let s = String(src || '').trim().replace(/^[A-Za-z][A-Za-z0-9_']*\s*=\s*(?=\{)/, '');
    let cond = '';
    if (s[0] === '{') {
      let d = 0, j = -1;
      for (let i = 0; i < s.length; i++) { if (s[i] === '{') d++; else if (s[i] === '}') { d--; if (!d) { j = i; break; } } }
      if (j > 0 && j < s.length - 1) { cond = s.slice(j + 1); s = s.slice(0, j + 1); }
    }
    cond = cond.trim().replace(/^[,;.]\s*/, '').replace(/^\(\s*([\s\S]*?)\s*\)\s*\.?$/, '$1').replace(/^(com|onde|para|em que|sendo)\s+/i, '').replace(/\.$/, '').trim();
    return { corpo: s, cond };
  }
  /* «x, y ≥ 0» quer dizer «x ≥ 0, y ≥ 0»: um pedaço sem comparação recebe a do pedaço seguinte */
  const CMP = /(≤|≥|<=|>=|≠|!=|<|>|=)/;
  function distribuir(pecas) {
    const out = [];
    for (let i = 0; i < pecas.length; i++) {
      const p = pecas[i].trim();
      if (!p) continue;
      if (!CMP.test(p) && /^[A-Za-zθφρ]$/.test(p)) {
        let j = i + 1; while (j < pecas.length && !CMP.test(pecas[j]) && /^\s*[A-Za-zθφρ]\s*$/.test(pecas[j])) j++;
        const m = j < pecas.length && /^\s*[A-Za-zθφρ]\s*((≤|≥|<=|>=|≠|!=|<|>|=)[\s\S]*)$/.exec(pecas[j]);
        if (m) { out.push(p + ' ' + m[1].trim()); continue; }
      }
      out.push(p);
    }
    return out;
  }
  const num = (t) => { const v = Number(String(t).trim().replace(',', '.').replace(/^−/, '-')); return Number.isFinite(v) ? v : null; };
  /* condições dos parâmetros → limites de cada um e relações entre eles */
  function condPar(cond, nomes) {
    const lim = {}, rel = [];
    nomes.forEach((n) => { lim[n] = { lo: null, hi: null, loE: false, hiE: false }; });
    if (!cond) return { lim, rel };
    distribuir(cond.replace(/\s+e\s+/g, ',').split(/[,;]/)).forEach((p) => {
      const partes = p.split(/\s*(≤|≥|<=|>=|<|>)\s*/);
      for (let k = 0; k + 2 < partes.length; k += 2) {
        let A = partes[k].trim(), o = partes[k + 1], B = partes[k + 2].trim();
        if (o === '≥' || o === '>=' || o === '>') { [A, B] = [B, A]; o = o === '>' ? '<' : '≤'; } // fica A < B ou A ≤ B
        const estrito = o === '<';
        const vA = num(A), vB = num(B);
        if (lim[A] && vB != null) { const L = lim[A]; if (L.hi == null || vB < L.hi) { L.hi = vB; L.hiE = estrito; } }
        else if (lim[B] && vA != null) { const L = lim[B]; if (L.lo == null || vA > L.lo) { L.lo = vA; L.loE = estrito; } }
        else if (lim[A] && lim[B]) rel.push({ a: A, b: B, estrito });
      }
    });
    return { lim, rel };
  }
  /* valores iniciais: 1 se puder; com relações (a < b), 1, 2, 3 pela ordem em que aparecem */
  function valoresPar(nomes, cond, dados) {
    const { lim, rel } = condPar(cond, nomes);
    const PASSO = 0.05;
    /* a < b com a > 0 dá também b > 0 */
    for (let k = 0; k < 3; k++) rel.forEach((r) => {
      const A = lim[r.a], B = lim[r.b];
      if (A.lo != null && (B.lo == null || B.lo < A.lo)) { B.lo = A.lo; B.loE = A.loE || r.estrito; }
      if (B.hi != null && (A.hi == null || A.hi > B.hi)) { A.hi = B.hi; A.hiE = B.hiE || r.estrito; }
    });
    const info = nomes.map((n) => {
      const L = lim[n];
      const lo = L.lo != null ? L.lo + (L.loE ? PASSO : 0) : L.hi != null ? Math.min(-5, L.hi - 5) : -5;
      const hi = L.hi != null ? L.hi - (L.hiE ? PASSO : 0) : Math.max(5, (L.lo != null ? L.lo : 0) + 5);
      return { n, lo, hi };
    });
    const dentro = (v, I) => Math.min(I.hi, Math.max(I.lo, v));
    const vals = {};
    info.forEach((I) => { vals[I.n] = dentro(1, I); });
    const okRel = (V) => rel.every((r) => (r.estrito ? V[r.a] < V[r.b] : V[r.a] <= V[r.b]));
    if (!okRel(vals)) {
      const ordem = [];
      rel.forEach((r) => { [r.a, r.b].forEach((n) => { if (!ordem.includes(n)) ordem.push(n); }); });
      const tenta = {}; Object.assign(tenta, vals);
      ordem.forEach((n, k) => { tenta[n] = dentro(k + 1, info.find((I) => I.n === n)); });
      if (okRel(tenta)) Object.assign(vals, tenta);
    }
    /* os valores escolhidos pelo aluno (barras) ganham aos iniciais */
    info.forEach((I) => { const d = dados && dados[I.n]; if (Number.isFinite(d)) vals[I.n] = d; });
    return { vals, info: info.map((I) => Object.assign(I, { v: vals[I.n] })), okRel: okRel(vals), rel };
  }

  /* dimensão declarada: «(x, y, z) ∈ ℝ³ : …» é um conjunto de ℝ³ mesmo que só use x e y */
  function dimDeclarada(corpo) {
    const m = /^\{?\s*\(\s*[xyz](\s*[;,]\s*[xyz]){0,2}\s*\)\s*(∈|\bem\b)/.exec(corpo);
    const r = /(∈|\bem\b)\s*(ℝ|IR|R)\s*\^?\s*([123²³¹])/.exec(corpo);
    const d1 = m ? m[0].split(/[;,]/).length : 0, d2 = r ? +String(r[3]).replace('²', '2').replace('³', '3').replace('¹', '1') : 0;
    return Math.min(3, Math.max(d1, d2));
  }

  function ler(src, par, o = {}) {
    const sp = separarPar(src);
    const cond = [sp.cond, o.cond].filter(Boolean).join(', ');
    const txt = normalizar(sp.corpo);
    /* parâmetros: os valores das barras (par), os que já estão ativos (Laboratório livre) e, por fim, 1 */
    const nomes = EX.livres(txt, VARS);
    if (o.semPar && nomes.length) throw new Error(`«${nomes[0]}»: só posso usar as variáveis ${VARS.join(', ')}.`);
    const ativos = EX.parAtivos();
    const VP = valoresPar(nomes, cond, Object.assign({}, ativos, par || {}));
    const R = EX.comPar(VP.vals, () => EX.ler(txt, VARS, { condicao: true }));
    const usa = R.usa;
    if (!usa.length) throw new Error('A condição não usa x, y nem z. Se copiaste de um PDF, confirma o texto: as frações às vezes perdem-se (escreve-as com /).');
    const dimU = usa.includes('z') || usa.includes('φ') ? 3 : usa.some((v) => ['y', 'r', 'ρ', 'θ'].includes(v)) ? 2 : 1;
    const dim = Math.max(dimU, dimDeclarada(sp.corpo), o.dimMin || 1);
    const ast = expandir(R.ast);
    const atomos = [];
    let cont = true, fecha = true, abre = true;
    (function rec(n, par) {
      if (n.t === 'e' || n.t === 'ou') { rec(n.a, par); rec(n.b, par); return; }
      if (n.t === 'nao') { rec(n.a, !par); return; }
      n._i = atomos.length;
      const dif = { t: 'sub', a: n.a, b: n.b };
      /* «z = g(x, y)», «x ≤ g(y, z)», …: a fronteira é um gráfico, desenhado como tal (sem dentes na orla) */
      const sozinha = (A, B) => {
        if (A.t !== 'var' || !'xyz'.includes(A.n)) return null;
        /* o outro lado não pode depender da variável sozinha (z: nem de ρ, φ; x ou y: só das outras duas cartesianas) */
        const permitidas = A.n === 'z' ? ['x', 'y', 'r', 'θ'] : A.n === 'x' ? ['y', 'z'] : ['x', 'z'];
        const usa = (m, v) => !!m && typeof m === 'object' && ((m.t === 'var' && m.n === v) || Object.values(m).some((c) => (Array.isArray(c) ? c.some((q) => usa(q, v)) : c && typeof c === 'object' && usa(c, v))));
        if (VARS.filter((v) => !permitidas.includes(v)).some((v) => usa(B, v))) return null;
        return { v: A.n, g: EX.compilar(B, VARS) };
      };
      const gr = sozinha(n.a, n.b) || sozinha(n.b, n.a);
      atomos.push({ o: n.o, d: EX.compilar(dif, VARS), tex: EX.tex(n), igual: n.o === '=', graf: gr });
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
    /* gráfico do átomo i: altura na direção da variável sozinha, em função das outras duas */
    atomos.forEach((at) => {
      if (!at.graf) return;
      const { v, g } = at.graf;
      at.graf.G = v === 'z' ? (p, q) => g(...args(p, q, 0, 0)) : v === 'y' ? (p, q) => g(...args(p, 0, q, 0)) : (p, q) => g(...args(0, p, q, 0));
    });
    const parV = VP.vals;
    return { src, txt, tex: R.tex, dim, atomos, pert, atomo, usa, par: VP.info, parV, parOk: VP.okRel, parCond: cond, garantido: cont ? (fecha && abre ? 'ambos' : fecha ? 'fechado' : abre ? 'aberto' : null) : null };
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
    /* tetraedro com cantos fora do domínio de F (ex.: z = √(a² − x² − y²) fora do disco): cada canto sem valor
       desliza na aresta até à borda do domínio; assim a superfície chega à orla sem dentes */
    const tP = new Array(4), tW = new Array(4);
    const cortaT = (a, b) => { const t = tW[a] / (tW[a] - tW[b]); return [tP[a][0] + t * (tP[b][0] - tP[a][0]), tP[a][1] + t * (tP[b][1] - tP[a][1]), tP[a][2] + t * (tP[b][2] - tP[a][2])]; };
    const tetBorda = (t) => {
      const bons = t.filter((c) => fin(W[c]));
      if (!bons.length) return;
      for (let u = 0; u < 4; u++) {
        const c = t[u];
        if (fin(W[c])) { tP[u] = P[c]; tW[u] = W[c]; continue; }
        const f = P[bons[0]];
        let lo = f, hi = P[c];
        for (let it = 0; it < 12; it++) { const m = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2]; if (fin(F(m[0], m[1], m[2]))) lo = m; else hi = m; }
        const v = F(lo[0], lo[1], lo[2]);
        tP[u] = lo; tW[u] = fin(v) ? v : W[bons[0]];
      }
      const dentro = [0, 1, 2, 3].filter((u) => tW[u] < 0), fora = [0, 1, 2, 3].filter((u) => tW[u] >= 0);
      if (dentro.length === 0 || dentro.length === 4) return;
      if (dentro.length === 1 || dentro.length === 3) {
        const [a] = dentro.length === 1 ? dentro : fora, outros = [0, 1, 2, 3].filter((u) => u !== a);
        out.push(cortaT(a, outros[0]), cortaT(a, outros[1]), cortaT(a, outros[2]));
      } else {
        const [a, b] = dentro, [c, d] = fora;
        const p1 = cortaT(a, c), p2 = cortaT(a, d), p3 = cortaT(b, d), p4 = cortaT(b, c);
        out.push(p1, p2, p3, p1, p3, p4);
      }
    };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
      let ok = true, neg = 0, nf = 0;
      for (let c = 0; c < 8; c++) {
        const q = CUBO[c], v = V[id(i + q[0], j + q[1], k + q[2])];
        W[c] = v; P[c] = [-L + (i + q[0]) * h, -L + (j + q[1]) * h, -L + (k + q[2]) * h];
        if (!fin(v)) ok = false; else { nf++; if (v < 0) neg++; }
      }
      if (!ok) { if (nf) for (const t of TETS) tetBorda(t); continue; }
      if (neg === 0 || neg === 8) continue;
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
  /* superfície «v = G(p, q)» numa grelha do plano das outras duas variáveis, cortada à caixa [−L; L]³;
     nas células que saem do domínio de G (ou da caixa), a orla encontra-se por bissecção */
  function grafo(G, v, L, n) {
    const pos = (p, q, h) => (v === 'z' ? [p, q, h] : v === 'y' ? [p, h, q] : [h, p, q]);
    const val = (p, q) => { const h = G(p, q); return fin(h) && Math.abs(h) <= L ? h : NaN; };
    const N = Math.round(2.5 * n), H = (2 * L) / N, Z = new Float64Array((N + 1) * (N + 1));
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) Z[i * (N + 1) + j] = val(-L + i * H, -L + j * H);
    const out = [];
    const borda = (a, b) => { // a tem valor, b não
      let lo = a, hi = b;
      for (let it = 0; it < 14; it++) { const m = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2]; if (fin(val(m[0], m[1]))) lo = m; else hi = m; }
      return pos(lo[0], lo[1], val(lo[0], lo[1]));
    };
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const cs = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => ({ p: [-L + a * H, -L + b * H], h: Z[a * (N + 1) + b] }));
      const ok = cs.map((c) => fin(c.h));
      const nok = ok.filter(Boolean).length;
      if (!nok) continue;
      if (nok === 4) {
        const P = cs.map((c) => pos(c.p[0], c.p[1], c.h));
        out.push(P[0], P[1], P[2], P[0], P[2], P[3]);
        continue;
      }
      const poli = [];
      for (let k = 0; k < 4; k++) {
        const a = cs[k], b = cs[(k + 1) % 4];
        if (ok[k]) poli.push(pos(a.p[0], a.p[1], a.h));
        if (ok[k] !== ok[(k + 1) % 4]) poli.push(ok[k] ? borda(a.p, b.p) : borda(b.p, a.p));
      }
      for (let k = 1; k + 1 < poli.length; k++) out.push(poli[0], poli[k], poli[k + 1]);
    }
    return out;
  }

  function fronteira3(C, L, n = 34) {
    const pecas = [];
    C.atomos.forEach((at, i) => {
      const tri = at.graf && at.graf.G ? grafo(at.graf.G, at.graf.v, L, n) : marchar((x, y, z) => C.atomo(i, x, y, z), L, n);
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
  function lerUniao(fontes, par, o = {}) {
    const fs = (fontes || []).map((f) => String(f == null ? '' : f).trim()).filter(Boolean);
    if (!fs.length) throw new Error('Escreve pelo menos um conjunto.');
    const cond = fs.map((f) => separarPar(f).cond).filter(Boolean).join(', ');
    const sep = fs.map((f, k) => { try { return ler(f, par, { cond, semPar: o.semPar }); } catch (e) { throw new Error(`Conjunto ${k + 1}: ${e.message || 'não percebi.'}`); } });
    /* a fonte da união diz a dimensão e as condições dos parâmetros, para o Worker a ler igual */
    const dimU = Math.max(...sep.map((P) => P.dim));
    const decl = dimU === 3 ? '(x;y;z) ∈ ℝ³ : ' : dimU === 2 ? '(x;y) ∈ ℝ² : ' : '';
    const fonte = '{' + decl + fs.map((f) => '(' + normalizar(separarPar(f).corpo) + ')').join(' ou ') + '}' + (cond ? ' (' + cond + ')' : '');
    const C = fs.length === 1 ? sep[0] : ler(fonte, par, { semPar: o.semPar });
    let i0 = 0;
    C.pecas = sep.map((P, k) => { const r = { i0, n: P.atomos.length, src: fs[k], tex: P.tex, dim: P.dim, C: P }; i0 += P.atomos.length; return r; });
    if (i0 !== C.atomos.length) C.pecas = null;
    if (fs.length > 1) C.tex = sep.map((P) => `\\{${P.tex}\\}`).join('\\ \\cup\\ ');
    /* de que pedaço é o átomo i */
    C.pecaDe = (i) => { if (!C.pecas) return 0; for (let k = C.pecas.length - 1; k >= 0; k--) if (i >= C.pecas[k].i0) return k; return 0; };
    return C;
  }


  /* ---------- colar de um PDF (enunciados) ou de LaTeX ----------
     Copiado de um PDF, «S = {(x, y, z) ∈ ℝ³ : z = √(a² − x² − y²)} (a > 0)» chega como
     «S = {(x, y, z) ∈ R3 : z = p a2 − x2 − y2} (a > 0)»: R3, expoentes soltos, a raiz como «√» ou «p» sem parênteses,
     «6=» ou «̸=» no lugar de ≠, «x, y ≥ 0». Isto devolve a mesma coisa na escrita da app. */
  const GREGO_TEX = { pi: 'π', theta: 'θ', vartheta: 'θ', varphi: 'φ', phi: 'φ', rho: 'ρ', lambda: 'λ', alpha: 'α', beta: 'β' };
  function deLatex(s) {
    let t = s.replace(/\$+/g, ' ').replace(/\\[{]/g, '⦃').replace(/\\[}]/g, '⦄');
    for (let k = 0; k < 6; k++) t = t.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1)/($2)');
    for (let k = 0; k < 6; k++) t = t.replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)');
    t = t.replace(/\\(left|right|big|Big|bigg|Bigg)\b\s*/g, '')
      .replace(/\\mathbb\s*\{?\s*R\s*\}?|\\R\b/g, 'ℝ')
      .replace(/\\(leqslant|leq|le)\b/g, '≤').replace(/\\(geqslant|geq|ge)\b/g, '≥').replace(/\\(neq|ne)\b/g, '≠')
      .replace(/\\in\b/g, '∈').replace(/\\(cdot|times)\b/g, '*').replace(/\\(mid|vert)\b/g, '|').replace(/\\(Vert|\|)/g, '‖')
      .replace(/\\operatorname\s*\{(\w+)\}/g, '$1').replace(/\\(sin|cos|tan|ln|log|exp|arctan|sinh|cosh|sen|tg)\b/g, '$1')
      .replace(/\\(wedge|land)\b/g, ' e ').replace(/\\(vee|lor)\b/g, ' ou ')
      .replace(/\\(pi|theta|vartheta|varphi|phi|rho|lambda|alpha|beta)\b/g, (m, g) => GREGO_TEX[g])
      .replace(/\\(,|;|:|!|quad|qquad)/g, ' ').replace(/~/g, ' ')
      .replace(/\^\s*\{([^{}]*)\}/g, (m, e) => (/^\s*-?\w\s*$/.test(e) ? '^' + e.trim() : '^(' + e + ')'))
      .replace(/_\s*\{([^{}]*)\}/g, '$1').replace(/[{}]/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ');
    return t.replace(/⦃/g, '{').replace(/⦄/g, '}');
  }
  /* parte em pedaços ao nível de cima (fora de parênteses, parêntesis retos e chavetas) */
  function partirTopo(s, seps) {
    const out = []; let d = 0, ini = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d = Math.max(0, d - 1);
      else if (!d && seps.includes(c)) { out.push(s.slice(ini, i)); ini = i + 1; }
    }
    out.push(s.slice(ini));
    return out;
  }
  /* √ sem parênteses (o traço da raiz do PDF): apanha até ao fim desse lado (comparação, vírgula, fim) */
  function raizes(s) {
    let i = s.indexOf('√'), guarda = 0;
    while (i >= 0 && guarda++ < 50) {
      let j = i + 1; while (s[j] === ' ') j++;
      if (s[j] === '(') {
        /* √(…) já está bem se o parêntese fecha mesmo no fim do radicando; «√(x−1)2 + y» fica como está */
        i = s.indexOf('√', i + 1); continue;
      }
      let d = 0, k = j;
      for (; k < s.length; k++) {
        const c = s[k];
        if (c === '(' || c === '[') d++;
        else if (c === ')' || c === ']') { if (!d) break; d--; }
        else if (!d && /[,;:|}≤≥<>=≠]/.test(c)) break;
        else if (!d && /^ (e|ou) /.test(s.slice(k, k + 4))) break;
      }
      const dentro = s.slice(j, k).trim();
      if (!dentro) { i = s.indexOf('√', i + 1); continue; }
      const fim = s.slice(k);
      s = s.slice(0, i) + 'sqrt(' + dentro + ')' + (/^\s/.test(fim) || !fim ? '' : ' ') + fim;
      i = s.indexOf('√');
    }
    return s;
  }
  /* uma expressão ou condição copiada de um PDF */
  function exprPDF(s, semRaizP) {
    let t = ' ' + s + ' ';
    /* norma ‖(x, y)‖ */
    t = t.replace(/(?:\|\||‖)\s*\(([^()]*)\)\s*(?:\|\||‖)/g, (m, c) => 'sqrt(' + c.split(/[,;]/).map((x) => (/^\s*[a-z]\s*$/.test(x) ? x.trim() + '^2' : '(' + x.trim() + ')^2')).join(' + ') + ')');
    /* cos2 t = cos(t)², sen2 x = sen(x)² */
    t = t.replace(/\b(sen|sin|cos|tg|tan|cotg|senh|sinh|cosh|sh|ch)\s?([2-9])\s*(\([^()]*\)|[a-zθφρ](?![a-z(]))/g, (m, f, e, a) => f + '(' + a.replace(/^\((.*)\)$/, '$1') + ')^' + e);
    /* a raiz do PDF que chega como «p» */
    if (!semRaizP) t = t.replace(/([\s=<>≤≥≠(,:;+\-*/])p\s+(?=[\w(√])/g, '$1√');
    /* expoentes soltos: x2 → x^2, y 2 → y^2, (x − 1)2 → (x − 1)^2 */
    t = t.replace(/([A-Za-zθφρπ)])\s?([2-9])(?![\d(^]|[.,]\d)(?=\s*([A-Za-z(]?))/g, (m, b, e, dep) => b + '^' + e + (dep && /[A-Za-z(]/.test(dep) ? ' ' : ''));
    t = raizes(t);
    /* intervalos: x ∈ [0, 1] → x ∈ [0; 1] */
    t = t.replace(/∈\s*([\[\]])\s*([^\[\];,]+?)\s*,\s*([^\[\];,]+?)\s*([\[\]])/g, '∈ $1$2; $3$4');
    return t.replace(/\s+/g, ' ').trim();
  }
  function colar(texto, op = {}) {
    const orig = String(texto == null ? '' : texto);
    let s = orig;
    const latex = /\\[a-zA-Z{}]/.test(s);
    if (latex) s = deLatex(s);
    s = s.replace(/\r?\n/g, ' ').replace(/[     ]/g, ' ')
      .replace(/[−–—]/g, '-').replace(/̸\s*=|=\s*̸/g, '≠').replace(/(^|[\s(])6=(?=\s|[\d(a-z-])/g, '$1≠')
      .replace(/[≦⩽]/g, '≤').replace(/[≧⩾]/g, '≥').replace(/∣/g, '|').replace(/[ ]+/g, ' ').trim();
    const deUmPDF = latex || /[−∈ℝ√̸]|\b(I?R)\s?[23]\b|\{\s*\(|[A-Za-z]\s?[2-9]\s*[-+=<>≤≥),]/.test(orig) || /(^|\s)6=/.test(orig);
    if (!deUmPDF) return s;
    /* ℝ², ℝ³ */
    /* só depois de «∈» é que R2 é ℝ² (noutros sítios, R2 é R², como em «x² + y² ≤ R²») */
    s = s.replace(/∈\s*(?:IR|R|ℝ)\s?\^?\s?([23²³])(?![\w])/g, (m, d) => '∈ ℝ' + (/[2²]/.test(d) ? '²' : '³')).replace(/∈\s*(?:IR|R)(?![\w²³])/g, '∈ ℝ');
    /* nome: «S = {…}», «f (x, y) = …» */
    let nome = '';
    const mN = /^([A-Za-z][A-Za-z0-9_']*)\s*=\s*(?=\{)/.exec(s);
    if (mN) { nome = mN[1]; s = s.slice(mN[0].length); }
    s = s.replace(/^([A-Za-z])\s+\(/, '$1(');
    if (s[0] !== '{') return (nome ? nome + ' = ' : '') + exprPDF(s);
    /* {corpo} e o que vem depois (condições dos parâmetros) */
    let d = 0, j = -1;
    for (let i = 0; i < s.length; i++) { if (s[i] === '{') d++; else if (s[i] === '}') { d--; if (!d) { j = i; break; } } }
    let corpo = j > 0 ? s.slice(1, j) : s.slice(1), depois = j > 0 ? s.slice(j + 1).trim() : '';
    depois = depois.replace(/^[,;.]\s*/, '').replace(/\.$/, '').trim();
    const nomesPar = (depois.match(/[A-Za-z]/g) || []);
    const semRaizP = nomesPar.includes('p');
    let cond = '';
    if (depois) {
      const c = exprPDF(depois.replace(/^\((.*)\)$/, '$1').replace(/^(com|onde|para|sendo)\s+/i, ''), true);
      cond = c ? ' (' + distribuir(partirTopo(c, ',;')).join(', ') + ')' : '';
    }
    /* «(x, y, z) ∈ ℝ³ : …» ou «(tuplo com t) ∈ ℝ³ : a ≤ t ≤ b» (uma curva) */
    const mD = /^\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*(?:∈\s*(ℝ[²³]?))?\s*[:|]\s*([\s\S]*)$/.exec(corpo);
    if (mD) {
      const comps = partirTopo(mD[1], ',;').map((c) => c.trim());
      const resto = mD[3].replace(/\)\s*$/, (m) => ((mD[3].match(/\(/g) || []).length < (mD[3].match(/\)/g) || []).length ? '' : m)).trim();
      if (comps.every((c) => /^[xyz]$/.test(c))) {
        const decl = '(' + comps.join(';') + ') ∈ ' + (comps.length === 1 ? 'ℝ' : comps.length === 2 ? 'ℝ²' : 'ℝ³') + ' : ';
        const lst = distribuir(partirTopo(exprPDF(resto, semRaizP), ',;'));
        /* caixas que só querem as condições (ex.: «sólido de referência»): «… e …», sem chavetas */
        if (op.corpo) return lst.join(' e ');
        return (nome ? nome + ' = ' : '') + '{' + decl + lst.join(', ') + '}' + cond;
      }
      /* curva: {(x(t), y(t), z(t)) : a ≤ t ≤ b} — só com um parâmetro (t, s, u ou θ) */
      let dom = exprPDF(resto, semRaizP).replace(/\s+/g, ' ');
      if (!/^\s*(t|s|u|θ)\s*∈|≤\s*(t|s|u|θ)\s*(≤|<)|<\s*(t|s|u|θ)\s*(≤|<)/.test(dom) || /,/.test(dom.replace(/\[[^\]]*\]/g, ''))) return orig.trim();
      const cs = comps.map((c) => exprPDF(c, semRaizP));
      const mI = /t\s*∈\s*([\[\]])\s*([^;]+);\s*([^\[\]]+)([\[\]])/.exec(dom);
      if (/t\s*∈\s*ℝ(?![²³])/.test(dom) || !dom) dom = 't ∈ [-5; 5]';
      else if (mI) dom = 't ∈ [' + mI[2].trim() + '; ' + mI[3].trim() + ']';
      return (nome ? nome + ' = ' : '') + '(' + cs.join('; ') + '), ' + dom.replace(/^\s*,\s*/, '');
    }
    const lst = distribuir(partirTopo(exprPDF(corpo, semRaizP), ',;'));
    if (op.corpo) return lst.join(' e ');
    return (nome ? nome + ' = ' : '') + '{' + lst.join(', ') + '}' + cond;
  }

  window.CJ = { VARS, normalizar, ler, lerUniao, separarPar, distribuir, colar, marchar, fronteira3, intersecoes, extensao, componentes, comparar, halton, FECHA };
})();
