/* Programa · 7. Integrais múltiplos e aplicações. */
(function () {
  const R = String.raw, C = window.CDI, A = C.antigos;
  const fr = (p, q = 1) => { const m = (a, b) => (b ? m(b, a % b) : Math.abs(a)), d = m(p, q) * (q < 0 ? -1 : 1); p /= d; q /= d; return q === 1 ? String(p) : `${p}/${q}`; };
  const G = {
    tetra3(p) {
      p = p || { k: C.ri(1, 3) };
      const { k } = p, V = C.frac(k ** 3, 6), den = R`\operatorname{sen}\varphi\cos\theta+\operatorname{sen}\varphi\operatorname{sen}\theta+\cos\varphi`;
      return { titulo: 'O tetraedro em três coordenadas', tipo: 'limites de integração', resposta: fr(k ** 3, 6), modelo: 'limites', _p: p,
        estado: { sis: 'esf', ua: '0', ub: 'pi/2', lc: '0', ld: 'pi/2', le: '0', lh: `${k}/(sen(phi)cos(theta)+sen(phi)sen(theta)+cos(phi))`, f: '1', ref: `x ≥ 0 e y ≥ 0 e z ≥ 0 e x+y+z ≤ ${k}` },
        enunciado: R`<p>Seja $T=\{x,y,z\ge0,\ x+y+z\le${k}\}$. Escreva $\operatorname{vol}(T)$ como integral triplo em coordenadas cartesianas e em esféricas, e calcule-o.</p>`,
        dicas: [R`Cartesianas: $0\le x\le${k}$, $0\le y\le${k}-x$, $0\le z\le${k}-x-y$.`, R`Esféricas: substitui no plano $x+y+z=${k}$ e resolve em ordem a $r$.`],
        passos: [R`Cartesianas: $\int_0^{${k}}\int_0^{${k}-x}\int_0^{${k}-x-y}dz\,dy\,dx=\int_0^{${k}}\frac{(${k}-x)^2}2dx=\frac{${k ** 3}}{6}$.`, R`O primeiro octante é $0\le\theta\le\frac\pi2$, $0\le\varphi\le\frac\pi2$.`, R`$x+y+z=${k}$ fica $r(${den})=${k}$.`, R`Em esféricas fica $$\int_0^{\pi/2}\!\!\int_0^{\pi/2}\!\!\int_0^{R(\varphi;\theta)}r^2\operatorname{sen}\varphi\,dr\,d\varphi\,d\theta,$$ com $R(\varphi;\theta)=\dfrac{${k}}{${den}}$ (difícil à mão; dá o mesmo $${V}$).`],
        solucao: R`<p>$\operatorname{vol}(T)=${V}$. Em esféricas, $0\le r\le\frac{${k}}{${den}}$, $\theta,\varphi\in[0;\frac\pi2]$.</p>` };
    },
    cmassa(p) {
      p = p || { v: C.ri(1, 3), R: C.ri(1, 4) };
      const { v, R: Rr } = p, c = Rr % 3 ? R`\frac{${4 * Rr}}{3\pi}` : R`\frac{${(4 * Rr) / 3}}{\pi}`, cs = Rr % 3 ? `${4 * Rr}/(3pi)` : `${(4 * Rr) / 3}/pi`;
      const V = {
        1: [R`x^2+y^2\le${Rr * Rr},\ y\ge0`, `(0;${cs})`, R`(0;${c})`, R`\int_0^\pi\int_0^{${Rr}}`, R`\bar x=0`, 'y', R`\operatorname{sen}\theta`, '2', R`\frac{\pi\cdot${Rr * Rr}}2`],
        2: [R`x^2+y^2\le${Rr * Rr},\ x\ge0`, `(${cs};0)`, R`(${c};0)`, R`\int_{-\pi/2}^{\pi/2}\int_0^{${Rr}}`, R`\bar y=0`, 'x', R`\cos\theta`, '2', R`\frac{\pi\cdot${Rr * Rr}}2`],
        3: [R`x^2+y^2\le${Rr * Rr},\ x\ge0,\ y\ge0`, `(${cs};${cs})`, R`(${c};${c})`, R`\int_0^{\pi/2}\int_0^{${Rr}}`, R`\bar x=\bar y`, 'y', R`\operatorname{sen}\theta`, '1', R`\frac{\pi\cdot${Rr * Rr}}4`],
      }[v];
      return { titulo: 'Centro de massa de uma placa', tipo: 'aplicações', resposta: V[1], _p: p,
        enunciado: R`<p>Determine o centro de massa de $D=\{${V[0]}\}$ com densidade constante.</p>`,
        dicas: [R`Usa a simetria de $D$.`, R`Em polares: $\iint_D${V[5]}\,dA=${V[3]}${V[5] === 'y' ? R`r\operatorname{sen}\theta` : R`r\cos\theta`}\cdot r\,dr\,d\theta$.`],
        passos: [R`Área $=${V[8]}$; por simetria, $${V[4]}$.`, R`$\iint_D${V[5]}\,dA=${V[3]}r^2${V[6]}\,dr\,d\theta=${V[7]}\cdot\frac{${Rr ** 3}}3$.`, R`$\bar ${V[5]}=\frac{${V[7]}\cdot${Rr ** 3}/3}{${V[8]}}=${c}$.`],
        solucao: R`<p>Centro de massa: $${V[2]}$.</p>` };
    },
    facil(p) {
      p = p || { a: C.ri(1, 2), b: C.ri(1, 2) };
      const { a, b } = p, ab = a * b, bb = b === 1 ? '' : b;
      return { titulo: 'A ordem que facilita', tipo: 'Fubini', resposta: `(e^${ab}-1)/${b}-${a}`, _p: p,
        enunciado: R`<p>Calcule $\displaystyle\iint_{[0;${a}]\times[0;${b}]}x\,e^{xy}\,dx\,dy$. Qual das duas ordens de integração dá menos trabalho?</p>`,
        dicas: [R`Integrar primeiro em $x$ obriga a primitivar por partes; integrar primeiro em $y$ não.`],
        passos: [R`Por Fubini, a ordem não muda o valor. Primeiro em $y$: $\displaystyle\int_0^{${b}}x\,e^{xy}\,dy=\big[e^{xy}\big]_{y=0}^{y=${b}}=e^{${bb}x}-1$.`, R`$\displaystyle\int_0^{${a}}\big(e^{${bb}x}-1\big)dx=${b === 1 ? R`e^{${a}}-1` : R`\frac{e^{${ab}}-1}{${b}}`}-${a}$.`],
        solucao: R`<p>$${b === 1 ? R`e^{${a}}-1-${a}` : R`\frac{e^{${ab}}-1}{${b}}-${a}`}$; integrar primeiro em $y$.</p>` };
    },
    media(p) {
      p = p || { v: C.ri(1, 4), a: C.ri(1, 4) };
      const { v, a } = p;
      /* [f em TeX, ∫_0^x f dy em TeX, ∬ = num/den · a^pot, média] */
      const F = { 1: ['x+y', R`x^2+\frac{x^2}2=\frac32x^2`, [1, 2, 3]], 2: ['xy', R`x\cdot\frac{x^2}2=\frac{x^3}2`, [1, 8, 4]], 3: ['x^2+y^2', R`x^3+\frac{x^3}3=\frac43x^3`, [1, 3, 4]], 4: ['y', R`\frac{x^2}2`, [1, 6, 3]] }[v];
      const [n, d, k] = F[2], I = [n * a ** k, d], M = [I[0] * 2, I[1] * a * a];
      return { titulo: 'Valor médio num triângulo', tipo: 'Fubini', resposta: fr(...M), _p: p,
        enunciado: R`<p>Calcule o valor médio de $f(x;y)=${F[0]}$ no triângulo $T=\{(x;y):\ 0\le y\le x\le${a}\}$, isto é, $\frac{1}{\operatorname{área}(T)}\iint_Tf$.</p>`,
        dicas: [R`Para $x$ fixo em $[0;${a}]$, $y$ vai de $0$ a $x$.`],
        passos: [R`$\operatorname{área}(T)=${C.frac(a * a, 2)}$.`, R`$\displaystyle\int_0^x(${F[0]})\,dy=${F[1]}$.`, R`$\displaystyle\iint_Tf=\int_0^{${a}}(\dots)\,dx=${C.frac(...I)}$.`, R`Média $=${C.frac(...I)}\cdot\frac{2}{${a * a}}=${C.frac(...M)}$.`],
        solucao: R`<p>Valor médio $=${C.frac(...M)}$.</p>` };
    },
    encaixe(p) {
      p = p || { p: C.ri(0, 2), q: C.ri(0, 2), r: C.ri(0, 2), a: C.ri(1, 2) };
      const { p: e1, q: e2, r: e3, a } = p, d1 = e3 + 1, d2 = e2 + e3 + 2, d3 = e1 + e2 + e3 + 3, num = a ** d3, den = d1 * d2 * d3;
      const pw = (v, k) => (k === 0 ? '' : k === 1 ? v : `${v}^{${k}}`), f = pw('x', e1) + pw('y', e2) + pw('z', e3) || '1';
      return { titulo: 'Um integral triplo encaixado', tipo: 'integral triplo', resposta: fr(num, den), _p: p,
        enunciado: R`<p>Calcule $\displaystyle\iiint_E ${f}\,dV$, com $E=\{(x;y;z):\ 0\le z\le y\le x\le${a}\}$.</p>`,
        dicas: [R`Escreve $E$ com $z$ por dentro: $0\le x\le${a}$, $0\le y\le x$, $0\le z\le y$.`],
        passos: [R`$\displaystyle\int_0^y ${pw('z', e3) || '1'}\,dz=${d1 === 1 ? 'y' : R`\frac{y^{${d1}}}{${d1}}`}$.`, R`$\displaystyle\int_0^x \frac{y^{${e2 + d1}}}{${d1}}\,dy=\frac{x^{${d2}}}{${d1 * d2}}$.`, R`$\displaystyle\int_0^{${a}}\frac{x^{${e1 + d2}}}{${d1 * d2}}\,dx=\frac{${a}^{${d3}}}{${den}}=${C.frac(num, den)}$.`],
        solucao: R`<p>$${C.frac(num, den)}$.</p>` };
    },
  };
  const X = (k, p) => Object.assign({ gerar: k }, G[k](p));
    C.materia({
    id: 'integrais', ordem: 7, grupo: 'Cálculo integral', curto: 'Integrais múltiplos', paginas: 'pp. 35–41',
    titulo: 'Integrais múltiplos e aplicações',
    resumo: R`Somas de Riemann, Fubini, regiões elementares, trocar a ordem, integrais triplos, volumes, massas e centros de massa. A mudança de variáveis está na matéria seguinte.`,
    modelos: ['integrais.volume', 'integrais.duplo', 'integrais.triplo', 'novo2.limites'],
    grupos: [['Integrais duplos', ['volume', 'duplo']], ['Integrais triplos', ['triplo', 'limites']]],
    aprender: [
      { cap: 'Integrais duplos', tipo: 'def', titulo: 'Integral duplo: somas de Riemann', modelo: 'volume', estado: { f: '2-x^2-y^2', riem: true, fatia: false, n: 8 },
        texto: R`<p>Divide-se o retângulo $R=[a;b]\times[c;d]$ em retângulos $R_{ij}$ e escolhe-se um ponto $p_{ij}$ em cada um. A <b>soma de Riemann</b> é $\sum f(p_{ij})\,|R_{ij}|$: a soma dos volumes dos prismas.</p><p>$f$ é <b>integrável</b> se estas somas têm um limite quando as divisões ficam finas; esse limite é $\iint_R f$. Funções contínuas são integráveis. Numa região $D$ limitada, integra-se $f\cdot\mathbb 1_D$ num retângulo que contenha $D$.</p>`,
        experimenta: R`aumenta $n$ e compara a soma com o integral.` },
      { tipo: 'teo', titulo: 'Teorema de Fubini', modelo: 'volume', estado: { f: '2-x^2-y^2', riem: false, fatia: true },
        texto: R`<p>Se $f$ é contínua em $R=[a;b]\times[c;d]$,</p>$$\iint_R f=\int_a^b\Big(\int_c^d f(x;y)\,dy\Big)dx=\int_c^d\Big(\int_a^b f(x;y)\,dx\Big)dy.$$<p>O integral de dentro é a área de um corte; integrar as áreas dos cortes dá o volume.</p>` },
      { tipo: 'def', titulo: 'Regiões elementares', modelo: 'duplo', estado: { r: 'aula', o: 'yx', acum: true },
        texto: R`<p>Tipo I: $D=\{a\le x\le b,\ c(x)\le y\le d(x)\}$, e então $\iint_D f=\int_a^b\int_{c(x)}^{d(x)}f\,dy\,dx$.</p><p>Tipo II: $D=\{c\le y\le d,\ a(y)\le x\le b(y)\}$, com $\int_c^d\int_{a(y)}^{b(y)}f\,dx\,dy$.</p><p>Os limites de dentro podem depender da variável de fora; os de fora são números.</p>` },
      { tipo: 'met', titulo: 'Trocar a ordem de integração', modelo: 'duplo', estado: { r: 'entre', o: 'xy', acum: true },
        texto: R`<p>1. Desenha $D$ a partir dos limites que tens. 2. Lê-a na outra direção: para cada $y$ fixo, de onde a onde vai $x$? 3. Se a fronteira «da esquerda» ou «da direita» muda de fórmula, parte o integral em vários.</p>`,
        experimenta: R`troca entre $dy\,dx$ e $dx\,dy$ e vê os cortes mudarem de direção.` },
      { cap: 'Integrais triplos', tipo: 'def', titulo: 'Integral triplo', modelo: 'triplo', estado: { s: 'tetra', z: 0.4 },
        texto: R`<p>O mesmo em $\mathbb R^3$: $\iiint_V f$, com Fubini a permitir as $3!=6$ ordens. $\iiint_V1=\operatorname{vol}(V)$.</p><p>Cortes com $z$ fixo: $\iiint_Vf=\int_{z_0}^{z_1}\Big(\iint_{V_z}f\,dx\,dy\Big)dz$, onde $V_z$ é a secção à altura $z$.</p>` },
      { tipo: 'met', titulo: 'Descrever um sólido pelos limites', modelo: 'limites', estado: { sis: 'cart', ua: '0', ub: '1', lc: '0', ld: '1-x', le: '0', lh: '1-x-y', f: '1', ref: 'x ≥ 0 e y ≥ 0 e z ≥ 0 e x+y+z ≤ 1' },
        texto: R`<p>Escreve tu os limites. A app desenha o sólido que eles descrevem e compara-o com o sólido de referência (escrito com desigualdades): se coincidirem, os limites estão certos.</p><p>Aqui: o tetraedro $x,y,z\ge0$, $x+y+z\le1$, com volume $\frac16$.</p>`,
        experimenta: R`muda o limite de cima de $z$ para $1-x$ e vê as cruzes vermelhas.` },
      { cap: 'Aplicações', tipo: 'def', titulo: 'Massa, centro de massa e inércia', modelo: 'limites', estado: { sis: 'cil', ua: '0', ub: '2pi', lc: '0', ld: '1', le: 'rho^2', lh: '1', f: 'x^2+y^2', ref: '' },
        texto: R`<p>Com densidade $\rho(x)$: massa $M=\iiint_V\rho$; centro de massa $\bar x_i=\frac1M\iiint_Vx_i\,\rho$; momento de inércia em relação ao eixo dos $z$: $I_z=\iiint_V(x^2+y^2)\rho$.</p><p>Na integranda da app escreve $(x^2+y^2)$ vezes a densidade para obter $I_z$.</p>` },
    ],
    aquecimento: [].concat((A.integrais || {}).testa || []),
    exercicios: [
      { titulo: 'Trocar a ordem de integração', tipo: 'Fubini', gerar: 'ordem', resposta: '1/6', modelo: 'duplo', estado: { r: 'entre', o: 'xy' },
        enunciado: R`<p>Inverta a ordem de integração em $\displaystyle\int_0^1\int_{x^2}^{x}f(x;y)\,dy\,dx$ e calcule a área da região.</p>`,
        dicas: [R`A região é $\{0\le x\le1,\ x^2\le y\le x\}$. Desenha-a.`, R`Para $y$ fixo em $[0;1]$, $x$ vai da reta $x=y$ até à parábola $x=\sqrt y$.`],
        passos: [R`$D=\{0\le x\le1,\ x^2\le y\le x\}$: entre a parábola e a reta.`, R`Para $y\in[0;1]$: $y\le x\le\sqrt y$.`, R`$\displaystyle\int_0^1\int_{y}^{\sqrt y}f\,dx\,dy$.`, R`Área $=\int_0^1(x-x^2)\,dx=\frac12-\frac13=\frac16$.`],
        solucao: R`<p>$\int_0^1\int_y^{\sqrt y}f\,dx\,dy$; área $\frac16$.</p>` },
      X('tetra3', { k: 1 }),
      X('cmassa', { v: 1, R: 3 }),
      { titulo: 'Um integral duplo entre duas curvas', tipo: 'Fubini', gerar: 'entre', resposta: '1/24',
        enunciado: R`<p>Calcule $\displaystyle\iint_D xy\,dx\,dy$, com $D=\{(x;y):\ 0\le x\le1,\ x^2\le y\le x\}$.</p>`,
        dicas: [R`Para $x$ fixo em $[0;1]$, $y$ vai de $x^2$ até $x$.`],
        passos: [R`$\displaystyle\iint_D xy=\int_0^1 x\Big(\int_{x^2}^{x}y\,dy\Big)dx$.`, R`$\displaystyle\int_{x^2}^{x}y\,dy=\frac{x^2-x^4}{2}$.`, R`$\displaystyle\int_0^1\frac{x^3-x^5}{2}\,dx=\frac12\Big(\frac14-\frac16\Big)=\frac1{24}$.`],
        solucao: R`<p>$\frac1{24}$.</p>` },
      { titulo: 'Volume de um tetraedro', tipo: 'integral triplo', gerar: 'tetra', resposta: '1', modelo: 'limites', estado: { sis: 'cart', ordem: '012', ua: '0', ub: '1', lc: '0', ld: '1', le: '0', lh: '1', f: '1', ref: 'x ≥ 0 e y ≥ 0 e z ≥ 0 e x+y/2+z/3 ≤ 1' },
        enunciado: R`<p>Calcule o volume de $T=\{(x;y;z):\ x,y,z\ge0,\ x+\frac y2+\frac z3\le1\}$.</p>`,
        dicas: [R`O plano corta os eixos em $(1;0;0)$, $(0;2;0)$ e $(0;0;3)$.`, R`Para $x$ e $y$ fixos, $z$ vai de $0$ até $3\big(1-x-\frac y2\big)$.`],
        passos: [R`$0\le x\le1$, $0\le y\le2(1-x)$, $0\le z\le3\big(1-x-\frac y2\big)$.`, R`$\displaystyle\int_0^{2(1-x)}3\Big(1-x-\frac y2\Big)dy=3(1-x)^2$.`, R`$\displaystyle\int_0^1 3(1-x)^2\,dx=1$. Em geral, o tetraedro de arestas $a,b,c$ nos eixos tem volume $\frac{abc}6$.`],
        solucao: R`<p>$\operatorname{vol}(T)=1$.</p>` },
      X('facil', { a: 1, b: 1 }),
      X('media', { v: 1, a: 2 }),
      X('encaixe', { p: 1, q: 1, r: 1, a: 1 }),
    ],
    geradores: Object.assign(G, {
      ordem() {
        const n = C.ri(2, 4), raiz = n === 2 ? '\\sqrt y' : '\\sqrt[' + n + ']{y}';
        return { titulo: 'Trocar a ordem de integração', tipo: 'Fubini', _p: { n }, resposta: `${n - 1}/${2 * (n + 1)}`, modelo: 'duplo', estado: { r: 'entre', o: 'xy' },
          enunciado: R`<p>Inverta a ordem de integração em $\displaystyle\int_0^1\int_{x^{${n}}}^{x}f(x;y)\,dy\,dx$ e calcule a área da região.</p>`,
          dicas: [R`Para $y$ fixo em $[0;1]$, $x$ vai da reta $x=y$ até $x=${raiz}$.`],
          passos: [R`$D=\{0\le x\le1,\ x^{${n}}\le y\le x\}$.`, R`Para $y\in[0;1]$: $y\le x\le${raiz}$.`, R`$\displaystyle\int_0^1\int_{y}^{${raiz}}f\,dx\,dy$.`, R`Área $=\int_0^1(x-x^{${n}})\,dx=\frac12-\frac1{${n + 1}}=${C.frac(n - 1, 2 * (n + 1))}$.`],
          solucao: R`<p>$\int_0^1\int_y^{${raiz}}f\,dx\,dy$; área $${C.frac(n - 1, 2 * (n + 1))}$.</p>` };
      },
      entre() {
        const p = C.ri(2, 4), q = 2 * p, r = C.frac(p - 1, 8 * (p + 1));
        return { titulo: 'Um integral duplo entre duas curvas', tipo: 'Fubini', _p: { p }, resposta: `${p - 1}/${8 * (p + 1)}`,
          enunciado: R`<p>Calcule $\displaystyle\iint_D xy\,dx\,dy$, com $D=\{(x;y):\ 0\le x\le1,\ x^{${p}}\le y\le x\}$.</p>`,
          dicas: [R`Para $x$ fixo em $[0;1]$, $y$ vai de $x^{${p}}$ até $x$.`],
          passos: [R`$\displaystyle\iint_D xy=\int_0^1 x\Big(\int_{x^{${p}}}^{x}y\,dy\Big)dx$.`, R`$\displaystyle\int_{x^{${p}}}^{x}y\,dy=\frac{x^2-x^{${q}}}{2}$.`, R`$\displaystyle\int_0^1\frac{x^3-x^{${q + 1}}}{2}\,dx=\frac12\Big(\frac14-\frac1{${q + 2}}\Big)=${r}$.`],
          solucao: R`<p>$${r}$.</p>` };
      },
      tetra() {
        const [a, b, c] = [C.ri(1, 3), C.ri(1, 3), C.ri(1, 3)];
        const t = (k, v) => (k === 1 ? v : `\\frac{${v}}{${k}}`), tt = (k, v) => (k === 1 ? v : `${v}/${k}`);
        const plano = `${t(a, 'x')}+${t(b, 'y')}+${t(c, 'z')}`, V = C.frac(a * b * c, 6);
        return { titulo: 'Volume de um tetraedro', tipo: 'integral triplo', _p: { a, b, c }, resposta: `${a * b * c}/6`, modelo: 'limites', estado: { sis: 'cart', ordem: '012', ua: '0', ub: '1', lc: '0', ld: '1', le: '0', lh: '1', f: '1', ref: `x ≥ 0 e y ≥ 0 e z ≥ 0 e ${tt(a, 'x')}+${tt(b, 'y')}+${tt(c, 'z')} ≤ 1` },
          enunciado: R`<p>Calcule o volume de $T=\{(x;y;z):\ x,y,z\ge0,\ ${plano}\le1\}$.</p>`,
          dicas: [R`O plano corta os eixos em $(${a};0;0)$, $(0;${b};0)$ e $(0;0;${c})$.`, R`Para $x$ e $y$ fixos, $z$ vai de $0$ até $${c === 1 ? '' : c}\big(1-${t(a, 'x')}-${t(b, 'y')}\big)$.`],
          passos: [R`$0\le x\le${a}$, $0\le y\le${b === 1 ? '' : b}\big(1-${t(a, 'x')}\big)$, $0\le z\le${c === 1 ? '' : c}\big(1-${t(a, 'x')}-${t(b, 'y')}\big)$.`, R`O integral em $y$ dá $\frac{${b * c}}{2}\big(1-${t(a, 'x')}\big)^2$.`, R`$\displaystyle\int_0^{${a}}\frac{${b * c}}{2}\Big(1-${t(a, 'x')}\Big)^2dx=\frac{${b * c}}{2}\cdot\frac{${a}}{3}=${V}$.`],
          solucao: R`<p>$\operatorname{vol}(T)=${V}$.</p>` };
      },
    }),
  });
})();
