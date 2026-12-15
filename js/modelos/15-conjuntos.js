/* Conjuntos (v4): desenhar, topologia, operações e desafio. O motor está em js/conjuntos.js (CJ). */
(function () {
  const PI = Math.PI;
  const fin = (v) => typeof v === 'number' && isFinite(v);
  const N = (x, d = 3) => (fin(x) ? TX.n(x, d) : '\\text{—}');
  const PAL = (cor) => [cor.b, cor.u, cor.v, cor.n, cor.a, cor.ouro, cor.r];
  /* um conjunto, ou vários (a união), quando o valor é { u: [ … ] } */
  const lerConj = (src, par, o) => { const C = src && typeof src === 'object' && Array.isArray(src.u) ? CJ.lerUniao(src.u, par, o) : CJ.ler(src, par, o); C.f = C.pert; return C; };
  /* símbolos que não estão no teclado */
  const TECLAS = [['≤', '≤', 'menor ou igual'], ['≥', '≥', 'maior ou igual'], ['<', '<', 'menor'], ['>', '>', 'maior'], ['≠', '≠', 'diferente'], ['∈', ' ∈ ', 'pertence a'], ['ou', ' ou ', 'ou'], ['não', 'não ', 'não (complementar)'], ['[', '[', 'parêntese reto'], [']', ']', 'parêntese reto'], ['×', ' × ', 'produto cartesiano'], ['√', 'sqrt()', 'raiz quadrada'], ['²', '^2', 'ao quadrado'], ['π', 'pi', 'pi'], ['θ', 'θ', 'teta (polares)'], ['ρ', 'ρ', 'ró (cilíndricas)'], ['φ', 'φ', 'fi (esféricas)']];
  /* mais do que um conjunto: de que pedaço é cada átomo, e a cor de cada pedaço */
  const variosDe = (C) => !!(C && C.pecas && C.pecas.length > 1);
  const NOTA = 'Escreve como no caderno: $x^2+y^2\\le1,\\ y>0$ (a vírgula quer dizer «e»), $0\\le z\\le1-x-y$, $\\{(x;y): \\dots\\}$, $[0;1]\\times\\,]0;2[$, $B_1(0)$, «ou», «não», e também $r$, $\\rho$, $\\theta$, $\\varphi$. Só com $x$: em $\\mathbb R$; com $y$: em $\\mathbb R^2$; com $z$: em $\\mathbb R^3$.';
  const BIB = [
    ['$]0;1]$ ou $\\{2\\}$', 'x ∈ ]0;1] ou x = 2'],
    ['disco fechado', 'x^2+y^2 ≤ 1'], ['disco furado', '0 < x^2+y^2 ≤ 1'], ['meio disco', '{(x;y): x^2+y^2 ≤ 1, y > 0}'], ['coroa', '1 ≤ x^2+y^2 < 4'],
    ['entre parábola e reta', 'x^2 ≤ y ≤ x'], ['setor (polares)', 'r ≤ 1, 0 ≤ θ ≤ pi/3'], ['quadrado aberto', ']0;1[×]0;1['], ['$xy\\ge1$', 'xy ≥ 1'], ['curva $y=x^2$', 'y = x^2'],
    ['bola', 'x^2+y^2+z^2 ≤ 1'], ['semiesfera de raio $a$', 'S = {(x;y;z) ∈ ℝ³ : z = sqrt(a^2 - x^2 - y^2)} (a > 0)'], ['cone de gelado', 'x^2+y^2 ≤ z^2, x^2+y^2+z^2 ≤ 1, z ≥ 0'], ['tetraedro', 'x ≥ 0, y ≥ 0, z ≥ 0, x+y+z ≤ 1'],
    ['parabolóide até $z=1$', 'x^2+y^2 ≤ z ≤ 1'], ['cilindro cortado', 'x^2+y^2 ≤ 1, 0 ≤ z ≤ 2-x'], ['bola furada', 'x^2+y^2+z^2 ≤ 1, x^2+y^2 ≥ 0,25'],
    ['entre parabolóides', 'x^2+y^2 ≤ z ≤ 2-x^2-y^2'], ['meio cilindro (cilíndricas)', 'ρ ≤ 1, 0 ≤ θ ≤ pi, 0 ≤ z ≤ 1'],
  ];
  /* exemplos feitos de vários conjuntos (a união) */
  const PECAS = [
    ['vários: casinha', { u: ['-1 ≤ x ≤ 1, -1 ≤ y ≤ 0', '|x| ≤ 1 - y, 0 < y ≤ 1'] }],
    ['vários: gelado', { u: ['x^2+y^2 ≤ 1, y ≥ 0', '|x| - 1 ≤ y/2, y < 0, y ≥ -2'] }],
    ['vários: intervalos', { u: ['x ∈ [-2;-1]', 'x ∈ ]0;1[', 'x = 2'] }],
  ];

  /* ---------- desenho em 2D (também o corte z = zc de um conjunto de ℝ³) ---------- */
  function pecas2(C, lim, zc = 0, n = 150) {
    const [x0, x1, y0, y1] = lim, e = (x1 - x0) / (3 * n);
    return C.atomos.map((at, i) => {
      const f = (x, y) => C.atomo(i, x, y, zc);
      const sim = [], nao = [];
      CM.contorno(f, x0, x1, y0, y1, n, Math.round((n * (y1 - y0)) / (x1 - x0)), 0).forEach((sg) => {
        const [a, b] = sg, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx = (nx / l) * e; ny = (ny / l) * e;
        const fr = at.igual ? C.pert(m[0], m[1], zc, { [i]: true }) : C.pert(m[0] + nx, m[1] + ny, zc) !== C.pert(m[0] - nx, m[1] - ny, zc);
        if (!fr) return;
        /* só é fronteira «deste» átomo se a pertença em m depender dele (evita falsos pedaços perto de tangências,
           por exemplo onde dois conjuntos juntos se tocam) */
        if (!at.igual && C.pert(m[0], m[1], zc, { [i]: true }) === C.pert(m[0], m[1], zc, { [i]: false })) return;
        (C.pert(m[0], m[1], zc, { [i]: !!CJ.FECHA[at.o] }) ? sim : nao).push(sg);
      });
      return { i, sim, nao };
    });
  }
  function plano2(G, C, cor, o = {}) {
    const pal = PAL(cor), zc = o.zc || 0, base = hexRgb(o.cor || cor.b);
    const al = o.alfa != null ? o.alfa : 75;
    /* vários conjuntos: cada ponto com a cor do primeiro conjunto a que pertence */
    const varios = !o.umaCor && !o.modo && variosDe(C), rgb = varios ? C.pecas.map((q, k) => hexRgb(pal[k % pal.length])) : null;
    if (al > 0) G.mapa(varios ? (x, y) => { for (let k = 0; k < C.pecas.length; k++) if (C.pecas[k].C.pert(x, y, zc)) return [rgb[k][0], rgb[k][1], rgb[k][2], al]; return null; } : (x, y) => (C.pert(x, y, zc, null, o.modo) ? [base[0], base[1], base[2], al] : null), 2);
    if (o.semFronteira) return [];
    const ps = pecas2(C, o.lim, zc);
    ps.forEach((p) => {
      const c = o.umaCor || pal[(varios ? C.pecaDe(p.i) : p.i) % pal.length];
      G.segs(p.sim, { cor: c, larg: 2.8 });
      G.segs(p.nao, { cor: c, larg: 2.4, trac: [6, 5] });
    });
    return ps;
  }
  /* reta real: intervalos, extremos abertos/fechados e pontos isolados */
  function analisar1(C, L) {
    const n = 1600, h = (2 * L) / n, xs = [];
    for (let i = 0; i <= n; i++) xs.push(-L + i * h);
    const p = xs.map((x) => C.pert(x));
    const extremo = (i) => CM.bissecao((x) => (C.pert(x) === p[i - 1] ? -1 : 1), xs[i - 1], xs[i], 50);
    /* um extremo está no conjunto? decide o átomo que se anula lá (com a sua desigualdade, fechada ou não) */
    const incl = (x) => { let best = 0, bd = Infinity; C.atomos.forEach((at, i) => { const d = Math.abs(C.atomo(i, x, 0, 0)); if (d < bd) { bd = d; best = i; } }); return C.pert(x, 0, 0, { [best]: !!CJ.FECHA[C.atomos[best].o] }); };
    let ini = p[0] ? -L : null;
    const runs = [], pts = [];
    for (let i = 1; i <= n; i++) {
      if (p[i] !== p[i - 1]) { const x = extremo(i); if (p[i]) ini = x; else { runs.push([ini, x]); ini = null; } }
    }
    if (ini != null) runs.push([ini, L]);
    C.atomos.forEach((at, i) => { if (!at.igual) return; for (let k = 1; k <= n; k++) { const a = C.atomo(i, xs[k - 1], 0, 0), b = C.atomo(i, xs[k], 0, 0); if (fin(a) && fin(b) && a * b <= 0 && a !== b) { const r = CM.bissecao((x) => C.atomo(i, x, 0, 0), xs[k - 1], xs[k], 60); if (C.pert(r, 0, 0, { [i]: true }) && !C.pert(r - 4 * h) && !C.pert(r + 4 * h)) pts.push(r); } } });
    /* a fronteira: os extremos dos intervalos (menos os da janela) e os pontos isolados */
    const bordas = [];
    runs.forEach(([a, b]) => [a, b].forEach((x) => { if (Math.abs(Math.abs(x) - L) > 1e-6) bordas.push({ x, incl: incl(x) }); }));
    pts.forEach((x) => bordas.push({ x, incl: true }));
    return { runs, pts, bordas };
  }
  function reta(G, C, L, cor, corR) {
    corR = corR || cor.b;
    const A = analisar1(C, L);
    A.runs.forEach(([a, b]) => G.curva([[a, 0], [b, 0]], { cor: corR, larg: 7 }));
    A.bordas.forEach((q) => G.ponto([q.x, 0], { cor: corR, oco: !q.incl, r: 6 }));
    return A;
  }
  /* para os veredictos: a fronteira em ℝ no mesmo formato das peças do plano */
  const pecas1 = (C, L) => { const b = analisar1(C, L).bordas; return [{ sim: b.filter((q) => q.incl), nao: b.filter((q) => !q.incl) }]; };

  /* ---------- tudo o que depende só do conjunto e da janela (com cache) ---------- */
  function conjunto(M, id, zoom = 'zoom') {
    let ck = null, cv = null, ke = null, ev = null, kp = null;
    return (S) => {
      const k = JSON.stringify([S[id], S[zoom], S['par' + id]]);
      if (k === ck && cv) return cv;
      const C = M.F[id];
      if (!C) return null;
      /* a extensão só depende do conjunto: mudar o zoom não a volta a calcular */
      /* a janela segue o texto; ao mexer num parâmetro fica parada (para se ver o conjunto crescer),
         a não ser que o conjunto deixe de caber ou fique muito pequeno */
      const kE = JSON.stringify(S[id]), kP = JSON.stringify(S['par' + id]);
      if (kE !== ke || !ev) { ev = CJ.extensao(C); ke = kE; kp = kP; }
      else if (kP !== kp) { kp = kP; const e2 = CJ.extensao(C); ev = e2.L > ev.L * 1.02 || e2.L < ev.L * 0.3 ? e2 : Object.assign(e2, { L: ev.L }); }
      const ext = ev, L = ext.L * (S[zoom] || 1);
      cv = { C, ext, L, s: 1.5 / L, p3: null, int3: null, comp: null, M };
      ck = k;
      return cv;
    };
  }
  /* superfícies da fronteira: no Worker quando há (uma versão grossa enquanto se espera), senão aqui */
  const superficies = (I) => {
    const n = CDI.aMexer && CDI.aMexer() ? 16 : 32;
    if (I.p3 && (I.p3n || 32) >= n) return I.p3;
    const usaW = I.M && CDI.calc && CDI.calc.disponivel() && I.C.src;
    if (usaW) {
      const r = CDI.calc.superficies(I.C.src, I.L, n, () => { if (!I.M._morto) I.M.atualizar(); }, I.C.parV);
      if (r) { I.p3 = r.pecas; I.int3 = r.int3; I.p3n = n; return I.p3; }
      if (CDI.calc.disponivel()) { if (!I.p3) { I.p3 = CJ.fronteira3(I.C, I.L, 12); I.p3n = 12; I.int3 = CJ.intersecoes(I.C, I.p3); } return I.p3; }
    }
    I.p3 = CJ.fronteira3(I.C, I.L, n); I.p3n = n; I.int3 = CJ.intersecoes(I.C, I.p3);
    return I.p3;
  };
  function vista3(C3, I, S, cor, o = {}) {
    const { C, L, s } = I, pal = PAL(cor);
    C3.eixos({ x: [-1.7, 1.7], y: [-1.7, 1.7], z: [-1.6, 1.7], esc: [s, s, s] });
    if (C.dim === 1) { reta1(C3, I, cor); return; }
    const varios = !o.umaCor && !o.modo && variosDe(C), corAt = (i) => pal[(varios ? C.pecaDe(i) : i) % pal.length];
    if (C.dim === 2) {
      if (varios) C.pecas.forEach((q, k) => C3.sup((u, v) => (q.C.pert(u, v, 0) ? [s * u, s * v, 0.001 * k] : null), -L, L, -L, L, 110, 110, { cor: pal[k % pal.length], alfa: 0.45, malha: false, plano: true }));
      else C3.sup((u, v) => (C.pert(u, v, 0, null, o.modo) ? [s * u, s * v, 0] : null), -L, L, -L, L, 110, 110, { cor: o.cor || cor.b, alfa: 0.5, malha: false, plano: true });
      pecas2(C, [-L, L, -L, L], 0, 110).forEach((p) => {
        C3.segs(p.sim.map(([a, b]) => [[s * a[0], s * a[1], 0.004], [s * b[0], s * b[1], 0.004]]), { cor: corAt(p.i), larg: 2.6 });
        C3.segs(p.nao.map(([a, b]) => [[s * a[0], s * a[1], 0.004], [s * b[0], s * b[1], 0.004]]), { cor: corAt(p.i), larg: 1.6, alfa: 0.6 });
      });
      return;
    }
    const esc = (arr) => { const out = new Float32Array(arr.length); for (let i = 0; i < arr.length; i++) out[i] = arr[i] * s; return out; };
    superficies(I).forEach((p) => {
      const c = o.umaCor || corAt(p.i);
      C3.tri(esc(p.sim), { cor: c, alfa: o.alfa || 0.8 });
      C3.tri(esc(p.nao), { cor: c, alfa: 0.4, arame: true });
    });
    if (S.inter !== false && I.int3) C3.segs(I.int3.map(([a, b]) => [a.map((x) => x * s), b.map((x) => x * s)]), { cor: cor.i, larg: 2.4 });
  }
  function reta1(C3, I, cor) {
    const { C, L, s } = I, n = 600;
    let ini = null;
    for (let i = 0; i <= n; i++) { const x = -L + (2 * L * i) / n, p = C.pert(x); if (p && ini == null) ini = x; if ((!p || i === n) && ini != null) { C3.linha([s * ini, 0, 0], [s * x, 0, 0], { cor: cor.b, larg: 5 }); ini = null; } }
  }
  /* veredictos de topologia */
  function veredictos(I, pecas) {
    const { C, ext } = I, r = [];
    if (ext.vazio) return ['O conjunto parece vazio (na janela de procura $[-12;12]^n$).'];
    let fechado, aberto, garantido = !!C.garantido;
    if (garantido) { fechado = C.garantido !== 'aberto'; aberto = C.garantido !== 'fechado'; }
    else {
      let s = 0, n = 0;
      (pecas || []).forEach((p) => { s += (p.sim.length || 0); n += (p.nao.length || 0); });
      fechado = n === 0; aberto = s === 0;
    }
    const g = garantido ? 'a fórmula garante' : 'numericamente';
    r.push(['aberto?', (aberto ? 'sim' : 'não') + ' · ' + g, aberto ? 'forte' : '']);
    r.push(['fechado?', (fechado ? 'sim' : 'não') + ' · ' + g, fechado ? 'forte' : '']);
    r.push(['limitado?', ext.ilimitado ? 'não (parece)' : 'sim (parece)']);
    r.push(['compacto?', fechado && !ext.ilimitado ? 'sim' : 'não', fechado && !ext.ilimitado ? 'forte' : '']);
    if (!ext.curva) {
      if (I.comp == null) I.comp = CJ.componentes(C, I.L);
      r.push(['conexo por arcos?', I.comp <= 1 ? 'parece que sim' : `não: ${I.comp} pedaços (numericamente)`]);
    }
    if (garantido) r.push(C.garantido === 'fechado' ? 'Só desigualdades $\\le,\\ \\ge$ ou igualdades com funções contínuas em todo o lado: o conjunto é <b>fechado</b>.' : C.garantido === 'aberto' ? 'Só desigualdades estritas ($<,\\ >,\\ \\ne$) com funções contínuas: o conjunto é <b>aberto</b>.' : 'É $\\emptyset$ ou $\\mathbb R^n$: aberto e fechado.');
    else r.push('Há desigualdades estritas e não estritas misturadas, ou funções que não são contínuas em todo o lado: o veredicto vem das contas na grelha, não de um teorema.');
    return r;
  }
  const legendaAtomos = (C, cor) => {
    const pal = PAL(cor);
    if (variosDe(C)) return '<b class="t">Os conjuntos</b><ul class="sw-l">' + C.pecas.map((q, k) => `<li><i class="sw" style="background:${pal[k % pal.length]}"></i>$\\{${q.tex}\\}$</li>`).join('') + '</ul><p>A figura é a <b>união</b>: um ponto está nela se estiver em pelo menos um. Na fronteira, linha cheia: incluída; tracejada: não incluída. A fronteira entre dois conjuntos que se tocam por dentro desaparece.</p>';
    return '<b class="t">Pedaços da fronteira</b><ul class="sw-l">' + C.atomos.map((a, i) => `<li><i class="sw" style="background:${pal[i % pal.length]}"></i>$${a.tex}$ <span>${a.igual ? '(o próprio conjunto)' : CJ.FECHA[a.o] ? '· incluída (linha cheia)' : '· não incluída (tracejado)'}</span></li>`).join('') + '</ul>';
  };

  /* ======================= desenhar ======================= */
  const desenhar = {
    id: 'desenhar', nome: 'Desenha o teu conjunto',
    montar(M) {
      const cor = M.cores();
      const P = M.plano({ janela: [-1.5, 1.5, -1.5, 1.5], nomeVista: 'Vista 2D' });
      const V = M.vista3d({ ext: 2.1, alvo: [0, 0, 0], yaw: -0.75, pitch: 0.5, nomeVista: 'Vista 3D' });
      M.funcao('A', { rot: 'Conjunto $A=$', vars: CJ.VARS, valor: 'x^2+y^2 ≤ z^2, x^2+y^2+z^2 ≤ 1, z ≥ 0', ler: lerConj, parametros: true, colar: CJ.colar, exemplos: BIB.concat(PECAS), ajuda: false, dica: NOTA + ' Para juntar vários conjuntos (como numa função por ramos), usa «+ Juntar outro conjunto».', exemplo: 'x^2+y^2 ≤ 1, y > 0', pecas: true, teclas: TECLAS, corPeca: (k) => PAL(cor)[k % 7] });
      M.escolha('v2', { rot: 'Vista 2D de um conjunto de $\\mathbb R^3$', opcoes: [['corte', 'corte $z=c$'], ['sombra', 'sombra no plano $xy$']], valor: 'corte' });
      M.barra('zc', { rot: '$c$', cor: cor.n, min: -1, max: 1, valor: 0.3, nome: 'altura do corte', fmt: (t) => { const I = info(M.S); return CM.fmtC(I ? t * I.L : t, 2); } });
      M.barra('zoom', { rot: 'janela', cor: cor.m, min: 0.5, max: 2.5, valor: 1, nome: 'tamanho da janela' });
      M.caixa('inter', { rot: 'Curvas onde as superfícies se cortam', valor: true });
      const info = conjunto(M, 'A');
      let kj = null, ks = null, sombra = null;
      const janela = (I) => { const k = JSON.stringify([M.S.A, M.S.zoom, M.S.parA]); if (k === kj) return; kj = k; P.opts.livre = I.C.dim === 1; P.janela(I.C.dim === 1 ? [-I.L, I.L, -0.6, 0.6] : [-I.L, I.L, -I.L, I.L]); };
      const sombraDe = (I) => {
        const k = JSON.stringify([M.S.A, M.S.zoom, M.S.parA]);
        if (k === ks) return sombra;
        const n = 90, nz = 36, L = I.L, h = (2 * L) / n, g = new Uint8Array((n + 1) * (n + 1));
        for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) for (let l = 0; l <= nz; l++) if (I.C.pert(-L + i * h, -L + j * h, -L + (2 * L * l) / nz)) { g[i * (n + 1) + j] = 1; break; }
        ks = k; sombra = { g, n, L, h };
        return sombra;
      };
      M.cena(P, (G, S) => {
        const I = info(S); if (!I) return;
        janela(I);
        const C = I.C;
        if (C.dim === 1) { G.eixos(['x', '']); if (variosDe(C)) C.pecas.forEach((q, k) => reta(G, q.C, I.L, cor, PAL(cor)[k % 7])); else reta(G, C, I.L, cor); return; }
        if (C.dim === 2) { plano2(G, C, cor, { lim: P.limites() }); G.eixos(); return; }
        if (S.v2 === 'sombra') {
          const sb = sombraDe(I), b = hexRgb(cor.v);
          G.mapa((x, y) => { const i = Math.round((x + sb.L) / sb.h), j = Math.round((y + sb.L) / sb.h); return i >= 0 && j >= 0 && i <= sb.n && j <= sb.n && sb.g[i * (sb.n + 1) + j] ? [b[0], b[1], b[2], 80] : null; }, 2);
          G.eixos();
          G.nota('sombra no plano $xy$', { cor: cor.v, esq: true });
          return;
        }
        plano2(G, C, cor, { lim: P.limites(), zc: S.zc * I.L });
        G.eixos();
        G.nota('corte $z=' + N(S.zc * I.L, 2) + '$', { cor: cor.n, esq: true });
      });
      M.cena(V, (C3, S) => {
        const I = info(S); if (!I) return;
        vista3(C3, I, S, cor);
        if (I.C.dim === 3 && S.v2 === 'corte') C3.plano([0, 0, 1.5 * S.zc], [0, 0, 1], 1.6, { cor: cor.n, alfa: 0.12 });
      });
      M.leituras('O conjunto', (S) => {
        const I = info(S); if (!I) return [];
        const C = I.C, r = [['está em', ['$\\mathbb R$', '$\\mathbb R^2$', '$\\mathbb R^3$'][C.dim - 1]]];
        if (variosDe(C)) r.push(['feito de', C.pecas.length + ' conjuntos (a união)']);
        if (C.dim === 3) superficies(I);
        return r.concat(veredictos(I, C.dim === 3 ? I.p3 : C.dim === 2 ? pecas2(C, [-I.L, I.L, -I.L, I.L], 0, 90) : pecas1(C, I.L)));
      });
      M.texto((S) => { const I = info(S); return I ? legendaAtomos(I.C, cor) : ''; }, 'nota');
    },
  };

  /* ======================= topologia ======================= */
  const topologia = {
    id: 'topologia', nome: 'Interior, fronteira e fecho',
    montar(M) {
      const cor = M.cores();
      const P = M.plano({ janela: [-1.5, 1.5, -1.5, 1.5], nomeVista: 'Vista 2D', dica: 'Arrasta o ponto P' });
      const V = M.vista3d({ ext: 2.1, alvo: [0, 0, 0], yaw: -0.75, pitch: 0.5, nomeVista: 'Vista 3D' });
      M.S.p = [0.6, 0.02];
      M.funcao('A', { rot: 'Conjunto $A=$', vars: CJ.VARS, valor: '0 < x^2+y^2 ≤ 1, y ≥ 0', ler: lerConj, parametros: true, colar: CJ.colar, exemplos: BIB, ajuda: false, dica: NOTA, teclas: TECLAS });
      M.escolha('ver', { rot: 'Mostrar', opcoes: [['conj', 'o conjunto'], ['int', 'interior'], ['fr', 'fronteira'], ['fecho', 'fecho']], valor: 'conj' });
      M.barra('eps', { rot: '$\\varepsilon$', cor: cor.n, min: 0.01, max: 0.6, valor: 0.2, nome: 'raio da bola' });
      M.barra('pz', { rot: '$P_3$ (em $\\mathbb R^3$)', cor: cor.m, min: -1, max: 1, valor: 0, nome: 'terceira coordenada de P' });
      M.barra('zoom', { rot: 'janela', cor: cor.m, min: 0.5, max: 2.5, valor: 1, nome: 'tamanho da janela' });
      const info = conjunto(M, 'A');
      let kj = null;
      const ponto = (S, I) => [S.p[0], I.C.dim > 1 ? S.p[1] : 0, I.C.dim > 2 ? S.pz * I.L : 0];
      const classificar = (S, I) => {
        const p = ponto(S, I), C = I.C, e = S.eps * I.L;
        let dentro = 0, fora = 0;
        for (let k = 1; k <= 500; k++) {
          const q = [CJ.halton(k, 2), CJ.halton(k, 3), CJ.halton(k, 5)].map((x) => 2 * x - 1);
          if (C.dim < 3) q[2] = 0; if (C.dim < 2) q[1] = 0;
          const l = Math.hypot(...q); if (l > 1 || l === 0) continue;
          if (C.pert(p[0] + e * q[0], p[1] + e * q[1], p[2] + e * q[2])) dentro++; else fora++;
        }
        const em = C.pert(...p);
        if (em) dentro++; else fora++;
        return { em, tipo: !fora ? 'int' : !dentro ? 'ext' : 'fr' };
      };
      M.cena(P, (G, S) => {
        const I = info(S); if (!I) return;
        const k = JSON.stringify([S.A, S.zoom, S.parA]);
        if (k !== kj) { kj = k; P.opts.livre = I.C.dim === 1; P.janela(I.C.dim === 1 ? [-I.L, I.L, -0.6, 0.6] : [-I.L, I.L, -I.L, I.L]); }
        const C = I.C, zc = C.dim === 3 ? S.pz * I.L : 0;
        if (C.dim === 1) { G.eixos(['x', '']); reta(G, C, I.L, cor); }
        else if (S.ver === 'fr') { plano2(G, C, cor, { lim: P.limites(), zc, alfa: 0, umaCor: cor.r }); G.eixos(); }
        else if (S.ver === 'int' || S.ver === 'fecho') { plano2(G, C, cor, { lim: P.limites(), zc, modo: S.ver, semFronteira: true, cor: S.ver === 'int' ? cor.v : cor.u }); G.eixos(); }
        else { plano2(G, C, cor, { lim: P.limites(), zc }); G.eixos(); }
        const c = classificar(S, I), p = ponto(S, I), cc = { int: cor.v, ext: cor.m, fr: cor.r }[c.tipo];
        if (C.dim > 1) G.disco([p[0], p[1]], S.eps * I.L, { cor: cc, larg: 2 });
        else G.curva([[p[0] - S.eps * I.L, 0.12], [p[0] + S.eps * I.L, 0.12]], { cor: cc, larg: 3 });
        G.ponto([p[0], C.dim > 1 ? p[1] : 0.12], { cor: cc, rot: '$P$', arr: (x, y) => M.definir({ p: [x, C.dim > 1 ? y : 0] }) });
        if (C.dim === 3) G.nota('corte $z=P_3$', { cor: cor.n, esq: true });
      });
      M.cena(V, (C3, S) => {
        const I = info(S); if (!I) return;
        vista3(C3, I, S, cor, { modo: S.ver === 'int' || S.ver === 'fecho' ? S.ver : null });
        const c = classificar(S, I), p = ponto(S, I).map((x) => x * I.s), e = S.eps * I.L * I.s, cc = { int: cor.v, ext: cor.m, fr: cor.r }[c.tipo];
        if (I.C.dim === 3) C3.sup((u, v) => [p[0] + e * Math.sin(v) * Math.cos(u), p[1] + e * Math.sin(v) * Math.sin(u), p[2] + e * Math.cos(v)], 0, 2 * PI, 0, PI, 24, 12, { cor: cc, alfa: 0.25 });
        C3.ponto(p, { cor: cc, r: 5, rot: '$P$' });
      });
      M.leituras('O ponto $P$', (S) => {
        const I = info(S); if (!I) return [];
        const c = classificar(S, I);
        return [['$P\\in A$?', c.em ? 'sim' : 'não'], ['com esta bola, $P$ parece', { int: 'interior', ext: 'exterior', fr: 'fronteiro' }[c.tipo], 'forte'],
          { int: 'A bola cabe toda dentro de $A$.', ext: 'A bola fica toda fora de $A$.', fr: 'A bola tem pontos de $A$ e pontos fora de $A$. Se isto acontecer para <b>todo</b> o $\\varepsilon$, $P\\in\\partial A$: diminui $\\varepsilon$ para confirmar.' }[c.tipo]];
      });
      M.leituras('O conjunto', (S) => { const I = info(S); if (!I) return []; const C = I.C; if (C.dim === 3) superficies(I); return veredictos(I, C.dim === 3 ? I.p3 : C.dim === 2 ? pecas2(C, [-I.L, I.L, -I.L, I.L], 0, 90) : pecas1(C, I.L)); });
      M.legenda([[cor.v, 'interior'], [cor.r, 'fronteira'], [cor.m, 'exterior']]);
    },
  };

  /* ======================= operações ======================= */
  const OPS = { uniao: ['$A\\cup B$', (a, b) => `(${a}) ou (${b})`], inter: ['$A\\cap B$', (a, b) => `(${a}) e (${b})`], amb: ['$A\\setminus B$', (a, b) => `(${a}) e não(${b})`], bma: ['$B\\setminus A$', (a, b) => `(${b}) e não(${a})`], compA: ['$\\mathbb R^n\\setminus A$', (a) => `não(${a})`] };
  const operacoes = {
    id: 'operacoes', nome: 'União, interseção e complementar',
    montar(M) {
      const cor = M.cores();
      const P = M.plano({ janela: [-2, 2, -2, 2], nomeVista: 'Vista 2D' });
      const V = M.vista3d({ ext: 2.1, alvo: [0, 0, 0], yaw: -0.75, pitch: 0.5, nomeVista: 'Vista 3D' });
      M.funcao('A', { rot: '$A=$', vars: CJ.VARS, valor: 'x^2+y^2 ≤ 1', ler: lerConj, parametros: true, colar: CJ.colar, exemplos: BIB.slice(1, 10), ajuda: false, teclas: TECLAS });
      M.funcao('B', { rot: '$B=$', vars: CJ.VARS, valor: '(x-1)^2+y^2 < 1', ler: lerConj, parametros: true, colar: CJ.colar, exemplos: BIB.slice(1, 10), ajuda: false, dica: NOTA, teclas: TECLAS });
      M.escolha('op', { rot: 'Operação', opcoes: Object.keys(OPS).map((k) => [k, OPS[k][0]]), valor: 'inter' });
      M.barra('zoom', { rot: 'janela', cor: cor.m, min: 0.5, max: 2.5, valor: 1, nome: 'tamanho da janela' });
      let ck = null, R = null;
      const res = (S) => {
        const k = JSON.stringify([S.A, S.B, S.op, S.parA, S.parB]);
        if (k !== ck) { ck = k; try { R = CJ.ler(OPS[S.op][1](M.F.A.txt, M.F.B.txt), Object.assign({}, M.F.A.parV, M.F.B.parV), { dimMin: Math.max(M.F.A.dim, M.F.B.dim) }); } catch (e) { R = null; } }
        return R;
      };
      const info = (() => { let kk = null, v = null, kkE = null, eL = 1, eC = null; return (S) => { const C = res(S); if (!C) return null; const k = JSON.stringify([S.A, S.B, S.op, S.zoom, S.parA, S.parB]); if (k !== kk) { kk = k; const kE = JSON.stringify([S.A, S.B, S.op, S.parA, S.parB]); if (kE !== kkE) { kkE = kE; const e1 = CJ.extensao(M.F.A), e2 = CJ.extensao(M.F.B); eL = Math.max(e1.L, e2.L); eC = CJ.extensao(C); } const L = eL * S.zoom; v = { C, ext: eC, L, s: 1.5 / L, p3: null, int3: null, comp: null }; P.janela([-L, L, -L, L]); } return v; }; })();
      M.cena(P, (G, S) => {
        const I = info(S); if (!I) return;
        const A = M.F.A, B = M.F.B, zc = 0, ca = hexRgb(cor.b), cb = hexRgb(cor.u), cab = hexRgb(cor.n);
        if (Math.max(A.dim, B.dim) <= 2) {
          G.mapa((x, y) => { const a = A.pert(x, y, zc), b = B.pert(x, y, zc); return a && b ? [cab[0], cab[1], cab[2], 70] : a ? [ca[0], ca[1], ca[2], 45] : b ? [cb[0], cb[1], cb[2], 45] : null; }, 2);
          pecas2(I.C, P.limites(), zc).forEach((p) => { G.segs(p.sim, { cor: cor.i, larg: 3 }); G.segs(p.nao, { cor: cor.i, larg: 2.6, trac: [6, 5] }); });
        } else plano2(G, I.C, cor, { lim: P.limites(), zc });
        G.eixos();
      });
      M.cena(V, (C3, S) => { const I = info(S); if (I) vista3(C3, I, S, cor); });
      M.leituras('Resultado', (S) => { const I = info(S); if (!I) return []; return [['$' + OPS[S.op][0].replace(/\$/g, '') + '=$', '$' + I.C.tex + '$']].concat(I.ext.vazio ? ['O resultado é vazio.'] : []); });
      M.legenda([[cor.b, 'só em $A$'], [cor.u, 'só em $B$'], [cor.n, 'em $A$ e em $B$'], [cor.i, 'fronteira do resultado']]);
    },
  };

  /* ======================= desafio ======================= */
  const r2 = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const FAMILIAS = [
    () => { const a = r2(-1, 1), b = r2(-1, 1), r = r2(1, 2); return [`(x-${a})^2+(y-${b})^2 ≤ ${r * r}`.replace(/--/g, '+'), 'disco']; },
    () => { const r = r2(1, 2); return [`${r * r} ≤ x^2+y^2 ≤ ${(r + 1) * (r + 1)}`, 'coroa']; },
    () => { const k = r2(1, 3); return [`x^2 ≤ y ≤ ${k}`, 'entre uma parábola e uma reta']; },
    () => { const a = r2(1, 3), b = r2(1, 3); return [`0 ≤ x ≤ ${a}, 0 ≤ y ≤ ${b} - ${b}x/${a}`, 'triângulo']; },
    () => { const a = r2(2, 3); return [`x^2/${a * a} + y^2 ≤ 1`, 'elipse']; },
    () => { const k = r2(1, 3); return [`r ≤ ${k}, 0 ≤ θ ≤ pi/2`, 'quarto de disco']; },
    () => { const r = r2(1, 2); return [`x^2+y^2+z^2 ≤ ${r * r}, z ≥ 0`, 'meia bola']; },
    () => { const h = r2(1, 2); return [`x^2+y^2 ≤ z ≤ ${h}`, 'parabolóide']; },
    () => { const h = r2(1, 2); return [`x^2+y^2 ≤ 1, 0 ≤ z ≤ ${h}`, 'cilindro']; },
    () => ['x ≥ 0, y ≥ 0, z ≥ 0, x+y+z ≤ 1', 'tetraedro'],
    () => ['x^2+y^2 ≤ z^2, 0 ≤ z ≤ 1', 'cone'],
  ];
  const desafio = {
    id: 'desafio', nome: 'Desafio: descreve o conjunto',
    montar(M) {
      const cor = M.cores();
      const P = M.plano({ janela: [-2, 2, -2, 2], nomeVista: 'Vista 2D' });
      const V = M.vista3d({ ext: 2.1, alvo: [0, 0, 0], yaw: -0.75, pitch: 0.5, nomeVista: 'Vista 3D' });
      const novo = () => { const [src, nome] = FAMILIAS[Math.floor(Math.random() * FAMILIAS.length)](); return { alvo: src, nomeAlvo: nome, resp: '', _viu: false }; };
      Object.assign(M.S, { alvo: 'x^2 ≤ y ≤ 2', nomeAlvo: 'entre uma parábola e uma reta', resp: '', _viu: false });
      M.funcao('resp', { rot: 'As tuas desigualdades:', vars: CJ.VARS, valor: '', ler: (v) => lerConj(v, null, { semPar: true }), colar: CJ.colar, opcional: true, ajuda: false, dica: NOTA, exemplo: 'x^2 ≤ y, y ≤ 2', teclas: TECLAS });
      M.botoes([['Gerar outro', () => M.definir(novo())], ['Mostrar a resposta', () => M.definir({ _viu: true })]]);
      let ck = null, A = null, L = 2;
      const alvo = (S) => { if (S.alvo !== ck) { ck = S.alvo; A = CJ.ler(S.alvo); L = CJ.extensao(A).L * 1.15; P.janela([-L, L, -L, L]); } return A; };
      /* a fronteira: em cada ponto da fronteira do alvo, pertence ou não, e a resposta diz o mesmo? (só em ℝ²) */
      const fronteira = (a, r) => {
        if (a.dim !== 2 || r.dim > 2) return null;
        const lim = [-L, L, -L, L], n = 110, tol = (3 * L) / n;
        const pts = (C) => pecas2(C, lim, 0, n).flatMap((p) => p.sim.map((sg) => [sg, true]).concat(p.nao.map((sg) => [sg, false]))).map(([[u, v], f]) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, f]);
        const pa = pts(a), pb = pts(r);
        if (!pa.length || !pb.length) return null;
        let n0 = 0, mal = 0;
        for (const q of pa) {
          let best = null, dm = tol;
          for (const w of pb) { const d = Math.abs(w[0] - q[0]) + Math.abs(w[1] - q[1]); if (d < dm) { dm = d; best = w; } }
          if (!best) continue;
          n0++;
          if (best[2] !== q[2]) mal++;
        }
        return n0 ? { mal: mal / n0, faltaEntrar: pa.some((q) => q[2]) } : null;
      };
      let cvd = null, kvd = null;
      const veredicto = (S) => {
        const a = alvo(S), r = M.F.resp;
        if (!r) return null;
        const k = JSON.stringify([S.alvo, S.resp]);
        if (k === kvd) return cvd;
        kvd = k;
        cvd = CJ.comparar(a, r, L, 12000);
        if (cvd.dif < 0.02) { try { cvd.fr = fronteira(a, r); } catch (e) { cvd.fr = null; } }
        return cvd;
      };
      M.cena(P, (G, S) => {
        const a = alvo(S), r = M.F.resp;
        if (a.dim === 3) { plano2(G, a, cor, { lim: P.limites(), zc: 0.3 * L, umaCor: cor.b }); G.nota('corte $z=' + N(0.3 * L, 2) + '$', { cor: cor.n, esq: true }); }
        else plano2(G, a, cor, { lim: P.limites(), umaCor: cor.b });
        if (r && r.dim <= 2 && a.dim <= 2) pecas2(r, P.limites()).forEach((p) => { G.segs(p.sim.concat(p.nao), { cor: cor.u, larg: 2.2 }); });
        G.eixos();
      });
      M.cena(V, (C3, S) => { const a = alvo(S); vista3(C3, { C: a, L, s: 1.5 / L, p3: null }, S, cor, { umaCor: cor.b }); });
      M.leituras('Desafio', (S) => {
        const v = veredicto(S), a = alvo(S);
        const r = [['o conjunto é', S.nomeAlvo]];
        if (!v) r.push('Escreve desigualdades que descrevam o conjunto azul. A tua resposta aparece a laranja (em $\\mathbb R^2$).');
        else if (v.vazioB) r.push('O teu conjunto está vazio.');
        else {
          r.push(['pontos só num dos dois', '$' + N(100 * v.dif, 1) + '\\,\\%$', v.dif < 0.02 ? 'forte' : 'mau']);
          if (v.dif >= 0.02) r.push('<b>Ainda não.</b> Compara a linha laranja com a região azul.');
          else if (!v.fr) r.push('<b>A região está certa.</b> Em $\\mathbb R^3$ a app não compara a fronteira: confirma tu se é $\\le$ ou $<$.');
          else if (v.fr.mal < 0.05) { r.push(['fronteira', 'certa', 'forte']); r.push('<b>Certo.</b> A região e a fronteira coincidem: cada pedaço da fronteira entra ou não entra como no conjunto azul.'); }
          else { r.push(['fronteira', N(100 * v.fr.mal, 0) + ' % ao contrário', 'mau']); r.push('<b>Quase.</b> A região está certa, mas há pedaços da fronteira que entram no conjunto azul e não no teu, ou ao contrário. Revê onde usaste $\\le$ e onde usaste $<$: a linha cheia entra, a tracejada não.'); }
        }
        if (S._viu) r.push(M.F.resp ? 'Uma resposta possível: $' + a.tex + '$' : 'Escreve primeiro uma tentativa; depois a app mostra uma resposta.');
        return r;
      });
      M.legenda([[cor.b, 'conjunto a descrever'], [cor.u, 'a tua resposta']]);
    },
  };

  CDI.conjDesenho = { pecas2, plano2, reta, PAL };
  CDI.modelosDe('conj', { modelos: [desenhar, topologia, operacoes, desafio] });
})();
