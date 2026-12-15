/* Programa · 7′. Mudança de variáveis em integrais múltiplos (separada dos integrais a pedido do Francisco). */
(function () {
  const R = String.raw, C = window.CDI, A = C.antigos;
  const fr = (p, q = 1) => { const m = (a, b) => (b ? m(b, a % b) : Math.abs(a)), d = m(p, q) * (q < 0 ? -1 : 1); p /= d; q /= d; return q === 1 ? String(p) : `${p}/${q}`; };
  /* c·π com c = p/q, em TeX e em texto */
  const piT = C.piT;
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
        enunciado: R`<p>Calcule $\displaystyle\iint_E${V[0] === '1' ? '' : V[0] + '\\,'}dx\,dy$, com $E=\{${q}\le1\}$.</p>`,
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
    resumo: R`Porque se mudam as variáveis, de onde vêm os fatores $r$, $\rho$ e $r^2\operatorname{sen}\varphi$ (o jacobiano), polares, cilíndricas, esféricas e mudanças lineares, e como montar os limites de um sólido.`,
    modelos: ['mudanca.polares', 'mudanca.celulas', 'novo.conversao', 'coordenadas.cilindricas', 'coordenadas.esfericas', 'coordenadas.solidos', 'novo2.limites'],
    grupos: [['O jacobiano', ['polares', 'celulas']], ['Coordenadas', ['conversao', 'cilindricas', 'esfericas', 'solidos']], ['Limites', ['limites']]],
    aprender: [
      /* ---------- Porquê ---------- */
      { cap: 'Porquê mudar', tipo: 'obs', titulo: 'Regiões redondas, limites feios', modelo: 'polares', ver: 'ambas', estado: { reg: 'disco', R: 1, n: 8, c: [0.7, 1.2] },
        texto: R`<p>Para integrar no disco $x^2+y^2\le1$ com $x$ e $y$, os limites ficam</p>$$\int_{-1}^{1}\int_{-\sqrt{1-x^2}}^{\sqrt{1-x^2}}f(x;y)\,dy\,dx,$$<p>com raízes nos limites e primitivas difíceis. O problema é que o disco não é feito de retas horizontais e verticais. É feito de <b>círculos</b> (pontos à mesma distância da origem) e de <b>raios</b> (pontos com o mesmo ângulo).</p><p>A ideia da mudança de variáveis é descrever a região com coordenadas que acompanham a sua forma. Em <b>polares</b>, o mesmo disco é $0\le r\le1$, $0\le\theta\le2\pi$: um <b>retângulo</b>. Os limites passam a ser números.</p><p>À esquerda está esse retângulo, no plano $(r;\theta)$; à direita, o disco que ele dá no plano $(x;y)$. Cada quadradinho da esquerda vira uma «fatia de pizza» curva à direita.</p>`,
        experimenta: R`arrasta a célula roxa no retângulo da esquerda e vê para onde vai no disco. Sobe $n$ para ver células mais pequenas.` },
      { tipo: 'def', titulo: 'Polares: distância e ângulo', modelo: 'conversao', estado: { sis: 'polares', f: 'x^2+y^2', q1: 0.9, q2: 0.8 },
        texto: R`<p>Um ponto do plano fica determinado por duas coisas:</p><ul><li>$r\ge0$, a <b>distância à origem</b>;</li><li>$\theta$, o <b>ângulo</b> que o segmento da origem ao ponto faz com o semieixo positivo dos $x$, medido no sentido contrário ao dos ponteiros do relógio.</li></ul>$$x=r\cos\theta,\qquad y=r\operatorname{sen}\theta,\qquad x^2+y^2=r^2.$$<p>Para mudar uma região para polares, traduz-se cada condição:</p><ul><li>disco $x^2+y^2\le R^2$: $\ 0\le r\le R$, $0\le\theta\le2\pi$;</li><li>coroa $1\le x^2+y^2\le4$: $\ 1\le r\le2$;</li><li>semiplano $y\ge0$: $\ 0\le\theta\le\pi$;</li><li>1.º quadrante $x\ge0,\ y\ge0$: $\ 0\le\theta\le\frac\pi2$;</li><li>$0\le y\le x$: $\ 0\le\theta\le\frac\pi4$ (a reta $y=x$ é $\theta=\frac\pi4$).</li></ul>`,
        experimenta: R`mexe em $r$ e em $\theta$ e vê o ponto andar. Escreve outra função na caixa e vê-a escrita em polares.` },
      { tipo: 'obs', titulo: 'Porque aparece o $r$: a área de uma célula', modelo: 'polares', ver: 'ambas', estado: { reg: 'disco', R: 1.5, n: 6, c: [1.3, 0.6] },
        texto: R`<p>Ao mudar para polares, $dx\,dy$ <b>não</b> passa a $dr\,d\theta$. Uma célula com o raio entre $r$ e $r+\Delta r$ e o ângulo entre $\theta$ e $\theta+\Delta\theta$ é quase um retângulo de lados</p><ul><li>$\Delta r$, na direção do raio;</li><li>$r\,\Delta\theta$, ao longo do arco (um arco de raio $r$ e ângulo $\Delta\theta$ tem comprimento $r\,\Delta\theta$).</li></ul><p>A área da célula é então $\approx r\,\Delta r\,\Delta\theta$, e por isso</p>$$dx\,dy\;\longrightarrow\;r\,dr\,d\theta.$$<p>As células longe da origem são grandes; junto à origem quase desaparecem. O $r$ dá a cada uma o seu tamanho verdadeiro.</p><p><b>Confirmação:</b> a área do disco de raio $R$ é $\int_0^{2\pi}\!\int_0^Rr\,dr\,d\theta=2\pi\cdot\frac{R^2}2=\pi R^2$. Sem o $r$ daria $2\pi R$, que é o perímetro, não a área.</p>`,
        experimenta: R`leva a célula para longe e para perto da origem. Em «A célula», o rácio entre a área da imagem e a do retângulo é sempre $r$.` },
      /* ---------- Em polares ---------- */
      { cap: 'Integrar em polares', tipo: 'met', titulo: 'A receita em quatro passos', modelo: 'polares', ver: 'ambas', estado: { reg: 'disco', R: 1, n: 8 },
        texto: R`<p>Exemplo: $\displaystyle\iint_De^{-(x^2+y^2)}\,dx\,dy$, com $D$ o disco $x^2+y^2\le1$.</p><ol><li><b>Descrever a região</b> nas variáveis novas: $D=\{0\le r\le1,\ 0\le\theta\le2\pi\}$.</li><li><b>Trocar a função:</b> $e^{-(x^2+y^2)}=e^{-r^2}$.</li><li><b>Trocar $dx\,dy$ por $r\,dr\,d\theta$.</b></li><li><b>Calcular:</b></li></ol>$$\int_0^{2\pi}\!\int_0^1e^{-r^2}\,r\,dr\,d\theta=2\pi\Big[-\tfrac12e^{-r^2}\Big]_0^1=\pi\big(1-e^{-1}\big).$$<p>Repara: o $r$ que veio de $dx\,dy$ é exatamente o que faltava para $e^{-r^2}$ ter primitiva. Em $x$ e $y$, este integral nem se faz com primitivas.</p>` },
      { tipo: 'ex', titulo: 'Regiões que não são discos inteiros', modelo: 'polares', ver: 'ambas', estado: { reg: 'anel', n: 8 },
        texto: R`<ul><li><b>Coroa</b> $1\le x^2+y^2\le4$: $1\le r\le2$, $0\le\theta\le2\pi$. Área: $\int_0^{2\pi}\!\int_1^2r\,dr\,d\theta=2\pi\cdot\frac{4-1}2=3\pi$.</li><li><b>Meio disco</b> $x^2+y^2\le4,\ y\ge0$: $0\le r\le2$, $0\le\theta\le\pi$.</li><li><b>Setor</b> $x^2+y^2\le1,\ 0\le y\le x$: $0\le r\le1$, $0\le\theta\le\frac\pi4$.</li><li><b>Círculo fora da origem</b> $(x-1)^2+y^2\le1$: desenvolvendo, $x^2+y^2\le2x$, ou seja $r^2\le2r\cos\theta$, $r\le2\cos\theta$, com $-\frac\pi2\le\theta\le\frac\pi2$. O $r$ deixa de ter limites constantes.</li></ul><p>No último caso é muitas vezes mais simples <b>transladar primeiro</b> ($u=x-1$, $v=y$, que não muda áreas) e só depois usar polares à volta do novo centro.</p>`,
        experimenta: R`escolhe a região «Anel» e depois a região deslocada: nesta, primeiro translada-se e só depois se usam polares.` },
      /* ---------- O jacobiano ---------- */
      { cap: 'A regra geral', tipo: 'def', titulo: 'O jacobiano: quanto a mudança estica', modelo: 'polares', ver: 'ambas', estado: { reg: 'elipse', a: 2, b: 1, n: 6 },
        texto: R`<p>Uma mudança de variáveis é uma função $g$ que leva as coordenadas novas às antigas, $(x;y)=g(u;v)$. Perto de cada ponto, $g$ é quase linear (é a derivada $Dg$), e uma transformação linear leva um retângulo num paralelogramo de área igual à do retângulo vezes $|\det Dg|$.</p><p>Ao número $\det Dg(u;v)$ chama-se <b>jacobiano</b>. Em módulo, é o fator pelo qual as áreas (os volumes, em $\mathbb R^3$) ficam multiplicadas perto de $(u;v)$:</p>$$dx\,dy=|\det Dg(u;v)|\,du\,dv.$$<p><b>Polares:</b> $Dg(r;\theta)=\begin{bmatrix}\cos\theta&-r\operatorname{sen}\theta\\\operatorname{sen}\theta&r\cos\theta\end{bmatrix}$ e $\det Dg=r\cos^2\theta+r\operatorname{sen}^2\theta=r$: o mesmo $r$ da conta com os arcos.</p><p><b>Elipse</b> $\frac{x^2}{a^2}+\frac{y^2}{b^2}\le1$: com $x=ar\cos\theta$, $y=br\operatorname{sen}\theta$, a elipse é $0\le r\le1$ e $\det Dg=abr$. A área é $\int_0^{2\pi}\!\int_0^1abr\,dr\,d\theta=\pi ab$.</p>`,
        experimenta: R`mexe em $a$ e $b$: o rácio em «A célula» passa a ser $abr$.` },
      { tipo: 'teo', titulo: 'Teorema de mudança de variáveis', modelo: 'polares', ver: 'ambas', estado: { reg: 'disco', R: 1.5, n: 14 },
        texto: R`<p>Seja $g:U\to g(U)$ de classe $C^1$, injetiva e com $\det Dg\ne0$ (pode falhar num conjunto de área ou volume nulo, como a origem em polares). Então</p>$$\iint_{g(U)}f(x;y)\,dx\,dy=\iint_Uf\big(g(u;v)\big)\,\big|\det Dg(u;v)\big|\,du\,dv,$$<p>e o mesmo com integrais triplos.</p><p>O lado direito é a receita: <b>(1)</b> $U$ é a região descrita nas variáveis novas; <b>(2)</b> $f(g(u;v))$ é a função escrita nas variáveis novas; <b>(3)</b> $|\det Dg|$ corrige as áreas. Esquecer o (3) é o erro mais comum.</p><p>O módulo conta: $\det Dg$ pode ser negativo (quando a mudança troca a orientação), mas uma área nunca é.</p><p>É a versão em várias variáveis da substituição de CDI I, $\int f(x)\,dx=\int f(g(t))\,|g'(t)|\,dt$.</p>`,
        demo: R`<p>Divide-se $U$ em caixinhas. A imagem de cada caixinha é quase o paralelogramo $Dg(u)[\text{caixa}]$, de área $|\det Dg(u)|\cdot\operatorname{área}(\text{caixa})$. Somando $f$ vezes estas áreas obtém-se uma soma de Riemann do lado direito, que aproxima o lado esquerdo; no limite, são iguais.</p>` },
      { tipo: 'met', titulo: 'Mudanças lineares: regiões com retas paralelas', modelo: 'polares', ver: 'ambas', estado: { reg: 'linear', n: 6, c: [1.1, 0.5] },
        texto: R`<p>Quando a região é limitada por retas paralelas duas a duas, por exemplo $D=\{0\le x+y\le2,\ 0\le x-y\le1\}$, as variáveis certas são as próprias expressões: $u=x+y$, $v=x-y$. Assim $D$ passa a ser o retângulo $[0;2]\times[0;1]$.</p><p>Aqui é mais fácil derivar $(u;v)$ em ordem a $(x;y)$ do que o contrário:</p>$$\frac{\partial(u;v)}{\partial(x;y)}=\begin{bmatrix}1&1\\1&-1\end{bmatrix},\qquad\det=-2.$$<p>O teorema precisa do jacobiano no outro sentido, que é o <b>inverso</b>: $\det\frac{\partial(x;y)}{\partial(u;v)}=\frac1{-2}$. Em módulo:</p>$$dx\,dy=\tfrac12\,du\,dv.$$<p>(Também se pode resolver $x=\frac{u+v}2$, $y=\frac{u-v}2$ e derivar: dá o mesmo.) A área de $D$ é $\int_0^1\!\int_0^2\frac12\,du\,dv=1$.</p>`,
        experimenta: R`arrasta a célula: todas têm a mesma área, metade da do retângulo de onde vêm.` },
      /* ---------- Cilíndricas ---------- */
      { cap: 'Cilíndricas', tipo: 'def', titulo: 'Cilíndricas: polares com altura', modelo: 'cilindricas', estado: { rho: 0.7, th: 120, z: 0.4 },
        texto: R`<p>Em $\mathbb R^3$, as <b>cilíndricas</b> $(\rho;\theta;z)$ são polares no plano $xy$, e o $z$ fica igual:</p>$$x=\rho\cos\theta,\qquad y=\rho\operatorname{sen}\theta,\qquad z=z,\qquad x^2+y^2=\rho^2.$$<p>$\rho$ é a distância ao <b>eixo dos $z$</b> (não à origem). O fator é o das polares, porque a célula é uma «fatia de pizza» com altura $dz$:</p>$$dV=\rho\,d\rho\,d\theta\,dz.$$<p><b>Quando usar:</b> quando aparece $x^2+y^2$ e o $z$ fica à parte. Cilindros $x^2+y^2=R^2$ ficam $\rho=R$; parabolóides $z=x^2+y^2$ ficam $z=\rho^2$; cones $z=\sqrt{x^2+y^2}$ ficam $z=\rho$.</p>`,
        experimenta: R`mexe em $\rho$, $\theta$ e $z$: com $\rho$ fixo o ponto anda num cilindro, com $\theta$ fixo num semiplano, com $z$ fixo num plano.` },
      { tipo: 'met', titulo: 'Volume de um sólido: a sombra e a altura', modelo: 'limites', estado: { sis: 'cil', ua: '0', ub: '2pi', lc: '0', ld: '1', le: 'rho^2', lh: '2-rho^2', f: '1', ref: 'x^2+y^2 ≤ z e z ≤ 2-x^2-y^2' },
        texto: R`<p>A pergunta típica: o volume do sólido entre $z=x^2+y^2$ e $z=2-x^2-y^2$.</p><ol><li><b>Traduzir as superfícies:</b> $z=\rho^2$ (em baixo) e $z=2-\rho^2$ (em cima).</li><li><b>Onde se cortam:</b> $\rho^2=2-\rho^2$, logo $\rho=1$. A <b>sombra</b> do sólido no plano $xy$ é o disco $\rho\le1$: $0\le\rho\le1$, $0\le\theta\le2\pi$.</li><li><b>Por cima de cada ponto da sombra</b>, $z$ vai da superfície de baixo à de cima: $\rho^2\le z\le2-\rho^2$.</li><li><b>Montar e calcular</b>, sem esquecer o $\rho$:</li></ol>$$V=\int_0^{2\pi}\!\int_0^1\!\int_{\rho^2}^{2-\rho^2}\rho\,dz\,d\rho\,d\theta=2\pi\int_0^1(2\rho-2\rho^3)\,d\rho=2\pi\Big(1-\frac12\Big)=\pi.$$`,
        experimenta: R`muda os limites nas caixas e vê o sólido mudar. «Mostrar os limites da app» confirma se estão certos.` },
      { tipo: 'ex', titulo: 'Com um parâmetro: «seja $a>0$»', modelo: 'limites', estado: { sis: 'cil', ua: '0', ub: '2pi', lc: '0', ld: '1', le: '0', lh: 'rho^2', f: '1', ref: 'x^2+y^2 ≤ 1 e 0 ≤ z e z ≤ x^2+y^2' },
        texto: R`<p>Nos testes aparece muitas vezes um parâmetro: «Seja $a>0$. Calcule o volume do sólido dentro do cilindro $x^2+y^2\le a^2$, acima de $z=0$ e abaixo de $z=x^2+y^2$.»</p><p>O $a$ é só um número fixo: trata-se como qualquer constante.</p><ol><li>Sombra: o disco $\rho\le a$, ou seja $0\le\rho\le a$, $0\le\theta\le2\pi$.</li><li>Altura: $0\le z\le\rho^2$.</li></ol>$$V=\int_0^{2\pi}\!\int_0^a\!\int_0^{\rho^2}\rho\,dz\,d\rho\,d\theta=2\pi\int_0^a\rho^3\,d\rho=2\pi\cdot\frac{a^4}4=\frac{\pi a^4}2.$$<p>O desenho mostra $a=1$, com volume $\frac\pi2$. No Laboratório livre podes colar o conjunto tal como está no enunciado: a app cria uma barra para $a$.</p>` },
      /* ---------- Esféricas ---------- */
      { cap: 'Esféricas', tipo: 'def', titulo: 'Esféricas: uma distância e dois ângulos', modelo: 'esfericas', estado: { r: 0.8, ph: 50, th: 120 },
        texto: R`<p>As <b>esféricas</b> $(r;\theta;\varphi)$ descrevem um ponto por</p><ul><li>$r\ge0$: a distância à <b>origem</b>;</li><li>$\theta\in[0;2\pi]$: o mesmo ângulo das polares, à volta do eixo dos $z$;</li><li>$\varphi\in[0;\pi]$: o ângulo com o <b>semieixo positivo dos $z$</b>. $\varphi=0$ é o polo norte, $\varphi=\frac\pi2$ é o plano $xy$, $\varphi=\pi$ é o polo sul.</li></ul>$$x=r\operatorname{sen}\varphi\cos\theta,\qquad y=r\operatorname{sen}\varphi\operatorname{sen}\theta,\qquad z=r\cos\varphi,\qquad x^2+y^2+z^2=r^2.$$<p>Para decorar: $r\operatorname{sen}\varphi$ é a distância ao eixo dos $z$ (o $\rho$ das cilíndricas); depois são polares com esse $\rho$, e $z=r\cos\varphi$.</p><p>Atenção: $\varphi$ só vai até $\pi$ (de polo a polo). Quem dá a volta toda é $\theta$.</p>`,
        experimenta: R`leva $\varphi$ de $0°$ a $180°$: o ponto desce do polo norte ao polo sul. Depois roda $\theta$.` },
      { tipo: 'obs', titulo: R`O fator $r^2\operatorname{sen}\varphi$`, modelo: 'celulas', ver: 'ambas', estado: { s: 'esf', grelha: true, a: 0.75, b: 0.1, c: 0.35 },
        texto: R`<p>Uma célula esférica tem três lados quase retos:</p><ul><li>$\Delta r$, ao longo do raio;</li><li>$r\,\Delta\varphi$, ao longo de um meridiano (arco de raio $r$);</li><li>$r\operatorname{sen}\varphi\,\Delta\theta$, ao longo de um paralelo (arco de raio $r\operatorname{sen}\varphi$, a distância ao eixo).</li></ul><p>Multiplicando os três:</p>$$dV=r^2\operatorname{sen}\varphi\,dr\,d\varphi\,d\theta.$$<p>Junto aos polos ($\operatorname{sen}\varphi\approx0$) as células são finas; no equador são largas.</p><p><b>Confirmação:</b> $\int_0^{2\pi}\!\int_0^\pi\!\int_0^Rr^2\operatorname{sen}\varphi\,dr\,d\varphi\,d\theta=2\pi\cdot2\cdot\frac{R^3}3=\frac43\pi R^3$, o volume da bola.</p>`,
        experimenta: R`com a barra de $\varphi$, leva a célula do polo ao equador e vê-a alargar.` },
      { tipo: 'met', titulo: 'O que fica simples em esféricas', modelo: 'conversao', estado: { sis: 'esfericas', f: 'z sqrt(x^2+y^2+z^2)' },
        texto: R`<ul><li><b>Esfera</b> $x^2+y^2+z^2=R^2$: $r=R$. <b>Bola</b>: $0\le r\le R$.</li><li><b>Semiesfera</b> $z=\sqrt{a^2-x^2-y^2}$: $r=a$ com $0\le\varphi\le\frac\pi2$.</li><li><b>Cone</b> $z=\sqrt{x^2+y^2}$: em cada ponto, a altura é igual à distância ao eixo, logo o ângulo com o eixo é $45°$: $\varphi=\frac\pi4$. Em geral, $z=k\sqrt{x^2+y^2}$ ($k>0$) é $\operatorname{tg}\varphi=\frac1k$; por exemplo $z=\sqrt3\sqrt{x^2+y^2}$ é $\varphi=\frac\pi6$.</li><li><b>Semiespaço</b> $z\ge0$: $0\le\varphi\le\frac\pi2$.</li><li><b>Plano</b> $z=c>0$: $r\cos\varphi=c$, ou seja $r=\frac c{\cos\varphi}$. Dá para usar, mas planos horizontais costumam ficar mais simples em cilíndricas.</li></ul>`,
        experimenta: R`escreve na caixa funções com $x^2+y^2+z^2$ e com $\sqrt{x^2+y^2}$ e vê como ficam em esféricas.` },
      { tipo: 'ex', titulo: 'O cone de gelado', modelo: 'limites', estado: Object.assign(ESF('2pi', 'pi/4', '1'), { f: '1', ref: 'x^2+y^2 ≤ z^2 e x^2+y^2+z^2 ≤ 1 e z ≥ 0' }),
        texto: R`<p>$V=\{x^2+y^2\le z^2,\ x^2+y^2+z^2\le1,\ z\ge0\}$.</p><ol><li>$x^2+y^2+z^2\le1$: $\ 0\le r\le1$.</li><li>$x^2+y^2\le z^2$ com $z\ge0$: os pontos dentro do cone $z=\sqrt{x^2+y^2}$, que é $\varphi=\frac\pi4$. «Dentro» é mais perto do eixo: $0\le\varphi\le\frac\pi4$.</li><li>Nada limita o ângulo à volta do eixo: $0\le\theta\le2\pi$.</li></ol>$$\operatorname{vol}=\int_0^{2\pi}\!\int_0^{\pi/4}\!\int_0^1r^2\operatorname{sen}\varphi\,dr\,d\varphi\,d\theta=2\pi\cdot\Big[-\cos\varphi\Big]_0^{\pi/4}\cdot\frac13=\frac{2\pi}3\Big(1-\frac{\sqrt2}2\Big).$$<p>Com limites todos constantes, o integral triplo é o produto de três integrais simples.</p>` },
      /* ---------- Escolher e não errar ---------- */
      { cap: 'Escolher e não errar', tipo: 'met', titulo: 'Que coordenadas escolher?', modelo: 'solidos', estado: {},
        texto: R`<ul><li>No plano, com discos, coroas, setores ou $x^2+y^2$: <b>polares</b>.</li><li>Elipses: <b>polares esticadas</b>, $x=ar\cos\theta$, $y=br\operatorname{sen}\theta$, fator $abr$.</li><li>Retas paralelas duas a duas ($x+y$, $x-y$, …): uma <b>mudança linear</b>.</li><li>Em $\mathbb R^3$, com $x^2+y^2$ e o $z$ à parte (cilindros, parabolóides, planos $z=c$): <b>cilíndricas</b>.</li><li>Com $x^2+y^2+z^2$ (esferas, bolas) e cones com vértice na origem: <b>esféricas</b>.</li></ul><p>Regra prática: escolhe as coordenadas em que <b>mais fronteiras</b> ficam na forma «variável = constante». Quando há uma esfera e um parabolóide ou um plano horizontal, as cilíndricas costumam ganhar (a esfera dá $z=\pm\sqrt{R^2-\rho^2}$).</p>`,
        experimenta: R`escolhe cada sólido e roda o corte: em cada fronteira, vê qual das coordenadas fica constante.` },
      { tipo: 'contra', titulo: 'Os erros que custam pontos', modelo: 'polares', ver: 'ambas', estado: { reg: 'disco', R: 1.5, n: 8 },
        texto: R`<ul><li><b>Esquecer o fator</b> ($r$, $\rho$ ou $r^2\operatorname{sen}\varphi$). Teste rápido: calcula a área ou o volume com $f=1$ e vê se dá o que já sabes ($\pi R^2$, $\frac43\pi R^3$).</li><li><b>$\varphi$ até $2\pi$.</b> Em esféricas, $\varphi\in[0;\pi]$; quem vai até $2\pi$ é $\theta$. Com $\varphi$ até $2\pi$, $\int_0^{2\pi}\operatorname{sen}\varphi\,d\varphi=0$ e o volume dá $0$.</li><li><b>Confundir $r$ com $\rho$.</b> $r$ (esféricas) é a distância à origem; $\rho$ (cilíndricas) é a distância ao eixo dos $z$; $\rho=r\operatorname{sen}\varphi$.</li><li><b>Jacobiano ao contrário.</b> Com $u=x+y$, $v=x-y$, o determinante de $\frac{\partial(u;v)}{\partial(x;y)}$ é $-2$, mas $dx\,dy=\frac12\,du\,dv$: é o inverso, e em módulo.</li><li><b>Ângulos das regiões.</b> O semiplano $y\ge0$ é $0\le\theta\le\pi$; o semiplano $x\ge0$ é $-\frac\pi2\le\theta\le\frac\pi2$.</li></ul>` },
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
