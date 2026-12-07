/* Programa · 7′. Mudança de variáveis em integrais múltiplos (separada dos integrais a pedido do Francisco). */
(function () {
  const R = String.raw, C = window.CDI, A = C.antigos;
  const fr = (p, q = 1) => { const m = (a, b) => (b ? m(b, a % b) : Math.abs(a)), d = m(p, q) * (q < 0 ? -1 : 1); p /= d; q /= d; return q === 1 ? String(p) : `${p}/${q}`; };
  /* c·π com c = p/q, em TeX e em texto */
  const piT = (p, q = 1) => { const t = C.frac(p, q); return t === '1' ? '\\pi' : t.startsWith('\\frac') ? t.replace(/^\\frac\{(\d+)\}/, '\\frac{$1\\pi}') : t + '\\pi'; };
  const piS = (p, q = 1) => `${fr(p, q)}*pi`;
  const G = {
    linear(p) {
      p = p || { m: C.ri(1, 2), A: C.ri(1, 2), B: C.ri(1, 2) };
      const { m, A, B } = p, um = m === 1 ? 'u' : `u^{${m}}`, xy = m === 1 ? '(x+y)' : `(x+y)^{${m}}`, c = [A ** (m + 1), 2 * (m + 1)];
      return { titulo: 'Mudança de variáveis linear', tipo: 'mudança de variáveis', resposta: `${fr(...c)}*(e^${B}-1)`, _p: p,
        enunciado: R`<p>Calcule $\displaystyle\iint_D${xy}\,e^{x-y}\,dx\,dy$ com $D=\{0\le x+y\le${A},\ 0\le x-y\le${B}\}$.</p>`,
        dicas: [R`$u=x+y$, $v=x-y$. Calcula $\det\frac{\partial(u;v)}{\partial(x;y)}$ e inverte.`],
        passos: [R`$\frac{\partial(u;v)}{\partial(x;y)}=\begin{bmatrix}1&1\\1&-1\end{bmatrix}$, $\det=-2$, logo $dx\,dy=\frac12\,du\,dv$.`, R`$D$ passa a $[0;${A}]\times[0;${B}]$.`, R`$\displaystyle\int_0^{${B}}\int_0^{${A}}${um}e^v\cdot\frac12\,du\,dv=\frac12\cdot\frac{${A ** (m + 1)}}{${m + 1}}\cdot(e^{${B}}-1)$.`],
        solucao: R`<p>$${C.frac(...c)}\,(e^{${B}}-1)$.</p>` };
    },
    bola(p) {
      p = p || { k: C.ri(1, 2), R: C.ri(1, 2) };
      const { k, R: Rr } = p, dens = k === 1 ? R`\sqrt{x^2+y^2+z^2}` : R`x^2+y^2+z^2`, rk = k === 1 ? 'r' : 'r^2', c = [4 * Rr ** (k + 3), k + 3];
      return { titulo: 'Massa de uma bola com densidade variável', tipo: 'esféricas', resposta: piS(...c), _p: p,
        enunciado: R`<p>Calcule a massa da bola $x^2+y^2+z^2\le${Rr * Rr}$ com densidade $\rho(x;y;z)=${dens}$.</p>`,
        dicas: [R`Em esféricas, $${dens}=${rk}$ e $dV=r^2\operatorname{sen}\varphi\,dr\,d\varphi\,d\theta$.`],
        passos: [R`$m=\displaystyle\int_0^{2\pi}\int_0^{\pi}\int_0^{${Rr}}${rk}\cdot r^2\operatorname{sen}\varphi\,dr\,d\varphi\,d\theta$.`, R`$=2\pi\cdot\big[-\cos\varphi\big]_0^\pi\cdot\frac{${Rr}^{${k + 3}}}{${k + 3}}=2\pi\cdot2\cdot\frac{${Rr ** (k + 3)}}{${k + 3}}$.`, R`$m=${piT(...c)}$.`],
        solucao: R`<p>$m=${piT(...c)}$.</p>` };
    },
    cilindro(p) {
      p = p || { v: C.ri(1, 3), R: C.ri(1, 3), h: C.ri(1, 3) };
      const { v, R: Rr, h } = p;
      const V = { 1: [R`z(x^2+y^2)`, R`z\rho^2`, [Rr ** 4 * h * h, 4], R`2\pi\cdot\frac{${Rr}^4}{4}\cdot\frac{${h}^2}{2}`], 2: [R`\sqrt{x^2+y^2}`, R`\rho`, [2 * Rr ** 3 * h, 3], R`2\pi\cdot\frac{${Rr}^3}{3}\cdot${h}`], 3: ['z', 'z', [Rr * Rr * h * h, 2], R`2\pi\cdot\frac{${Rr}^2}{2}\cdot\frac{${h}^2}{2}`] }[v];
      return { titulo: 'Um integral num cilindro', tipo: 'cilíndricas', resposta: piS(...V[2]), _p: p,
        enunciado: R`<p>Calcule $\displaystyle\iiint_C ${V[0]}\,dV$, com $C=\{x^2+y^2\le${Rr * Rr},\ 0\le z\le${h}\}$.</p>`,
        dicas: [R`Em cilíndricas, $C=\{0\le\rho\le${Rr},\ 0\le\theta\le2\pi,\ 0\le z\le${h}\}$ e $dV=\rho\,d\rho\,d\theta\,dz$.`],
        passos: [v === 3 ? R`$dV=\rho\,d\rho\,d\theta\,dz$.` : R`$${V[0]}=${V[1]}$.`, R`$\displaystyle\int_0^{2\pi}\int_0^{${Rr}}\int_0^{${h}}${V[1]}\cdot\rho\,dz\,d\rho\,d\theta=${V[3]}$.`, R`$=${piT(...V[2])}$.`],
        solucao: R`<p>$${piT(...V[2])}$.</p>` };
    },
    elipse(p) {
      p = p || (() => { const a = C.ri(1, 4); let b = C.ri(1, 4); while (b === a) b = C.ri(1, 4); return { v: C.ri(1, 3), a, b }; })();
      const { v, a, b } = p, q = R`\frac{x^2}{${a * a}}+\frac{y^2}{${b * b}}`.replace('\\frac{x^2}{1}', 'x^2').replace('\\frac{y^2}{1}', 'y^2');
      const V = { 1: ['1', '1', piS(a * b), piT(a * b), R`\frac{1}{2}`], 2: [q, 'r^2', piS(a * b, 2), piT(a * b, 2), R`\frac{1}{4}`], 3: [R`e^{-(${q})}`, R`e^{-r^2}`, `${a * b}pi*(1-e^(-1))`, R`${a * b === 1 ? '' : a * b}\pi\big(1-e^{-1}\big)`, R`\frac{1-e^{-1}}{2}`] }[v];
      return { titulo: 'Um integral numa elipse', tipo: 'mudança de variáveis', resposta: V[2], _p: p,
        enunciado: R`<p>Calcule $\displaystyle\iint_E${V[0] === '1' ? '1' : V[0]}\,dx\,dy$, com $E=\{${q}\le1\}$.</p>`,
        dicas: [R`Usa $x=${a === 1 ? '' : a}r\cos\theta$, $y=${b === 1 ? '' : b}r\operatorname{sen}\theta$ (polares «esticadas»).`, R`Calcula o jacobiano desta mudança.`],
        passos: [R`$\frac{\partial(x;y)}{\partial(r;\theta)}=\begin{bmatrix}${a === 1 ? '' : a}\cos\theta&-${a === 1 ? '' : a}r\operatorname{sen}\theta\\${b === 1 ? '' : b}\operatorname{sen}\theta&${b === 1 ? '' : b}r\cos\theta\end{bmatrix}$, $\det=${a * b}r$.`, R`$E$ passa a $\{0\le r\le1,\ 0\le\theta\le2\pi\}$ e $${q}=r^2$.`, R`$\displaystyle\int_0^{2\pi}\int_0^1 ${V[1] === '1' ? '' : V[1]}\cdot${a * b}r\,dr\,d\theta=2\pi\cdot${a * b}\cdot${V[4]}=${V[3]}$.`],
        solucao: R`<p>$${V[3]}$.</p>` };
    },
  };
  const X = (k, p) => Object.assign({ gerar: k }, G[k](p));
  const ESF = (ub, ld, lh) => ({ sis: 'esf', ua: '0', ub, lc: '0', ld, le: '0', lh });
  C.materia({
    id: 'variaveis', ordem: 7.5, num: '7′', grupo: 'Cálculo integral', curto: 'Mudança de variáveis', paginas: 'pp. 42–49',
    titulo: 'Mudança de variáveis em integrais múltiplos',
    resumo: R`O jacobiano e o teorema de mudança de variáveis; coordenadas polares, cilíndricas e esféricas; escolher as coordenadas que tornam os limites simples.`,
    modelos: ['mudanca.polares', 'mudanca.celulas', 'novo.conversao', 'coordenadas.cilindricas', 'coordenadas.esfericas', 'coordenadas.solidos', 'novo2.limites'],
    grupos: [['O jacobiano', ['polares', 'celulas']], ['Coordenadas', ['conversao', 'cilindricas', 'esfericas', 'solidos']], ['Limites', ['limites']]],
    aprender: [
      { cap: 'Definições', tipo: 'def', titulo: 'Mudança de variáveis e jacobiano', modelo: 'polares', ver: 'ambas', estado: { reg: 'disco', R: 1.5, n: 8 },
        texto: R`<p>Uma <b>mudança de variáveis</b> é uma função $g:U\to g(U)$, com $U\subset\mathbb R^n$ aberto, de classe $C^1$ e injetiva, com derivada invertível: $\det Dg(u)\ne0$ (pode falhar num conjunto de volume nulo, como a origem nas polares).</p><p>O número $\det Dg(u)$ é o <b>jacobiano</b> de $g$ em $u$; $|\det Dg(u)|$ diz quanto $g$ estica ou encolhe áreas e volumes perto de $u$.</p><p>Exemplo: polares, $g(r;\theta)=(r\cos\theta;\,r\operatorname{sen}\theta)$, com $\det Dg=r$.</p>` },
      { cap: 'O teorema', tipo: 'teo', titulo: 'Mudança de variáveis', modelo: 'celulas', estado: { s: 'esf', grelha: true },
        texto: R`<p>Seja $g:U\to g(U)$ de classe $C^1$, injetiva, com $\det Dg\ne0$ (salvo num conjunto de volume nulo). Então</p>$$\iiint_{g(U)}f=\iiint_U f(g(u))\,|\det Dg(u)|\,du.$$<p>$|\det Dg|$ corrige o volume: uma caixinha $du$ no domínio vai para uma célula curva de volume $\approx|\det Dg|\,du$.</p>`,
        demo: R`<p>Aproxima-se $g(U)$ pelas imagens das caixinhas de $U$. Cada imagem é quase o paralelepípedo $Dg(u)[\text{caixa}]$, de volume $|\det Dg(u)|\cdot\operatorname{vol}(\text{caixa})$. Somando, obtém-se uma soma de Riemann do lado direito.</p>` },
      { cap: 'Coordenadas', tipo: 'ex', titulo: 'Polares', modelo: 'polares', estado: { reg: 'disco', R: 1.5, n: 8 },
        texto: R`<p>$x=r\cos\theta$, $y=r\operatorname{sen}\theta$, $|\det Dg|=r$:</p>$$\iint_Df\,dx\,dy=\iint f(r\cos\theta;r\operatorname{sen}\theta)\,r\,dr\,d\theta.$$<p>As células junto à origem são mais pequenas: é o fator $r$.</p>` },
      { tipo: 'ex', titulo: 'Cilíndricas e esféricas', modelo: 'conversao', estado: { sis: 'esfericas', f: 'z sqrt(x^2+y^2+z^2)' },
        texto: R`<p>Cilíndricas $(\rho;\theta;z)$: $x=\rho\cos\theta$, $y=\rho\operatorname{sen}\theta$, fator $\rho$.</p><p>Esféricas $(r;\theta;\varphi)$, com $\varphi\in[0;\pi]$ medido a partir do eixo dos $z$: $x=r\operatorname{sen}\varphi\cos\theta$, $y=r\operatorname{sen}\varphi\operatorname{sen}\theta$, $z=r\cos\varphi$, fator $r^2\operatorname{sen}\varphi$.</p><p>Escreve uma função e vê a conversão passo a passo.</p>` },
      { tipo: 'ex', titulo: 'Um sólido em esféricas', modelo: 'limites', estado: Object.assign(ESF('2pi', 'pi/4', '1'), { f: '1', ref: 'x^2+y^2 ≤ z^2 e x^2+y^2+z^2 ≤ 1 e z ≥ 0' }),
        texto: R`<p>O «cone de gelado» $\{x^2+y^2\le z^2,\ x^2+y^2+z^2\le1,\ z\ge0\}$ é $\{0\le r\le1,\ 0\le\varphi\le\frac\pi4\}$:</p>$$\operatorname{vol}=\int_0^{2\pi}\int_0^{\pi/4}\int_0^1r^2\operatorname{sen}\varphi\,dr\,d\varphi\,d\theta=\frac{2\pi}3\Big(1-\frac{\sqrt2}2\Big).$$` },
      { tipo: 'ex', titulo: 'Os sólidos das aulas', modelo: 'solidos', estado: {},
        texto: R`<p>Cilindros, cones, bolas e o cone de gelado: para cada um, escolhe as coordenadas que tornam os limites constantes.</p>` },
    ],
    aquecimento: [].concat((A.mudanca || {}).testa || [], (A.coordenadas || {}).testa || []),
    exercicios: [
      { titulo: 'Volume entre dois parabolóides', tipo: 'cilíndricas', gerar: 'parab', resposta: 'pi', modelo: 'limites', estado: { sis: 'cil', ua: '0', ub: '2pi', lc: '0', ld: '1', le: 'rho^2', lh: '2-rho^2', f: '1', ref: 'x^2+y^2 ≤ z e z ≤ 2-x^2-y^2' },
        enunciado: R`<p>Calcule o volume do sólido limitado por $z=x^2+y^2$ e $z=2-x^2-y^2$.</p>`,
        dicas: [R`As superfícies cortam-se onde $x^2+y^2=1$.`, R`Em cilíndricas: $\rho^2\le z\le2-\rho^2$, $0\le\rho\le1$.`],
        passos: [R`Interseção: $\rho^2=2-\rho^2$, logo $\rho=1$.`, R`$V=\int_0^{2\pi}\int_0^1\int_{\rho^2}^{2-\rho^2}\rho\,dz\,d\rho\,d\theta$.`, R`$=2\pi\int_0^1(2-2\rho^2)\rho\,d\rho=2\pi\big(1-\frac12\big)=\pi$.`],
        solucao: R`<p>$V=\pi$.</p>` },
      { titulo: 'Cone de gelado', tipo: 'esféricas', gerar: 'gelado', resposta: '2pi/3*(1-sqrt(2)/2)', modelo: 'limites', estado: Object.assign(ESF('2pi', 'pi/4', '1'), { f: '1', ref: 'x^2+y^2 ≤ z^2 e x^2+y^2+z^2 ≤ 1 e z ≥ 0' }),
        enunciado: R`<p>Calcule o volume de $V=\{(x;y;z):\ x^2+y^2\le z^2,\ x^2+y^2+z^2\le1,\ z\ge0\}$.</p>`,
        dicas: [R`O cone $x^2+y^2=z^2$ ($z\ge0$) é $\varphi=\frac\pi4$ em esféricas.`],
        passos: [R`$V=\{0\le r\le1,\ 0\le\varphi\le\frac\pi4,\ 0\le\theta\le2\pi\}$.`, R`$\operatorname{vol}=\int_0^{2\pi}\int_0^{\pi/4}\int_0^1r^2\operatorname{sen}\varphi\,dr\,d\varphi\,d\theta=2\pi\cdot\big[-\cos\varphi\big]_0^{\pi/4}\cdot\frac13$.`, R`$=\frac{2\pi}3\big(1-\frac{\sqrt2}2\big)$.`],
        solucao: R`<p>$\frac{2\pi}{3}\big(1-\frac{\sqrt2}{2}\big)$.</p>` },
      X('linear', { m: 1, A: 1, B: 1 }),
      { titulo: 'Um integral em polares', tipo: 'polares', gerar: 'gauss', resposta: 'pi*(1-e^(-1))', modelo: 'polares', estado: { reg: 'disco', R: 1, n: 8 },
        enunciado: R`<p>Calcule $\displaystyle\iint_D e^{-(x^2+y^2)}\,dx\,dy$, com $D=\{(x;y):\ x^2+y^2\le1\}$.</p>`,
        dicas: [R`Em polares, $x^2+y^2=r^2$ e $dx\,dy=r\,dr\,d\theta$.`],
        passos: [R`$\displaystyle\int_0^{2\pi}\int_0^1e^{-r^2}\,r\,dr\,d\theta$.`, R`$\displaystyle\int_0^1e^{-r^2}r\,dr=\Big[-\frac{e^{-r^2}}{2}\Big]_0^1=\frac{1-e^{-1}}{2}$.`, R`$2\pi\cdot\frac{1-e^{-1}}2=\pi\big(1-e^{-1}\big)$.`],
        solucao: R`<p>$\pi\big(1-e^{-1}\big)$.</p>` },
      { titulo: 'Uma coroa circular', tipo: 'polares', gerar: 'coroa', resposta: '2pi*ln(2)',
        enunciado: R`<p>Calcule $\displaystyle\iint_D\frac{dx\,dy}{x^2+y^2}$, com $D=\{(x;y):\ 1\le x^2+y^2\le4\}$.</p>`,
        dicas: [R`Em polares, a coroa é $1\le r\le2$, $0\le\theta\le2\pi$.`],
        passos: [R`$\frac1{x^2+y^2}=\frac1{r^2}$ e $dx\,dy=r\,dr\,d\theta$.`, R`$\displaystyle\int_0^{2\pi}\int_1^2\frac1{r^2}\,r\,dr\,d\theta=2\pi\int_1^2\frac{dr}{r}$.`, R`$=2\pi\ln2$.`],
        solucao: R`<p>$2\pi\ln2$.</p>` },
      X('bola', { k: 1, R: 1 }),
      X('cilindro', { v: 1, R: 1, h: 2 }),
      X('elipse', { v: 1, a: 3, b: 2 }),
    ],
    geradores: Object.assign(G, {
      parab() {
        const a = C.ri(1, 3), b = 2 * a * C.ri(1, 2); /* b/(2a) inteiro */
        const R2 = b / (2 * a), V = C.frac(b * b, 4 * a);
        const ar = a === 1 ? '' : a;
        return { titulo: 'Volume entre dois parabolóides', tipo: 'cilíndricas', _p: { a, b }, resposta: `${b * b}pi/${4 * a}`, modelo: 'limites', estado: { sis: 'cil', ua: '0', ub: '2pi', lc: '0', ld: `sqrt(${R2})`, le: `${a}rho^2`, lh: `${b}-${a}rho^2`, f: '1', ref: `${a}(x^2+y^2) ≤ z e z ≤ ${b}-${a}(x^2+y^2)` },
          enunciado: R`<p>Calcule o volume do sólido limitado por $z=${ar}(x^2+y^2)$ e $z=${b}-${ar}(x^2+y^2)$.</p>`,
          dicas: [R`As superfícies cortam-se onde $\rho^2=${R2}$.`],
          passos: [R`Interseção: $2\cdot${ar || 1}\rho^2=${b}$, logo $\rho^2=${R2}$.`, R`$V=\int_0^{2\pi}\int_0^{\sqrt{${R2}}}(${b}-${2 * a}\rho^2)\rho\,d\rho\,d\theta$.`, R`$=2\pi\Big(\frac{${b}\cdot${R2}}2-\frac{${2 * a}\cdot${R2 * R2}}4\Big)=${V}\pi$.`],
          solucao: R`<p>$V=${V}\pi$.</p>` };
      },
      gelado() {
        const [al, c, ang] = C.escolher([['\\frac\\pi6', '\\frac{\\sqrt3}2', 'pi/6'], ['\\frac\\pi4', '\\frac{\\sqrt2}2', 'pi/4'], ['\\frac\\pi3', '\\frac12', 'pi/3']]), Rr = C.ri(1, 2);
        const t2 = { 'pi/6': '\\tfrac13', 'pi/4': '', 'pi/3': '3' }[ang], t2n = { 'pi/6': '1/3', 'pi/4': '1', 'pi/3': '3' }[ang];
        return { titulo: 'Cone de gelado', tipo: 'esféricas', _p: { ang, Rr }, resposta: `${2 * Rr * Rr * Rr}pi/3*(1-${{ 'pi/6': 'sqrt(3)/2', 'pi/4': 'sqrt(2)/2', 'pi/3': '1/2' }[ang]})`, modelo: 'limites', estado: Object.assign(ESF('2pi', ang, String(Rr)), { f: '1', ref: `x^2+y^2 ≤ ${t2n}z^2 e x^2+y^2+z^2 ≤ ${Rr * Rr} e z ≥ 0` }),
          enunciado: R`<p>Calcule o volume de $V=\{x^2+y^2\le ${t2}z^2,\ x^2+y^2+z^2\le${Rr * Rr},\ z\ge0\}$.</p>`,
          dicas: [R`O cone é $\varphi=${al}$ em esféricas.`],
          passos: [R`$V=\{0\le r\le${Rr},\ 0\le\varphi\le${al}\}$.`, R`$\operatorname{vol}=2\pi\cdot(1-\cos${al})\cdot\frac{${Rr}^3}{3}$.`, R`$=\frac{${2 * Rr * Rr * Rr}\pi}3\Big(1-${c}\Big)$.`],
          solucao: R`<p>$\frac{${2 * Rr * Rr * Rr}\pi}{3}\big(1-${c}\big)$.</p>` };
      },
      gauss() {
        const Rr = C.ri(1, 2), R2 = Rr * Rr;
        return { titulo: 'Um integral em polares', tipo: 'polares', _p: { Rr }, resposta: `pi*(1-e^(-${R2}))`, modelo: 'polares', estado: { reg: 'disco', R: Rr, n: 8 },
          enunciado: R`<p>Calcule $\displaystyle\iint_D e^{-(x^2+y^2)}\,dx\,dy$, com $D=\{(x;y):\ x^2+y^2\le${R2}\}$.</p>`,
          dicas: [R`Em polares, $x^2+y^2=r^2$ e $dx\,dy=r\,dr\,d\theta$.`],
          passos: [R`$\displaystyle\int_0^{2\pi}\int_0^{${Rr}}e^{-r^2}\,r\,dr\,d\theta$.`, R`$\displaystyle\int_0^{${Rr}}e^{-r^2}r\,dr=\Big[-\frac{e^{-r^2}}{2}\Big]_0^{${Rr}}=\frac{1-e^{-${R2}}}{2}$.`, R`$2\pi\cdot\frac{1-e^{-${R2}}}2=\pi\big(1-e^{-${R2}}\big)$.`],
          solucao: R`<p>$\pi\big(1-e^{-${R2}}\big)$.</p>` };
      },
      coroa() {
        const k = C.ri(2, 4);
        return { titulo: 'Uma coroa circular', tipo: 'polares', _p: { k }, resposta: `2pi*ln(${k})`,
          enunciado: R`<p>Calcule $\displaystyle\iint_D\frac{dx\,dy}{x^2+y^2}$, com $D=\{(x;y):\ 1\le x^2+y^2\le${k * k}\}$.</p>`,
          dicas: [R`Em polares, a coroa é $1\le r\le${k}$, $0\le\theta\le2\pi$.`],
          passos: [R`$\frac1{x^2+y^2}=\frac1{r^2}$ e $dx\,dy=r\,dr\,d\theta$.`, R`$\displaystyle\int_0^{2\pi}\int_1^{${k}}\frac1{r^2}\,r\,dr\,d\theta=2\pi\int_1^{${k}}\frac{dr}{r}$.`, R`$=2\pi\ln${k}$.`],
          solucao: R`<p>$2\pi\ln${k}$.</p>` };
      },
    }),
  });
})();
