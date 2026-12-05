/* Ferramentas · Conjuntos em ℝ, ℝ² e ℝ³: escrever, ver, classificar, operar e integrar. */
(function () {
  const R = String.raw, C = window.CDI;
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
      { titulo: 'Classificar um conjunto', tipo: 'topologia', modelo: 'topologia', estado: { A: '1 ≤ x^2+y^2 < 4, x > 0' },
        enunciado: R`<p>Seja $A=\{(x;y):\ 1\le x^2+y^2<4,\ x>0\}$. Desenhe $A$, indique a fronteira e diga, justificando, se é aberto, fechado, limitado, compacto e conexo por arcos.</p>`,
        dicas: [R`Há três pedaços de fronteira: dois arcos e um segmento do eixo dos $y$.`, R`Para «aberto», procura um ponto de $A$ na fronteira; para «fechado», um ponto da fronteira fora de $A$.`],
        passos: [R`$A$ é metade direita da coroa entre os raios $1$ e $2$.`, R`$\partial A$: o arco de raio $1$ com $x\ge0$, o arco de raio $2$ com $x\ge0$ e os segmentos $\{x=0,\ 1\le|y|\le2\}$.`, R`Não é aberto: $(1;0)\in A$ é fronteiro. Não é fechado: $(2;0)\in\partial A\setminus A$.`, R`Limitado ($A\subset B_2(0)$); não compacto; conexo por arcos (dois pontos ligam-se por um arco de circunferência e um segmento radial dentro de $A$).`],
        solucao: R`<p>Nem aberto nem fechado; limitado; não compacto; conexo por arcos.</p>` },
      { titulo: 'Descrever um sólido', tipo: 'descrever conjuntos', modelo: 'desafio', estado: { alvo: 'sqrt(x^2+y^2) ≤ z, x^2+y^2+z^2 ≤ 2', nomeAlvo: 'cone com tampa esférica', resp: '' },
        enunciado: R`<p>Descreva com desigualdades o sólido limitado inferiormente pelo cone $z=\sqrt{x^2+y^2}$ e superiormente pela esfera $x^2+y^2+z^2=2$.</p>`,
        dicas: [R`Um ponto está acima do cone se $z\ge\sqrt{x^2+y^2}$.`],
        passos: [R`Acima do cone: $z\ge\sqrt{x^2+y^2}$ (o que já obriga $z\ge0$).`, R`Dentro da esfera: $x^2+y^2+z^2\le2$.`, R`$V=\{\sqrt{x^2+y^2}\le z,\ x^2+y^2+z^2\le2\}$. As superfícies cortam-se em $z=1$, na circunferência $x^2+y^2=1$.`],
        solucao: R`<p>$\{(x;y;z):\ \sqrt{x^2+y^2}\le z,\ x^2+y^2+z^2\le2\}$.</p>` },
      { titulo: 'A sombra de um sólido', tipo: 'sombra', gerar: 'sombra', modelo: 'desenhar', estado: { A: 'x^2+y^2 ≤ z ≤ 4', v2: 'sombra' }, resposta: '4pi',
        enunciado: R`<p>Seja $V=\{x^2+y^2\le z\le4\}$. Determine a sombra $D$ de $V$ no plano $xy$ e a sua área.</p>`,
        dicas: [R`Para $(x;y)$ fixo, existe $z$ entre $x^2+y^2$ e $4$ se e só se $x^2+y^2\le4$.`],
        passos: [R`$D=\{x^2+y^2\le4\}$, o disco de raio $2$.`, R`Área $=4\pi$.`],
        solucao: R`<p>$D=\{x^2+y^2\le4\}$, área $4\pi$.</p>` },
      { titulo: 'União e interseção', tipo: 'operações', modelo: 'operacoes', estado: { A: 'x^2+y^2 ≤ 1', B: '(x-1)^2+y^2 < 1', op: 'inter' },
        enunciado: R`<p>Sejam $A=\{x^2+y^2\le1\}$ e $B=\{(x-1)^2+y^2<1\}$. Descreva $A\cap B$ e $A\setminus B$, e diga se cada um é aberto ou fechado.</p>`,
        dicas: [R`Desenha as duas circunferências: cortam-se em $x=\frac12$.`],
        passos: [R`$A\cap B=\{x^2+y^2\le1,\ (x-1)^2+y^2<1\}$: a «lente» entre as duas circunferências.`, R`$A\cap B$: o arco de $A$ está incluído, o de $B$ não; nem aberto nem fechado.`, R`$A\setminus B=\{x^2+y^2\le1,\ (x-1)^2+y^2\ge1\}$: só desigualdades $\le$ e $\ge$ com funções contínuas, logo é fechado.`],
        solucao: R`<p>$A\cap B$ (lente) nem aberto nem fechado; $A\setminus B$ fechado.</p>` },
      { titulo: 'Um conjunto em polares', tipo: 'coordenadas', modelo: 'desenhar', estado: { A: '1 ≤ r ≤ 2, 0 ≤ θ ≤ pi/2' }, resposta: '3pi/4',
        enunciado: R`<p>Desenhe $\{1\le r\le2,\ 0\le\theta\le\frac\pi2\}$ (em polares), escreva-o em coordenadas cartesianas e calcule a sua área.</p>`,
        dicas: [R`$r^2=x^2+y^2$ e $0\le\theta\le\frac\pi2$ é o primeiro quadrante.`],
        passos: [R`É um quarto de coroa: $\{1\le x^2+y^2\le4,\ x\ge0,\ y\ge0\}$.`, R`Área $=\int_0^{\pi/2}\int_1^2r\,dr\,d\theta=\frac\pi2\cdot\frac32=\frac{3\pi}4$.`],
        solucao: R`<p>$\{1\le x^2+y^2\le4,\ x,y\ge0\}$; área $\frac{3\pi}4$.</p>` },
    ],
    geradores: {
      sombra() {
        const a = C.ri(1, 3), h = C.ri(1, 4), r2 = C.frac(h, a);
        return { titulo: 'A sombra de um sólido', tipo: 'sombra', modelo: 'desenhar', estado: { A: `${a}(x^2+y^2) ≤ z ≤ ${h}`, v2: 'sombra' }, resposta: `${h}pi/${a}`,
          enunciado: R`<p>Seja $V=\{${a === 1 ? '' : a}(x^2+y^2)\le z\le${h}\}$. Determine a sombra $D$ de $V$ no plano $xy$ e a sua área.</p>`,
          dicas: [R`Existe $z$ se e só se $${a === 1 ? '' : a}(x^2+y^2)\le${h}$.`],
          passos: [R`$D=\{x^2+y^2\le${r2}\}$.`, R`Área $=${r2}\,\pi$.`],
          solucao: R`<p>$D=\{x^2+y^2\le${r2}\}$, área $${r2}\pi$.</p>` };
      },
    },
  });
})();
