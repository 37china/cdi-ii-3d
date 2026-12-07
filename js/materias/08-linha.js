/* Programa · 8. Curvas, caminhos e integrais de linha. Aplicações. */
(function () {
  const R = String.raw, C = window.CDI;
  const fr = (p, q = 1) => { const m = (a, b) => (b ? m(b, a % b) : Math.abs(a)), d = m(p, q) * (q < 0 ? -1 : 1); p /= d; q /= d; return q === 1 ? String(p) : `${p}/${q}`; };
  const G = {
    cicloide(p) {
      p = p || { r: C.ri(1, 3), k: C.ri(1, 2) };
      const { r, k } = p, rr = r === 1 ? '' : r, T = k === 1 ? '2\\pi' : `${2 * k}\\pi`;
      return { titulo: 'Comprimento de uma cicloide', tipo: 'comprimento', resposta: String(8 * r * k), modelo: 'escalar', estado: { g: `(${r}(t - sen t); ${r}(1 - cos t))`, ga: '0', gb: `${2 * k}pi`, rho: '1' }, _p: p,
        enunciado: R`<p>Calcule o comprimento de $g(t)=\big(${rr}(t-\operatorname{sen}t);\,${rr}(1-\cos t)\big)$, $t\in[0;${T}]$${k > 1 ? ` (${k} arcos)` : ''}.</p>`,
        dicas: [R`$1-\cos t=2\operatorname{sen}^2\frac t2$.`, k > 1 ? R`$\big|\operatorname{sen}\frac t2\big|$ muda de sinal: separa o integral por arcos.` : R`Em $[0;2\pi]$, $\operatorname{sen}\frac t2\ge0$.`],
        passos: [R`$g'(t)=${rr}(1-\cos t;\,\operatorname{sen}t)$, $\|g'\|^2=${r * r === 1 ? '' : r * r}(2-2\cos t)=${4 * r * r}\operatorname{sen}^2\frac t2$.`, R`$\|g'(t)\|=${2 * r}\big|\operatorname{sen}\frac t2\big|$.`, R`Cada arco ($t$ num intervalo de comprimento $2\pi$) mede $\int_0^{2\pi}${2 * r}\operatorname{sen}\frac t2\,dt=\big[-${4 * r}\cos\frac t2\big]_0^{2\pi}=${8 * r}$.`, R`$L=${k}\cdot${8 * r}=${8 * r * k}$.`],
        solucao: R`<p>$L=${8 * r * k}$.</p>` };
    },
    helice2(p) {
      p = p || { a: C.ri(1, 3), c: C.ri(1, 2) };
      const { a, c } = p, aa = a === 1 ? '' : a, cc = c === 1 ? '' : c;
      return { titulo: 'Trabalho ao longo de uma hélice', tipo: 'campo vetorial', resposta: `${2 * c * c}pi^2-${2 * a}pi`, modelo: 'trabalho', estado: { F: `(${a}y; -${a}x; z)`, g: `(cos t; sen t; ${c}t)`, ga: '0', gb: '2pi', phi: '' }, _p: p,
        enunciado: R`<p>Calcule $\int_gF\cdot dr$ com $F(x;y;z)=(${aa}y;\,-${aa}x;\,z)$ e $g(t)=(\cos t;\operatorname{sen}t;${cc}t)$, $t\in[0;2\pi]$.</p>`,
        dicas: [R`$F(g(t))\cdot g'(t)$ com $g'(t)=(-\operatorname{sen}t;\cos t;${c})$.`],
        passos: [R`$F(g(t))=(${aa}\operatorname{sen}t;-${aa}\cos t;${cc}t)$.`, R`$F\cdot g'=-${aa}\operatorname{sen}^2t-${aa}\cos^2t+${c * c === 1 ? '' : c * c}t=${c * c === 1 ? '' : c * c}t-${a}$.`, R`$\int_0^{2\pi}(${c * c === 1 ? '' : c * c}t-${a})\,dt=${2 * c * c === 2 ? '2' : 2 * c * c}\pi^2-${2 * a}\pi$.`],
        solucao: R`<p>$${2 * c * c}\pi^2-${2 * a}\pi$.</p>` };
    },
    grafico(p) {
      p = p || { s: C.ri(2, 5) };
      const { s } = p, b = s * s - 1, L = [2 * (s ** 3 - 1), 3];
      return { titulo: 'Comprimento de um gráfico', tipo: 'comprimento', resposta: fr(...L), modelo: 'escalar', estado: { g: '(t; 2/3*t^(3/2))', ga: '0', gb: String(b), rho: '1' }, _p: p,
        enunciado: R`<p>Calcule o comprimento do gráfico de $y=\frac23x^{3/2}$ entre $x=0$ e $x=${b}$.</p>`,
        dicas: [R`Parametriza por $x$: $g(t)=\big(t;\frac23t^{3/2}\big)$.`],
        passos: [R`$g'(t)=(1;\,t^{1/2})$, $\|g'(t)\|=\sqrt{1+t}$.`, R`$L=\displaystyle\int_0^{${b}}\sqrt{1+t}\,dt=\Big[\tfrac23(1+t)^{3/2}\Big]_0^{${b}}=\tfrac23\big(${s}^3-1\big)$.`, R`$L=${C.frac(...L)}$.`],
        solucao: R`<p>$L=${C.frac(...L)}$.</p>` };
    },
    segmento(p) {
      const L = [[3, 4], [4, 3], [-3, 4], [0, 2], [2, 0], [4, -3], [0, 3], [6, 8], [-5, 12]];
      p = p || (() => { const [d1, d2] = C.escolher(L); return { a1: C.ri(-2, 2), a2: C.ri(-2, 2), d1, d2 }; })();
      const { a1, a2, d1, d2 } = p, n = Math.hypot(d1, d2), b1 = a1 + d1, b2 = a2 + d2;
      const I = [n * (6 * a1 * a2 + 3 * (a1 * d2 + a2 * d1) + 2 * d1 * d2), 6];
      return { titulo: 'Um campo escalar num segmento', tipo: 'campo escalar', resposta: fr(...I), modelo: 'escalar', estado: { g: `(${a1}+${d1}t; ${a2}+${d2}t)`.replace(/\+-/g, '-'), ga: '0', gb: '1', rho: 'xy' }, _p: p,
        enunciado: R`<p>Calcule $\displaystyle\int_S xy\,ds$, onde $S$ é o segmento de $(${a1};${a2})$ a $(${b1};${b2})$.</p>`,
        dicas: [R`$g(t)=(${a1};${a2})+t(${d1};${d2})$, $t\in[0;1]$, e $ds=\|g'(t)\|\,dt$.`],
        passos: [R`$\|g'(t)\|=\|(${d1};${d2})\|=${n}$.`, R`$x\,y=(${C.soma([[a1, ''], [d1, 't']])})(${C.soma([[a2, ''], [d2, 't']])})=${C.soma([[a1 * a2, ''], [a1 * d2 + a2 * d1, 't'], [d1 * d2, 't^2']])}$.`, R`$\displaystyle\int_0^1(\dots)\,dt=${C.frac(6 * a1 * a2 + 3 * (a1 * d2 + a2 * d1) + 2 * d1 * d2, 6)}$; vezes $${n}$: $${C.frac(...I)}$.`],
        solucao: R`<p>$${C.frac(...I)}$.</p>` };
    },
    caminho(p) {
      p = p || (() => { const a = C.ri(0, 3); let b = C.ri(0, 3); while (b === a) b = C.ri(0, 3); return { a, b, c: C.ri(1, 2), d: C.ri(1, 2) }; })();
      const { a, b, c, d } = p, P1 = [c ** 3 + 3 * b * c * d, 3], P2 = [3 * (a + b) * c * d + 2 * c ** 3, 6];
      const F1 = C.soma([[a, 'y'], [1, 'x^2']]), F2 = C.soma([[b, 'x']]);
      return { titulo: 'O trabalho depende do caminho', tipo: 'campo vetorial', resposta: [fr(...P1), fr(...P2)], modelo: 'trabalho', estado: { F: `(${a}y+x^2; ${b}x)`, g: `(${c}t; ${d}t)`, ga: '0', gb: '1', phi: '' }, _p: p,
        enunciado: R`<p>Seja $F(x;y)=(${F1};\,${F2})$. Calcule o trabalho de $F$ de $(0;0)$ a $(${c};${d})$: a) pela poligonal $(0;0)\to(${c};0)\to(${c};${d})$; b) pelo segmento de reta. Na caixa, escreva os dois valores.</p>`,
        dicas: [R`Em cada troço, parametriza e calcula $\int F(g(t))\cdot g'(t)\,dt$.`, R`No segmento: $g(t)=(${c}t;${d}t)$, $t\in[0;1]$.`],
        passos: [R`a) $(t;0)$, $t\in[0;${c}]$: $F\cdot(1;0)=t^2$, dá $${C.frac(c ** 3, 3)}$. Depois $(${c};t)$, $t\in[0;${d}]$: $F\cdot(0;1)=${b * c}$, dá $${b * c * d}$. Total: $${C.frac(...P1)}$.`, R`b) $F(g(t))\cdot(${c};${d})=(${C.soma([[a * d, 't'], [c * c, 't^2']])})\cdot${c}+${b * c}t\cdot${d}=${(a + b) * c * d}t+${c ** 3}t^2$, e $\int_0^1=${C.frac(...P2)}$.`, R`Os valores são diferentes: $F$ não é um gradiente (de facto $\frac{\partial F_1}{\partial y}=${a}\ne${b}=\frac{\partial F_2}{\partial x}$).`],
        solucao: R`<p>a) $${C.frac(...P1)}$; b) $${C.frac(...P2)}$.</p>` };
    },
  };
  const X = (k, p) => Object.assign({ gerar: k }, G[k](p));
  C.materia({
    id: 'linha', ordem: 8, grupo: 'Cálculo integral', curto: 'Curvas e integrais de linha',
    titulo: 'Curvas, caminhos e integrais de linha',
    resumo: R`Caminhos e vetor tangente, comprimento, integrais de linha de campos escalares (massa, centro de massa) e de campos vetoriais (trabalho).`,
    modelos: ['gradiente.linhas', 'novo2.escalar', 'novo2.trabalho'],
    aprender: [
      { cap: 'Caminhos', tipo: 'def', titulo: 'Caminho, curva e vetor tangente', modelo: 'linhas', estado: { g: '(1,2cos t; sen t)', ga: '0', gb: '2pi', t: 1, reta: true },
        texto: R`<p>Um <b>caminho</b> é $g:[a;b]\to\mathbb R^n$ contínuo; a <b>curva</b> é a sua imagem. Se $g$ é $C^1$, $g'(t)$ é o <b>vetor tangente</b> (a velocidade) e a reta tangente em $g(t_0)$ é $g(t_0)+s\,g'(t_0)$.</p><p>$g$ é <b>regular</b> se é $C^1$ e $g'(t)\ne0$ para todo o $t$.</p>` },
      { tipo: 'obs', titulo: 'A mesma curva, outro caminho', modelo: 'linhas', estado: { g: '(1,2cos(2t); sen(2t))', ga: '0', gb: 'pi', t: 0.5, reta: true },
        texto: R`<p>$h(s)=g(\phi(s))$, com $\phi$ bijetiva e $C^1$, é uma <b>reparametrização</b>: percorre a mesma curva a outra velocidade. Se $\phi'>0$ mantém o sentido; se $\phi'<0$ inverte-o.</p>` },
      { cap: 'Comprimento', tipo: 'def', titulo: 'Comprimento', modelo: 'escalar', estado: { g: '(t - sen t; 1 - cos t)', ga: '0', gb: '2pi', rho: '1', n: 4 },
        texto: R`<p>O comprimento de um caminho $C^1$ é</p>$$L(g)=\int_a^b\|g'(t)\|\,dt.$$<p>É o supremo dos comprimentos das poligonais inscritas: cada segmento de $g(t_i)$ a $g(t_{i+1})$ tem comprimento $\approx\|g'(t_i)\|\,\Delta t$.</p>`,
        experimenta: R`aumenta o número de segmentos e compara a poligonal com $L$.` },
      { tipo: 'prop', titulo: 'Não depende da parametrização', modelo: 'escalar', estado: { g: '(cos(t^2); sen(t^2))', ga: '0', gb: 'sqrt(2pi)', rho: '1', n: 6 },
        texto: R`<p>Reparametrizações dão o mesmo comprimento: $\int_c^d\|g'(\phi(s))\|\,|\phi'(s)|\,ds=\int_a^b\|g'(t)\|\,dt$ (mudança de variável $t=\phi(s)$).</p><p>Aqui a circunferência é percorrida com velocidade variável e o comprimento continua a ser $2\pi$.</p>` },
      { cap: 'Campos escalares', tipo: 'def', titulo: 'Integral de linha de um campo escalar', modelo: 'escalar', estado: { g: '(cos t; sen t; t/4)', ga: '0', gb: '2pi', rho: 'z', n: 6 },
        texto: R`<p>Para $f$ contínua sobre a curva:</p>$$\int_g f\,ds=\int_a^b f(g(t))\,\|g'(t)\|\,dt.$$<p>Se $f$ é a densidade de um fio, é a <b>massa</b>. Para curvas no plano é a área da «cortina» entre a curva e o gráfico de $f$. Não depende da parametrização nem do sentido.</p>` },
      { tipo: 'ex', titulo: 'Centro de massa e inércia de um fio', modelo: 'escalar', estado: { g: '(cos t; sen t; t/4)', ga: '0', gb: '2pi', rho: '1+y', n: 6 },
        texto: R`<p>Massa $M=\int_g\rho\,ds$, centro de massa $\bar x_i=\frac1M\int_gx_i\,\rho\,ds$, momento de inércia em relação ao eixo dos $z$: $I_z=\int_g(x^2+y^2)\rho\,ds$.</p><p>Escreve a densidade e lê os três valores.</p>` },
      { cap: 'Campos vetoriais', tipo: 'def', titulo: 'Integral de linha de um campo vetorial', modelo: 'trabalho', estado: { F: '(-y; x; z)', g: '(cos t; sen t; t/4)', ga: '0', gb: '2pi', phi: '', t: 0.6, inv: false },
        texto: R`<p>O <b>trabalho</b> de $F$ ao longo de $g$ é</p>$$\int_gF\cdot dr=\int_a^bF(g(t))\cdot g'(t)\,dt.$$<p>Também se escreve $\int_gF_1\,dx+F_2\,dy+F_3\,dz$. Só conta a componente de $F$ na direção do movimento.</p>` },
      { tipo: 'prop', titulo: 'O sentido importa', modelo: 'trabalho', estado: { F: '(-y; x; z)', g: '(cos t; sen t; t/4)', ga: '0', gb: '2pi', phi: '', t: 1, inv: true },
        texto: R`<p>Reparametrizações que mantêm o sentido dão o mesmo trabalho; as que o invertem trocam-lhe o sinal: $\int_{-g}F\cdot dr=-\int_gF\cdot dr$.</p><p>Ao contrário do integral de um campo escalar, que não muda.</p>` },
      { tipo: 'ex', titulo: 'Circulação numa circunferência', modelo: 'trabalho', estado: { F: '(-y; x)', g: '(cos t; sen t)', ga: '0', gb: '2pi', phi: '', t: 1, inv: false },
        texto: R`<p>$F=(-y;x)$ e $g(t)=(\cos t;\operatorname{sen}t)$: $F(g(t))\cdot g'(t)=\operatorname{sen}^2t+\cos^2t=1$, logo $\oint F\cdot dr=2\pi$.</p><p>O campo é sempre tangente à circunferência e no sentido do movimento.</p>` },
    ],
    aquecimento: [
      { p: R`O comprimento da hélice $g(t)=(\cos t;\operatorname{sen}t;t)$, $t\in[0;2\pi]$, é:`, op: [R`$2\pi$`, R`$2\sqrt2\,\pi$`, R`$4\pi$`, R`$\sqrt2\,\pi$`], certa: 1, porque: R`$\|g'(t)\|=\|(-\operatorname{sen}t;\cos t;1)\|=\sqrt2$, logo $L=2\pi\sqrt2$.` },
      { p: R`Inverter o sentido de percurso…`, op: [R`muda o sinal de $\int_g f\,ds$ e de $\int_g F\cdot dr$`, R`muda o sinal de $\int_gF\cdot dr$ mas não de $\int_gf\,ds$`, R`não muda nenhum dos dois`, R`muda o sinal de $\int_gf\,ds$ mas não de $\int_gF\cdot dr$`], certa: 1, porque: R`$ds=\|g'\|dt$ é sempre positivo; $F\cdot g'$ troca de sinal com $g'$.` },
      { p: R`Se $F$ é sempre perpendicular a $g'(t)$ ao longo do caminho, então $\int_gF\cdot dr$…`, op: [R`é $0$`, R`é o comprimento`, R`é $\|F\|$`, R`não se pode saber`], certa: 0, porque: R`A integranda $F(g(t))\cdot g'(t)$ é identicamente nula.` },
    ],
    exercicios: [
      { titulo: 'Comprimento de uma hélice', tipo: 'comprimento', gerar: 'helice', resposta: '10pi', modelo: 'escalar', estado: { g: '(3cos t; 3sen t; 4t)', ga: '0', gb: '2pi', rho: '1' },
        enunciado: R`<p>Calcule o comprimento de $g(t)=(3\cos t;\,3\operatorname{sen}t;\,4t)$, $t\in[0;2\pi]$.</p>`,
        dicas: [R`$L=\int\|g'(t)\|\,dt$.`],
        passos: [R`$g'(t)=(-3\operatorname{sen}t;\,3\cos t;\,4)$.`, R`$\|g'(t)\|=\sqrt{9+16}=5$.`, R`$L=\int_0^{2\pi}5\,dt=10\pi$.`],
        solucao: R`<p>$L=10\pi$.</p>` },
      X('cicloide', { r: 1, k: 1 }),
      { titulo: 'Massa de um fio circular', tipo: 'campo escalar', gerar: 'massa', resposta: '8pi', modelo: 'escalar', estado: { g: '(2cos t; 2sen t)', ga: '0', gb: '2pi', rho: 'x^2' },
        enunciado: R`<p>Um fio tem a forma da circunferência $x^2+y^2=4$ e densidade $\rho(x;y)=x^2$. Calcule a massa.</p>`,
        dicas: [R`$g(t)=(2\cos t;2\operatorname{sen}t)$, $\|g'\|=2$.`],
        passos: [R`$M=\int_0^{2\pi}(2\cos t)^2\cdot2\,dt=8\int_0^{2\pi}\cos^2t\,dt$.`, R`$\int_0^{2\pi}\cos^2t\,dt=\pi$.`, R`$M=8\pi$.`],
        solucao: R`<p>$M=8\pi$.</p>` },
      X('helice2', { a: 1, c: 1 }),
      { titulo: 'Trabalho numa parábola', tipo: 'campo vetorial', gerar: 'parabola', resposta: '11/15', modelo: 'trabalho', estado: { F: '(x^2; xy)', g: '(t; t^2)', ga: '0', gb: '1', phi: '' },
        enunciado: R`<p>Calcule $\int_g x^2\,dx+xy\,dy$ ao longo da parábola $y=x^2$, de $(0;0)$ a $(1;1)$.</p>`,
        dicas: [R`$g(t)=(t;t^2)$, $t\in[0;1]$.`],
        passos: [R`$g'(t)=(1;2t)$, $F(g(t))=(t^2;t^3)$.`, R`$F\cdot g'=t^2+2t^4$.`, R`$\int_0^1(t^2+2t^4)\,dt=\frac13+\frac25=\frac{11}{15}$.`],
        solucao: R`<p>$\frac{11}{15}$.</p>` },
      X('grafico', { s: 2 }),
      X('segmento', { a1: 0, a2: 1, d1: 3, d2: 4 }),
      X('caminho', { a: 1, b: 2, c: 1, d: 1 }),
    ],
    geradores: Object.assign(G, {
      helice() {
        const [a, b, c] = C.escolher([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]]);
        return { titulo: 'Comprimento de uma hélice', tipo: 'comprimento', _p: { a, b }, resposta: `${2 * c}pi`, modelo: 'escalar', estado: { g: `(${a}cos t; ${a}sen t; ${b}t)`, ga: '0', gb: '2pi', rho: '1' },
          enunciado: R`<p>Calcule o comprimento de $g(t)=(${a}\cos t;\,${a}\operatorname{sen}t;\,${b}t)$, $t\in[0;2\pi]$.</p>`,
          dicas: [R`$L=\int\|g'(t)\|\,dt$.`],
          passos: [R`$\|g'(t)\|=\sqrt{${a * a}+${b * b}}=${c}$.`, R`$L=${2 * c}\pi$.`],
          solucao: R`<p>$L=${2 * c}\pi$.</p>` };
      },
      massa() {
        const r = C.ri(1, 3), y = C.escolher(['x', 'y']);
        return { titulo: 'Massa de um fio circular', tipo: 'campo escalar', _p: { r, y }, resposta: `${r * r * r}pi`, modelo: 'escalar', estado: { g: `(${r}cos t; ${r}sen t)`, ga: '0', gb: '2pi', rho: `${y}^2` },
          enunciado: R`<p>Um fio tem a forma da circunferência $x^2+y^2=${r * r}$ e densidade $\rho(x;y)=${y}^2$. Calcule a massa.</p>`,
          dicas: [R`$\|g'\|=${r}$ e $\int_0^{2\pi}${y === 'x' ? '\\cos' : '\\operatorname{sen}'}^2t\,dt=\pi$.`],
          passos: [R`$M=\int_0^{2\pi}${r * r}${y === 'x' ? '\\cos' : '\\operatorname{sen}'}^2t\cdot${r}\,dt=${r * r * r}\pi$.`],
          solucao: R`<p>$M=${r * r * r}\pi$.</p>` };
      },
      parabola() {
        const a = C.ri(1, 4);
        return { titulo: 'Trabalho numa parábola', tipo: 'campo vetorial', _p: { a }, resposta: `${5 + 6 * a}/15`, modelo: 'trabalho', estado: { F: `(x^2; ${a}xy)`, g: '(t; t^2)', ga: '0', gb: '1', phi: '' },
          enunciado: R`<p>Calcule $\int_g x^2\,dx+${a === 1 ? '' : a}xy\,dy$ ao longo de $y=x^2$, de $(0;0)$ a $(1;1)$.</p>`,
          dicas: [R`$g(t)=(t;t^2)$.`],
          passos: [R`$F\cdot g'=t^2+${2 * a}t^4$.`, R`$\int_0^1=\frac13+\frac{${2 * a}}5=${C.frac(5 + 6 * a, 15)}$.`],
          solucao: R`<p>$${C.frac(5 + 6 * a, 15)}$.</p>` };
      },
    }),
  });
})();
