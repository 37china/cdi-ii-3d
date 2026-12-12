/* 6. Teoremas da função inversa e da função implícita. */
(function () {
  /* ---------- implícita: curvas F(x; y) = 0 ---------- */
  const IM = {
    circ: { tex: 'x^2+y^2=1', F: (x, y) => x * x + y * y - 1, Fx: (x) => 2 * x, Fy: (x, y) => 2 * y, p: [0.6, 0.8], j: [-1.8, 1.8, -1.5, 1.5], tx: '$y=\\sqrt{1-x^2}$ perto de pontos com $y>0$ e $y=-\\sqrt{1-x^2}$ com $y<0$.' },
    sen: { tex: 'x+y+\\sin(xy)=1', F: (x, y) => x + y + Math.sin(x * y) - 1, Fx: (x, y) => 1 + y * Math.cos(x * y), Fy: (x, y) => 1 + x * Math.cos(x * y), p: [0, 1], j: [-3, 3, -2.4, 2.6], tx: 'Não se consegue isolar $y$, mas o teorema garante que $y(x)$ existe perto de $(0;1)$.' },
    reta: { tex: 'x+y=1', F: (x, y) => x + y - 1, Fx: () => 1, Fy: () => 1, p: [0.4, 0.6], j: [-1.5, 2.5, -1.5, 2.5], tx: '$y=1-x$ e $x=1-y$: soluções globais.' },
    cusp: { tex: 'y^2=x^3', F: (x, y) => y * y - x ** 3, Fx: (x) => -3 * x * x, Fy: (x, y) => 2 * y, p: [1, 1], j: [-0.8, 2, -1.6, 1.6], tx: '$y=\\pm x^{3/2}$: na origem $\\frac{\\partial F}{\\partial x}=\\frac{\\partial F}{\\partial y}=0$ e a curva tem um bico.' },
  };
  /* projeta p na curva F = 0 (Newton na direção do gradiente) */
  function projetar(c, p) {
    let [x, y] = p;
    for (let i = 0; i < 30; i++) {
      const f = c.F(x, y), gx = c.Fx(x, y), gy = c.Fy(x, y), n = gx * gx + gy * gy;
      if (n < 1e-12) break;
      x -= (f * gx) / n; y -= (f * gy) / n;
      if (Math.abs(f) < 1e-12) break;
    }
    return [x, y];
  }
  /* ramo local y(x) a partir de (x0, y0), continuação passo a passo */
  function ramo(c, x0, y0, d, dir) {
    const pts = [[x0, y0]];
    let y = y0;
    const n = 40;
    for (let i = 1; i <= n; i++) {
      const x = x0 + (dir * d * i) / n;
      let yy = y;
      for (let k = 0; k < 20; k++) { const fy = c.Fy(x, yy); if (Math.abs(fy) < 1e-9) { yy = NaN; break; } const dy = c.F(x, yy) / fy; yy -= dy; if (Math.abs(dy) < 1e-12) break; }
      if (!isFinite(yy) || Math.abs(yy - y) > 0.25) break;
      y = yy; pts.push([x, y]);
    }
    return pts;
  }

  /* ---------- quem é função de quem: F(x;y;z) = 0 com uma ou duas equações ---------- */
  const NOME = ['x', 'y', 'z'];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /* jacobiana numérica de F: ℝ³ → ℝᵐ (m = 1 ou 2), por diferenças centradas */
  const jac3 = (F, p) => { const h = 1e-6, m = F(p).length, J = []; for (let i = 0; i < m; i++) J.push([0, 0, 0]); for (let k = 0; k < 3; k++) { const a = p.slice(), b = p.slice(); a[k] += h; b[k] -= h; const fa = F(a), fb = F(b); for (let i = 0; i < m; i++) J[i][k] = (fa[i] - fb[i]) / (2 * h); } return J; };
  const det2 = (A) => A[0][0] * A[1][1] - A[0][1] * A[1][0];
  /* determinante da submatriz das colunas D (1×1 ou 2×2) */
  const detD = (J, D) => (D.length === 1 ? J[0][D[0]] : det2(J.map((r) => D.map((k) => r[k]))));
  /* ajusta as coordenadas dependentes D de p (Newton) para F(p) = 0; null se a matriz fica singular ou diverge */
  function newtonD(F, p, D) {
    const q = p.slice();
    for (let it = 0; it < 40; it++) {
      const f = F(q);
      if (!f.every(Number.isFinite)) return null;
      const J = jac3(F, q), A = J.map((r) => D.map((k) => r[k]));
      let dx;
      if (D.length === 1) { if (Math.abs(A[0][0]) < 1e-9) return null; dx = [f[0] / A[0][0]]; }
      else { const d = det2(A); if (Math.abs(d) < 1e-9) return null; dx = [(A[1][1] * f[0] - A[0][1] * f[1]) / d, (-A[1][0] * f[0] + A[0][0] * f[1]) / d]; }
      D.forEach((k, i) => { q[k] -= dx[i]; });
      const m = Math.max(...dx.map(Math.abs));
      if (!(m < 3)) return null;
      if (m < 1e-13) break;
    }
    return Math.max(...F(q).map(Math.abs)) < 1e-8 ? q : null;
  }
  /* parte de p0 e muda as independentes I de delta, em n passos, sempre pela mesma solução */
  function seguir(F, p0, D, I, delta, n = 24) {
    let q = p0.slice();
    if (delta.every((v) => !v)) return { q, ok: true };
    for (let s = 1; s <= n; s++) {
      const alvo = q.slice();
      I.forEach((k, i) => { alvo[k] = p0[k] + (delta[i] * s) / n; });
      const r = newtonD(F, alvo, D);
      if (!r || D.some((k) => Math.abs(r[k] - q[k]) > 0.6)) return { q, ok: false };
      q = r;
    }
    return { q, ok: true };
  }
  /* o ponto de F = 0 mais perto de p (Gauss-Newton com o passo mínimo, em todas as coordenadas) */
  function aoConjunto(F, p) {
    const q = p.slice();
    for (let it = 0; it < 60; it++) {
      const f = F(q);
      if (!f.every(Number.isFinite)) return null;
      if (Math.max(...f.map(Math.abs)) < 1e-12) return q;
      const J = jac3(F, q);
      let y;
      if (f.length === 1) { const nn = dot3(J[0], J[0]); if (nn < 1e-14) return null; y = [f[0] / nn]; }
      else { const a = dot3(J[0], J[0]), b = dot3(J[0], J[1]), d = dot3(J[1], J[1]), dt = a * d - b * b; if (Math.abs(dt) < 1e-14) return null; y = [(d * f[0] - b * f[1]) / dt, (-b * f[0] + a * f[1]) / dt]; }
      for (let k = 0; k < 3; k++) q[k] -= J.reduce((s0, r, i) => s0 + r[k] * y[i], 0);
    }
    return Math.max(...F(q).map(Math.abs)) < 1e-8 ? q : null;
  }
  /* a curva F₁ = F₂ = 0 inteira (dentro da caixa), seguindo a tangente ∇F₁ × ∇F₂ */
  function curvaToda(F, p0, L = 3) {
    const lado = (sg) => {
      const pts = [];
      let q = p0.slice(), T0 = null;
      for (let i = 0; i < 400; i++) {
        const J = jac3(F, q), c = [J[0][1] * J[1][2] - J[0][2] * J[1][1], J[0][2] * J[1][0] - J[0][0] * J[1][2], J[0][0] * J[1][1] - J[0][1] * J[1][0]], n = Math.hypot(...c);
        if (n < 1e-9) break;
        let T = c.map((v) => (sg * v) / n);
        if (T0 && dot3(T, T0) < 0) T = T.map((v) => -v);
        T0 = T;
        const r = aoConjunto(F, q.map((v, k) => v + 0.035 * T[k]));
        if (!r || Math.hypot(r[0] - q[0], r[1] - q[1], r[2] - q[2]) > 0.1) break;
        q = r; pts.push(q);
        if (q.some((v) => Math.abs(v) > L)) break;
        if (i > 12 && Math.hypot(q[0] - p0[0], q[1] - p0[1], q[2] - p0[2]) < 0.03) { pts.push(p0); return { pts, fechada: true }; }
      }
      return { pts, fechada: false };
    };
    const a = lado(1);
    if (a.fechada) return [p0].concat(a.pts);
    return lado(-1).pts.reverse().concat([p0], a.pts);
  }
  /* bocado de superfície: as independentes I variam em [-L; L]² à volta de q e a dependente segue */
  function bocado(F, q, D, I, L, n) {
    const G = [];
    for (let i = 0; i <= n; i++) { G.push([]); for (let j = 0; j <= n; j++) G[i].push(null); }
    const c = n / 2, pos = (i) => ((i - c) / c) * L;
    const passo = (de, i, j) => { if (!de) return null; const alvo = de.slice(); alvo[I[0]] = q[I[0]] + pos(i); alvo[I[1]] = q[I[1]] + pos(j); const r = newtonD(F, alvo, D); return r && Math.abs(r[D[0]] - de[D[0]]) < 0.5 && Math.abs(r[D[0]]) < 3.5 ? r : null; };
    G[c][c] = q.slice();
    for (const sg of [1, -1]) for (let i = c + sg; i >= 0 && i <= n; i += sg) G[i][c] = passo(G[i - sg][c], i, c);
    for (let i = 0; i <= n; i++) for (const sg of [1, -1]) for (let j = c + sg; j >= 0 && j <= n; j += sg) G[i][j] = passo(G[i][j - sg], i, j);
    return G;
  }
  const QP = {
    eq1: { F: 'x^3+x*y+x*z^2-3', p: [1, 1, 1], d1: 'x' },
    sis: { F: '(x*e^z+y-1; x+y^2-z-1)', p: [0, 1, 0], d2: 'z' },
    circ: { F: '(x^2+y^2+z^2-2; x-z)', p: [1, 0, 1], d2: 'z' },
  };

  /* ---------- inversa: aplicações ℝ² → ℝ² ---------- */
  const MP = {
    aula: { tex: '(xy;\\,y/x)', g: (x, y) => [x * y, y / x], a: [2, 2], j: [-0.5, 3.5, -0.5, 3.5], det: '2y/x' },
    pol: { tex: '(r\\cos\\theta;\\,r\\sin\\theta)', g: (r, t) => [r * Math.cos(t), r * Math.sin(t)], a: [1, 0.8], j: [-0.5, 3, -0.5, 3.6], det: 'r' },
    exp: { tex: '(e^x\\cos y;\\,e^x\\sin y)', g: (x, y) => [Math.exp(x) * Math.cos(y), Math.exp(x) * Math.sin(y)], a: [0, 0.6], j: [-1.2, 1.2, -0.5, 7.2], det: 'e^{2x}>0' },
    dobra: { tex: '(x^2-y^2;\\,2xy)', g: (x, y) => [x * x - y * y, 2 * x * y], a: [0.8, 0.5], j: [-1.5, 1.5, -1.2, 1.2], det: '4(x^2+y^2)' },
  };

  CDI.modelosDe('inversa', {
    id: 'inversa', ordem: 6, grupo: 'Cálculo diferencial', curto: 'Inversa e implícita', titulo: 'Função inversa e função implícita', paginas: 'pp. 27–33',
    resumo: 'Quando se pode inverter uma função ou resolver $F(x;y)=0$ em ordem a $y$, e como derivar sem a fórmula.',
    modelos: [
      {
        id: 'implicita', nome: 'Função implícita',
        montar(M) {
          const cor = M.cores();
          const V = M.vista3d({ ext: 2, alvo: [0, 0, 0], yaw: -0.6, pitch: 0.5, dica: 'Gráfico de z = F(x; y) (à escala): F = 0 é o corte pelo plano z = 0' });
          const P = M.plano({ janela: IM.circ.j, dica: 'Arrasta P ao longo da curva' });
          M.S.p = IM.circ.p.slice();
          const SRC = { circ: 'x^2+y^2-1', sen: 'x+y+sen(xy)-1', reta: 'x+y-1', cusp: 'y^2-x^3' };
          M.funcao('F', { rot: '$F(x;y)=$', vars: ['x', 'y'], valor: SRC.circ, exemplos: Object.keys(IM).map((k) => ['$' + IM[k].tex + '$', SRC[k], { p: IM[k].p.slice() }]), aoMudar: (v) => { const k = Object.keys(SRC).find((q) => SRC[q] === v); if (k) P.janela(IM[k].j); } });
          M.texto('A curva é o conjunto $F(x;y)=0$. Escreve $F$ com tudo do mesmo lado: para $x^2+y^2=1$ escreve <code>x^2+y^2-1</code>.', 'nota', { em: M.ctl });
          /* objeto com F, derivadas parciais e janela, para o F escrito */
          const IMc = (S) => {
            const k = Object.keys(SRC).find((q) => SRC[q] === S.F), F = M.F.F.f;
            const pre = k ? IM[k] : null;
            return { F, Fx: (x, y) => CM.grad(F, x, y)[0], Fy: (x, y) => CM.grad(F, x, y)[1], j: pre ? pre.j : [-2.5, 2.5, -2, 2], tex: M.F.F.tex + '=0', tx: pre ? pre.tx : '' };
          };
          M.barra('d', { rot: '$\\delta$', cor: cor.n, min: 0.1, max: 1.2, valor: 0.45, nome: 'tamanho da vizinhança' });
          M.botoes([['$P=(1;0)$ na circunferência', () => { M.definir({ c: 'circ', p: [1, 0] }); P.janela(IM.circ.j); }], ['Exemplo da aula: $(0;1)$', () => { M.definir({ c: 'sen', p: [0, 1] }); P.janela(IM.sen.j); }]]);
          let esc = null;
          M.cena(V, (C, S) => {
            const c = IMc(S), [a0, a1, b0, b1] = c.j;
            if (!esc || esc.c !== S.c) { let m = 0; for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) m = Math.max(m, Math.abs(c.F(a0 + ((a1 - a0) * i) / 16, b0 + ((b1 - b0) * j) / 16))); esc = { c: S.c, k: 1.4 / m }; }
            const k = esc.k, [x0, y0] = S.p;
            C.eixos({ x: [a0, a1 + 0.2], y: [b0, b1 + 0.2], z: [-1.5, 1.6], nomes: ['x', 'y', 'F'] });
            C.grafico((x, y) => k * c.F(x, y), a0, a1, b0, b1, 48, { alfa: 0.55 });
            C.poli([[a0, b0, 0], [a1, b0, 0], [a1, b1, 0], [a0, b1, 0]], { cor: cor.m, alfa: 0.1, plano: 1 });
            C.segs(CM.contorno(c.F, a0, a1, b0, b1, 110, 110, 0).map(([p, q]) => [[...p, 0.004], [...q, 0.004]]), { cor: cor.m, larg: 2.4 });
            const fy = c.Fy(x0, y0);
            if (Math.abs(fy) > 1e-3) {
              const b = ramo(c, x0, y0, S.d, -1).reverse().concat(ramo(c, x0, y0, S.d, 1).slice(1)).filter((q) => Math.abs(q[1] - y0) <= S.d);
              C.curva(b.map((q) => [...q, 0.01]), { cor: cor.v, larg: 4.4 });
            }
            C.param((s) => [x0, y0 + s, k * c.F(x0, y0 + s)], -0.5, 0.5, 30, { cor: cor.ouro, larg: 2.6 });
            C.texto([x0, y0 + 0.55, k * c.F(x0, y0 + 0.5)], '$y\\mapsto F(x_0;y)$', { cor: cor.ouro });
            C.ponto([x0, y0, 0], { cor: cor.i, r: 5, rot: '$P$' });
          });
          M.cena(P, (G, S) => {
            const c = IMc(S);
            G.eixos();
            G.nivel(c.F, 0, { cor: cor.m, larg: 2.2, n: 220 });
            const [x0, y0] = S.p, fy = c.Fy(x0, y0), fx = c.Fx(x0, y0);
            const ok = Math.abs(fy) > 1e-3;
            G.poli([[x0 - S.d, y0 - S.d], [x0 + S.d, y0 - S.d], [x0 + S.d, y0 + S.d], [x0 - S.d, y0 + S.d]], { cor: ok ? cor.v : cor.r, larg: 1.2, trac: [5, 4], encher: (ok ? cor.v : cor.r) + '14' });
            if (ok) {
              const b = ramo(c, x0, y0, S.d, -1).reverse().concat(ramo(c, x0, y0, S.d, 1).slice(1)).map((q) => (Math.abs(q[1] - y0) <= S.d ? q : null));
              G.curva(b, { cor: cor.v, larg: 4.5 });
              const s = -fx / fy;
              G.curva([[x0 - 1.4 * S.d, y0 - 1.4 * S.d * s], [x0 + 1.4 * S.d, y0 + 1.4 * S.d * s]], { cor: cor.ouro, larg: 2, trac: [7, 5] });
            } else if (Math.abs(fx) > 1e-3) {
              G.texto([x0, y0 + S.d + 0.1], 'dois valores de y para cada x', { cor: cor.r, tam: 12 });
            }
            const gn = Math.hypot(fx, fy);
            if (gn > 1e-6) G.seta(S.p, [(0.5 * fx) / gn, (0.5 * fy) / gn], { cor: cor.n, rot: '∇F' });
            G.ponto(S.p, { cor: cor.i, rot: 'P', arr: (x, y) => M.definir({ p: projetar(IMc(M.S), [x, y]) }) });
          });
          M.leituras('Em $P$', (S) => {
            const c = IMc(S), [x, y] = S.p, fx = c.Fx(x, y), fy = c.Fy(x, y);
            const ok = Math.abs(fy) > 1e-3;
            const r = [['$P$', '$' + TX.v(S.p, 3) + '$'], ['$F(P)$', '$' + TX.n(c.F(x, y), 4) + '$'], ['$\\frac{\\partial F}{\\partial x}(P)$', '$' + TX.n(fx, 3) + '$'], ['$\\frac{\\partial F}{\\partial y}(P)$', '$' + TX.n(fy, 3) + '$', ok ? 'forte' : 'mau']];
            if (ok) r.push(["$y'(x)=-\\frac{\\partial F/\\partial x}{\\partial F/\\partial y}$", '$' + TX.n(-fx / fy, 3) + '$', 'forte'], 'Existe $y(x)$, $C^1$, definida perto de $x=' + TX.n(x, 2) + '$, com $F(x;y(x))=0$ (a verde). Na vista 3D, a curva dourada $y\\mapsto F(x_0;y)$ corta o zero com declive não nulo.');
            else if (Math.abs(fx) > 1e-3) r.push('$\\frac{\\partial F}{\\partial y}(P)=0$: a curva dourada toca o zero sem o cortar. Perto de $P$ há dois $y$ para cada $x$ (ou nenhum). Mas $\\frac{\\partial F}{\\partial x}(P)\\ne0$, por isso existe $x=x(y)$.');
            else r.push('$\\nabla F(P)=0$: nenhuma das variáveis se escreve em função da outra perto de $P$.');
            return r;
          });
          M.texto((S) => { const c = IMc(S); return c.tx && '<b class="t">$' + c.tex + '$</b><p>' + c.tx + '</p>'; }, 'chave');
          M.texto("<b class=\"t\">Teorema da função implícita</b><p>$F$ de classe $C^1$, $F(a;b)=0$ e $\\frac{\\partial F}{\\partial y}(a;b)\\ne0$ $\\Rightarrow$ existe $y=y(x)$, $C^1$, definida numa vizinhança de $a$, com $y(a)=b$ e $F(x;y(x))=0$.</p><p>Derivando $F(x;y(x))=0$ pela regra da cadeia: $\\frac{\\partial F}{\\partial x}+\\frac{\\partial F}{\\partial y}\\,y'(x)=0$, logo</p>$$y'(x)=-\\frac{\\partial F/\\partial x\\,(x;y(x))}{\\partial F/\\partial y\\,(x;y(x))}.$$<p>A solução é local: na circunferência, $y=\\sqrt{1-x^2}$ só serve para $y>0$.</p>", 'nota');
          M.legenda([[cor.v, 'ramo local $y=y(x)$'], [cor.ouro, "tangente, declive $y'(x)$; corte $y\\mapsto F(x_0;y)$"], [cor.n, '$\\nabla F(P)$']]);
        },
      },
      {
        id: 'quem', nome: 'Quem é função de quem (ℝ³)',
        montar(M) {
          const cor = M.cores();
          const V = M.vista3d({ ext: 2.6, alvo: [0, 0, 0], yaw: -0.7, pitch: 0.45, dica: 'A verde, as variáveis dependentes como funções das independentes, perto de Q' });
          M.S.p = QP.sis.p.slice();
          const ler = (v) => { const r = CDI.compilar(v, ['x', 'y', 'z'], {}); if (r.n !== 1 && r.n !== 2) throw new Error('Escreve uma equação, ou duas entre parêntesis separadas por «;»: por exemplo (x+y+z-1; x^2+y^2-z).'); return r; };
          M.funcao('F', { rot: '$F(x;y;z)=$', vars: ['x', 'y', 'z'], ler, valor: QP.sis.F,
            exemplos: [['uma equação: $x^3+xy+xz^2=3$', QP.eq1.F, { p: QP.eq1.p.slice(), d1: 'x', u: 0, v: 0 }], ['duas equações: $xe^z+y=1$, $x+y^2-z=1$', QP.sis.F, { p: QP.sis.p.slice(), d2: 'z', u: 0, v: 0 }], ['esfera e plano: $x^2+y^2+z^2=2$, $x=z$', QP.circ.F, { p: QP.circ.p.slice(), d2: 'z', u: 0, v: 0 }]] });
          M.texto('Escreve tudo do mesmo lado ($F=0$). Uma equação: uma variável dependente. Duas equações, entre parêntesis e separadas por «;»: duas dependentes e uma independente.', 'nota', { em: M.ctl });
          const g1 = M.grupo(), g2 = M.grupo();
          M.escolha('d1', { rot: 'Dependente (função das outras duas)', opcoes: [['x', '$x$'], ['y', '$y$'], ['z', '$z$']], valor: 'x', em: g1 });
          M.escolha('d2', { rot: 'Independente (as outras duas são funções dela)', opcoes: [['z', '$z$'], ['y', '$y$'], ['x', '$x$']], valor: 'z', em: g2 });
          const bu = M.barra('u', { rot: 'mexer na independente', cor: cor.u, min: -1.2, max: 1.2, valor: 0, passo: 0.01, nome: 'mexer na primeira variável independente' });
          const bv = M.barra('v', { rot: 'mexer na 2.ª independente', cor: cor.u, min: -1.2, max: 1.2, valor: 0, passo: 0.01, nome: 'mexer na segunda variável independente' });
          M.barra('d', { rot: '$\\delta$', cor: cor.n, min: 0.1, max: 1, valor: 0.4, nome: 'tamanho da vizinhança' });
          M.botoes([['Voltar a $P$', () => M.definir({ u: 0, v: 0 })]]);
          /* tudo o que depende do estado, calculado uma vez por mudança */
          let memo = null;
          const calc = (S) => {
            const chave = JSON.stringify([S.F, S.p, S.d1, S.d2, S.u, S.v, S.d]);
            if (memo && memo.chave === chave) return memo;
            const f = M.F.F.f, n = M.F.F.n === 2 ? 2 : 1;
            const F = n === 1 ? (q) => [f(q[0], q[1], q[2])] : (q) => f(q[0], q[1], q[2]);
            const D = n === 1 ? [NOME.indexOf(S.d1)] : [0, 1, 2].filter((k) => NOME[k] !== S.d2);
            const I = [0, 1, 2].filter((k) => !D.includes(k));
            const P = aoConjunto(F, S.p);
            const r = { chave, n, F, D, I, P };
            if (P) {
              const sg = seguir(F, P, D, I, n === 1 ? [S.u, S.v] : [S.u]);
              r.Q = sg.q; r.chegou = sg.ok;
              r.J = jac3(F, r.Q);
              r.det = detD(r.J, D);
              r.ok = Math.abs(r.det) > 1e-6;
              if (r.ok) {
                /* derivadas das dependentes em ordem às independentes: −(D_dep F)⁻¹ D_ind F */
                const A = r.J.map((row) => D.map((k) => row[k])), B = r.J.map((row) => I.map((k) => row[k]));
                if (n === 1) r.der = [I.map((_, j) => -B[0][j] / A[0][0])];
                else { const d = det2(A), inv = [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]]; r.der = [0, 1].map((i) => [-(inv[i][0] * B[0][0] + inv[i][1] * B[1][0])]); }
                if (n === 2) {
                  /* segundas derivadas (numéricas) e polinómio de Taylor de ordem 2 das dependentes */
                  const h = 2e-3, mais = seguir(F, r.Q, D, I, [h], 4), menos = seguir(F, r.Q, D, I, [-h], 4);
                  if (mais.ok && menos.ok) r.der2 = D.map((k) => (mais.q[k] - 2 * r.Q[k] + menos.q[k]) / (h * h));
                  r.loc = [];
                  for (const sgn of [-1, 1]) { const L = []; let q = r.Q; for (let i = 1; i <= 30; i++) { const s0 = seguir(F, q, D, I, [(sgn * S.d) / 30], 1); if (!s0.ok) break; q = s0.q; L.push(q); } r.loc.push(L); }
                  r.loc = r.loc[0].reverse().concat([r.Q], r.loc[1]);
                } else r.loc = bocado(F, r.Q, D, I, S.d, 16);
              }
              r.todo = n === 2 ? curvaToda(F, P) : bocado(F, P, D, I, 1.6, 28);
              r.dets = n === 1 ? [0, 1, 2].map((k) => r.J[0][k]) : [0, 1, 2].map((k) => detD(r.J, [0, 1, 2].filter((j) => j !== k)));
            }
            memo = r;
            return r;
          };
          M.sync.push(() => {
            const n = M.F.F && M.F.F.n === 2 ? 2 : 1, S = M.S;
            g1.hidden = n !== 1; g2.hidden = n !== 2; bv.hidden = n !== 1;
            const I = n === 1 ? NOME.filter((x) => x !== S.d1) : [S.d2];
            bu.querySelector('label').textContent = 'mexer em ' + I[0];
            bv.querySelector('label').textContent = 'mexer em ' + (I[1] || '');
          });
          const grelhaSup = (C, G, o) => { const nn = G.length - 1; C.sup((a, b) => G[Math.round(a)][Math.round(b)] || [NaN, NaN, NaN], 0, nn, 0, nn, nn, nn, o); };
          M.cena(V, (C, S) => {
            const r = calc(S);
            C.eixos({ x: [-2.2, 2.4], y: [-2.2, 2.4], z: [-2, 2.4] });
            if (!r.P) return;
            if (r.n === 2) C.curva(r.todo, { cor: cor.m, larg: 2.2 });
            else grelhaSup(C, r.todo, { cor: cor.m, alfa: 0.28 });
            if (r.ok && r.loc) {
              if (r.n === 2) {
                C.curva(r.loc, { cor: cor.v, larg: 5 });
                const t = [0, 0, 0]; t[r.I[0]] = 1; r.D.forEach((k, i) => { t[k] = r.der[i][0]; });
                const nt = Math.hypot(...t), e = t.map((v) => (0.7 * v) / nt);
                C.curva([r.Q.map((v, k) => v - e[k]), r.Q.map((v, k) => v + e[k])], { cor: cor.ouro, larg: 2.4 });
              } else {
                grelhaSup(C, r.loc, { cor: cor.v, alfa: 0.75 });
                C.plano(r.Q, r.J[0], 0.55, { cor: cor.ouro, alfa: 0.22 });
              }
            }
            if (S.u || S.v) C.ponto(r.P, { cor: cor.m, r: 4, rot: '$P$' });
            C.ponto(r.Q, { cor: cor.i, r: 5, rot: '$Q$' });
          });
          const dfr = (a, b, ordinaria) => (ordinaria ? `\\frac{d${a}}{d${b}}` : `\\frac{\\partial ${a}}{\\partial ${b}}`);
          const matTex = (A) => '\\begin{bmatrix}' + A.map((row) => row.map((v) => TX.n(v, 3)).join('&')).join('\\\\') + '\\end{bmatrix}';
          M.leituras('Em $Q$', (S) => {
            const r = calc(S);
            if (!r.P) return ['Não encontrei nenhum ponto de $F=0$ perto de $P$: experimenta um dos exemplos.'];
            const dep = r.D.map((k) => NOME[k]), ind = r.I.map((k) => NOME[k]);
            const lst = (L) => L.map((x) => '$' + x + '$').join(' e ');
            const rows = [['$Q$', '$' + TX.v(r.Q, 3) + '$'], ['dependentes', lst(dep)], ['independentes', lst(ind)]];
            const A = r.J.map((row) => r.D.map((k) => row[k]));
            const nomeD = r.n === 1 ? `\\frac{\\partial F}{\\partial ${dep[0]}}` : `D_{(${dep.join(';')})}F`;
            rows.push(['$' + nomeD + '(Q)$', '$' + (r.n === 1 ? TX.n(A[0][0], 3) : matTex(A)) + '$']);
            if (r.n === 2) rows.push(['$\\det$', '$' + TX.n(r.det, 3) + '$', r.ok ? 'forte' : 'mau']);
            if (!r.chegou) rows.push('Ao mexer na independente, o determinante anulou-se pelo caminho: a função implícita que começa em $P$ acaba antes. $Q$ ficou no último ponto bom.');
            if (r.ok) {
              r.D.forEach((k, i) => r.I.forEach((j, jj) => rows.push(['$' + dfr(NOME[k], NOME[j], r.n === 2) + '(Q)$', '$' + TX.n(r.der[i][jj], 3) + '$', 'forte'])));
              if (r.n === 1) rows.push(`Uma equação: cada derivada é $-\\frac{F_{\\text{independente}}}{F_{${dep[0]}}}$, por exemplo $${dfr(dep[0], ind[0], false)}=-\\frac{F_${ind[0]}}{F_${dep[0]}}$.`);
              else rows.push(`$\\begin{bmatrix}${dep.map((x) => x + "'").join('\\\\')}\\end{bmatrix}=-\\big(${nomeD}\\big)^{-1}\\frac{\\partial F}{\\partial ${ind[0]}}$, ou deriva as duas equações em ordem a $${ind[0]}$ e resolve o sistema.`);
              if (r.n === 2 && r.der2) {
                const t0 = r.Q[r.I[0]], tt = Math.abs(t0) < 5e-4 ? ind[0] : `(${ind[0]}${t0 > 0 ? '-' : '+'}${TX.n(Math.abs(t0), 2)})`;
                /* a0 + a1 t + a2 t², sem termos nulos e sem coeficientes 1 */
                const pol = (cs) => { let o = ''; cs.forEach((c, g) => { if (Math.abs(c) < 5e-4) return; const m = TX.n(Math.abs(c), 3), mon = g === 0 ? '' : g === 1 ? tt : tt + '^2'; o += (c < 0 ? '-' : o ? '+' : '') + (g && m === '1' ? '' : m + (g ? '\\,' : '')) + mon; }); return o || '0'; };
                r.D.forEach((k, i) => rows.push(['$P_2$ de $' + NOME[k] + '$', '$' + pol([r.Q[k], r.der[i][0], r.der2[i] / 2]) + '$']));
                rows.push(`Polinómios de Taylor de ordem 2 das funções implícitas (no papel: deriva as equações duas vezes em ordem a $${ind[0]}$; a matriz do sistema é a mesma $${nomeD}$).`);
              }
            } else {
              const boas = r.n === 1 ? [0, 1, 2].filter((k) => Math.abs(r.dets[k]) > 1e-6).map((k) => NOME[k]) : [0, 1, 2].filter((k) => Math.abs(r.dets[k]) > 1e-6).map((k) => NOME[k]);
              rows.push(r.n === 1 ? `Em $Q$, $\\frac{\\partial F}{\\partial ${dep[0]}}=0$: o teorema não garante $${dep[0]}$ como função das outras.` + (boas.length ? ` Mas garante ${boas.map((x) => '$' + x + '$').join(' ou ')} como função das outras duas.` : ' E $\\nabla F(Q)=0$: nenhuma escolha serve.') : `Em $Q$, $\\det ${nomeD}=0$: o teorema não garante $${dep.join('$ e $')}$ como funções de $${ind[0]}$.` + (boas.length ? ` Escolhe como independente ${boas.map((x) => '$' + x + '$').join(' ou ')}: aí o determinante não se anula.` : ' Nenhuma escolha serve neste ponto.'));
            }
            rows.push('—');
            if (r.n === 1) [0, 1, 2].forEach((k) => rows.push(['$F_' + NOME[k] + '(Q)$', '$' + TX.n(r.dets[k], 3) + '$' + (Math.abs(r.dets[k]) > 1e-6 ? ` → $${NOME[k]}$ pode ser a dependente` : ' → não')]));
            else [0, 1, 2].forEach((k) => { const dd = [0, 1, 2].filter((j) => j !== k).map((j) => NOME[j]); rows.push([`$(${dd.join(';')})$ de $${NOME[k]}$`, '$\\det=' + TX.n(r.dets[k], 3) + '$' + (Math.abs(r.dets[k]) > 1e-6 ? ' ✓' : ' ✗')]); });
            return rows;
          });
          M.texto('<b class="t">Receita</b><ol><li>Escreve tudo do mesmo lado: $F=0$, uma componente por equação.</li><li>Tantas equações, tantas variáveis dependentes; o enunciado diz quais («$x$ e $y$ como funções de $z$»).</li><li>$D_{\\text{dep}}F$: as derivadas de $F$ <b>só</b> em ordem às dependentes, uma coluna por cada. Se o determinante não se anula no ponto, o teorema da função implícita garante as funções.</li><li>Derivadas: $D(\\text{dep})=-\\big(D_{\\text{dep}}F\\big)^{-1}D_{\\text{ind}}F$; ou deriva as equações em ordem à independente e resolve o sistema. Com uma só independente, escreve-se $\\frac{dx}{dz}$; com várias, $\\frac{\\partial x}{\\partial z}$.</li></ol>', 'chave');
          M.legenda([[cor.v, 'dependentes em função das independentes, perto de $Q$'], [cor.ouro, 'reta ou plano tangente em $Q$'], [cor.m, 'o conjunto $F=0$ (mais longe)']]);
        },
      },
      {
        id: 'inversa', nome: 'Função inversa em ℝ²',
        montar(M) {
          const cor = M.cores();
          const D1 = M.plano({ janela: MP.aula.j, dica: 'Domínio: arrasta a' });
          const D2 = M.plano({ janela: [-1, 6, -1, 3], dica: 'Imagem por g' });
          M.S.a = MP.aula.a.slice();
          const SRCg = { aula: '(xy; y/x)', pol: '(x cos y; x sen y)', exp: '(e^x cos y; e^x sen y)', dobra: '(x^2-y^2; 2xy)' };
          M.funcao('g', { rot: '$g(x;y)=$', vars: ['x', 'y'], componentes: 2, valor: SRCg.aula, exemplos: Object.keys(MP).map((k) => ['$' + MP[k].tex + '$', SRCg[k], { a: MP[k].a.slice() }]), aoMudar: (v) => { const k = Object.keys(SRCg).find((q) => SRCg[q] === v); if (k) D1.janela(MP[k].j); } });
          const MPc = (S) => { const k = Object.keys(SRCg).find((q) => SRCg[q] === S.g); const g = M.F.g.f; return { g: (x, y) => g(x, y), det: k ? MP[k].det : '', k }; };
          M.barra('s', { rot: 'lado', cor: cor.n, min: 0.05, max: 1.4, valor: 0.5, nome: 'lado do quadrado' });
          M.caixa('gemeo', { rot: 'Mostrar outro ponto com a mesma imagem', valor: false });
          M.botoes([['Exemplo da aula: $a=(2;2)$', () => { M.definir({ m: 'aula', a: [2, 2], s: 0.5 }); D1.janela(MP.aula.j); }]]);
          const quad = (a, s) => { const h = s / 2, L = []; for (let i = 0; i <= 4; i++) { const u = -h + (2 * h * i) / 4; L.push({ c: i % 4 ? 'm' : 'u', pts: Array.from({ length: 41 }, (_, k) => [a[0] + u, a[1] - h + (2 * h * k) / 40]) }); L.push({ c: i % 4 ? 'm' : 'v', pts: Array.from({ length: 41 }, (_, k) => [a[0] - h + (2 * h * k) / 40, a[1] + u]) }); } return L; };
          const gemeo = (S) => (MPc(S).k === 'exp' ? [S.a[0], S.a[1] + 2 * Math.PI] : MPc(S).k === 'dobra' ? [-S.a[0], -S.a[1]] : null);
          M.cena(D1, (P, S) => {
            P.eixos(['x', 'y']);
            quad(S.a, S.s).forEach((l) => P.curva(l.pts, { cor: l.c === 'm' ? cor.m : cor[l.c], larg: l.c === 'm' ? 1 : 2.2, alfa: l.c === 'm' ? 0.6 : 1 }));
            const gm = gemeo(S);
            if (S.gemeo && gm) { quad(gm, S.s).forEach((l) => P.curva(l.pts, { cor: cor.n, larg: 1.2, alfa: 0.7 })); P.ponto(gm, { cor: cor.n, rot: 'b' }); }
            P.ponto(S.a, { cor: cor.i, rot: 'a', arr: (x, y) => M.definir({ a: [x, y] }) });
          });
          M.cena(D2, (P, S) => {
            const mp = MPc(S), ga = mp.g(...S.a);
            const L = quad(S.a, S.s).map((l) => ({ c: l.c, f: l.pts.map((p) => mp.g(...p)) }));
            let m = 0.4;
            L.forEach((l) => l.f.forEach((q) => { if (isFinite(q[0])) m = Math.max(m, Math.abs(q[0] - ga[0]), Math.abs(q[1] - ga[1])); }));
            D2.j0 = [ga[0] - 1.6 * m, ga[0] + 1.6 * m, ga[1] - 1.6 * m, ga[1] + 1.6 * m];
            D2.c = ga.slice();
            P.eixos(['u', 'v']);
            L.forEach((l) => P.curva(l.f, { cor: l.c === 'm' ? cor.m : cor[l.c], larg: l.c === 'm' ? 1 : 2.2, alfa: l.c === 'm' ? 0.6 : 1 }));
            const gm = gemeo(S);
            if (S.gemeo && gm) quad(gm, S.s).forEach((l) => P.curva(l.pts.map((p) => mp.g(...p)), { cor: cor.n, larg: 1.2, trac: [4, 4], alfa: 0.8 }));
            P.ponto(ga, { cor: cor.i, rot: 'g(a)' });
          });
          M.leituras('Em $a$', (S) => {
            const mp = MPc(S), J = CM.jac((x, y) => mp.g(x, y), ...S.a), d = CM.det2(J), I = CM.inv2(J);
            const r = [['$a$', '$' + TX.v(S.a, 2) + '$'], ['$g(a)$', '$' + TX.v(mp.g(...S.a), 3) + '$'], ['$Dg(a)$', '$' + TX.m(J, 3) + '$'], ['$\\det Dg(a)' + (mp.det ? '=' + mp.det : '') + '$', '$' + TX.n(d, 3) + '$', Math.abs(d) > 1e-3 ? 'forte' : 'mau']];
            if (I) r.push(['$D(g^{-1})(g(a))=Dg(a)^{-1}$', '$' + TX.m(I, 3) + '$', 'forte'], '$\\det\\ne0$: $g$ é invertível numa vizinhança de $a$, e a inversa é $C^1$.');
            else r.push('$\\det Dg(a)=0$: o teorema não se aplica. Vê como o quadrado se dobra sobre si próprio.');
            const gm = gemeo(S);
            if (gm) r.push(['$g(b)$, $b=' + TX.v(gm, 2) + '$', '$' + TX.v(mp.g(...gm), 3) + '$']);
            return r;
          });
          M.texto('<b class="t">Teorema da função inversa</b><p>$g:\\mathbb R^n\\to\\mathbb R^n$ de classe $C^1$ e $\\det Dg(a)\\ne0$ $\\Rightarrow$ $g$ é invertível numa vizinhança de $a$, $g^{-1}$ é $C^1$ e</p>$$D(g^{-1})(g(a))=\\big(Dg(a)\\big)^{-1}.$$<p>Em CDI I: $g\'(a)\\ne0$. O resultado é <b>local</b>: $(e^x\\cos y;\\,e^x\\sin y)$ tem $\\det=e^{2x}\\ne0$ em todo o lado e não é injetiva, porque $g(x;y)=g(x;y+2\\pi)$. Liga «Mostrar outro ponto com a mesma imagem».</p>', 'nota');
          M.legenda([[cor.u, 'lados $x$ constante'], [cor.v, 'lados $y$ constante'], [cor.n, 'outro ponto com a mesma imagem']]);
        },
      },
      {
        id: 'uma', nome: 'Inversa em ℝ',
        montar(M) {
          const cor = M.cores();
          const P = M.plano({ janela: [-2.2, 3.2, -2.2, 3.2], dica: 'f, f⁻¹ e a reta y = x' });
          const FN = {
            exp: { nome: '$e^x\\leftrightarrow\\ln y$', f: Math.exp, fi: Math.log, df: Math.exp, x: [-2.2, 1.15], dx: "f'(x)=e^x", di: "(f^{-1})'(y)=\\frac{1}{e^x}=\\frac1y" },
            sen: { nome: '$\\sin x\\leftrightarrow\\arcsin y$', f: Math.sin, fi: Math.asin, df: Math.cos, x: [-Math.PI / 2, Math.PI / 2], dx: "f'(x)=\\cos x", di: "(\\arcsin)'(y)=\\frac{1}{\\sqrt{1-y^2}}" },
            cubo: { nome: '$x^3\\leftrightarrow\\sqrt[3]{y}$', f: (x) => x ** 3, fi: Math.cbrt, df: (x) => 3 * x * x, x: [-1.4, 1.4], dx: "f'(x)=3x^2", di: "(f^{-1})'(y)=\\frac{1}{3x^2}" },
          };
          M.escolha('f', { rot: '$f\\leftrightarrow f^{-1}$', opcoes: Object.keys(FN).map((k) => [k, FN[k].nome]), valor: 'exp', aoMudar: (k) => { M.S.x = (FN[k].x[0] + FN[k].x[1]) / 2 + 0.3; } });
          M.barra('x', { rot: '$x$', cor: cor.u, min: -2.2, max: 1.15, valor: 0.5, nome: 'ponto x', dur: 6000 });
          M.sync.unshift(() => { const c = FN[M.S.f], b = M.ctl.querySelector('input[aria-label="ponto x"]'); if (b) { b.min = c.x[0]; b.max = c.x[1]; } M.S.x = CM.clamp(M.S.x, c.x[0], c.x[1]); });
          M.cena(P, (G, S) => {
            const c = FN[S.f];
            G.eixos();
            G.curva([[-5, -5], [5, 5]], { cor: cor.m, larg: 1, trac: [4, 4] });
            G.param((t) => [t, c.f(t)], c.x[0], c.x[1], 200, { cor: cor.u, larg: 2.6 });
            G.param((t) => [c.f(t), t], c.x[0], c.x[1], 200, { cor: cor.v, larg: 2.6 });
            const x = S.x, y = c.f(x), s = c.df(x);
            G.curva([[x - 0.8, y - 0.8 * s], [x + 0.8, y + 0.8 * s]], { cor: cor.ouro, larg: 2 });
            if (Math.abs(s) > 1e-6) G.curva([[y - 0.8 * s, x - 0.8], [y + 0.8 * s, x + 0.8]], { cor: cor.ouro, larg: 2, trac: [6, 4] });
            G.curva([[x, y], [y, x]], { cor: cor.m, larg: 1, trac: [2, 4] });
            G.ponto([x, y], { cor: cor.u, rot: '(x; f(x))' });
            G.ponto([y, x], { cor: cor.v, rot: '(y; f⁻¹(y))', dy: 14 });
          });
          M.leituras('Declives', (S) => {
            const c = FN[S.f], s = c.df(S.x);
            return [['$x$', '$' + TX.n(S.x, 3) + '$'], ['$y=f(x)$', '$' + TX.n(c.f(S.x), 3) + '$'], ['$' + c.dx + '$', '$' + TX.n(s, 3) + '$'], ['$' + c.di + '$', Math.abs(s) > 1e-6 ? '$' + TX.n(1 / s, 3) + '$' : 'não existe', 'forte'], 'O gráfico de $f^{-1}$ é o de $f$ refletido na reta $y=x$: os declives em pontos correspondentes são inversos.'];
          });
          M.texto("<b class=\"t\">Derivada da inversa</b><p>De $f^{-1}(f(x))=x$ e da regra da cadeia: $(f^{-1})'(f(x))\\,f'(x)=1$, logo</p>$$(f^{-1})'(y)=\\frac{1}{f'(x)},\\qquad y=f(x).$$<p>Em $\\mathbb R^n$ é igual, com matrizes: $D(f^{-1})(f(x))=(Df(x))^{-1}$. É preciso $f'(x)\\ne0$ ($\\det\\ne0$) e $f$ de classe $C^1$.</p>", 'nota');
          M.legenda([[cor.u, '$f$'], [cor.v, '$f^{-1}$'], [cor.ouro, 'tangentes (declives inversos)']]);
        },
      },
    ],
    explicar: [
      { modelo: 'uma', titulo: 'Em ℝ: a derivada da inversa', estado: { f: 'exp', x: 0.5 }, texto: "<p>$f(x)=e^x$ e $f^{-1}(y)=\\ln y$. Os gráficos são simétricos em relação a $y=x$.</p><p>$(f^{-1})'(y)=\\frac{1}{f'(x)}=\\frac{1}{e^x}=\\frac1y$: é a derivada de $\\ln y$.</p>" },
      { modelo: 'uma', titulo: 'arcsen sem decorar', estado: { f: 'sen', x: 0.6 }, texto: "<p>$y=\\sin x\\iff x=\\arcsin y$, com $x\\in[-\\pi/2,\\pi/2]$.</p>$$(\\arcsin)'(y)=\\frac{1}{\\cos x}=\\frac{1}{\\sqrt{1-\\sin^2x}}=\\frac{1}{\\sqrt{1-y^2}}.$$" },
      { modelo: 'inversa', titulo: 'Em ℝ²: det Dg(a) ≠ 0', estado: { m: 'aula', a: [2, 2], s: 0.5, gemeo: false }, texto: '<p>$g(x;y)=(xy;\\,y/x)$, $C^1$ para $x\\ne0$. $Dg=\\begin{bmatrix}y&x\\\\-y/x^2&1/x\\end{bmatrix}$.</p><p>Em $a=(2;2)$: $Dg=\\begin{bmatrix}2&2\\\\-1/2&1/2\\end{bmatrix}$, $\\det=2\\ne0$. Logo $g$ é invertível perto de $(2;2)$ e</p>$$D(g^{-1})(4;1)=\\tfrac12\\begin{bmatrix}1/2&-2\\\\1/2&2\\end{bmatrix}=\\begin{bmatrix}1/4&-1\\\\1/4&1\\end{bmatrix}.$$' },
      { modelo: 'inversa', titulo: 'Só local', estado: { m: 'exp', a: [0, 0.6], s: 0.6, gemeo: true }, texto: '<p>$g(x;y)=(e^x\\cos y;\\,e^x\\sin y)$: $\\det Dg=e^{2x}>0$ em todo o plano, por isso é invertível perto de qualquer ponto.</p><p>Mas o ponto $b=a+(0;2\\pi)$ tem a mesma imagem (roxo): $g$ não é injetiva em $\\mathbb R^2$. O teorema dá invertibilidade local, não global.</p>' },
      { modelo: 'inversa', titulo: 'det = 0: o quadrado dobra', estado: { m: 'dobra', a: [0, 0], s: 0.8, gemeo: false }, texto: '<p>$(x^2-y^2;\\,2xy)$ tem $\\det Dg=4(x^2+y^2)$, nulo na origem. Um quadrado à volta de $(0;0)$ é levado numa figura que dá duas voltas: perto da origem $g$ não é injetiva.</p>' },
      { modelo: 'implicita', titulo: 'Resolver F(x; y) = 0 em ordem a y', estado: { c: 'circ', p: [0.6, 0.8], d: 0.45 }, vista: [-0.6, 0.5], texto: "<p>$x^2+y^2=1$ é o corte do paraboloide $z=x^2+y^2-1$ pelo plano $z=0$. Em $P=(0.6;0.8)$: $\\frac{\\partial F}{\\partial y}=2y=1.6\\ne0$.</p><p>Perto de $P$ a curva é o gráfico de $y(x)=\\sqrt{1-x^2}$ (verde), e $y'(x)=-\\frac{F_x}{F_y}=-\\frac xy=-0.75$, sem precisar da fórmula.</p>" },
      { modelo: 'implicita', titulo: 'Onde falha', estado: { c: 'circ', p: [1, 0], d: 0.45 }, texto: '<p>Em $(1;0)$, $\\frac{\\partial F}{\\partial y}=0$: a curva dourada $y\\mapsto F(1;y)$ toca o zero sem o cortar. Para cada $x<1$ perto de $1$ há dois valores de $y$. Não há $y(x)$.</p><p>Como $\\frac{\\partial F}{\\partial x}=2\\ne0$, a curva é o gráfico de $x(y)=\\sqrt{1-y^2}$ perto de $(1;0)$.</p>' },
      { modelo: 'implicita', titulo: 'Quando não se consegue isolar y', estado: { c: 'sen', p: [0, 1], d: 0.6 }, texto: "<p>$x+y+\\sin(xy)=1$ não se resolve explicitamente. Em $(0;1)$: $\\frac{\\partial F}{\\partial y}=1+x\\cos(xy)=1\\ne0$, logo $y(x)$ existe perto de $x=0$.</p>$$y'(0)=-\\frac{1+y\\cos(xy)}{1+x\\cos(xy)}\\Big|_{(0;1)}=-2.$$<p>Sabe-se que a função existe e calcula-se a derivada, mesmo sem a fórmula.</p>" },
    ],
    testa: [
      { modelo: 'quem', estado: { F: 'x^3+x*y+x*z^2-3', p: [1, 1, 1], d1: 'x', u: 0, v: 0 }, p: '$F(x;y;z)=0$ e $\\frac{\\partial F}{\\partial x}(P)\\ne0$. O que garante o teorema da função implícita perto de $P$?', op: ['$x$ como função de $(y;z)$', '$z$ como função de $(x;y)$', '$y$ e $z$ como funções de $x$', 'Nada: é preciso $\\nabla F(P)=0$'], certa: 0, porque: 'A condição é sobre a derivada em ordem à variável que fica dependente: $F_x\\ne0$ dá $x=x(y;z)$.' },
      { modelo: 'quem', estado: { F: 'x^3+x*y+x*z^2-3', p: [1, 1, 1], d1: 'x', u: 0, v: 0 }, p: '$F(x;y;z)=0$ define $x=x(y;z)$ perto de $P$. Quanto vale $\\frac{\\partial x}{\\partial z}$?', op: ['$-\\frac{F_z}{F_x}$', '$-\\frac{F_x}{F_z}$', '$\\frac{F_z}{F_x}$', '$-F_xF_z$'], certa: 0, porque: 'Derivando $F(x(y;z);y;z)=0$ em ordem a $z$: $F_x\\frac{\\partial x}{\\partial z}+F_z=0$.' },
      { modelo: 'quem', estado: { F: '(x*e^z+y-1; x+y^2-z-1)', p: [0, 1, 0], d2: 'z', u: 0 }, p: 'Num sistema de duas equações $F(x;y;z)=(0;0)$, o que é preciso em $P$ para ter $x$ e $y$ como funções de $z$?', op: ['$\\det\\begin{bmatrix}\\partial_xF_1&\\partial_yF_1\\\\\\partial_xF_2&\\partial_yF_2\\end{bmatrix}\\ne0$', '$\\frac{\\partial F_1}{\\partial z}\\ne0$ e $\\frac{\\partial F_2}{\\partial z}\\ne0$', '$\\det\\begin{bmatrix}\\partial_yF_1&\\partial_zF_1\\\\\\partial_yF_2&\\partial_zF_2\\end{bmatrix}\\ne0$', '$\\nabla F_1(P)\\ne0$ e $\\nabla F_2(P)\\ne0$'], certa: 0, porque: 'As colunas da matriz são as das dependentes ($x$ e $y$); a independente ($z$) não entra na condição.' },
      { modelo: 'uma', estado: { f: 'exp', x: 0.5 }, p: "$f(x)=e^x$. Quanto vale $(f^{-1})'(y)$?", op: ['$e^y$', '$\\frac1y$', '$\\ln y$', '$\\frac{1}{e^y}$'], certa: 1, porque: "$(f^{-1})'(y)=\\frac{1}{f'(x)}=\\frac{1}{e^x}$, e $e^x=y$." },
      { modelo: 'inversa', estado: { m: 'aula', a: [2, 2], s: 0.5 }, p: '$g(x;y)=(xy;\\,y/x)$. Quanto vale $D(g^{-1})(4;1)$?', op: ['$\\begin{bmatrix}2&2\\\\-1/2&1/2\\end{bmatrix}$', '$\\begin{bmatrix}1/4&-1\\\\1/4&1\\end{bmatrix}$', '$\\begin{bmatrix}1/4&-1\\\\1/4&1/2\\end{bmatrix}$', 'Não existe'], certa: 1, porque: '$g(2;2)=(4;1)$ e $Dg(2;2)=\\begin{bmatrix}2&2\\\\-1/2&1/2\\end{bmatrix}$, com $\\det=2$. A inversa é $\\tfrac12\\begin{bmatrix}1/2&-2\\\\1/2&2\\end{bmatrix}$.' },
      { modelo: 'inversa', estado: { m: 'exp', a: [0, 0.6], s: 0.6, gemeo: true }, p: '$g$ de classe $C^1$ com $\\det Dg\\ne0$ em todo o $\\mathbb R^2$. Então:', op: ['$g$ é invertível em $\\mathbb R^2$', '$g$ é invertível numa vizinhança de cada ponto, mas pode não ser injetiva', '$g$ é linear', '$g$ não tem inversa em lado nenhum'], certa: 1, porque: 'O teorema é local. $(e^x\\cos y;\\,e^x\\sin y)$ é o contraexemplo: $\\det=e^{2x}$ e $g(x;y)=g(x;y+2\\pi)$.' },
      { modelo: 'implicita', estado: { c: 'circ', p: [1, 0] }, p: '$x^2+y^2=1$ perto de $(1;0)$. O que é verdade?', op: ['Existe $y=y(x)$', 'Existe $x=x(y)$, mas não $y=y(x)$', 'Não existe nenhuma das duas', 'Existem as duas'], certa: 1, porque: '$\\frac{\\partial F}{\\partial y}(1;0)=0$ e $\\frac{\\partial F}{\\partial x}(1;0)=2\\ne0$. Perto do ponto, $x=\\sqrt{1-y^2}$.' },
      { modelo: 'implicita', estado: { c: 'sen', p: [0, 1] }, p: "$x+y+\\sin(xy)=1$ define $y(x)$ perto de $(0;1)$. Quanto vale $y'(0)$?", op: ['$-1$', '$-2$', '$1$', '$0$'], certa: 1, porque: "$y'=-\\frac{1+y\\cos(xy)}{1+x\\cos(xy)}$. Em $(0;1)$: $-\\frac{1+1}{1+0}=-2$." },
    ],
  });
})();
