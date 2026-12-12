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
    quem(p) {
      p = p || { a: C.ri(1, 3), d: C.escolher(['x', 'y', 'z']) };
      const { a, d } = p, aa = a === 1 ? '' : a;
      /* F = a x²y + yz² + e^(x−z) − (a+2); em (1;1;1): F_x = 2a+1, F_y = a+1, F_z = 1 */
      const Fv = { x: 2 * a + 1, y: a + 1, z: 1 }, Ftx = { x: R`${2 * a}xy+e^{x-z}`, y: R`${aa}x^2+z^2`, z: R`2yz-e^{x-z}` };
      const ind = ['x', 'y', 'z'].filter((v) => v !== d), eqT = R`${aa}x^2y+yz^2+e^{x-z}=${a + 2}`;
      const dv = (i) => C.frac(-Fv[i], Fv[d]), df = (i) => R`\frac{\partial ${d}}{\partial ${i}}`;
      /* −F_i/F_d com os números e, se a fração simplifica, o valor simplificado */
      const mdc = (m, n) => (n ? mdc(n, m % n) : m), conta = (i) => (Fv[d] === 1 ? R`=${-Fv[i]}` : R`=-\frac{${Fv[i]}}{${Fv[d]}}` + (mdc(Fv[i], Fv[d]) > 1 ? R`=${dv(i)}` : ''));
      return { titulo: 'Uma equação, qualquer variável dependente', tipo: 'função implícita', resposta: `(${ind.map((i) => fr(-Fv[i], Fv[d])).join(';')})`, modelo: 'quem', estado: { F: `${a}x^2*y+y*z^2+e^(x-z)-${a + 2}`, p: [1, 1, 1], d1: d, u: 0, v: 0 }, _p: p,
        formato: R`Escreve $\big(${df(ind[0])};\ ${df(ind[1])}\big)$ em $(1;1)$, por exemplo <code>(-1/3;2)</code>.`,
        enunciado: R`<p>Mostre que a equação $${eqT}$ define $${d}$ como função de $(${ind[0]};${ind[1]})$ numa vizinhança de $P=(1;1;1)$ e calcule $${df(ind[0])}(1;1)$ e $${df(ind[1])}(1;1)$.</p>`,
        dicas: [R`$F=${eqT.replace('=', '-')}$. A dependente é $${d}$: precisas de $F_${d}(P)\ne0$.`, R`Deriva $F=0$ em ordem a $${ind[0]}$, com $${d}=${d}(${ind[0]};${ind[1]})$: $F_${d}\,${df(ind[0])}+F_${ind[0]}=0$.`],
        passos: [R`$F$ é de classe $C^1$ e $F(P)=0$. As derivadas parciais: $F_x=${Ftx.x}$, $F_y=${Ftx.y}$, $F_z=${Ftx.z}$; em $P$ valem $${Fv.x}$, $${Fv.y}$ e $${Fv.z}$.`, R`A dependente é $${d}$ e $F_${d}(P)=${Fv[d]}\ne0$: pelo teorema da função implícita há $${d}=${d}(${ind[0]};${ind[1]})$ de classe $C^1$ perto de $(1;1)$.`, R`Derivando $F=0$ em ordem a cada independente: $${df(ind[0])}=-\frac{F_${ind[0]}}{F_${d}}${conta(ind[0])}$ e $${df(ind[1])}=-\frac{F_${ind[1]}}{F_${d}}${conta(ind[1])}$.`],
        solucao: R`<p>$${df(ind[0])}(1;1)=${dv(ind[0])}$ e $${df(ind[1])}(1;1)=${dv(ind[1])}$.</p>` };
    },
    sistz(p) {
      const PAPEIS = [['x', 'y', 'z'], ['y', 'z', 'x'], ['x', 'z', 'y'], ['z', 'x', 'y'], ['y', 'x', 'z'], ['z', 'y', 'x']];
      p = p || { a: C.ri(1, 2), b: C.escolher([1, 2, -1]), k: C.ri(0, 5) };
      const { a, b, k } = p, [u, w, t] = PAPEIS[k];
      /* sistema u e^(a t) + w = 1, u + w² − b t = 1, em (u;w;t) = (0;1;0): u' = −b, w' = b, u'' = 4ab + 2b², w'' = −2b² − 2ab */
      const val = { [u]: 0, [w]: 1, [t]: 0 }, Ptx = `(${val.x};${val.y};${val.z})`;
      const ex = R`e^{${a === 1 ? '' : a}${t}}`, exS = `e^(${a === 1 ? '' : a + '*'}${t})`;
      const eq1 = R`${u}${ex}+${w}=1`, eq2 = R`${C.soma([[1, u], [1, w + '^2'], [-b, t]])}=1`;
      const u1 = -b, w1 = b, u2 = 4 * a * b + 2 * b * b, w2 = -2 * b * b - 2 * a * b;
      const d1 = (v) => R`\frac{d${v}}{d${t}}`, P2 = C.soma([[u1, t], [u2 / 2, t + '^2']]);
      return { titulo: 'Duas equações: funções de uma só variável e Taylor', tipo: 'função implícita', resposta: `(${u1};${w1};${u2})`, modelo: 'quem',
        estado: { F: `(${u}*${exS}+${w}-1; ${u}+${w}^2${b > 0 ? '-' : '+'}${Math.abs(b) === 1 ? '' : Math.abs(b) + '*'}${t}-1)`, p: [val.x, val.y, val.z], d2: t, u: 0 }, _p: p,
        formato: R`Escreve $\big(${d1(u)}(0);\ ${d1(w)}(0);\ \frac{d^2${u}}{d${t}^2}(0)\big)$, por exemplo <code>(1;-2;4)</code>.`,
        enunciado: R`<p>Mostre que o sistema $${eq1}$, $${eq2}$ define, numa vizinhança de $P=${Ptx}$, $${u}$ e $${w}$ como funções de $${t}$. Calcule $${d1(u)}(0)$ e $${d1(w)}(0)$ e escreva o polinómio de Taylor de 2.ª ordem de $${u}$ em torno de $${t}=0$.</p>`,
        dicas: [R`Duas equações, duas dependentes ($${u}$ e $${w}$); a independente é $${t}$. A matriz da condição tem só as colunas de $${u}$ e de $${w}$.`, R`Deriva as duas equações em ordem a $${t}$ (com $${u}=${u}(${t})$, $${w}=${w}(${t})$) e resolve o sistema em $${u}'$, $${w}'$. Para $${u}''$, deriva outra vez.`],
        passos: [R`$F=(F_1;F_2)$ com $F_1=${u}${ex}+${w}-1$ e $F_2=${C.soma([[1, u], [1, w + '^2'], [-b, t]])}-1$, de classe $C^1$, e $F(P)=(0;0)$.`,
          R`$D_{(${u};${w})}F=\begin{bmatrix}${ex}&1\\1&2${w}\end{bmatrix}$, que em $P$ é $\begin{bmatrix}1&1\\1&2\end{bmatrix}$, com determinante $1\ne0$: pelo teorema da função implícita há $${u}(${t})$ e $${w}(${t})$ de classe $C^1$ perto de $${t}=0$.`,
          R`Derivando em ordem a $${t}$: $${u}'${ex}+${a === 1 ? '' : a}${u}${ex}+${w}'=0$ e $${u}'+2${w}${w}'${b > 0 ? '-' : '+'}${Math.abs(b)}=0$. Em $P$: $${u}'+${w}'=0$ e $${u}'+2${w}'=${b}$, logo $${d1(u)}(0)=${u1}$ e $${d1(w)}(0)=${w1}$.`,
          R`Derivando outra vez: $${u}''${ex}+${2 * a}${u}'${ex}+${a * a === 1 ? '' : a * a}${u}${ex}+${w}''=0$ e $${u}''+2(${w}')^2+2${w}${w}''=0$. Em $P$: $${u}''+${w}''=${2 * a * b}$ e $${u}''+2${w}''=${-2 * b * b}$ (a mesma matriz), logo $${u}''(0)=${u2}$ e $${w}''(0)=${w2}$.`,
          R`$P_2(${t})=${u}(0)+${u}'(0)\,${t}+\frac{${u}''(0)}{2}${t}^2=${P2}$.`],
        solucao: R`<p>$${d1(u)}(0)=${u1}$, $${d1(w)}(0)=${w1}$; o polinómio de Taylor de 2.ª ordem de $${u}$ é $${P2}$.</p>` };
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
    modelos: ['inversa.uma', 'inversa.inversa', 'inversa.implicita', 'inversa.quem'],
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
      { tipo: 'met', titulo: 'Quem é função de quem', modelo: 'quem', estado: { F: 'x^3+x*y+x*z^2-3', p: [1, 1, 1], d1: 'x', u: 0, v: 0, d: 0.4 },
        texto: R`<p>Nos testes a pergunta nem sempre é «$y$ em função de $x$»: pode ser $x$ em função de $(y;z)$, ou $x$ e $y$ em função de $z$. O teorema é o mesmo; só muda <b>quem faz de quê</b>.</p><ul><li><b>Dependentes</b>: as variáveis que o enunciado quer como funções. Há tantas quantas as equações.</li><li><b>Independentes</b>: as restantes.</li><li>A condição usa as derivadas de $F$ <b>só em ordem às dependentes</b>: com uma equação, $\frac{\partial F}{\partial(\text{dependente})}\ne0$; com duas, $\det D_{\text{dep}}F\ne0$.</li></ul><p>Com uma equação $F(x;y;z)=0$ e $x=x(y;z)$, deriva-se $F(x(y;z);y;z)=0$ em ordem a $z$ pela regra da cadeia: $F_x\frac{\partial x}{\partial z}+F_z=0$. Logo</p>$$\frac{\partial x}{\partial z}=-\frac{F_z}{F_x},\qquad\frac{\partial x}{\partial y}=-\frac{F_y}{F_x}.$$<p>Em geral, $\frac{\partial(\text{dependente})}{\partial(\text{independente})}=-\frac{F_{\text{independente}}}{F_{\text{dependente}}}$. Por exemplo, $x^3+xy+xz^2=3$ em $(1;1;1)$ tem $F_x=5$, $F_y=1$ e $F_z=2$, todas não nulas: qualquer das três variáveis é função das outras duas. Com $x=x(y;z)$: $\frac{\partial x}{\partial y}=-\frac15$ e $\frac{\partial x}{\partial z}=-\frac25$.</p>`,
        experimenta: R`troca a dependente para $y$ e depois para $z$: a equação é a mesma, as derivadas mudam.` },
      { tipo: 'ex', titulo: 'Duas equações: x e y como funções de z', modelo: 'quem', estado: { F: '(x*e^z+y-1; x+y^2-z-1)', p: [0, 1, 0], d2: 'z', u: 0, d: 0.4 },
        texto: R`<p>O sistema $xe^z+y=1$, $x+y^2-z=1$, perto de $P=(0;1;0)$. Duas equações, logo duas dependentes, $x$ e $y$; a independente é $z$.</p><p><b>1. A condição.</b> Com $F=(xe^z+y-1;\ x+y^2-z-1)$, só as colunas de $x$ e de $y$:</p>$$D_{(x;y)}F=\begin{bmatrix}\frac{\partial F_1}{\partial x}&\frac{\partial F_1}{\partial y}\\[3pt]\frac{\partial F_2}{\partial x}&\frac{\partial F_2}{\partial y}\end{bmatrix}=\begin{bmatrix}e^z&1\\1&2y\end{bmatrix},$$<p>que em $P$ é $\begin{bmatrix}1&1\\1&2\end{bmatrix}$, com determinante $1\ne0$. Pelo teorema da função implícita há $x(z)$ e $y(z)$, de classe $C^1$, perto de $z=0$.</p><p><b>2. As derivadas.</b> Deriva cada equação em ordem a $z$, sem esquecer que $x$ e $y$ dependem de $z$: $x'e^z+xe^z+y'=0$ e $x'+2yy'-1=0$. Em $P$: $x'+y'=0$ e $x'+2y'=1$, logo</p>$$\frac{dx}{dz}(0)=-1,\qquad\frac{dy}{dz}(0)=1.$$<p>É o mesmo que a fórmula do teorema:</p>$$\begin{bmatrix}x'\\y'\end{bmatrix}=-\big(D_{(x;y)}F\big)^{-1}\frac{\partial F}{\partial z}=-\begin{bmatrix}1&1\\1&2\end{bmatrix}^{-1}\begin{bmatrix}0\\-1\end{bmatrix}=\begin{bmatrix}-1\\1\end{bmatrix}.$$<p>Escreve-se $\frac{dx}{dz}$, com $d$ e não $\partial$, porque há uma só variável independente.</p>`,
        experimenta: R`mexe em $z$: $Q$ anda na curva e as leituras dão $\frac{dx}{dz}$ e $\frac{dy}{dz}$ em cada ponto.` },
      { tipo: 'met', titulo: 'Segunda derivada e polinómio de Taylor', modelo: 'quem', estado: { F: '(x*e^z+y-1; x+y^2-z-1)', p: [0, 1, 0], d2: 'z', u: 0, d: 0.6 },
        texto: R`<p>O polinómio de Taylor de 2.ª ordem de $x(z)$ em torno de $z=0$ é</p>$$P_2(z)=x(0)+x'(0)\,z+\frac{x''(0)}{2}\,z^2.$$<p>No exemplo anterior falta $x''(0)$. Deriva <b>outra vez</b> as equações já derivadas, com as regras do produto e da cadeia:</p>$$\begin{gathered}x''e^z+2x'e^z+xe^z+y''=0,\\ x''+2(y')^2+2yy''=0.\end{gathered}$$<p>Em $P$, com $x'(0)=-1$ e $y'(0)=1$: $x''+y''=2$ e $x''+2y''=-2$. A matriz deste sistema é outra vez $D_{(x;y)}F(P)$, por isso tem solução única: $x''(0)=6$ e $y''(0)=-4$. Logo</p>$$P_2(z)=-z+3z^2\ \text{ para }x,\qquad 1+z-2z^2\ \text{ para }y.$$`,
        experimenta: R`as leituras do modelo mostram os mesmos $P_2$; mexe em $z$ para os ver noutros pontos da curva.` },
      { tipo: 'contra', titulo: 'Escolher a independente certa', modelo: 'quem', estado: { F: '(x^2+y^2+z^2-2; x-z)', p: [1, 0, 1], d2: 'z', u: 0, d: 0.4 },
        texto: R`<p>$x^2+y^2+z^2=2$ e $x=z$ dão uma circunferência. Em $(1;0;1)$,</p>$$D_{(x;y)}F=\begin{bmatrix}2x&2y\\1&0\end{bmatrix}=\begin{bmatrix}2&0\\1&0\end{bmatrix}$$<p>tem determinante $0$: o teorema não dá $x(z)$ e $y(z)$. E de facto não existem, porque $z=1$ é o ponto mais alto da curva: para $z$ um pouco abaixo de $1$ há dois pontos, e acima nenhum.</p><p>Mas $D_{(x;z)}F=\begin{bmatrix}2x&2z\\1&-1\end{bmatrix}=\begin{bmatrix}2&2\\1&-1\end{bmatrix}$ tem determinante $-4\ne0$: perto deste ponto, $x$ e $z$ são funções de $y$. Quando uma escolha falha, experimenta as outras.</p>`,
        experimenta: R`escolhe $y$ como independente: aparece o bocado verde, e a reta tangente.` },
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
      X('quem', { a: 2, d: 'x' }),
      X('sistz', { a: 1, b: 2, k: 0 }),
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
        return { titulo: 'Reta tangente a uma curva implícita', tipo: 'função implícita', _p: { a }, resposta: fr(-2 * a, a + 3), modelo: 'implicita', estado: { F: `${a}x^2y+y^3-${k}`, p: [1, 1] },
          enunciado: R`<p>Mostre que $${a === 1 ? '' : a}x^2y+y^3=${k}$ define $y=g(x)$ numa vizinhança de $(1;1)$, calcule $g'(1)$ e escreva a reta tangente.</p>`,
          dicas: [R`$F_y=${a === 1 ? '' : a}x^2+3y^2$.`],
          passos: [R`$F(1;1)=0$, $F_y(1;1)=${a + 3}\ne0$.`, R`$F_x=${2 * a}xy$, logo $g'(1)=-\frac{${2 * a}}{${a + 3}}=${d}$.`, R`Reta: $y=1+(${d})(x-1)$.`],
          solucao: R`<p>$g'(1)=${d}$; reta $y=1+(${d})(x-1)$.</p>` };
      },
    }),
  });
})();
