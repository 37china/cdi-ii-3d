/* Programa · 10. Green. */
(function () {
  const R = String.raw, C = window.CDI, A = C.antigos;
  const fr = (p, q = 1) => { const m = (a, b) => (b ? m(b, a % b) : Math.abs(a)), d = m(p, q) * (q < 0 ? -1 : 1); p /= d; q /= d; return q === 1 ? String(p) : `${p}/${q}`; };
  const piT = C.piT;
  const G = {
    cicl(p) {
      p = p || { r: C.ri(1, 3) };
      const { r } = p, rr = r === 1 ? '' : r, r2 = r * r === 1 ? '' : r * r;
      return { titulo: 'Área debaixo de um arco de cicloide', tipo: 'área com Green', resposta: `${3 * r * r}pi`, _p: p,
        enunciado: R`<p>Use o teorema de Green para calcular a área da região limitada pelo eixo dos $x$ e pelo arco de cicloide $g(t)=\big(${rr}(t-\operatorname{sen}t);\,${rr}(1-\cos t)\big)$, $t\in[0;2\pi]$.</p>`,
        dicas: [R`$\operatorname{área}=-\oint y\,dx$; no eixo dos $x$, $y=0$.`, R`A fronteira positiva percorre o eixo de $0$ a $${r === 1 ? '' : r}2\pi$ e volta pela cicloide (de $t=2\pi$ para $t=0$).`],
        passos: [R`No segmento do eixo, $y=0$: contribui $0$.`, R`Na cicloide, de $t=2\pi$ a $0$: $-\int_{2\pi}^{0}${rr}(1-\cos t)\cdot${rr}(1-\cos t)\,dt=${r2}\int_0^{2\pi}(1-\cos t)^2dt$.`, R`$\int_0^{2\pi}(1-2\cos t+\cos^2t)\,dt=2\pi+\pi=3\pi$, logo a área é $${3 * r * r}\pi$.`],
        solucao: R`<p>$${3 * r * r}\pi$.</p>` };
    },
    astroide(p) {
      p = p || { a: C.ri(1, 4) };
      const { a } = p, aa = a === 1 ? '' : a, A = [3 * a * a, 8];
      return { titulo: 'Área da astroide', tipo: 'área com Green', resposta: `${fr(...A)}*pi`, modelo: 'area', estado: { fo: 'estrela', a: 1.8 }, _p: p,
        enunciado: R`<p>Calcule a área limitada pela astroide $x^{2/3}+y^{2/3}=${a === 1 ? '1' : a + '^{2/3}'}$.</p>`,
        dicas: [R`Parametriza: $x=${aa}\cos^3t$, $y=${aa}\operatorname{sen}^3t$, $t\in[0;2\pi]$.`, R`$\operatorname{área}=\frac12\oint x\,dy-y\,dx$.`],
        passos: [R`$xy'-yx'=${3 * a * a}\cos^4t\operatorname{sen}^2t+${3 * a * a}\operatorname{sen}^4t\cos^2t=${3 * a * a}\cos^2t\operatorname{sen}^2t$.`, R`$\int_0^{2\pi}\cos^2t\operatorname{sen}^2t\,dt=\frac14\int_0^{2\pi}\operatorname{sen}^22t\,dt=\frac\pi4$.`, R`$\operatorname{área}=\frac12\cdot${3 * a * a}\cdot\frac\pi4=${piT(...A)}$.`],
        solucao: R`<p>$${piT(...A)}$.</p>` };
    },
    velipse(p) {
      p = p || { a: C.ri(2, 3), b: C.ri(1, 2), h: C.escolher([0, 0, 1, -1, 4, -5]) };
      const { a, b, h } = p, dentro = Math.abs(h) < a, xh = C.menos('x', h), E = R`\frac{(${xh})^2}{${a * a}}+\frac{y^2}{${b * b}}=1`.replace('(x)^2', 'x^2').replace('\\frac{y^2}{1}', 'y^2');
      return { titulo: 'Vórtice numa elipse', tipo: 'Green com singularidade', resposta: dentro ? '2pi' : '0', modelo: 'trabalho', estado: { F: '(-y/(x^2+y^2); x/(x^2+y^2))', g: `(${h}+${a}cos t; ${b}sen t)`.replace('+-', '-').replace('(0+', '('), ga: '0', gb: '2pi', phi: '' }, _p: p,
        enunciado: R`<p>Calcule $\oint_E\frac{-y\,dx+x\,dy}{x^2+y^2}$, sendo $E$ a elipse $${E}$ no sentido direto.</p>`,
        dicas: [R`Fora da origem, $\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}=0$. A origem está dentro da elipse?`, dentro ? R`Aplica Green à região entre a elipse e uma circunferência pequena de raio $\varepsilon$.` : R`Se a origem fica de fora, Green aplica-se diretamente.`],
        passos: dentro ? [R`$(0;0)$ está dentro de $E$ (porque $\frac{${h * h}}{${a * a}}<1$), e o campo não está definido aí: não se aplica Green diretamente.`, R`Na região entre $E$ e $C_\varepsilon$ (com $C_\varepsilon$ no sentido horário), $\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}=0$, logo $\oint_E-\oint_{C_\varepsilon}=0$.`, R`Em $C_\varepsilon$ (sentido direto): $\oint=\int_0^{2\pi}1\,dt=2\pi$. Logo $\oint_E=2\pi$.`]
          : [R`$(0;0)$ está fora de $E$ (porque $\frac{${h * h}}{${a * a}}>1$): o campo é $C^1$ em toda a região limitada por $E$.`, R`Green: $\oint_E=\iint_D\Big(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\Big)=\iint_D0=0$.`],
        solucao: R`<p>$${dentro ? '2\\pi' : '0'}$.</p>` };
    },
    quadrado(p) {
      p = p || (() => { for (;;) { const q = { a: C.ri(1, 3), b: C.ri(1, 3), c: C.ri(1, 2) }; if (2 * q.b !== q.a) return q; } })();
      const { a, b, c } = p, v = [(2 * b - a) * c ** 3, 2], c3 = c ** 3, P = C.soma([[a, 'xy']]), Q = C.soma([[b, 'x^2']]);
      return { titulo: 'Verificar Green num quadrado', tipo: 'Green', resposta: fr(...v), _p: p,
        enunciado: R`<p>Verifique o teorema de Green para $F=(${P};\,${Q})$ no quadrado $[0;${c}]^2$ (calcule os dois lados).</p>`,
        dicas: [R`Percorre os quatro lados no sentido direto: baixo, direita, cima, esquerda.`],
        passos: [R`$\iint\Big(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\Big)=\int_0^{${c}}\int_0^{${c}}(${2 * b}x-${a}x)\,dx\,dy=${2 * b - a}\cdot\frac{${c * c}}{2}\cdot${c}=${C.frac(...v)}$.`, R`Baixo ($y=0$): $P=0$, dá $0$. Direita ($x=${c}$, $y:0\to${c}$): $\int_0^{${c}}${b * c * c}\,dy=${b * c3}$.`, R`Cima ($y=${c}$, $x:${c}\to0$): $\int_{${c}}^0${a * c}x\,dx=-${C.frac(a * c3, 2)}$. Esquerda ($x=0$): $Q=0$, dá $0$.`, R`Soma: $${b * c3}-${C.frac(a * c3, 2)}=${C.frac(...v)}$. Confere.`],
        solucao: R`<p>Os dois lados valem $${C.frac(...v)}$.</p>` };
    },
    poligono(p) {
      const L = [[[0, 0], [4, 0], [0, 3]], [[0, 0], [3, 1], [1, 2]], [[1, 0], [4, 2], [0, 3]], [[0, 0], [2, 0], [3, 2], [0, 2]], [[-1, -1], [3, 0], [2, 3], [-1, 2]], [[0, 0], [5, 1], [2, 4]], [[1, 1], [4, 1], [4, 3], [2, 4]]];
      p = p || { i: C.ri(0, L.length - 1), dx: C.ri(-2, 2), dy: C.ri(-2, 2) };
      const V = L[p.i].map(([x, y]) => [x + p.dx, y + p.dy]), n = V.length;
      const termos = V.map(([x, y], k) => { const [u, w] = V[(k + 1) % n]; return x * w - u * y; }), A2 = termos.reduce((s, t) => s + t, 0);
      const lados = V.map(([x, y], k) => { const [u, w] = V[(k + 1) % n]; return R`(${x};${y})\to(${u};${w}):\ ${C.par(x)}\cdot${C.par(w)}-${C.par(u)}\cdot${C.par(y)}=${termos[k]}`; });
      return { titulo: 'Área de um polígono com Green', tipo: 'área com Green', resposta: fr(A2, 2), _p: p,
        enunciado: R`<p>Use $\operatorname{área}(D)=\frac12\oint_{\partial D}x\,dy-y\,dx$ para calcular a área do polígono de vértices ${V.map((q) => '$(' + q.join(';') + ')$').join(', ')} (por esta ordem, no sentido direto).</p>`,
        dicas: [R`Num lado de $(x_1;y_1)$ a $(x_2;y_2)$, parametriza $g(t)=(x_1;y_1)+t(x_2-x_1;y_2-y_1)$ e mostra que $\int x\,dy-y\,dx=x_1y_2-x_2y_1$.`],
        passos: [R`$\int_0^1\big[(x_1+t\Delta x)\Delta y-(y_1+t\Delta y)\Delta x\big]dt=x_1\Delta y-y_1\Delta x=x_1y_2-x_2y_1$.`, R`Lados: $${lados.join(R`;\quad `)}$.`, R`Soma: $${A2}$; área $=\frac{${A2}}{2}${A2 % 2 ? '' : '=' + C.frac(A2, 2)}$.`],
        solucao: R`<p>$\operatorname{área}=${C.frac(A2, 2)}$.</p>` };
    },
    coroa(p) {
      p = p || (() => { const r1 = C.ri(1, 2); return { a: C.ri(1, 3), r1, r2: r1 + C.ri(1, 2), e: C.ri(0, 2) }; })();
      const { a, r1, r2, e } = p, aa = a === 1 ? '' : a, extra = ['', R`+x^2`, R`+e^x`][e], extraQ = ['', R`+y^2`, R`+\cos y`][e], v = [3 * a * (r2 ** 4 - r1 ** 4), 2];
      return { titulo: 'Green numa coroa circular', tipo: 'Green', resposta: `${fr(...v)}*pi`, _p: p,
        enunciado: R`<p>Seja $D=\{${r1 * r1}\le x^2+y^2\le${r2 * r2}\}$ e $\partial D$ a sua fronteira orientada positivamente (a circunferência de fora no sentido direto, a de dentro no sentido horário). Calcule $\displaystyle\oint_{\partial D}(-${aa}y^3${extra})\,dx+(${aa}x^3${extraQ})\,dy$.</p>`,
        dicas: [R`O campo é $C^1$ em $D$: Green aplica-se à coroa, com as duas circunferências na fronteira.`, R`Em polares, $x^2+y^2=r^2$ e $dA=r\,dr\,d\theta$.`],
        passos: [R`$\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}=${3 * a}x^2+${3 * a}y^2=${3 * a}(x^2+y^2)$ (os termos ${['que sobram', R`$x^2$ e $y^2$`, R`$e^x$ e $\cos y$`][e]} não contam).`.replace(' (os termos que sobram não contam)', ''), R`$\displaystyle\iint_D${3 * a}r^2\cdot r\,dr\,d\theta=2\pi\cdot${3 * a}\cdot\frac{${r2}^4-${r1}^4}{4}$.`, R`$=${piT(...v)}$.`],
        solucao: R`<p>$${piT(...v)}$.</p>` };
    },
    maxcirc(p) {
      p = p || { a: C.ri(1, 2), b: C.ri(1, 2), c: C.ri(1, 2) };
      const { a, b, c } = p, v = [a * b * c * c, 2];
      const Pt = R`-${C.frac(c, 2) === '1' ? '' : C.frac(c, 2)}y+${C.frac(1, 3 * b * b)}y^3`, Qt = R`${C.frac(c, 2) === '1' ? '' : C.frac(c, 2)}x-${C.frac(1, 3 * a * a)}x^3`;
      const el = R`\frac{x^2}{${a * a}}+\frac{y^2}{${b * b}}`.replace('\\frac{x^2}{1}', 'x^2').replace('\\frac{y^2}{1}', 'y^2');
      return { titulo: 'A curva que maximiza a circulação', tipo: 'Green', resposta: `${fr(...v)}*pi`, _p: p,
        enunciado: R`<p>Seja $F=\big(${Pt};\ ${Qt}\big)$. Entre todas as curvas fechadas simples percorridas no sentido direto, qual dá a maior circulação $\oint F\cdot dr$? Qual é esse valor máximo? Na caixa, escreva o valor máximo.</p>`,
        dicas: [R`Por Green, $\oint_{\partial D}F\cdot dr=\iint_D\Big(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\Big)$. Que região $D$ torna este integral o maior possível?`, R`Para o valor, usa $x=${a === 1 ? '' : a}r\cos\theta$, $y=${b === 1 ? '' : b}r\operatorname{sen}\theta$ (jacobiano $${a * b === 1 ? '' : a * b}r$).`],
        passos: [R`$\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}=${c}-${el}$.`, R`O integral é máximo quando $D$ apanha todos os pontos onde esta função é positiva e nenhum onde é negativa: $D=\{${el}\le${c}\}$. A curva é a elipse $${el}=${c}$.`, R`Com $x=${a === 1 ? '' : a}r\cos\theta$, $y=${b === 1 ? '' : b}r\operatorname{sen}\theta$: $\displaystyle\int_0^{2\pi}\int_0^{${c === 1 ? '1' : '\\sqrt{' + c + '}'}}(${c}-r^2)\,${a * b === 1 ? '' : a * b}r\,dr\,d\theta=2\pi\cdot${a * b}\cdot\Big(\frac{${c * c}}{2}-\frac{${c * c}}{4}\Big)$.`, R`$=${piT(...v)}$.`],
        solucao: R`<p>A elipse $${el}=${c}$; circulação máxima $${piT(...v)}$.</p>` };
    },
  };
  const X = (k, p) => Object.assign({ gerar: k }, G[k](p));
  const VORT = '(-y/(x^2+y^2); x/(x^2+y^2))';
  C.materia({
    id: 'green', ordem: 10, grupo: 'Cálculo integral', curto: 'Teorema de Green', paginas: 'pp. 50–53',
    titulo: 'Teorema de Green',
    resumo: R`A circulação na fronteira é o integral duplo do rotacional; áreas por integrais de linha; o que acontece com buracos e singularidades.`,
    modelos: ['green.green', 'green.area', 'novo2.trabalho'],
    aprender: [
      { cap: 'O teorema', tipo: 'def', titulo: 'Fronteira orientada positivamente', modelo: 'green', estado: { F: '(-y; x)', c: 'circ', R: 1, t: 0.6, cx: 0, cy: 0 },
        texto: R`<p>Seja $D\subset\mathbb R^2$ limitado, com fronteira formada por curvas fechadas seccionalmente $C^1$. A fronteira está <b>orientada positivamente</b> se, ao percorrê-la, $D$ fica sempre à esquerda: sentido direto na curva de fora, sentido horário nas curvas dos buracos.</p>` },
      { tipo: 'teo', titulo: 'Teorema de Green', modelo: 'green', estado: { F: '(-y^3; x^3)', c: 'circ', R: 1, t: 1, cx: 0, cy: 0 },
        texto: R`<p>Se $P,Q$ são de classe $C^1$ num aberto que contém $\overline D$ e $\partial D$ está orientada positivamente,</p>$$\oint_{\partial D}P\,dx+Q\,dy=\iint_D\Big(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\Big)dx\,dy.$$<p>As duas contas aparecem nas leituras.</p>`,
        demo: R`<p>Para $D=\{a\le x\le b,\ c(x)\le y\le d(x)\}$: $-\iint_D\frac{\partial P}{\partial y}=-\int_a^b\big[P(x;d(x))-P(x;c(x))\big]dx$, que é $\oint P\,dx$ (os lados verticais não contribuem para $\int P\,dx$). Do mesmo modo, com $D$ do tipo II, $\iint_D\frac{\partial Q}{\partial x}=\oint Q\,dy$. Regiões gerais partem-se em regiões destes tipos: as fronteiras interiores percorrem-se duas vezes em sentidos opostos e cancelam-se.</p>` },
      { tipo: 'ex', titulo: 'Circulação = 2 × área', modelo: 'green', estado: { F: '(-y; x)', c: 'quad', R: 0.8, t: 1, cx: 0.2, cy: 0.1 },
        texto: R`<p>Com $F=(-y;x)$: $\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}=2$, logo $\oint_{\partial D}F\cdot dr=2\,\operatorname{área}(D)$, para qualquer $D$.</p>` },
      { cap: 'Áreas', tipo: 'cor', titulo: 'Áreas com integrais de linha', modelo: 'area', estado: { fo: 'elipse', a: 1.8, b: 1 },
        texto: R`<p>Escolhendo $P,Q$ com $\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}=1$:</p>$$\operatorname{área}(D)=\oint_{\partial D}x\,dy=-\oint_{\partial D}y\,dx=\frac12\oint_{\partial D}x\,dy-y\,dx.$$<p>Elipse: $\frac12\int_0^{2\pi}ab(\cos^2t+\operatorname{sen}^2t)\,dt=\pi ab$.</p>` },
      { tipo: 'ex', titulo: 'Astroide e cardioide', modelo: 'area', estado: { fo: 'estrela', a: 1.8 },
        texto: R`<p>Para curvas parametrizadas, a fórmula da área evita escrever $D$ com desigualdades. Astroide $x=a\cos^3t$, $y=a\operatorname{sen}^3t$: $\frac12\oint x\,dy-y\,dx=\frac{3\pi a^2}{8}$.</p>` },
      { cap: 'Singularidades', tipo: 'contra', titulo: 'A hipótese C¹ em D importa', modelo: 'green', estado: { F: VORT, c: 'circ', R: 1, t: 1, cx: 0, cy: 0 },
        texto: R`<p>Vórtice $F=\frac{(-y;x)}{x^2+y^2}$: o rotacional é $0$ fora da origem, mas a circulação na circunferência unitária é $2\pi$. Não há contradição: $F$ não é $C^1$ (nem está definido) na origem, que está em $D$.</p>`,
        experimenta: R`desloca a curva para que a origem fique de fora: a circulação passa a $0$.` },
      { tipo: 'teo', titulo: 'Regiões com buracos', modelo: 'trabalho', estado: { F: VORT, g: '(2cos t; sen t)', ga: '0', gb: '2pi', phi: '', t: 1 },
        texto: R`<p>Se $D$ tem buracos, $\partial D$ inclui as curvas dos buracos percorridas no sentido horário. Consequência: se $\frac{\partial Q}{\partial x}=\frac{\partial P}{\partial y}$ entre duas curvas $C_1$ e $C_2$ (ambas no sentido direto, uma dentro da outra), então $\oint_{C_1}=\oint_{C_2}$.</p><p>Por isso o vórtice dá $2\pi$ em <b>qualquer</b> curva simples à volta da origem: aqui, numa elipse.</p>` },
      { tipo: 'obs', titulo: 'O rotacional mede a rotação', modelo: 'green', estado: { F: '(-y^3; x^3)', c: 'circ', R: 1, t: 1, cx: 0, cy: 0, anim: true },
        texto: R`<p>Uma pequena roda de pás num fluido com velocidade $F$ gira com velocidade angular $\frac12\big(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\big)$. Green diz que somar estas rotações por toda a região dá a circulação à volta da fronteira.</p>` },
    ],
    aquecimento: (A.green || {}).testa || [],
    exercicios: [
      { titulo: 'Circulação numa circunferência', tipo: 'Green', gerar: 'circ', resposta: '8pi', modelo: 'green', estado: { F: '(x^2-y; x+y^3)', c: 'circ', R: 1, t: 1 },
        enunciado: R`<p>Calcule $\oint_C(x^2-y)\,dx+(x+y^3)\,dy$, onde $C$ é a circunferência $x^2+y^2=4$ percorrida no sentido direto.</p>`,
        dicas: [R`Green: $\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}$ é constante.`],
        passos: [R`$P=x^2-y$, $Q=x+y^3$, ambos $C^1$ em $\mathbb R^2$.`, R`$\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}=1-(-1)=2$.`, R`$\oint=\iint_D2=2\cdot4\pi=8\pi$.`],
        solucao: R`<p>$8\pi$.</p>` },
      X('cicl', { r: 1 }),
      X('astroide', { a: 2 }),
      X('velipse', { a: 2, b: 1, h: 0 }),
      X('quadrado', { a: 1, b: 1, c: 1 }),
      X('poligono', { i: 0, dx: 0, dy: 0 }),
      X('coroa', { a: 1, r1: 1, r2: 2, e: 1 }),
      X('maxcirc', { a: 2, b: 1, c: 1 }),
    ],
    geradores: Object.assign(G, {
      circ() {
        const a = C.ri(1, 3), b = C.ri(1, 3), r = C.ri(1, 3);
        return { titulo: 'Circulação numa circunferência', tipo: 'Green', _p: { a, b, r }, resposta: `${(a + b) * r * r}pi`, modelo: 'green', estado: { F: `(x^2-${a}y; ${b}x+y^3)`, c: 'circ', R: 1, t: 1 },
          enunciado: R`<p>Calcule $\oint_C(x^2-${a === 1 ? '' : a}y)\,dx+(${b === 1 ? '' : b}x+y^3)\,dy$, onde $C$ é $x^2+y^2=${r * r}$ no sentido direto.</p>`,
          dicas: [R`$\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}$ é constante.`],
          passos: [R`$\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}=${b}+${a}=${a + b}$.`, R`$\oint=${a + b}\cdot\pi\cdot${r * r}=${(a + b) * r * r}\pi$.`],
          solucao: R`<p>$${(a + b) * r * r}\pi$.</p>` };
      },
    }),
  });
})();
