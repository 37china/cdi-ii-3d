/* Programa · 3. Teorema de valor intermédio. */
(function () {
  const R = String.raw, C = window.CDI;
  const P8 = ['(1;0)', R`\big(\tfrac{\sqrt2}2;\tfrac{\sqrt2}2\big)`, '(0;1)', R`\big(-\tfrac{\sqrt2}2;\tfrac{\sqrt2}2\big)`, '(-1;0)', R`\big(-\tfrac{\sqrt2}2;-\tfrac{\sqrt2}2\big)`, '(0;-1)', R`\big(\tfrac{\sqrt2}2;-\tfrac{\sqrt2}2\big)`];
  const fr = (p, q = 1) => { const m = (a, b) => (b ? m(b, a % b) : Math.abs(a)), d = m(p, q) * (q < 0 ? -1 : 1); p /= d; q /= d; return q === 1 ? String(p) : `${p}/${q}`; };
  const VARS = ['x', 'y', 'z'];
  const G = {
    circ(p) {
      p = p || (() => { for (;;) { const n = C.ri(3, 5), js = [0, 1, 2, 3, 4, 5, 6, 7].sort(() => Math.random() - 0.5).slice(0, n).sort((a, b) => a - b), vals = js.map(() => C.riNZ(-5, 5)); if (vals.some((v, i) => v * vals[(i + 1) % n] < 0)) return { js, vals }; } })();
      const n = p.js.length, muda = p.vals.map((v, i) => v * p.vals[(i + 1) % n] < 0), z = muda.filter(Boolean).length;
      const lst = p.js.map((j, i) => R`$f${P8[j]}=${p.vals[i]}$`).join(', ');
      const arcos = p.js.map((j, i) => R`de $${P8[j]}$ a $${P8[p.js[(i + 1) % n]]}$ (${muda[i] ? 'muda de sinal' : 'não muda'})`).join('; ');
      return { titulo: n === 2 ? 'Dois zeros numa circunferência' : 'Zeros numa circunferência', tipo: 'valor intermédio', resposta: String(z), _p: p,
        enunciado: R`<p>$f:\mathbb R^2\to\mathbb R$ é contínua e, em pontos da circunferência $x^2+y^2=1$, ${lst}. Qual é o maior número de zeros de $f$ nessa circunferência que se pode garantir? Justifique.</p>`,
        dicas: [R`Os pontos dados partem a circunferência em arcos. Em cada arco, $f\circ\gamma$ é uma função contínua de uma variável.`, R`Bolzano dá um zero em cada arco cujos extremos têm sinais contrários.`],
        passos: [R`Pela ordem em que aparecem na circunferência, os pontos dão ${n} arcos: ${arcos}.`, R`Num arco $\gamma:[a;b]\to S^1$ com $f(\gamma(a))$ e $f(\gamma(b))$ de sinais contrários, $f\circ\gamma$ é contínua e Bolzano dá um zero no interior do arco.`, R`Os interiores dos arcos não se tocam, logo esses zeros são diferentes: pelo menos $${z}$.`, R`Não se garante mais: há funções contínuas com exatamente $${z}$ zeros que tomam estes valores (por exemplo, interpolando linearmente no ângulo).`],
        solucao: R`<p>Garantem-se $${z}$ zeros, um em cada arco onde $f$ muda de sinal.</p>` };
    },
    partido(p) {
      p = p || (() => { const v = C.ri(1, 3); return { v, r: v === 3 ? C.ri(2, 3) : C.ri(1, 3), h: C.ri(-2, 2) }; })();
      const V = {
        1: { g: R`x^2+y^2-${p.r * p.r}`, A: '(0;0)', B: `(${p.r + 1};0)`, fA: C.frac(-1, p.r * p.r), fB: C.frac(1, 2 * p.r + 1), S: R`a circunferência $x^2+y^2=${p.r * p.r}$` },
        2: { g: R`${C.menos('y', p.h)}-x^2`, A: `(0;${p.h - 1})`, B: `(0;${p.h + 1})`, fA: '-1', fB: '1', S: R`a parábola $y=x^2${p.h ? (p.h > 0 ? '+' : '') + p.h : ''}$` },
        3: { g: R`\tfrac{x^2}{${p.r * p.r}}+y^2-1`, A: '(0;0)', B: `(${p.r + 1};0)`, fA: '-1', fB: C.frac(p.r * p.r, 2 * p.r + 1), S: R`a elipse $\frac{x^2}{${p.r * p.r}}+y^2=1$` },
      }[p.v];
      return { titulo: 'Quando o domínio está partido', tipo: 'contraexemplo', _p: p,
        enunciado: R`<p>Seja $f(x;y)=\dfrac{1}{${V.g}}$ no conjunto $D$ onde o denominador não se anula. Tem-se $f${V.A}=${V.fA}$ e $f${V.B}=${V.fB}$. Existe $(x;y)\in D$ com $f(x;y)=0$? Isto contradiz o teorema do valor intermédio?</p>`,
        dicas: [R`Uma fração com numerador $1$ pode anular-se?`, R`Verifica as hipóteses: $D$ é conexo por arcos?`],
        passos: [R`$f$ nunca se anula (o numerador é $1$).`, R`$f$ é contínua em $D$. Mas $D$ não é conexo por arcos: seja $g(x;y)=${V.g}$; se $\gamma$ fosse um caminho em $D$ de $${V.A}$ a $${V.B}$, $g\circ\gamma$ seria contínua com $g<0$ no início e $g>0$ no fim, e anular-se-ia, isto é, $\gamma$ passaria por um ponto ${V.S.replace(/^a /, 'da ')}, que está fora de $D$.`, R`Não há contradição: falha uma hipótese do teorema.`],
        solucao: R`<p>Não existe; não há contradição porque $D$ não é conexo por arcos (${V.S} separa os dois pontos).</p>` };
    },
    imagem(p) {
      const L = [[[1, 1, 1], R`\sqrt3`, 'sqrt(3)'], [[2, 1, 2], '3', '3'], [[1, -2, 2], '3', '3'], [[3, 4], '5', '5'], [[1, 1], R`\sqrt2`, 'sqrt(2)'], [[1, -1], R`\sqrt2`, 'sqrt(2)'], [[2, 3, 6], '7', '7'], [[1, 0, 1], R`\sqrt2`, 'sqrt(2)'], [[1, 2], R`\sqrt5`, 'sqrt(5)'], [[4, -3], '5', '5']];
      p = p || { i: C.ri(0, L.length - 1) };
      const [a, NT, NS] = L[p.i], n = a.length, vs = VARS.slice(0, n), num = C.soma(a.map((c, i) => [c, vs[i]])), den = '1+' + vs.map((v) => v + '^2').join('+');
      const sp = n === 3 ? 'p' : 'p', dom = n === 3 ? R`\mathbb R^3` : R`\mathbb R^2`;
      const pmax = '(' + a.map((c) => (NS.startsWith('sqrt') ? (c ? R`\tfrac{${c}}{${NT}}` : '0') : C.frac(c, +NT))).join(';') + ')';
      return { titulo: 'A imagem de uma função', tipo: 'imagem', resposta: [`-${NS}/2`, `${NS}/2`], modelo: 'desenhar', estado: { f: `(${num})/(${den})`, c: 0.5, L: 2 }, _p: p,
        enunciado: R`<p>Determine a imagem de $f(${vs.join(';')})=\dfrac{${num}}{${den}}$, $(${vs.join(';')})\in${dom}$. Na caixa, escreva o mínimo e o máximo de $f$.</p>`,
        dicas: [R`Majora $|${num}|$ com Cauchy–Schwarz: $|a\cdot ${sp}|\le\|a\|\,\|${sp}\|$, com $a=(${a.join(';')})$.`, R`$\frac{r}{1+r^2}\le\frac12$ para $r\ge0$, porque $(1-r)^2\ge0$.`, R`A imagem é um intervalo (TVI). Vê se os extremos são atingidos.`],
        passos: [R`$\|a\|=${NT}$, logo $|f(${sp})|\le\frac{${NT}\,r}{1+r^2}\le\frac{${NT}}{2}$, com $r=\|${sp}\|$.`, R`Em $${sp}=\frac{a}{\|a\|}=${pmax}$ (com $r=1$): $f=\frac{${NT}}{2}$. Em $-${sp}$: $-\frac{${NT}}{2}$.`, R`$f$ é contínua em $${dom}$, que é conexo por arcos: a imagem é um intervalo que contém $\pm\frac{${NT}}{2}$ e está contido em $\big[-\frac{${NT}}2;\frac{${NT}}2\big]$.`],
        solucao: R`<p>$f(${dom})=\big[-\frac{${NT}}{2};\frac{${NT}}{2}\big]$.</p>` };
    },
    bissec(p) {
      p = p || (() => { for (;;) { const a = C.ri(1, 3), b = C.ri(1, 3), c = C.ri(1, a + b); const h = (t) => t ** 3 + b * t * t + a * t - c; if ([0.25, 0.5, 0.75].every((t) => Math.abs(h(t)) > 1e-9)) return { a, b, c }; } })();
      const { a, b, c } = p, f = C.soma([[1, 'x^3'], [b, 'xy'], [a, 'y']]), ht = C.soma([[1, 't^3'], [b, 't^2'], [a, 't'], [-c, '']]);
      const h2 = (1 + 2 * b + 4 * a - 8 * c) / 8, lo1 = h2 > 0 ? 0 : 0.5, m2 = lo1 + 0.25, hm2 = m2 ** 3 + b * m2 * m2 + a * m2 - c, lo = hm2 > 0 ? lo1 : m2;
      const hq = (t4) => C.frac(t4 ** 3 + 4 * b * t4 * t4 + 16 * a * t4 - 64 * c, 64); /* h(t4/4) */
      const sg = (v) => (v > 0 ? '>0' : '<0'), q = (x) => fr(Math.round(x * 4), 4), qT = (x) => C.frac(Math.round(x * 4), 4);
      return { titulo: 'Localizar a solução por bisseção', tipo: 'valor intermédio', resposta: `${q(lo)}; ${q(lo + 0.25)}`, _p: p,
        enunciado: R`<p>Seja $f(x;y)=${f}$. Mostre que $f(x;y)=${c}$ tem uma solução no segmento de $(0;0)$ a $(1;1)$. Com $\gamma(t)=(t;t)$, faça duas bisseções em $[0;1]$ e indique um intervalo de comprimento $\frac14$ onde está o $t$ dessa solução (escreva os dois extremos).</p>`,
        dicas: [R`$h(t)=f(\gamma(t))-${c}$ é contínua; vê os sinais em $0$ e em $1$.`, R`Bisseção: calcula $h$ no ponto médio e fica com a metade onde $h$ muda de sinal.`],
        passos: [R`$h(t)=${ht}$, contínua, com $h(0)=-${c}<0$ e $h(1)=${1 + a + b - c}>0$: Bolzano dá uma solução em $]0;1[$. ($h'(t)=3t^2+${2 * b}t+${a}>0$, por isso é única.)`, R`$h\big(\tfrac12\big)=${C.frac(1 + 2 * b + 4 * a - 8 * c, 8)}${sg(h2)}$: a solução está em $\big[${qT(lo1)};${qT(lo1 + 0.5)}\big]$.`, R`$h\big(${qT(m2)}\big)=${hq(m2 * 4)}${sg(hm2)}$: a solução está em $\big[${qT(lo)};${qT(lo + 0.25)}\big]$.`],
        solucao: R`<p>A solução tem $t\in\big[${qT(lo)};${qT(lo + 0.25)}\big]$.</p>` };
    },
    antip(p) {
      const L = [[3, 4], [4, -3], [-3, 4], [0, 2], [2, 0], [5, 12], [12, -5], [1, 0], [0, -1], [-4, 3], [6, 8]];
      p = p || (() => { const [a, b] = C.escolher(L); return { a, b, c: C.ri(-2, 2), d: C.ri(-2, 2), e: C.ri(-3, 3) }; })();
      const { a, b, c, d, e } = p, n = Math.hypot(a, b), f = C.soma([[c, 'x^2'], [a, 'x'], [b, 'y'], [d, 'y^2'], [e, '']]);
      const P = [[b, -a], [-b, a]], pts = P.map(([u, v]) => `(${fr(u, n)};${fr(v, n)})`), ptT = P.map(([u, v]) => `(${C.frac(u, n)};${C.frac(v, n)})`);
      return { titulo: 'Pontos antípodas com o mesmo valor', tipo: 'valor intermédio', resposta: pts.join(';'), _p: p,
        enunciado: R`<p>a) Mostre que, se $g:\mathbb R^2\to\mathbb R$ é contínua, existe um ponto $P$ da circunferência $x^2+y^2=1$ com $g(P)=g(-P)$.</p><p>b) Para $f(x;y)=${f}$, determine todos os pontos $P$ da circunferência com $f(P)=f(-P)$.</p>`,
        dicas: [R`a) Estuda $h(\theta)=g(\cos\theta;\operatorname{sen}\theta)-g(-\cos\theta;-\operatorname{sen}\theta)$ em $[0;\pi]$. Compara $h(0)$ com $h(\pi)$.`, R`b) Em $f(P)-f(-P)$ os termos pares ($x^2$, $y^2$, constantes) cancelam-se.`],
        passos: [R`a) $h$ é contínua e $h(\pi)=g(-1;0)-g(1;0)=-h(0)$. Se $h(0)=0$, serve $P=(1;0)$; senão, $h(0)$ e $h(\pi)$ têm sinais contrários e Bolzano dá $\theta_0$ com $h(\theta_0)=0$.`, R`b) $f(x;y)-f(-x;-y)=2(${C.soma([[a, 'x'], [b, 'y']])})$.`, R`Na circunferência, $${C.soma([[a, 'x'], [b, 'y']])}=0$ dá $(x;y)=\pm\frac{(${b};${-a})}{${n}}$.`, R`Pontos: $${ptT[0]}$ e $${ptT[1]}$.`],
        solucao: R`<p>b) $P=${ptT[0]}$ ou $P=${ptT[1]}$.</p>` };
    },
    esfera(p) {
      const L = [[[1, 2, 2], 3], [[2, 1, 2], 3], [[2, 2, 1], 3], [[2, 3, 6], 7], [[3, 6, 2], 7], [[6, 2, 3], 7], [[1, 4, 8], 9], [[4, 4, 7], 9], [[8, 4, 1], 9]];
      p = p || (() => { const [q, N] = C.escolher(L), s = q.map((x) => x * C.escolher([1, -1])), r = N === 3 ? C.ri(1, 2) : 1; return { q: s, N, r, m: r + C.ri(1, 2) }; })();
      const { q, N, r, m } = p, R2 = (r * N) ** 2, B = q.map((x) => m * x), X = q.map((x) => r * x);
      return { titulo: 'Um caminho que tem de cortar uma esfera', tipo: 'valor intermédio', resposta: `(${X.join(';')})`, _p: p,
        enunciado: R`<p>Seja $S=\{(x;y;z):\ x^2+y^2+z^2=${R2}\}$. Mostre que qualquer caminho de $A=(0;0;0)$ a $B=(${B.join(';')})$ corta $S$. Em que ponto é que o segmento $[A;B]$ corta $S$?</p>`,
        dicas: [R`Aplica o TVI a $g(x;y;z)=x^2+y^2+z^2-${R2}$ ao longo do caminho.`, R`O segmento é $\gamma(t)=tB$, $t\in[0;1]$.`],
        passos: [R`$g$ é contínua, $g(A)=-${R2}<0$ e $g(B)=${m * m * N * N}-${R2}>0$.`, R`Se $\gamma:[0;1]\to\mathbb R^3$ é um caminho de $A$ a $B$, $g\circ\gamma$ é contínua e muda de sinal: há $t_0$ com $g(\gamma(t_0))=0$, isto é, $\gamma(t_0)\in S$.`, R`No segmento: $g(tB)=${m * m * N * N}t^2-${R2}=0$ dá $t=${C.frac(r, m)}$.`, R`Ponto: $${C.frac(r, m)}\,B=(${X.join(';')})$.`],
        solucao: R`<p>Corta $S$ em $(${X.join(';')})$.</p>` };
    },
  };
  const X = (k, p) => Object.assign({ gerar: k }, G[k](p));
  C.materia({
    id: 'tvi', ordem: 3, grupo: 'Cálculo diferencial', curto: 'Valor intermédio',
    titulo: 'Teorema do valor intermédio',
    resumo: R`Caminhos, conjuntos conexos por arcos e o teorema de Bolzano em $\mathbb R^n$: quando uma função contínua tem de passar por todos os valores intermédios.`,
    modelos: ['novo.tvi', 'novo.desenhar'],
    aprender: [
      { cap: 'Caminhos', tipo: 'def', titulo: 'Caminho', modelo: 'tvi', estado: { f: 'x^2+y^2-1', D: '', A: [-0.3, -0.4], B: [1.3, 0.8], K: [0.9, -0.9], c: 0.5 },
        texto: R`<p>Um <b>caminho</b> em $D\subset\mathbb R^n$ é uma função contínua $\gamma:[a;b]\to D$. Liga $\gamma(a)$ a $\gamma(b)$.</p><p>Aqui o caminho (branco) é um arco de parábola que podes dobrar arrastando o ponto de controlo.</p>` },
      { tipo: 'def', titulo: 'Conjunto conexo por arcos', modelo: 'tvi', estado: { f: '1/x', D: 'x ≠ 0', A: [-1.3, 0.4], B: [1.3, -0.3], K: [0, 1.2], c: 0.5 },
        texto: R`<p>$D$ é <b>conexo por arcos</b> se quaisquer dois pontos de $D$ podem ser ligados por um caminho contido em $D$.</p><p>Exemplos: $\mathbb R^n$, bolas e qualquer conjunto convexo (o segmento $\gamma(t)=A+t(B-A)$ serve). Contraexemplo: $\{(x;y): x\ne0\}$, partido em dois pela reta $x=0$.</p>` },
      { cap: 'O teorema', tipo: 'teo', titulo: 'Teorema do valor intermédio', modelo: 'tvi', estado: { f: 'x^2+y^2-1', D: '', A: [-0.3, -0.4], B: [1.3, 0.8], K: [0.9, -0.9], c: 0.5 },
        texto: R`<p>Seja $f:D\subset\mathbb R^n\to\mathbb R$ <b>contínua</b>, com $D$ <b>conexo por arcos</b>. Se $A,B\in D$ e $c$ está entre $f(A)$ e $f(B)$, existe $x\in D$ com $f(x)=c$.</p>`,
        demo: R`<p>Seja $\gamma:[0;1]\to D$ um caminho de $A$ a $B$ e $h=f\circ\gamma$. $h$ é contínua em $[0;1]$ (composta de contínuas), $h(0)=f(A)$ e $h(1)=f(B)$. Pelo teorema de Bolzano existe $t$ com $h(t)=c$; o ponto é $x=\gamma(t)$.</p>`,
        experimenta: R`dobra o caminho: o número de pontos muda, mas nunca é $0$.` },
      { tipo: 'ex', titulo: 'Qualquer caminho atravessa a circunferência', modelo: 'tvi', estado: { f: 'x^2+y^2-1', D: '', A: [-0.3, -0.4], B: [1.3, 0.8], K: [-1.6, 1.4], c: 0.36 },
        texto: R`<p>Com $f=x^2+y^2-1$, $f(A)<0<f(B)$: qualquer caminho de $A$ a $B$ tem um ponto com $f=0$, isto é, cruza a circunferência unitária.</p>` },
      { cap: 'Contraexemplos', tipo: 'contra', titulo: 'Se D não é conexo por arcos', modelo: 'tvi', estado: { f: '1/x', D: 'x ≠ 0', A: [-1.3, 0.4], B: [1.3, -0.3], K: [0, 1.2], c: 0.5 },
        texto: R`<p>$f=\frac1x$ é contínua em $D=\{x\ne0\}$, $f(A)<0<f(B)$, e no entanto nunca vale $0$. O teorema não se aplica porque não há caminho de $A$ a $B$ dentro de $D$.</p>` },
      { tipo: 'contra', titulo: 'Se f não é contínua', modelo: 'tvi', estado: { f: { r: [['1', 'x > 0']], z: '-1' }, D: '', A: [-1.3, 0.4], B: [1.3, -0.3], K: [0, 1.2], c: 0.5 },
        texto: R`<p>$f=1$ para $x>0$ e $f=-1$ para $x\le0$: $D=\mathbb R^2$ é conexo por arcos, mas $f$ só toma os valores $\pm1$. Falha a continuidade.</p>` },
      { cap: 'Consequências', tipo: 'cor', titulo: 'A imagem é um intervalo', modelo: 'desenhar', estado: { f: 'xy e^(-x^2-y^2)', c: 0.5, L: 2.2 },
        texto: R`<p>Se $f$ é contínua e $D$ é conexo por arcos, $f(D)$ é um intervalo. Juntando o teorema de Weierstrass (matéria 5): se $D$ também é compacto, $f(D)=[\min f;\max f]$.</p><p>Aqui $f=xye^{-x^2-y^2}$ em $\mathbb R^2$: toma todos os valores entre o mínimo $-\frac1{2e}$ e o máximo $\frac1{2e}$.</p>` },
      { tipo: 'met', titulo: 'Como se usa nos exercícios', modelo: 'tvi', estado: { f: 'x^3+y^3+xy-1', D: '', A: [0, 0], B: [1, 1], K: [0.5, 0.5], c: 0.333 },
        texto: R`<p>1. Escolhe dois pontos onde $f-c$ tem sinais contrários. 2. Escolhe um caminho entre eles dentro de $D$ (muitas vezes um segmento). 3. Verifica a continuidade de $h(t)=f(\gamma(t))$ e aplica Bolzano.</p><p>Aqui: $f(0;0)=-1<0<2=f(1;1)$, logo o segmento de $(0;0)$ a $(1;1)$ tem um ponto com $x^3+y^3+xy=1$.</p>` },
    ],
    aquecimento: [
      { p: R`$f$ é contínua em $D=\mathbb R^2\setminus\{(0;0)\}$, $f(1;0)=-2$ e $f(-1;0)=3$. Pode concluir-se que $f$ se anula em $D$?`, op: [R`Sim: $D$ é conexo por arcos`, R`Não: $D$ não é conexo por arcos`, R`Só se $f$ for diferenciável`, R`Só se $D$ for compacto`], certa: 0, porque: R`Tirar um ponto ao plano não o desliga: há sempre um caminho que contorna a origem. Pelo teorema do valor intermédio, $f$ anula-se em $D$.` },
      { p: R`Qual destes conjuntos <b>não</b> é conexo por arcos?`, op: [R`$\{x^2+y^2<1\}$`, R`$\{x^2+y^2\ne1\}$`, R`$\{y\ge x^2\}$`, R`$\mathbb R^3\setminus\{(0;0;0)\}$`], certa: 1, porque: R`Em $\{x^2+y^2\ne1\}$ um caminho de dentro para fora do círculo teria de atravessar a circunferência, que não está no conjunto.` },
      { p: R`Na demonstração do teorema do valor intermédio em $\mathbb R^n$, a que função se aplica o teorema de Bolzano?`, op: [R`a $f$`, R`a $f\circ\gamma$, com $\gamma$ um caminho de $A$ a $B$`, R`a $\nabla f$`, R`a $\|f\|$`], certa: 1, porque: R`$h=f\circ\gamma:[0;1]\to\mathbb R$ é uma função real de variável real contínua, onde Bolzano se aplica.` },
    ],
    exercicios: [
      { titulo: 'Uma equação com solução num segmento', tipo: 'valor intermédio', gerar: 'segmento', modelo: 'tvi', estado: { f: 'x^3+y^3+xy-1', D: '', A: [0, 0], B: [1, 1], K: [0.5, 0.5], c: 0.333 },
        enunciado: R`<p>Mostre que a equação $x^3+y^3+xy=1$ tem pelo menos uma solução no segmento de $(0;0)$ a $(1;1)$.</p>`,
        dicas: [R`Parametriza o segmento: $\gamma(t)=(t;t)$, $t\in[0;1]$.`, R`Aplica Bolzano a $h(t)=f(\gamma(t))-1$.`],
        passos: [R`$h(t)=t^3+t^3+t^2-1=2t^3+t^2-1$, contínua em $[0;1]$.`, R`$h(0)=-1<0$ e $h(1)=2>0$.`, R`Por Bolzano existe $t_0\in\,]0;1[$ com $h(t_0)=0$: o ponto $(t_0;t_0)$ é solução.`],
        solucao: R`<p>$h(t)=2t^3+t^2-1$ passa de $-1$ a $2$ em $[0;1]$: há $t_0$ com $h(t_0)=0$, e $(t_0;t_0)$ é solução.</p>` },
      X('circ', { js: [0, 2], vals: [-1, 3] }),
      X('partido', { v: 1, r: 1, h: 0 }),
      { titulo: 'Um valor atingido numa bola', tipo: 'valor intermédio', gerar: 'bola',
        enunciado: R`<p>Mostre que existe $(x;y)$ com $x^2+y^2<1$ e $xe^{y}-y=\frac12$.</p>`,
        dicas: [R`Procura dois pontos da bola onde $f-\frac12$ tenha sinais contrários.`],
        passos: [R`$f(0;0)=0<\frac12$ e $f(0{,}9;0)=0{,}9>\frac12$.`, R`O segmento entre eles está na bola, que é conexa por arcos; $f$ é contínua.`, R`Pelo teorema do valor intermédio há um ponto do segmento com $f=\frac12$.`],
        solucao: R`<p>Entre $(0;0)$ ($f=0$) e $(0{,}9;0)$ ($f=0{,}9$) há um ponto com $f=\frac12$.</p>` },
      X('imagem', { i: 0 }),
      X('bissec', { a: 1, b: 1, c: 1 }),
      X('antip', { a: 3, b: 4, c: 1, d: 0, e: 0 }),
      X('esfera', { q: [1, 2, 2], N: 3, r: 1, m: 2 }),
    ],
    geradores: Object.assign(G, {
      segmento() {
        const a = C.ri(1, 3), b = C.ri(1, 3), c = C.ri(1, 2);
        const k = c + 1, hum = a + b + 1 - k;
        return { titulo: 'Uma equação com solução num segmento', tipo: 'valor intermédio', modelo: 'tvi', estado: { f: `${a}x^3+${b}y^3+xy-${k}`, D: '', A: [0, 0], B: [1, 1], K: [0.5, 0.5], c: k / (hum + k) },
          enunciado: R`<p>Mostre que a equação $${a === 1 ? '' : a}x^3+${b === 1 ? '' : b}y^3+xy=${k}$ tem pelo menos uma solução no segmento de $(0;0)$ a $(1;1)$.</p>`,
          dicas: [R`Parametriza o segmento: $\gamma(t)=(t;t)$.`],
          passos: [R`$h(t)=${a + b}t^3+t^2-${k}$, contínua em $[0;1]$.`, R`$h(0)=-${k}<0$ e $h(1)=${hum}>0$.`, R`Bolzano: existe $t_0\in\,]0;1[$ com $h(t_0)=0$, e $(t_0;t_0)$ é solução.`],
          solucao: R`<p>$h(t)=${a + b}t^3+t^2-${k}$ passa de $-${k}$ a $${hum}$: há solução $(t_0;t_0)$.</p>` };
      },
      bola() {
        const v = C.escolher([[1, 4], [1, 3], [1, 5], [2, 5]]);
        return { titulo: 'Um valor atingido numa bola', tipo: 'valor intermédio',
          enunciado: R`<p>Mostre que existe $(x;y)$ com $x^2+y^2<1$ e $xe^{y}-y=${C.frac(v[0], v[1])}$.</p>`,
          dicas: [R`Procura dois pontos da bola onde $f-${C.frac(v[0], v[1])}$ tenha sinais contrários.`],
          passos: [R`$f(0;0)=0<${C.frac(v[0], v[1])}$ e $f(0{,}9;0)=0{,}9>${C.frac(v[0], v[1])}$.`, R`O segmento entre eles está na bola; $f$ é contínua.`, R`Pelo TVI há um ponto do segmento com $f=${C.frac(v[0], v[1])}$.`],
          solucao: R`<p>Entre $(0;0)$ e $(0{,}9;0)$ há um ponto com $f=${C.frac(v[0], v[1])}$.</p>` };
      },
    }),
  });
})();
