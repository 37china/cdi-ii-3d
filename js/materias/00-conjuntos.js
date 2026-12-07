/* Ferramentas · Conjuntos em ℝ, ℝ² e ℝ³: escrever, ver, classificar, operar e integrar. */
(function () {
  const R = String.raw, C = window.CDI;
  const fr = (p, q = 1) => { const m = (a, b) => (b ? m(b, a % b) : Math.abs(a)), d = m(p, q) * (q < 0 ? -1 : 1); p /= d; q /= d; return q === 1 ? String(p) : `${p}/${q}`; };
  const sq = (n) => (Number.isInteger(Math.sqrt(n)) ? String(Math.sqrt(n)) : R`\sqrt{${n}}`);
  const G = {
    classif(p) {
      p = p || { r1: C.ri(1, 2), d: C.ri(1, 2), s1: C.ri(0, 1), s2: C.ri(0, 1), lado: C.ri(0, 3) };
      const { r1, d, s1, s2, lado } = p, r2 = r1 + d, a = r1 * r1, b = r2 * r2;
      const L = [['x>0', 'x > 0', 'x', 'y', 'direita'], ['x\\ge0', 'x ≥ 0', 'x', 'y', 'direita'], ['y>0', 'y > 0', 'y', 'x', 'de cima'], ['y\\ge0', 'y ≥ 0', 'y', 'x', 'de cima']][lado];
      const est1 = lado % 2 === 0, i1 = s1 ? '<' : '\\le', i2 = s2 ? '<' : '\\le';
      const aberto = s1 && s2 && est1, fechado = !s1 && !s2 && !est1;
      const exA = s1 ? null : `(${lado < 2 ? r1 + ';0' : '0;' + r1})`, exF = s2 ? `(${lado < 2 ? r2 + ';0' : '0;' + r2})` : s1 ? `(${lado < 2 ? r1 + ';0' : '0;' + r1})` : est1 ? `(${lado < 2 ? '0;' + C.frac(r1 + r2, 2) : C.frac(r1 + r2, 2) + ';0'})` : null;
      return { titulo: 'Classificar um conjunto', tipo: 'topologia', modelo: 'topologia', estado: { A: `${a} ${s1 ? '<' : '≤'} x^2+y^2 ${s2 ? '<' : '≤'} ${b}, ${L[1]}` }, _p: p,
        enunciado: R`<p>Seja $A=\{(x;y):\ ${a}${i1} x^2+y^2${i2} ${b},\ ${L[0]}\}$. Desenhe $A$, indique a fronteira e diga, justificando, se é aberto, fechado, limitado, compacto e conexo por arcos.</p>`,
        dicas: [R`Há quatro pedaços de fronteira: dois arcos e dois segmentos do eixo dos $${L[3]}$.`, R`Para «aberto», procura um ponto de $A$ na fronteira; para «fechado», um ponto da fronteira fora de $A$.`],
        passos: [R`$A$ é a metade ${L[4]} da coroa entre os raios $${r1}$ e $${r2}$${s1 && s2 && est1 ? ', sem nenhum bordo' : ''}.`, R`$\partial A$: os arcos de raio $${r1}$ e $${r2}$ com $${L[0].replace('>', '\\ge')}$ e os segmentos $\{${L[2]}=0,\ ${r1}\le|${L[3]}|\le${r2}\}$.`,
          aberto ? R`É aberto: as três desigualdades são estritas com funções contínuas, e nenhum ponto da fronteira está em $A$.` : R`Não é aberto: ${exA ? R`$${exA}\in A$ é fronteiro` : !s2 ? R`$(${lado < 2 ? r2 + ';0' : '0;' + r2})\in A$ é fronteiro` : R`os pontos de $A$ com $${L[2]}=0$ são fronteiros`}.`,
          fechado ? R`É fechado: só desigualdades $\le$, $\ge$ com funções contínuas (contém a fronteira toda).` : R`Não é fechado: $${exF}\in\partial A\setminus A$.`,
          R`Limitado ($A\subset B_{${r2 + 1}}(0)$); ${fechado ? 'fechado e limitado, logo compacto' : 'não compacto (não é fechado)'}; conexo por arcos (dois pontos ligam-se por um arco de circunferência e um segmento radial dentro de $A$).`],
        solucao: R`<p>${aberto ? 'Aberto, não fechado' : fechado ? 'Fechado, não aberto' : 'Nem aberto nem fechado'}; limitado; ${fechado ? 'compacto' : 'não compacto'}; conexo por arcos.</p>` };
    },
    cone(p) {
      p = p || { c: C.ri(1, 3) };
      const { c } = p, R2 = 2 * c * c;
      return { titulo: 'Descrever um sólido', tipo: 'descrever conjuntos', resposta: String(c), modelo: 'desafio', estado: { alvo: `sqrt(x^2+y^2) ≤ z, x^2+y^2+z^2 ≤ ${R2}`, nomeAlvo: 'cone com tampa esférica', resp: '' }, _p: p,
        enunciado: R`<p>Descreva com desigualdades o sólido limitado inferiormente pelo cone $z=\sqrt{x^2+y^2}$ e superiormente pela esfera $x^2+y^2+z^2=${R2}$. A que altura $z$ se cortam as duas superfícies?</p>`,
        dicas: [R`Um ponto está acima do cone se $z\ge\sqrt{x^2+y^2}$.`, R`Na interseção, $x^2+y^2=z^2$.`],
        passos: [R`Acima do cone: $z\ge\sqrt{x^2+y^2}$ (o que já obriga $z\ge0$).`, R`Dentro da esfera: $x^2+y^2+z^2\le${R2}$.`, R`$V=\{\sqrt{x^2+y^2}\le z,\ x^2+y^2+z^2\le${R2}\}$. Na interseção, $2z^2=${R2}$, logo $z=${c}$, na circunferência $x^2+y^2=${c * c}$.`],
        solucao: R`<p>$\{(x;y;z):\ \sqrt{x^2+y^2}\le z,\ x^2+y^2+z^2\le${R2}\}$; cortam-se a $z=${c}$.</p>` };
    },
    lente(p) {
      const L = [[1, 1], [2, 2], [5, 4], [5, 2], [10, 2], [4, 2], [10, 6]];
      p = p || { i: C.ri(0, L.length - 1) };
      const [r2, d] = L[p.i], x0 = d / 2, y2 = r2 - x0 * x0, xT = C.frac(d, 2), yT = Number.isInteger(Math.sqrt(y2)) ? String(Math.sqrt(y2)) : y2 === 0.75 ? R`\frac{\sqrt3}2` : sq(y2);
      const yS = Number.isInteger(Math.sqrt(y2)) ? String(Math.sqrt(y2)) : y2 === 0.75 ? 'sqrt(3)/2' : `sqrt(${y2})`, xS = fr(d, 2);
      const Bt = R`(${C.menos('x', d)})^2+y^2<${r2}`;
      return { titulo: 'União e interseção', tipo: 'operações', resposta: `(${xS};${yS});(${xS};-${yS})`, modelo: 'operacoes', estado: { A: `x^2+y^2 ≤ ${r2}`, B: `(x-${d})^2+y^2 < ${r2}`, op: 'inter' }, _p: p,
        enunciado: R`<p>Sejam $A=\{x^2+y^2\le${r2}\}$ e $B=\{${Bt}\}$. Descreva $A\cap B$ e $A\setminus B$, e diga se cada um é aberto ou fechado. Na caixa, escreva os pontos onde as duas circunferências se cortam.</p>`,
        dicas: [R`Subtrai as equações das duas circunferências: os $x^2$ e $y^2$ desaparecem.`],
        passos: [R`$x^2+y^2=${r2}$ e $(${C.menos('x', d)})^2+y^2=${r2}$ dão $${2 * d}x=${d * d}$, logo $x=${xT}$ e $y=\pm${yT}$.`, R`$A\cap B$ é a «lente» entre as duas circunferências: o arco de $A$ está incluído, o de $B$ não; nem aberto nem fechado.`, R`$A\setminus B=\{x^2+y^2\le${r2},\ ${Bt.replace('<', '\\ge')}\}$: só desigualdades $\le$ e $\ge$ com funções contínuas, logo é fechado.`],
        solucao: R`<p>Cortam-se em $(${xT};\pm${yT})$. $A\cap B$ nem aberto nem fechado; $A\setminus B$ fechado.</p>` };
    },
    sector(p) {
      const L = [[0, 2, 'pi/2', R`x\ge0,\ y\ge0`, R`\frac\pi2`], [0, 4, 'pi', R`y\ge0`, '\\pi'], [2, 4, 'pi', R`x\le0,\ y\ge0`, R`\frac\pi2`], [0, 1, 'pi/4', R`0\le y\le x`, R`\frac\pi4`], [1, 2, 'pi/2', R`0\le x\le y`, R`\frac\pi4`], [-2, 2, 'pi/2', R`x\ge0`, '\\pi']];
      p = p || { i: C.ri(0, L.length - 1), r1: C.ri(0, 2), d: C.ri(1, 2) };
      const [a4, b4, , cart, bT] = L[p.i], r1 = p.r1, r2 = r1 + p.d, ang = (k) => (k === 0 ? '0' : k === 4 ? 'pi' : k === 2 ? 'pi/2' : k === -2 ? '-pi/2' : k === 1 ? 'pi/4' : ''), angT = (k) => ({ 0: '0', 4: '\\pi', 2: '\\frac\\pi2', '-2': '-\\frac\\pi2', 1: '\\frac\\pi4' }[k]);
      const A = [(b4 - a4) * (r2 * r2 - r1 * r1), 8], aT = C.piT(...A);
      return { titulo: 'Um conjunto em polares', tipo: 'coordenadas', resposta: `${fr(...A)}*pi`, modelo: 'desenhar', estado: { A: `${r1} ≤ r ≤ ${r2}, ${ang(a4)} ≤ θ ≤ ${ang(b4)}` }, _p: p,
        enunciado: R`<p>Desenhe $\{${r1}\le r\le${r2},\ ${angT(a4)}\le\theta\le${angT(b4)}\}$ (em polares), escreva-o em coordenadas cartesianas e calcule a sua área.</p>`,
        dicas: [R`$r^2=x^2+y^2$; o intervalo de $\theta$ diz em que quadrantes (ou entre que retas) estão os pontos.`],
        passos: [R`É ${r1 ? 'um bocado de coroa' : 'um setor de disco'}: $\{${r1 ? r1 * r1 + '\\le ' : ''}x^2+y^2\le${r2 * r2},\ ${cart}\}$.`, R`Área $=\int_{${angT(a4)}}^{${angT(b4)}}\int_{${r1}}^{${r2}}r\,dr\,d\theta=${bT}\cdot\frac{${r2 * r2}-${r1 * r1}}{2}=${aT}$.`],
        solucao: R`<p>$\{${r1 ? r1 * r1 + '\\le ' : ''}x^2+y^2\le${r2 * r2},\ ${cart}\}$; área $${aT}$.</p>` };
    },
    limsol(p) {
      p = p || { a: C.ri(1, 3), h: C.ri(1, 4) };
      const { a, h } = p, aa = a === 1 ? '' : a, V = [h * h, 2 * a];
      return { titulo: 'Limites de um sólido', tipo: 'descrever conjuntos', resposta: `${fr(...V)}*pi`, modelo: 'integrar', estado: { sis: 'cil', ua: '0', ub: '2pi', lc: '0', ld: `sqrt(${fr(h, a)})`, le: `${a}rho^2`, lh: String(h), f: '1', ref: `${a}(x^2+y^2) ≤ z e z ≤ ${h}` }, _p: p,
        enunciado: R`<p>Seja $V=\{${aa}(x^2+y^2)\le z\le${h}\}$. Escreva $V$ em coordenadas cilíndricas, com limites para $\theta$, $\rho$ e $z$, e calcule o volume.</p>`,
        dicas: [R`Para $(\rho;\theta)$ fixos, $z$ vai de $${aa}\rho^2$ a $${h}$; isso só é possível se $${aa}\rho^2\le${h}$.`],
        passos: [R`$V=\{0\le\theta\le2\pi,\ 0\le\rho\le\sqrt{${C.frac(h, a)}},\ ${aa}\rho^2\le z\le${h}\}$.`, R`$\operatorname{vol}=\int_0^{2\pi}\int_0^{\sqrt{${C.frac(h, a)}}}(${h}-${aa}\rho^2)\rho\,d\rho\,d\theta=2\pi\Big(\frac{${h}}{2}\cdot${C.frac(h, a)}-\frac{${a}}{4}\cdot${C.frac(h * h, a * a)}\Big)$.`, R`$=${C.piT(...V)}$.`],
        solucao: R`<p>$\operatorname{vol}(V)=${C.piT(...V)}$.</p>` };
    },
    sombraxz(p) {
      p = p || { k: C.ri(1, 3), o: C.ri(0, 1) };
      const { k, o } = p, h = k * k, u = o ? 'y' : 'x', pl = o ? 'yz' : 'xz', A = [4 * k ** 3, 3];
      return { titulo: 'A sombra noutro plano', tipo: 'sombra', resposta: fr(...A), modelo: 'desenhar', estado: { A: `x^2+y^2 ≤ z ≤ ${h}`, v2: 'sombra' }, _p: p,
        enunciado: R`<p>Seja $V=\{x^2+y^2\le z\le${h}\}$. Determine a sombra (projeção) de $V$ no plano $${pl}$ e a sua área.</p>`,
        dicas: [R`$(${o ? 'y' : 'x'};z)$ está na sombra se existe $${o ? 'x' : 'y'}$ com $x^2+y^2\le z\le${h}$. Qual é a melhor escolha de $${o ? 'x' : 'y'}$?`],
        passos: [R`Escolhendo $${o ? 'x' : 'y'}=0$ (o que torna $x^2+y^2$ o menor possível): a sombra é $\{${u}^2\le z\le${h}\}$.`, R`Área $=\displaystyle\int_{-${k}}^{${k}}(${h}-${u}^2)\,d${u}=2\Big(${h * k}-\frac{${k ** 3}}{3}\Big)=${C.frac(...A)}$.`],
        solucao: R`<p>$\{${u}^2\le z\le${h}\}$, área $${C.frac(...A)}$.</p>` };
    },
    parareta(p) {
      p = p || { m: C.ri(1, 3), n: C.ri(1, 3) };
      const { m, n } = p, s = n - m, c = m * n, A = [(m + n) ** 3, 6], reta = C.soma([[s, 'x'], [c, '']]);
      return { titulo: 'Entre uma parábola e uma reta', tipo: 'operações', resposta: fr(...A), modelo: 'operacoes', estado: { A: 'y ≥ x^2', B: `y ≤ ${reta}`.replace('≤ -', '≤ -'), op: 'inter' }, _p: p,
        enunciado: R`<p>Sejam $A=\{y\ge x^2\}$ e $B=\{y\le ${reta}\}$. Descreva $A\cap B$ como região entre duas curvas e calcule a sua área.</p>`,
        dicas: [R`A reta e a parábola cortam-se onde $x^2=${reta}$.`],
        passos: [R`$${C.soma([[1, 'x^2'], [-s, 'x'], [-c, '']])}=0$ dá $x=-${m}$ ou $x=${n}$.`, R`$A\cap B=\{-${m}\le x\le${n},\ x^2\le y\le ${reta}\}$.`, R`Área $=\displaystyle\int_{-${m}}^{${n}}(${reta}-x^2)\,dx=\frac{(${n}+${m})^3}{6}=${C.frac(...A)}$.`],
        solucao: R`<p>$\{-${m}\le x\le${n},\ x^2\le y\le ${reta}\}$; área $${C.frac(...A)}$.</p>` };
    },
  };
  const X = (k, p) => Object.assign({ gerar: k }, G[k](p));
  C.materia({
    id: 'conjuntos', ordem: 0, grupo: 'Ferramentas', icone: '∪', curto: 'Conjuntos',
    titulo: 'Conjuntos em ℝ, ℝ² e ℝ³',
    resumo: R`Escreves um conjunto como no caderno e a app desenha-o: fronteira incluída ou não, cortes, sombra, interior, fecho, operações, limites de integração e desafios.`,
    modelos: ['conj.desenhar', 'conj.topologia', 'conj.operacoes', { de: 'novo2.limites', id: 'integrar', nome: 'Integrar: limites de um sólido' }, 'conj.desafio'],
    grupos: [['Ver', ['desenhar', 'operacoes']], ['Topologia', ['topologia']], ['Integrais', ['integrar']], ['Treinar', ['desafio']]],
    aprender: [
      { cap: 'Escrever', tipo: 'def', titulo: 'Um conjunto descrito por condições', modelo: 'desenhar', estado: { A: '{(x;y): x^2+y^2 ≤ 1, y > 0}' },
        texto: R`<p>$A=\{(x;y)\in\mathbb R^2:\ x^2+y^2\le1,\ y>0\}$ é o conjunto dos pontos que satisfazem <b>todas</b> as condições. A vírgula é «e»; também podes usar «ou» e «não».</p><p>Cada condição dá um pedaço da fronteira, com a sua cor: linha cheia se esse pedaço pertence ao conjunto ($\le$, $\ge$, $=$), tracejada se não pertence ($<$, $>$).</p>` },
      { tipo: 'obs', titulo: 'Notação aceite', modelo: 'desenhar', estado: { A: '[0;1]×]0;2[' },
        texto: R`<p>Podes escrever: desigualdades encadeadas ($0\le z\le1-x-y$), intervalos e produtos ($[0;1]\times\,]0;2[$), bolas ($B_1(0)$, $B((1;2);3)$), «$x\in[0;1]$», e as coordenadas $r$, $\rho$, $\theta$, $\varphi$ (polares, cilíndricas, esféricas).</p><p>A dimensão vem das variáveis: só $x$ dá um conjunto de $\mathbb R$; com $y$, de $\mathbb R^2$; com $z$ ou $\varphi$, de $\mathbb R^3$.</p>` },
      { cap: 'Ver em ℝ³', tipo: 'met', titulo: 'Cortes e sombra', modelo: 'desenhar', estado: { A: 'x^2+y^2 ≤ z^2, x^2+y^2+z^2 ≤ 1, z ≥ 0', v2: 'corte', zc: 0.5 },
        texto: R`<p>Em $\mathbb R^3$, cada desigualdade é uma superfície. Duas vistas ajudam a perceber o sólido:</p><ul><li>o <b>corte</b> $z=c$: o que fica do sólido a uma altura fixa;</li><li>a <b>sombra</b> no plano $xy$: a região $D$ por onde andam $x$ e $y$ num integral $\iint_D\int_{z_0}^{z_1}$.</li></ul><p>As curvas brancas são onde duas superfícies se cortam: é daí que saem os limites de integração.</p>`,
        experimenta: R`muda a vista 2D para «sombra» e mexe em $c$.` },
      { cap: 'Topologia', tipo: 'met', titulo: 'Interior, fronteira e fecho com uma bola', modelo: 'topologia', estado: { A: '0 < x^2+y^2 ≤ 1, y ≥ 0', p: [0.6, 0.02], eps: 0.2 },
        texto: R`<p>Arrasta o ponto $P$: se a bola $B_\varepsilon(P)$ cabe em $A$, $P$ é interior; se fica toda fora, exterior; se tem pontos dos dois lados para todo o $\varepsilon$, $P$ é fronteiro.</p>` },
      { tipo: 'obs', titulo: 'O que a app garante e o que estima', modelo: 'topologia', estado: { A: 'x^2+y^2 < 1 ou x^2+y^2 = 4', ver: 'fecho' },
        texto: R`<p>Se só há desigualdades $\le$, $\ge$ e igualdades com funções contínuas em todo o lado, o conjunto é <b>fechado</b> (um teorema). Se só há $<$, $>$, $\ne$, é <b>aberto</b>. A app diz «a fórmula garante».</p><p>Nos outros casos, olha para a fronteira numa grelha e diz «numericamente»: pode falhar em pontos isolados ou em detalhes mais finos do que a grelha.</p>` },
      { cap: 'Integrais', tipo: 'met', titulo: 'Dos conjuntos aos limites de integração', modelo: 'integrar', estado: { sis: 'cil', ua: '0', ub: '2pi', lc: '0', ld: '1', le: 'rho^2', lh: '1', f: '1', ref: 'x^2+y^2 ≤ z e z ≤ 1' },
        texto: R`<p>Escreve tu os limites; a app desenha o sólido que eles descrevem e compara-o com o conjunto de referência. Só depois de tentares podes pedir os limites da app.</p>` },
    ],
    aquecimento: [
      { p: R`$A=\{x^2+y^2<1\}\cup\{(1;0)\}$ é:`, op: [R`aberto`, R`fechado`, R`nem aberto nem fechado`, R`aberto e fechado`], certa: 2, porque: R`$(1;0)\in A$ não é interior (não é aberto) e $(0;1)\in\partial A$ não está em $A$ (não é fechado).` },
      { p: R`Em $\{x^2+y^2\le z\le 1\}$, a sombra no plano $xy$ é:`, op: [R`o disco $x^2+y^2\le1$`, R`a circunferência $x^2+y^2=1$`, R`o plano todo`, R`o quadrado $[-1;1]^2$`], certa: 0, porque: R`Há $z$ com $x^2+y^2\le z\le1$ se e só se $x^2+y^2\le1$.` },
      { p: R`Qual destes conjuntos é compacto?`, op: [R`$\{x^2+y^2<1\}$`, R`$\{x\ge0,\ y\ge0\}$`, R`$\{x^2+y^2\le z\le1\}$`, R`$\{xy\ge1\}$`], certa: 2, porque: R`É fechado (só $\le$ com funções contínuas) e limitado ($z\le1$ e $x^2+y^2\le1$).` },
    ],
    exercicios: [
      X('classif', { r1: 1, d: 1, s1: 0, s2: 1, lado: 0 }),
      X('cone', { c: 1 }),
      { titulo: 'A sombra de um sólido', tipo: 'sombra', gerar: 'sombra', modelo: 'desenhar', estado: { A: 'x^2+y^2 ≤ z ≤ 4', v2: 'sombra' }, resposta: '4pi',
        enunciado: R`<p>Seja $V=\{x^2+y^2\le z\le4\}$. Determine a sombra $D$ de $V$ no plano $xy$ e a sua área.</p>`,
        dicas: [R`Para $(x;y)$ fixo, existe $z$ entre $x^2+y^2$ e $4$ se e só se $x^2+y^2\le4$.`],
        passos: [R`$D=\{x^2+y^2\le4\}$, o disco de raio $2$.`, R`Área $=4\pi$.`],
        solucao: R`<p>$D=\{x^2+y^2\le4\}$, área $4\pi$.</p>` },
      X('lente', { i: 0 }),
      X('sector', { i: 0, r1: 1, d: 1 }),
      X('limsol', { a: 1, h: 4 }),
      X('sombraxz', { k: 2, o: 0 }),
      X('parareta', { m: 1, n: 2 }),
    ],
    geradores: Object.assign(G, {
      sombra() {
        const a = C.ri(1, 3), h = C.ri(1, 4), r2 = C.frac(h, a);
        return { titulo: 'A sombra de um sólido', tipo: 'sombra', _p: { a, h }, modelo: 'desenhar', estado: { A: `${a}(x^2+y^2) ≤ z ≤ ${h}`, v2: 'sombra' }, resposta: `${h}pi/${a}`,
          enunciado: R`<p>Seja $V=\{${a === 1 ? '' : a}(x^2+y^2)\le z\le${h}\}$. Determine a sombra $D$ de $V$ no plano $xy$ e a sua área.</p>`,
          dicas: [R`Existe $z$ se e só se $${a === 1 ? '' : a}(x^2+y^2)\le${h}$.`],
          passos: [R`$D=\{x^2+y^2\le${r2}\}$.`, R`Área $=${r2}\,\pi$.`],
          solucao: R`<p>$D=\{x^2+y^2\le${r2}\}$, área $${r2}\pi$.</p>` };
      },
    }),
  });
})();
