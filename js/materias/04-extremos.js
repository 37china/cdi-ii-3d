/* Programa · 4. Funções Cᵏ, lema de Schwarz. Extremos e pontos de sela. */
(function () {
  const R = String.raw, C = window.CDI;
  /* tira parêntesis à volta de uma letra só: (x)^2 → x^2 */
  const limpa = (o) => { ['enunciado', 'solucao'].forEach((k) => (o[k] = o[k].replace(/\(([xy])\)/g, '$1'))); ['dicas', 'passos'].forEach((k) => (o[k] = o[k].map((t) => t.replace(/\(([xy])\)/g, '$1')))); return o; };
  const G = {
    cruz(p) {
      p = p || { a: C.ri(1, 3), b: C.ri(1, 3) };
      const { a, b } = p, num = C.soma([[a, 'x^3y'], [-b, 'xy^3']]), aa = a === 1 ? '' : a, bb = b === 1 ? '' : b;
      return { titulo: 'Derivadas cruzadas diferentes', tipo: 'contraexemplo', resposta: `(${-b};${a})`, modelo: 'schwarz', estado: { f: R0(`(${a}x^3y-${b}xy^3)/(x^2+y^2)`), x0: 0, y0: 0 }, _p: p,
        formato: R`Escreve $\Big(\frac{\partial^2 f}{\partial y\partial x}(0;0);\ \frac{\partial^2 f}{\partial x\partial y}(0;0)\Big)$, por exemplo <code>(2;-3)</code>.`,
        enunciado: R`<p>Seja $f(x;y)=\dfrac{${num}}{x^2+y^2}$ fora da origem e $f(0;0)=0$. Calcule $\frac{\partial^2 f}{\partial y\partial x}(0;0)$ e $\frac{\partial^2 f}{\partial x\partial y}(0;0)$. O que conclui sobre a continuidade das segundas derivadas?</p>`,
        dicas: [R`Calcula primeiro $\frac{\partial f}{\partial x}(0;y)$, pela definição.`, R`$\frac{\partial^2 f}{\partial y\partial x}(0;0)=\lim_{y\to0}\frac{\frac{\partial f}{\partial x}(0;y)-\frac{\partial f}{\partial x}(0;0)}{y}$.`],
        passos: [R`$\frac{\partial f}{\partial x}(0;y)=\lim_{t\to0}\frac{f(t;y)-f(0;y)}{t}=\lim_{t\to0}\frac{${aa}t^2y-${bb}y^3}{t^2+y^2}=-${bb}y$ (também para $y=0$).`, R`$\frac{\partial f}{\partial y}(x;0)=\lim_{t\to0}\frac{f(x;t)}{t}=\lim_{t\to0}\frac{${aa}x^3-${bb}xt^2}{x^2+t^2}=${aa}x$.`, R`$\frac{\partial^2 f}{\partial y\partial x}(0;0)=\frac{d}{dy}(-${bb}y)=${-b}$ e $\frac{\partial^2 f}{\partial x\partial y}(0;0)=\frac{d}{dx}(${aa}x)=${a}$.`, R`São diferentes: pelo lema de Schwarz, $f$ não é $C^2$ perto da origem (as segundas derivadas não são contínuas em $(0;0)$).`],
        solucao: R`<p>$${-b}$ e $${a}$. As segundas derivadas não são contínuas na origem.</p>` };
    },
    linha(p) {
      p = p || { o: C.ri(0, 1), h: C.ri(-2, 2), c: C.ri(1, 2) };
      const { o, h, c } = p, u = o ? 'y' : 'x', w = o ? 'x' : 'y', uh = C.menos(u, h), c2 = c * c;
      const fT = h === 0 ? R`${o ? 'x^2y^2' : 'x^2y^2'}-${c2 === 1 ? '' : c2}${u}^2` : R`(${uh})^2${w}^2-${c2 === 1 ? '' : c2}(${uh})^2`;
      const sel = o ? [`(${c};${h})`, `(${-c};${h})`] : [`(${h};${c})`, `(${h};${-c})`];
      const src = `(${uh})^2*(${w}^2-${c2})`;
      return limpa({ titulo: 'Uma linha de pontos críticos', tipo: 'extremos', resposta: sel.join(';'), modelo: 'desenhar', estado: { f: src, c: 0.5, L: Math.max(Math.abs(h), c) + 1.5 }, _p: p,
        enunciado: R`<p>Seja $f(x;y)=${fT}$. Determine os pontos críticos e classifique-os. Na caixa, escreva os pontos de sela.</p>`,
        dicas: [R`Fatoriza: $f=(${uh})^2(${w}^2-${c2})$.`, R`O sinal de $f$ perto de um ponto com $${u}=${h}$ depende do sinal de $${w}^2-${c2}$.`],
        passos: [R`$\frac{\partial f}{\partial ${u}}=2(${uh})(${w}^2-${c2})$ e $\frac{\partial f}{\partial ${w}}=2(${uh})^2${w}$. Se $${u}\ne${h}$, a 2.ª dá $${w}=0$ e a 1.ª dá $-${2 * c2}(${uh})=0$: impossível. Os críticos são a reta $${u}=${h}$, onde $f=0$.`, R`Com $|${w}_0|<${c}$: perto, $${w}^2-${c2}<0$ e $f\le0=f$ no ponto: máximos locais (não estritos).`, R`Com $|${w}_0|>${c}$: perto, $f\ge0$: mínimos locais (não estritos).`, R`Com $${w}_0=\pm${c}$: perto há pontos com $|${w}|<${c}$ ($f<0$ se $${u}\ne${h}$) e com $|${w}|>${c}$ ($f>0$): pontos de sela, ${sel.map((q) => '$' + q + '$').join(' e ')}.`],
        solucao: R`<p>Críticos: a reta $${u}=${h}$. Máximos locais onde $|${w}|<${c}$, mínimos locais onde $|${w}|>${c}$, selas em ${sel.map((q) => '$' + q + '$').join(' e ')}.</p>` });
    },
    minimo(p) {
      p = p || (() => { const a = C.escolher([1, 2, -1, -2]), r = C.ri(-2, 2), y0 = C.ri(-2, 2); return { a, r, y0, b: C.ri(1, 3) }; })();
      const { a, r, y0, b } = p, pp = r - a * y0, lin = C.soma([[1, 'x'], [-a, 'y'], [-pp, '']]), q = r === 0 ? 'x^4' : `(${C.menos('x', r)})^4`;
      const fT = `(${lin})^2+${b === 1 ? '' : b}${q}`;
      return { titulo: 'Um mínimo sem Hessiana', tipo: 'extremos', resposta: `(${r};${y0})`, _p: p,
        enunciado: R`<p>Mostre que $f(x;y)=${fT}$ tem um mínimo local estrito e indique em que ponto.</p>`,
        dicas: [R`Soma de termos $\ge0$: quando é que é $0$?`],
        passos: [R`$f\ge0$, porque é soma de um quadrado com ${b === 1 ? 'uma quarta potência' : 'um múltiplo positivo de uma quarta potência'}.`, R`$f(x;y)=0\iff x=${r}$ e $${lin}=0$, isto é, $(x;y)=(${r};${y0})$.`, R`Logo $f(x;y)>0=f(${r};${y0})$ para $(x;y)\ne(${r};${y0})$: mínimo local (e absoluto) estrito.`],
        solucao: R`<p>Mínimo estrito em $(${r};${y0})$, com $f=0$.</p>` };
    },
    ordem3(p) {
      p = p || { m: C.ri(2, 3), n: C.ri(2, 4), p1: C.escolher([-2, -1, 1, 2]), p2: C.escolher([-2, -1, 1, 2]) };
      const { m, n, p1, p2 } = p, val = m * n * (n - 1) * p1 ** (m - 1) * p2 ** (n - 2);
      const pw = (v, k) => (k === 0 ? '' : k === 1 ? v : `${v}^{${k}}`);
      return { titulo: 'Escolher a ordem de derivação', tipo: 'derivadas de 3.ª ordem', resposta: String(val), _p: p,
        enunciado: R`<p>Seja $f(x;y)=x^{${m}}y^{${n}}+e^{y^2}\cos(y^3)+\ln(1+x^4)$. Calcule $\dfrac{\partial^3 f}{\partial y\,\partial x\,\partial y}(${p1};${p2})$, escolhendo a ordem de derivação que dá menos trabalho.</p>`,
        dicas: [R`$f$ é $C^\infty$. Pelo lema de Schwarz, numa derivada mista de 3.ª ordem a ordem das derivações não conta.`, R`Que termos desaparecem quando se deriva em $x$? E em $y$?`],
        passos: [R`$f\in C^3(\mathbb R^2)$, logo (Schwarz aplicado duas vezes) $\frac{\partial^3 f}{\partial y\,\partial x\,\partial y}=\frac{\partial}{\partial y}\frac{\partial}{\partial y}\frac{\partial f}{\partial x}$.`, R`Derivando primeiro em $x$, $e^{y^2}\cos(y^3)$ desaparece; derivando depois em $y$, desaparece o que vem de $\ln(1+x^4)$. Só conta $x^{${m}}y^{${n}}$.`, R`$\frac{\partial}{\partial x}\big(x^{${m}}y^{${n}}\big)=${m}${pw('x', m - 1)}y^{${n}}$ e $\frac{\partial^2}{\partial y^2}\big(${m}${pw('x', m - 1)}y^{${n}}\big)=${m * n * (n - 1)}${pw('x', m - 1)}${pw('y', n - 2)}$.`, R`Em $(${p1};${p2})$: $${m * n * (n - 1)}\cdot${C.par(p1)}^{${m - 1}}\cdot${C.par(p2)}^{${n - 2}}=${val}$.`],
        solucao: R`<p>$\frac{\partial^3 f}{\partial y\,\partial x\,\partial y}(${p1};${p2})=${val}$.</p>` };
    },
    crit2(p) {
      p = p || { k: C.ri(1, 2), b: C.ri(-2, 2), o: C.ri(0, 1) };
      const { k, b, o } = p, u = o ? 'y' : 'x', w = o ? 'x' : 'y', k2 = k * k;
      const fT = C.soma([[1, u + '^3'], [-3 * k2, u], [1, w + '^2'], [-2 * b, w]]);
      const P = (uu, ww) => (o ? `(${ww};${uu})` : `(${uu};${ww})`), mn = P(k, b), sl = P(-k, b);
      return limpa({ titulo: 'Pontos críticos sem Hessiana', tipo: 'extremos', resposta: `${mn};${sl}`, _p: p,
        enunciado: R`<p>Seja $f(x;y)=${fT}$. Determine os pontos críticos e classifique-os sem usar a Hessiana.</p>`,
        dicas: [R`Separa: $f=g(${u})+(${C.menos(w, b)})^2-${b * b}$, com $g(${u})=${u}^3-${3 * k2}${u}$.`, R`$g(${u})-g(${k})$ e $g(${u})-g(${-k})$ fatorizam com um fator ao quadrado.`],
        passos: [R`$\frac{\partial f}{\partial ${u}}=3${u}^2-${3 * k2}=0\iff ${u}=\pm${k}$; $\frac{\partial f}{\partial ${w}}=2${w}${b ? (b > 0 ? '-' : '+') + Math.abs(2 * b) : ''}=0\iff ${w}=${b}$. Críticos: $${mn}$ e $${sl}$.`, R`Em $${mn}$: $f-f${mn}=(${C.menos(u, k)})^2(${u}+${2 * k})+(${C.menos(w, b)})^2\ge0$ perto do ponto (onde $${u}+${2 * k}>0$): mínimo local.`, R`Em $${sl}$: $f-f${sl}=(${u}+${k})^2(${u}-${2 * k})+(${C.menos(w, b)})^2$. Sobre $${w}=${b}$ é $<0$ perto (com $${u}\ne${-k}$); sobre $${u}=${-k}$ é $>0$ (com $${w}\ne${b}$): ponto de sela.`],
        solucao: R`<p>Mínimo local em $${mn}$; ponto de sela em $${sl}$.</p>` });
    },
    maxexp(p) {
      p = p || { ai: C.ri(0, 2), k: C.escolher([1, 2, 4]) };
      const { ai, k } = p, a = [0.5, 1, 2][ai], E = [R`e^{-(x^2+y^2)/2}`, R`e^{-(x^2+y^2)}`, R`e^{-2(x^2+y^2)}`][ai];
      const sT = ['1', R`\tfrac{\sqrt2}2`, R`\tfrac12`][ai], vmax = [k === 1 ? R`\frac1e` : R`\frac{${k}}e`, R`\frac{${k}}{2e}`, R`\frac{${k}}{4e}`][ai].replace('\\frac{2}{2e}', '\\frac1e').replace('\\frac{4}{4e}', '\\frac1e').replace('\\frac{4}{2e}', '\\frac2e').replace('\\frac{2}{4e}', '\\frac1{2e}');
      const kk = k === 1 ? '' : k, a2 = [R`1`, R`2`, R`4`][ai];
      return { titulo: 'O máximo de um produto com exponencial', tipo: 'extremos', resposta: `${k}/(${2 * a}*e)`, _p: p,
        enunciado: R`<p>Seja $f(x;y)=${kk}xy\,${E}$. Determine os pontos críticos, mostre que $(0;0)$ é ponto de sela e calcule o valor máximo de $f$ em $\mathbb R^2$. Na caixa, escreva o valor máximo.</p>`,
        dicas: [R`$\nabla f=${kk}${E}\big(y(1-${a2}x^2);\ x(1-${a2}y^2)\big)$.`, R`Para o máximo: $|xy|\le\frac{x^2+y^2}2$; estuda $u\,${['e^{-u/2}', 'e^{-u}', 'e^{-2u}'][ai]}$ para $u\ge0$.`],
        passos: [R`$\nabla f=0$: $(0;0)$, ou $x^2=y^2=\frac1{${a2}}$, isto é, $(\pm${sT};\pm${sT})$ (com $x\ne0$ e $y=0$, a 2.ª equação dá $x=0$: impossível).`, R`$(0;0)$ é sela: $f(t;t)>0>f(t;-t)$ para $t\ne0$.`, R`Com $u=x^2+y^2$: $f\le\frac{${k}}{2}\,u\,${['e^{-u/2}', 'e^{-u}', 'e^{-2u}'][ai]}\le\frac{${k}}{2}\cdot${['\\frac2e', '\\frac1e', '\\frac1{2e}'][ai]}=${vmax}$ (o máximo de $u\,${['e^{-u/2}', 'e^{-u}', 'e^{-2u}'][ai]}$ é em $u=${[2, 1, '\\tfrac12'][ai]}$).`, R`A igualdade dá-se com $x=y$ e $u=${[2, 1, R`\tfrac12`][ai]}$: em $(${sT};${sT})$ e $(-${sT};-${sT})$. Máximo: $${vmax}$ (e mínimo $-${vmax}$ em $(${sT};-${sT})$ e $(-${sT};${sT})$).`],
        solucao: R`<p>Críticos: $(0;0)$ (sela) e $(\pm${sT};\pm${sT})$. Máximo de $f$: $${vmax}$.</p>` };
    },
  };
  const X = (k, p) => Object.assign({ gerar: k }, G[k](p));
  const R0 = (e) => ({ r: [[e, '(x;y)≠(0;0)']], z: '0' });
  C.materia({
    id: 'extremos', ordem: 4, grupo: 'Cálculo diferencial', curto: 'Cᵏ, Schwarz e extremos', paginas: 'pp. 24–27',
    titulo: 'Funções Cᵏ, lema de Schwarz, extremos e pontos de sela',
    resumo: R`Derivadas de ordem superior, a igualdade das derivadas cruzadas, pontos críticos e como decidir se são extremos ou pontos de sela.`,
    modelos: ['hessiana.schwarz', 'hessiana.criticos', 'novo.desenhar'],
    aprender: [
      { cap: 'Funções Cᵏ', tipo: 'def', titulo: 'Derivadas de ordem superior', modelo: 'schwarz', estado: { f: 'x^2y^3', x0: 0.7, y0: 0.8 },
        texto: R`<p>Derivando as parciais de novo: $\frac{\partial^2 f}{\partial x\,\partial y}=\frac{\partial}{\partial x}\Big(\frac{\partial f}{\partial y}\Big)$, e assim por diante.</p><p>$f$ é de <b>classe $C^k$</b> num aberto $D$ se todas as derivadas parciais até à ordem $k$ existem e são contínuas em $D$. $C^\infty$: todas as ordens.</p>` },
      { cap: 'Schwarz', tipo: 'teo', titulo: 'Lema de Schwarz', modelo: 'schwarz', estado: { f: 'e^(xy)+x^3y', x0: 0.5, y0: -0.4 },
        texto: R`<p>Se $f$ é de classe $C^2$ num aberto $D$, então em todo o ponto de $D$</p>$$\frac{\partial^2 f}{\partial x\,\partial y}=\frac{\partial^2 f}{\partial y\,\partial x}.$$<p>Consequência: a matriz Hessiana de uma função $C^2$ é simétrica.</p>`,
        demo: R`<p>Considera $\Delta(h)=f(a+h,b+h)-f(a+h,b)-f(a,b+h)+f(a,b)$. Aplicando duas vezes o teorema de Lagrange numa ordem, $\Delta(h)=h^2\frac{\partial^2f}{\partial y\partial x}(\xi)$; na outra ordem, $\Delta(h)=h^2\frac{\partial^2f}{\partial x\partial y}(\eta)$, com $\xi,\eta\to(a;b)$. Divide por $h^2$ e usa a continuidade das segundas derivadas.</p>` },
      { tipo: 'contra', titulo: 'Sem continuidade, Schwarz falha', modelo: 'schwarz', estado: { f: R0('xy(x^2-y^2)/(x^2+y^2)'), x0: 0, y0: 0 },
        texto: R`<p>$f=\frac{xy(x^2-y^2)}{x^2+y^2}$, $f(0;0)=0$. Pela definição: $\frac{\partial f}{\partial x}(0;y)=-y$ e $\frac{\partial f}{\partial y}(x;0)=x$, logo</p>$$\frac{\partial^2 f}{\partial y\,\partial x}(0;0)=-1\ne1=\frac{\partial^2 f}{\partial x\,\partial y}(0;0).$$<p>As segundas derivadas existem mas não são contínuas na origem.</p>` },
      { cap: 'Extremos', tipo: 'def', titulo: 'Extremos locais', modelo: 'criticos', estado: { f: 'x^3-3x+y^2', x0: 1, y0: 0 },
        texto: R`<p>$a\in D$ é <b>máximo local</b> de $f$ se existe $\varepsilon>0$ com $f(x)\le f(a)$ para todo o $x\in B_\varepsilon(a)\cap D$; <b>mínimo local</b> com $\ge$. Estrito se a desigualdade é estrita para $x\ne a$. Absoluto (ou global) se vale em todo o $D$.</p>` },
      { tipo: 'teo', titulo: 'Nos extremos interiores, ∇f = 0', modelo: 'criticos', estado: { f: '1-x^2-y^2', x0: 0, y0: 0 },
        texto: R`<p>Se $a\in\operatorname{int}D$ é extremo local de $f$ e $f$ tem derivadas parciais em $a$, então $\nabla f(a)=0$.</p><p>Os pontos com $\nabla f(a)=0$ chamam-se <b>pontos críticos</b> (ou estacionários). São os únicos candidatos no interior.</p>`,
        demo: R`<p>$g(t)=f(a+te_j)$ tem um extremo local em $t=0$ e é derivável aí; pelo resultado de CDI I, $g'(0)=\frac{\partial f}{\partial x_j}(a)=0$.</p>` },
      { cap: 'Pontos de sela', tipo: 'def', titulo: 'Ponto de sela', modelo: 'criticos', estado: { f: 'x^2-y^2', x0: 0, y0: 0 },
        texto: R`<p>Um ponto crítico que não é extremo chama-se <b>ponto de sela</b>: em qualquer bola à volta de $a$ há pontos com $f>f(a)$ e pontos com $f<f(a)$.</p><p>$x^2-y^2$ na origem: sobe ao longo do eixo dos $x$ e desce ao longo do eixo dos $y$.</p>` },
      { tipo: 'met', titulo: 'Estudar o sinal de f(x) − f(a)', modelo: 'desenhar', estado: { f: 'x^2y^2-x^2', c: 0.5, L: 1.8 },
        texto: R`<p>Sem Hessiana: estuda o sinal de $f(a+h)-f(a)$ perto de $h=0$.</p><ul><li>Para provar uma <b>sela</b>: basta encontrar duas curvas por $a$ onde $f-f(a)$ tem sinais contrários.</li><li>Para provar um <b>extremo</b>: é preciso controlar o sinal em toda uma bola (fatorizar, completar quadrados, desigualdades).</li></ul><p>Aqui $f=x^2(y^2-1)$: todos os pontos $(0;y_0)$ são críticos; perto de $|y_0|<1$, $f\le0=f(0;y_0)$: máximos locais (não estritos).</p>` },
      { tipo: 'ex', titulo: 'Completar quadrados', modelo: 'criticos', estado: { f: 'x^2+y^4', x0: 0, y0: 0 },
        texto: R`<p>$f=x^2+y^4$: $\nabla f=(2x;4y^3)$ só se anula na origem, e $f(x;y)\ge0=f(0;0)$ com igualdade só na origem. <b>Mínimo absoluto estrito</b>, mesmo com uma segunda derivada nula.</p><p>Compara com $x^2-y^4$: mesmas segundas derivadas na origem, mas é sela ($f(0;y)=-y^4<0<x^2=f(x;0)$).</p>` },
    ],
    aquecimento: [
      { p: R`$f$ é de classe $C^2$ em $\mathbb R^2$ e $\frac{\partial^2 f}{\partial x\partial y}(1;2)=5$. Quanto vale $\frac{\partial^2 f}{\partial y\partial x}(1;2)$?`, op: [R`$5$`, R`$-5$`, R`Não se pode saber`, R`$0$`], certa: 0, porque: R`Lema de Schwarz: para $f\in C^2$ as derivadas cruzadas são iguais.` },
      { p: R`$\nabla f(a)=0$ garante que $a$ é extremo local?`, op: [R`Sim, sempre`, R`Não: pode ser ponto de sela`, R`Sim, se $f$ for $C^1$`, R`Só em $\mathbb R^2$`], certa: 1, porque: R`$x^2-y^2$ tem gradiente nulo na origem e não tem aí extremo.` },
      { p: R`Para provar que $a$ é ponto de sela, chega…`, op: [R`encontrar duas curvas por $a$ onde $f-f(a)$ tem sinais contrários`, R`mostrar que $f$ cresce numa direção`, R`mostrar que $\nabla f(a)\ne0$`, R`ver que $f(a)=0$`], certa: 0, porque: R`Em qualquer bola há então pontos acima e abaixo de $f(a)$: não é máximo nem mínimo (e, sendo crítico, é sela).` },
      { p: R`$f(x;y)=(x-y)^2$. Os pontos da reta $y=x$ são:`, op: [R`mínimos locais estritos`, R`mínimos locais (não estritos)`, R`pontos de sela`, R`máximos locais`], certa: 1, porque: R`$f\ge0$ e $f=0$ em toda a reta: são mínimos, mas não estritos (perto de cada um há outros pontos com o mesmo valor).` },
    ],
    exercicios: [
      { titulo: 'Verificar o lema de Schwarz', tipo: 'derivadas de 2.ª ordem', gerar: 'schwarz', modelo: 'schwarz', estado: { f: 'x^3y^2+e^(xy)' },
        enunciado: R`<p>Seja $f(x;y)=x^3y^2+e^{xy}$. Calcule $\frac{\partial^2 f}{\partial x\partial y}$ e $\frac{\partial^2 f}{\partial y\partial x}$ e confirme que são iguais. Porque é que isto tinha de acontecer?</p>`,
        dicas: [R`$\frac{\partial}{\partial x}e^{xy}=ye^{xy}$.`],
        passos: [R`$\frac{\partial f}{\partial x}=3x^2y^2+ye^{xy}$ e $\frac{\partial f}{\partial y}=2x^3y+xe^{xy}$.`, R`$\frac{\partial^2 f}{\partial y\partial x}=6x^2y+e^{xy}+xye^{xy}$.`, R`$\frac{\partial^2 f}{\partial x\partial y}=6x^2y+e^{xy}+xye^{xy}$.`, R`São iguais porque $f\in C^2(\mathbb R^2)$ (lema de Schwarz).`],
        solucao: R`<p>Ambas valem $6x^2y+(1+xy)e^{xy}$; $f$ é $C^2$.</p>` },
      X('cruz', { a: 1, b: 1 }),
      { titulo: 'Pontos críticos e sela por restrições', tipo: 'extremos', gerar: 'sela', resposta: '(0;0);(1;1)', modelo: 'criticos', estado: { f: 'x^3+y^3-3xy', x0: 0, y0: 0 },
        enunciado: R`<p>Seja $f(x;y)=x^3+y^3-3xy$. Determine os pontos críticos e mostre, sem usar a Hessiana, que $(0;0)$ é ponto de sela. Na caixa, escreva os pontos críticos.</p>`,
        dicas: [R`$\nabla f=(3x^2-3y;\,3y^2-3x)$.`, R`Restringe $f$ às retas $y=x$ e $y=-x$.`],
        passos: [R`$x^2=y$ e $y^2=x$ dão $x^4=x$, logo $x=0$ ou $x=1$: pontos $(0;0)$ e $(1;1)$.`, R`Em $y=x$: $f(t;t)=2t^3-3t^2=t^2(2t-3)<0$ para $t$ pequeno, $t\ne0$.`, R`Em $y=-x$: $f(t;-t)=3t^2>0$ para $t\ne0$.`, R`Em qualquer bola à volta da origem há valores acima e abaixo de $f(0;0)=0$: sela.`],
        solucao: R`<p>Críticos: $(0;0)$ e $(1;1)$. $(0;0)$ é sela: $f(t;t)<0<f(t;-t)$ para $t\ne0$ pequeno.</p>` },
      X('linha', { o: 0, h: 0, c: 1 }),
      X('minimo', { a: 1, r: 0, y0: 0, b: 1 }),
      X('ordem3', { m: 2, n: 3, p1: 1, p2: 2 }),
      X('crit2', { k: 1, b: 1, o: 0 }),
      X('maxexp', { ai: 1, k: 1 }),
    ],
    geradores: Object.assign(G, {
      schwarz() {
        const m = C.ri(2, 4), n = C.ri(2, 4), a = C.ri(2, 3);
        const xm = 'x^{' + m + '}', yn = 'y^{' + n + '}', cr = `${m * n}x^{${m - 1}}y^{${n - 1}}`.replace(/\^\{1\}/g, '');
        return { titulo: 'Verificar o lema de Schwarz', tipo: 'derivadas de 2.ª ordem', modelo: 'schwarz', estado: { f: `x^${m}y^${n}+sen(${a}xy)` },
          enunciado: R`<p>Seja $f(x;y)=${xm}${yn}+\operatorname{sen}(${a}xy)$. Calcule as duas derivadas cruzadas de 2.ª ordem e confirme que são iguais.</p>`,
          dicas: [R`$\frac{\partial}{\partial x}\operatorname{sen}(${a}xy)=${a}y\cos(${a}xy)$.`],
          passos: [R`$\frac{\partial f}{\partial x}=${m}x^{${m - 1}}${yn}+${a}y\cos(${a}xy)$.`, R`$\frac{\partial^2 f}{\partial y\partial x}=${cr}+${a}\cos(${a}xy)-${a * a}xy\operatorname{sen}(${a}xy)$.`, R`Pela outra ordem obtém-se o mesmo (lema de Schwarz: $f\in C^2$).`],
          solucao: R`<p>Ambas valem $${cr}+${a}\cos(${a}xy)-${a * a}xy\operatorname{sen}(${a}xy)$.</p>` };
      },
      sela() {
        const a = C.ri(1, 3);
        return { titulo: 'Pontos críticos e sela por restrições', tipo: 'extremos', resposta: `(0;0);(${a};${a})`, _p: { a }, modelo: 'criticos', estado: { f: `x^3+y^3-${3 * a}xy`, x0: 0, y0: 0 },
          enunciado: R`<p>Seja $f(x;y)=x^3+y^3-${3 * a}xy$. Determine os pontos críticos e mostre, sem a Hessiana, que $(0;0)$ é ponto de sela. Na caixa, escreva os pontos críticos.</p>`,
          dicas: [R`$\nabla f=(3x^2-${3 * a}y;\,3y^2-${3 * a}x)$.`, R`Restringe às retas $y=\pm x$.`],
          passos: [R`$x^2=${a === 1 ? '' : a}y$ e $y^2=${a === 1 ? '' : a}x$: $(0;0)$ e $(${a};${a})$.`, R`$f(t;t)=2t^3-${3 * a}t^2<0$ para $t\ne0$ pequeno.`, R`$f(t;-t)=${3 * a}t^2>0$ para $t\ne0$.`, R`Logo $(0;0)$ é sela.`],
          solucao: R`<p>Críticos $(0;0)$ e $(${a};${a})$; $(0;0)$ é sela.</p>` };
      },
    }),
  });
})();
