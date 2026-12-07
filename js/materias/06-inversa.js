/* Programa · 6. Inversa e implícita. Aplicações. */
(function () {
  const R = String.raw, C = window.CDI, A = C.antigos;
  const fr = (p, q = 1) => { const m = (a, b) => (b ? m(b, a % b) : Math.abs(a)), d = m(p, q) * (q < 0 ? -1 : 1); p /= d; q /= d; return q === 1 ? String(p) : `${p}/${q}`; };
  const FMAT = R`Escreve as entradas da matriz por linhas, $(a;b;c;d)$ para $\begin{bmatrix}a&b\\c&d\end{bmatrix}$, por exemplo <code>(1;-2;1/3;0)</code>.`;
  const G = {
    zfun(p) {
      p = p || { a: C.ri(1, 3), b: C.ri(1, 3) };
      const { a, b } = p, c = 1 + a + b, Fz = 1 + 3 * a, gx = C.frac(-(1 + b), Fz), gy = C.frac(-(a + b), Fz);
      const eqT = R`xz+${a === 1 ? '' : a}yz^3+${b === 1 ? '' : b}xy=${c}`;
      return { titulo: 'z como função de x e y', tipo: 'função implícita', resposta: `(${fr(-(1 + b), Fz)};${fr(-(a + b), Fz)})`, _p: p,
        enunciado: R`<p>Mostre que $${eqT}$ define $z=g(x;y)$ numa vizinhança de $(1;1;1)$ e calcule $\nabla g(1;1)$.</p>`,
        dicas: [R`$F=${eqT.replace('=', '-')}$; precisas de $F_z(1;1;1)\ne0$.`, R`$\frac{\partial g}{\partial x}=-\frac{F_x}{F_z}$ e $\frac{\partial g}{\partial y}=-\frac{F_y}{F_z}$.`],
        passos: [R`$F(1;1;1)=0$ e $F_z=x+${3 * a === 3 ? '3' : 3 * a}yz^2$, que vale $${Fz}\ne0$ em $(1;1;1)$: o teorema da função implícita dá $g$ de classe $C^1$.`, R`$F_x=z+${b === 1 ? '' : b}y=${1 + b}$ e $F_y=${a === 1 ? '' : a}z^3+${b === 1 ? '' : b}x=${a + b}$ em $(1;1;1)$.`, R`$\frac{\partial g}{\partial x}(1;1)=-\frac{${1 + b}}{${Fz}}=${gx}$ e $\frac{\partial g}{\partial y}(1;1)=-\frac{${a + b}}{${Fz}}=${gy}$.`],
        solucao: R`<p>$\nabla g(1;1)=\big(${gx};\,${gy}\big)$.</p>` };
    },
    resolver(p) {
      p = p || (() => { const v = C.ri(1, 4); return { v, a: C.ri(1, 3), c: C.ri(1, 4), k: C.ri(1, 2) }; })();
      const { v, a, c, k } = p, aa = a === 1 ? '' : a;
      const V = {
        1: [R`x^2+${aa}y^2-z^2=${c}`, R`F_z=-2z`, R`$z\ne0$`, R`Nos pontos com $z=0$ (a elipse $x^2+${aa}y^2=${c}$ no plano $z=0$) não se aplica; e de facto, perto deles, para cada $(x;y)$ com $x^2+${aa}y^2>${c}$ há dois valores $z=\pm\sqrt{x^2+${aa}y^2-${c}}$.`],
        2: [R`x^2+y^2+z^2=${c * c}`, R`F_z=2z`, R`$z\ne0$`, R`No equador ($z=0$) não se aplica; e de facto, perto de um ponto do equador, para $(x;y)$ dentro do disco há dois valores $z=\pm\sqrt{${c * c}-x^2-y^2}$, e fora não há nenhum.`],
        3: [R`e^z+z=x^2+${aa}y^2+${c}`, R`F_z=e^z+1`, 'todos os pontos', R`$F_z=e^z+1>0$ em todo o lado: o teorema aplica-se em todos os pontos da superfície.`],
        4: [R`z^3-${3 * k * k}z=x+y`, R`F_z=3z^2-${3 * k * k}`, R`$z\ne\pm${k}$`, R`Nos pontos com $z=\pm${k}$ (as retas $x+y=\mp${2 * k * k * k}$ nesses planos) o teorema não se aplica.`],
      }[v];
      return { titulo: 'Onde se pode resolver em ordem a z', tipo: 'função implícita', _p: p,
        enunciado: R`<p>Em que pontos da superfície $${V[0]}$ se pode garantir, pelo teorema da função implícita, que $z$ é localmente função de $(x;y)$?</p>`,
        dicas: [R`Escreve a superfície como $F(x;y;z)=0$ e vê onde $F_z\ne0$.`],
        passos: [R`$${V[1]}$.`, R`O teorema aplica-se em ${V[2] === 'todos os pontos' ? 'todos os pontos' : 'todos os pontos com ' + V[2]}.`, V[3]],
        solucao: R`<p>${V[2] === 'todos os pontos' ? 'Em todos os pontos da superfície.' : 'Em todos os pontos com ' + V[2] + '.'}</p>` };
    },
    periodo(p) {
      p = p || { a: C.ri(1, 2), b: C.ri(1, 3) };
      const { a, b } = p, ea = a === 1 ? 'e^x' : `e^{${a}x}`, by = b === 1 ? 'y' : `${b}y`, eaS = a === 1 ? 'e^x' : `e^(${a}x)`, byS = b === 1 ? ' y' : `(${b}y)`;
      const T = b === 1 ? '2\\pi' : `\\frac{2\\pi}{${b}}`;
      return { titulo: 'Localmente invertível em todo o lado', tipo: 'função inversa', resposta: b === 1 ? '2pi' : `2pi/${b}`, modelo: 'inversa', estado: { g: `(${eaS} cos${byS}; ${eaS} sen${byS})`, gemeo: true }, _p: p,
        enunciado: R`<p>Seja $f(x;y)=(${ea}\cos ${by};\,${ea}\operatorname{sen}${by})$. Mostre que $f$ é localmente invertível em todos os pontos, mas não é injetiva em $\mathbb R^2$. Qual é o menor $T>0$ com $f(x;y+T)=f(x;y)$ para todo o $(x;y)$?</p>`,
        dicas: [R`Calcula $\det Df$.`, R`Seno e coseno de $${by}$ repetem-se quando $${by}$ aumenta $2\pi$.`],
        passos: [R`$Df=\begin{bmatrix}${a === 1 ? '' : a}${ea}\cos ${by}&-${b === 1 ? '' : b}${ea}\operatorname{sen}${by}\\${a === 1 ? '' : a}${ea}\operatorname{sen}${by}&${b === 1 ? '' : b}${ea}\cos ${by}\end{bmatrix}$, $\det Df=${a * b === 1 ? '' : a * b}e^{${2 * a}x}>0$.`, R`Pelo teorema da função inversa, $f$ é invertível numa vizinhança de qualquer ponto.`, R`$f(x;y+T)=f(x;y)$ para todo o $(x;y)$ $\iff$ $${b === 1 ? '' : b}T$ é múltiplo de $2\pi$: o menor é $T=${T}$. Por exemplo $f(0;0)=f(0;${T})=(1;0)$: não é injetiva.`],
        solucao: R`<p>$\det Df\ne0$ dá inversas locais; $T=${T}$ e $f(0;0)=f(0;${T})$ mostra que não há inversa global.</p>` };
    },
    duaseq(p) {
      p = p || (() => { for (;;) { const q = { a: C.ri(1, 3), p1: C.ri(-2, 2), p2: C.ri(-2, 2), p3: C.ri(-2, 2) }; if (q.p2 !== q.p3) return q; } })();
      const { a, p1, p2, p3 } = p, s = a * p1 + p2 + p3, q = p1 * p1 + p2 * p2 + p3 * p3, dd = p3 - p2;
      const y1 = [-(p3 * a - p1), dd], z1 = [p2 * a - p1, dd];
      const F1 = C.soma([[a, 'x'], [1, 'y'], [1, 'z']]);
      return { titulo: 'Duas equações, duas funções implícitas', tipo: 'função implícita', resposta: `(${fr(...y1)};${fr(...z1)})`, _p: p,
        formato: R`Escreve $\big(y'(${p1});\ z'(${p1})\big)$, por exemplo <code>(1/2;-3)</code>.`,
        enunciado: R`<p>Mostre que o sistema $${F1}=${s}$, $x^2+y^2+z^2=${q}$ define, perto de $P=(${p1};${p2};${p3})$, $y$ e $z$ como funções de $x$, e calcule $y'(${p1})$ e $z'(${p1})$.</p>`,
        dicas: [R`$F=(F_1;F_2)$ com $F_1=${F1}-${C.par(s)}$ e $F_2=x^2+y^2+z^2-${q}$. Precisas de $\det\frac{\partial(F_1;F_2)}{\partial(y;z)}\ne0$ em $P$.`, R`Deriva as duas equações em ordem a $x$ e resolve o sistema em $y'$ e $z'$.`],
        passos: [R`$\frac{\partial(F_1;F_2)}{\partial(y;z)}=\begin{bmatrix}1&1\\2y&2z\end{bmatrix}$, com determinante $2(z-y)=${2 * dd}\ne0$ em $P$: o teorema da função implícita aplica-se.`, R`Derivando: $${a}+y'+z'=0$ e $2x+2yy'+2zz'=0$; em $P$: $y'+z'=${-a}$ e $${C.par(p2)}y'+${C.par(p3)}z'=${-p1}$.`, R`Resolvendo: $y'(${p1})=${C.frac(...y1)}$ e $z'(${p1})=${C.frac(...z1)}$.`],
        solucao: R`<p>$y'(${p1})=${C.frac(...y1)}$, $z'(${p1})=${C.frac(...z1)}$.</p>` };
    },
    horiz(p) {
      p = p || (() => { const a = C.escolher([1, -1, 2, -2]), b = Math.abs(a) === 2 ? C.ri(2, 3) : C.ri(1, 3); return { a, b, x0: C.ri(1, 2) }; })();
      const { a, b, x0 } = p, y0 = (-2 * x0) / a, c = (x0 * x0 * (4 * b - a * a)) / (a * a), eq = C.soma([[1, 'x^2'], [a, 'xy'], [b, 'y^2']]);
      const pts = [`(${x0};${y0})`, `(${-x0};${-y0})`];
      return { titulo: 'Tangentes horizontais a uma curva implícita', tipo: 'função implícita', resposta: pts.join(';'), _p: p,
        enunciado: R`<p>Determine os pontos da curva $${eq}=${c}$ onde a reta tangente é horizontal. Justifique com o teorema da função implícita.</p>`,
        dicas: [R`Com $F=${eq}-${c}$: onde $F_y\ne0$, $y=g(x)$ e $g'(x)=-\frac{F_x}{F_y}$.`, R`Tangente horizontal: $F_x=0$ e $F_y\ne0$.`],
        passos: [R`$F_x=${C.soma([[2, 'x'], [a, 'y']])}$ e $F_y=${C.soma([[a, 'x'], [2 * b, 'y']])}$.`, R`$F_x=0\iff y=${C.frac(-2, a)}x$. Na curva: $x^2${a * (-2 / a) < 0 ? '-' : '+'}2x^2+${C.frac(4 * b, a * a)}x^2=${c}$, isto é, $${C.frac(4 * b - a * a, a * a)}x^2=${c}$, logo $x=\pm${x0}$.`.replace('+-', '-'), R`Pontos $${pts[0]}$ e $${pts[1]}$, onde $F_y=${C.par(a * x0 + 2 * b * y0)}$ e $${-(a * x0 + 2 * b * y0)}$, não nulos: aí $y=g(x)$ com $g'=0$.`],
        solucao: R`<p>Tangente horizontal em $${pts[0]}$ e $${pts[1]}$.</p>` };
    },
    polar(p) {
      const L = [[3, 4], [4, 3], [-3, 4], [0, 2], [-1, 0], [1, 1], [1, -1], [-2, 2], [4, -3], [0, -3]];
      p = p || (() => { const [x0, y0] = C.escolher(L); return { x0, y0 }; })();
      const { x0, y0 } = p, r2 = x0 * x0 + y0 * y0, r = Math.sqrt(r2), rT = Number.isInteger(r) ? String(r) : R`\sqrt{${r2}}`;
      return { titulo: 'A inversa das coordenadas polares', tipo: 'função inversa', resposta: `(${fr(-y0, r2)};${fr(x0, r2)})`, _p: p,
        formato: R`Escreve $\big(\frac{\partial\theta}{\partial x};\ \frac{\partial\theta}{\partial y}\big)$, por exemplo <code>(-1/5;2/5)</code>.`,
        enunciado: R`<p>Seja $f(r;\theta)=(r\cos\theta;\,r\operatorname{sen}\theta)$, com $r>0$, e $(r_0;\theta_0)$ tal que $f(r_0;\theta_0)=(${x0};${y0})$. Mostre que $f$ tem inversa local perto de $(r_0;\theta_0)$ e, sem escrever a inversa, calcule $\frac{\partial\theta}{\partial x}$ e $\frac{\partial\theta}{\partial y}$ em $(${x0};${y0})$.</p>`,
        dicas: [R`$D(f^{-1})(x_0;y_0)=\big(Df(r_0;\theta_0)\big)^{-1}$; a 2.ª linha dá as derivadas de $\theta$.`, R`$r_0=\sqrt{x_0^2+y_0^2}$, $\cos\theta_0=\frac{x_0}{r_0}$, $\operatorname{sen}\theta_0=\frac{y_0}{r_0}$.`],
        passos: [R`$Df=\begin{bmatrix}\cos\theta&-r\operatorname{sen}\theta\\\operatorname{sen}\theta&r\cos\theta\end{bmatrix}$, $\det Df=r>0$: há inversa local (teorema da função inversa).`, R`$(Df)^{-1}=\frac1r\begin{bmatrix}r\cos\theta&r\operatorname{sen}\theta\\-\operatorname{sen}\theta&\cos\theta\end{bmatrix}$; a 2.ª linha é $\big(-\frac{\operatorname{sen}\theta}{r};\frac{\cos\theta}{r}\big)=\big(-\frac{y}{r^2};\frac{x}{r^2}\big)$.`, R`Em $(${x0};${y0})$, $r_0=${rT}$: $\frac{\partial\theta}{\partial x}=${C.frac(-y0, r2)}$ e $\frac{\partial\theta}{\partial y}=${C.frac(x0, r2)}$.`],
        solucao: R`<p>$\nabla\theta(${x0};${y0})=\big(${C.frac(-y0, r2)};\,${C.frac(x0, r2)}\big)$.</p>` };
    },
  };
  const X = (k, p) => Object.assign({ gerar: k }, G[k](p));
  C.materia({
    id: 'inversa', ordem: 6, grupo: 'Cálculo diferencial', curto: 'Inversa e implícita', paginas: 'pp. 28–33',
    titulo: 'Teoremas da função inversa e da função implícita',
    resumo: R`Quando uma função se pode inverter localmente, quando uma equação define uma variável em função das outras, e como derivar sem fórmula explícita.`,
    modelos: ['inversa.uma', 'inversa.inversa', 'inversa.implicita'],
    aprender: [
      { cap: 'Função inversa', tipo: 'obs', titulo: 'O caso de ℝ', modelo: 'uma', estado: { f: 'exp', x: 0.5 },
        texto: R`<p>Em CDI I: se $f$ é $C^1$ e $f'(a)\ne0$, $f$ é estritamente monótona perto de $a$, tem inversa aí e $(f^{-1})'(f(a))=\frac1{f'(a)}$. O gráfico da inversa é o simétrico em relação a $y=x$, e os declives das tangentes são inversos.</p>` },
      { tipo: 'teo', titulo: 'Teorema da função inversa', modelo: 'inversa', estado: { g: '(xy; x+y)', a: [1.2, 0.4], s: 0.5 },
        texto: R`<p>Seja $f:D\subset\mathbb R^n\to\mathbb R^n$ de classe $C^1$ num aberto $D$, e $a\in D$ com $\det Df(a)\ne0$. Então existem abertos $U\ni a$ e $V\ni f(a)$ tais que $f:U\to V$ é bijetiva, a inversa é $C^1$ e</p>$$D(f^{-1})(f(a))=\big(Df(a)\big)^{-1}.$$`,
        demo: R`<p>A parte difícil é a existência (um argumento de ponto fixo). A fórmula vem da regra da cadeia aplicada a $f^{-1}\circ f=\operatorname{id}$: $D(f^{-1})(f(a))\,Df(a)=I$.</p>`,
        experimenta: R`leva o quadrado para a reta $y=x$, onde $\det Dg=x-y$ se anula.` },
      { tipo: 'contra', titulo: 'Só local', modelo: 'inversa', estado: { g: '(e^x cos y; e^x sen y)', a: [0.2, 0.8], s: 0.5, gemeo: true },
        texto: R`<p>$f=(e^x\cos y;\,e^x\operatorname{sen}y)$ tem $\det Df=e^{2x}\ne0$ em todo o $\mathbb R^2$, mas $f(x;y+2\pi)=f(x;y)$: não é injetiva. O teorema dá inversas <b>locais</b>, nunca uma inversa global.</p>` },
      { tipo: 'contra', titulo: 'Quando o determinante se anula', modelo: 'inversa', estado: { g: '(x^2-y^2; 2xy)', a: [0.05, 0.05], s: 0.4, gemeo: true },
        texto: R`<p>$f=(x^2-y^2;\,2xy)$ (é $z\mapsto z^2$) tem $\det Df=4(x^2+y^2)$, nulo na origem. Qualquer vizinhança da origem é dobrada duas vezes sobre a imagem: $f(-p)=f(p)$. Não há inversa local.</p>` },
      { cap: 'Função implícita', tipo: 'teo', titulo: 'Teorema da função implícita', modelo: 'implicita', estado: { F: 'x^2+y^2-1', p: [0.6, 0.8], d: 0.45 },
        texto: R`<p>Seja $F$ de classe $C^1$, $F(a;b)=0$ e $\frac{\partial F}{\partial y}(a;b)\ne0$. Então há vizinhanças de $a$ e de $b$ onde $F(x;y)=0\iff y=g(x)$, com $g$ de classe $C^1$ e</p>$$g'(x)=-\frac{\partial F/\partial x}{\partial F/\partial y}(x;g(x)).$$`,
        demo: R`<p>A existência sai do teorema da função inversa aplicado a $(x;y)\mapsto(x;F(x;y))$. A fórmula: derivar $F(x;g(x))=0$ pela regra da cadeia dá $F_x+F_y\,g'=0$.</p>` },
      { tipo: 'contra', titulo: 'Onde ∂F/∂y = 0', modelo: 'implicita', estado: { F: 'x^2+y^2-1', p: [1, 0], d: 0.45 },
        texto: R`<p>Em $(1;0)$, $\frac{\partial F}{\partial y}=2y=0$: perto de $(1;0)$, para cada $x<1$ há <b>dois</b> valores de $y$. Não se resolve em ordem a $y$. Mas $\frac{\partial F}{\partial x}=2\ne0$: resolve-se em ordem a $x$, $x=\sqrt{1-y^2}$.</p>` },
      { tipo: 'contra', titulo: 'Gradiente nulo', modelo: 'implicita', estado: { F: 'y^2-x^3', p: [0, 0], d: 0.45 },
        texto: R`<p>$y^2=x^3$ tem uma cúspide na origem, onde $\nabla F=0$. Nenhuma das variáveis se escreve como função $C^1$ da outra.</p>` },
      { tipo: 'teo', titulo: 'Caso geral e z = g(x;y)', modelo: 'implicita', estado: { F: 'x+y+sen(xy)-1', p: [0, 1], d: 0.5 },
        texto: R`<p>$F:\mathbb R^n\times\mathbb R^m\to\mathbb R^m$, $F(a;b)=0$, $D_yF(a;b)$ invertível $\Rightarrow$ $y=g(x)$ perto de $(a;b)$ e $Dg=-(D_yF)^{-1}D_xF$.</p><p>O caso mais usado: $F(x;y;z)=0$ com $F_z\ne0$ define $z=g(x;y)$, com $\frac{\partial g}{\partial x}=-\frac{F_x}{F_z}$ e $\frac{\partial g}{\partial y}=-\frac{F_y}{F_z}$.</p>` },
      { tipo: 'ex', titulo: 'Derivar sem resolver', modelo: 'implicita', estado: { F: 'x+y+sen(xy)-1', p: [0, 1], d: 0.5 },
        texto: R`<p>$x+y+\operatorname{sen}(xy)=1$ em $(0;1)$: $F_y=1+x\cos(xy)=1\ne0$. Logo $y=g(x)$ perto de $0$, com</p>$$g'(0)=-\frac{1+y\cos(xy)}{1+x\cos(xy)}\Big|_{(0;1)}=-2.$$<p>Não é preciso (nem possível) escrever $g$.</p>` },
    ],
    aquecimento: (A.inversa || {}).testa || [],
    exercicios: [
      { titulo: 'Jacobiana da inversa', tipo: 'função inversa', gerar: 'inversa', resposta: '(1/5;2/5;2/5;-1/5)', formato: FMAT, modelo: 'inversa', estado: { g: '(x+y^2; x^2-y)', a: [1, 1] },
        enunciado: R`<p>Seja $f(x;y)=(x+y^2;\,x^2-y)$. Mostre que $f$ é invertível numa vizinhança de $(1;1)$ e calcule $D(f^{-1})(2;0)$.</p>`,
        dicas: [R`$f(1;1)=(2;0)$.`, R`$D(f^{-1})(f(a))=(Df(a))^{-1}$.`],
        passos: [R`$Df=\begin{bmatrix}1&2y\\2x&-1\end{bmatrix}$, logo $Df(1;1)=\begin{bmatrix}1&2\\2&-1\end{bmatrix}$, com $\det=-5\ne0$.`, R`$f$ é $C^1$: pelo teorema da função inversa é invertível perto de $(1;1)$.`, R`$D(f^{-1})(2;0)=\frac1{-5}\begin{bmatrix}-1&-2\\-2&1\end{bmatrix}=\begin{bmatrix}\frac15&\frac25\\\frac25&-\frac15\end{bmatrix}$.`],
        solucao: R`<p>$D(f^{-1})(2;0)=\begin{bmatrix}\frac15&\frac25\\\frac25&-\frac15\end{bmatrix}$.</p>` },
      { titulo: 'Reta tangente a uma curva implícita', tipo: 'função implícita', gerar: 'implicita', resposta: '-1/2', modelo: 'implicita', estado: { F: 'x^2y+y^3-2', p: [1, 1] },
        enunciado: R`<p>Mostre que $x^2y+y^3=2$ define $y=g(x)$ numa vizinhança de $(1;1)$, calcule $g'(1)$ e escreva a reta tangente.</p>`,
        dicas: [R`$F=x^2y+y^3-2$; verifica $F_y(1;1)\ne0$.`],
        passos: [R`$F(1;1)=0$ e $F_y=x^2+3y^2$, $F_y(1;1)=4\ne0$: pelo teorema da função implícita existe $g$.`, R`$F_x=2xy$, $F_x(1;1)=2$, logo $g'(1)=-\frac24=-\frac12$.`, R`Reta: $y=1-\frac12(x-1)$.`],
        solucao: R`<p>$g'(1)=-\frac12$; reta $y=1-\frac12(x-1)$.</p>` },
      X('zfun', { a: 1, b: 1 }),
      X('resolver', { v: 1, a: 1, c: 1, k: 1 }),
      X('periodo', { a: 1, b: 1 }),
      X('duaseq', { a: 1, p1: 1, p2: 2, p3: 0 }),
      X('horiz', { a: 1, b: 1, x0: 1 }),
      X('polar', { x0: 3, y0: 4 }),
    ],
    geradores: Object.assign(G, {
      inversa() {
        const a = C.ri(1, 3), b = C.ri(1, 3), det = -b - 4 * a;
        const y2 = a === 1 ? 'y^2' : a + 'y^2', by = b === 1 ? 'y' : b + 'y';
        const inv = [[-b, -2 * a], [-2, 1]].map((r) => r.map((x) => C.frac(x, det)));
        return { titulo: 'Jacobiana da inversa', tipo: 'função inversa', resposta: '(' + [-b, -2 * a, -2, 1].map((x) => fr(x, det)).join(';') + ')', formato: FMAT, _p: { a, b }, modelo: 'inversa', estado: { g: `(x+${a}y^2; x^2-${b}y)`, a: [1, 1] },
          enunciado: R`<p>Seja $f(x;y)=(x+${y2};\,x^2-${by})$. Mostre que $f$ é invertível numa vizinhança de $(1;1)$ e calcule $D(f^{-1})(${1 + a};${1 - b})$.</p>`,
          dicas: [R`$f(1;1)=(${1 + a};${1 - b})$ e $D(f^{-1})(f(a))=(Df(a))^{-1}$.`],
          passos: [R`$Df(1;1)=\begin{bmatrix}1&${2 * a}\\2&-${b}\end{bmatrix}$, $\det=${det}\ne0$.`, R`Pelo teorema da função inversa, $f$ é invertível perto de $(1;1)$.`, R`$(Df)^{-1}=\frac1{${det}}\begin{bmatrix}-${b}&-${2 * a}\\-2&1\end{bmatrix}=\begin{bmatrix}${inv[0][0]}&${inv[0][1]}\\${inv[1][0]}&${inv[1][1]}\end{bmatrix}$.`],
          solucao: R`<p>$D(f^{-1})(${1 + a};${1 - b})=\begin{bmatrix}${inv[0][0]}&${inv[0][1]}\\${inv[1][0]}&${inv[1][1]}\end{bmatrix}$.</p>` };
      },
      implicita() {
        const a = C.ri(1, 4), k = a + 1, d = C.frac(-2 * a, a + 3);
        return { titulo: 'Reta tangente a uma curva implícita', tipo: 'função implícita', _p: { a }, resposta: `${-2 * a}/${a + 3}`, modelo: 'implicita', estado: { F: `${a}x^2y+y^3-${k}`, p: [1, 1] },
          enunciado: R`<p>Mostre que $${a === 1 ? '' : a}x^2y+y^3=${k}$ define $y=g(x)$ numa vizinhança de $(1;1)$, calcule $g'(1)$ e escreva a reta tangente.</p>`,
          dicas: [R`$F_y=${a === 1 ? '' : a}x^2+3y^2$.`],
          passos: [R`$F(1;1)=0$, $F_y(1;1)=${a + 3}\ne0$.`, R`$F_x=${2 * a}xy$, logo $g'(1)=-\frac{${2 * a}}{${a + 3}}=${d}$.`, R`Reta: $y=1+(${d})(x-1)$.`],
          solucao: R`<p>$g'(1)=${d}$; reta $y=1+(${d})(x-1)$.</p>` };
      },
    }),
  });
})();
