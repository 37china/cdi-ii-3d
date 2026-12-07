/* Programa · 11. Campos vetoriais gradientes de campos escalares. */
(function () {
  const R = String.raw, C = window.CDI;
  const fr = (p, q = 1) => { const m = (a, b) => (b ? m(b, a % b) : Math.abs(a)), d = m(p, q) * (q < 0 ? -1 : 1); p /= d; q /= d; return q === 1 ? String(p) : `${p}/${q}`; };
  const FPOT = 'Na caixa, escreve um potencial $\\varphi$ (a constante que somares não conta), por exemplo <code>x^2 y + sen(y)</code>.';
  const G = {
    forarig(p) {
      p = p || { v: C.ri(1, 3), k: C.ri(1, 3) };
      const { v, k } = p, kk = k === 1 ? '' : k;
      const V = { 1: [R`x^2+y^2`, `${k}*ln(x^2+y^2)/2`, R`\frac{${k === 1 ? '1' : k}}{2}\ln(x^2+y^2)`, `(${k}x/(x^2+y^2); ${k}y/(x^2+y^2))`], 2: [R`(x^2+y^2)^2`, `-${k}/(2(x^2+y^2))`, R`-\frac{${k === 1 ? '1' : k}}{2(x^2+y^2)}`, `(${k}x/(x^2+y^2)^2; ${k}y/(x^2+y^2)^2)`], 3: [R`(x^2+y^2)^{3/2}`, `-${k}/sqrt(x^2+y^2)`, R`-\frac{${k === 1 ? '1' : k}}{\sqrt{x^2+y^2}}`, `(${k}x/(x^2+y^2)^(3/2); ${k}y/(x^2+y^2)^(3/2))`] }[v];
      return { titulo: 'Gradiente fora da origem', tipo: 'domínio', resposta: V[1], tipoResp: 'fnc', formato: FPOT, modelo: 'vetorial', estado: { F: V[3] }, _p: p,
        enunciado: R`<p>Mostre que $F=\frac{${kk}(x;y)}{${V[0]}}$ é gradiente em $\mathbb R^2\setminus\{0\}$, apesar de este conjunto não ser simplesmente conexo.</p>`,
        dicas: [R`Procura $\varphi$ que só dependa de $u=x^2+y^2$: $\nabla\varphi=\varphi'(u)\,(2x;2y)$.`],
        passos: [R`Queremos $2\varphi'(u)=\frac{${k}}{${v === 1 ? 'u' : v === 2 ? 'u^2' : 'u^{3/2}'}}$.`, R`$\varphi=${V[2]}$ está definida e é $C^1$ em $\mathbb R^2\setminus\{0\}$, e $\nabla\varphi=F$ (confirma derivando).`, R`A condição «simplesmente conexo» é suficiente, não necessária: aqui não é precisa.`],
        solucao: R`<p>$F=\nabla\varphi$ com $\varphi=${V[2]}$.</p>` };
    },
    fechado3(p) {
      p = p || { k: C.ri(1, 3), R: C.ri(1, 2), c: C.ri(-1, 1), e: C.ri(0, 2) };
      const { k, R: Rr, c, e } = p, kk = k === 1 ? '' : k, g = ['0', 'z^2', 'e^z'][e], gS = ['0', 'z^2', 'e^z'][e];
      return { titulo: 'Fechado mas não gradiente em ℝ³', tipo: 'contraexemplo', resposta: `${2 * k}pi`, modelo: 'trabalho', estado: { F: `(-${k}y/(x^2+y^2); ${k}x/(x^2+y^2); ${gS})`, g: `(${Rr}cos t; ${Rr}sen t; ${c})`, ga: '0', gb: '2pi', phi: '' }, _p: p,
        enunciado: R`<p>Seja $F=\Big(\frac{-${kk}y}{x^2+y^2};\,\frac{${kk}x}{x^2+y^2};\,${g}\Big)$ em $D=\{(x;y;z): x^2+y^2>0\}$. Mostre que $F$ é fechado e que não é gradiente em $D$. Na caixa, escreva o trabalho de $F$ na circunferência $x^2+y^2=${Rr * Rr}$, $z=${c}$ (sentido direto).</p>`,
        dicas: [R`Calcula $\operatorname{rot}F$.`, R`Parametriza a circunferência: $(${Rr}\cos t;${Rr}\operatorname{sen}t;${c})$.`],
        passos: [R`$\frac{\partial F_2}{\partial x}-\frac{\partial F_1}{\partial y}=${kk}\frac{y^2-x^2}{(x^2+y^2)^2}-${kk}\frac{y^2-x^2}{(x^2+y^2)^2}=0$; as outras componentes do rotacional são $0$ porque $F_3$ só depende de $z$ e $F_1,F_2$ não dependem de $z$.`, R`Na circunferência ($z$ constante, $dz=0$): $F\cdot g'=\frac{${k * Rr * Rr}(\operatorname{sen}^2t+\cos^2t)}{${Rr * Rr}}=${k}$, logo $\oint=${2 * k}\pi$.`, R`Um gradiente teria trabalho nulo num caminho fechado: $F$ não é gradiente em $D$ (que não é simplesmente conexo).`],
        solucao: R`<p>$\operatorname{rot}F=0$ e $\oint F\cdot dr=${2 * k}\pi\ne0$.</p>` };
    },
    anula(p) {
      p = p || { a: C.ri(1, 3), b: C.ri(-2, 2), c: C.ri(0, 1), d: C.riNZ(-2, 2) };
      const { a, b, c, d } = p, F1 = C.soma([[2 * a, 'xy'], [b, '']]), F2 = C.soma([[a, 'x^2'], [3 * c, 'y^2'], [d, '']]), phi = C.soma([[a, 'x^2y'], [b, 'x'], [c, 'y^3'], [d, 'y']]);
      return { titulo: 'O potencial que se anula na origem', tipo: 'potencial', resposta: phi, tipoResp: 'fn', _p: p,
        enunciado: R`<p>Mostre que $F=(${F1};\,${F2})$ é gradiente em $\mathbb R^2$ e determine o potencial $\varphi$ com $\varphi(0;0)=0$.</p>`,
        dicas: [R`Fechado em $\mathbb R^2$ chega.`],
        passos: [R`$\frac{\partial F_1}{\partial y}=${2 * a}x=\frac{\partial F_2}{\partial x}$, e $\mathbb R^2$ é simplesmente conexo.`, R`$\varphi=${C.soma([[a, 'x^2y'], [b, 'x']])}+c(y)$ e $\frac{\partial\varphi}{\partial y}=${C.soma([[a, 'x^2']])}+c'(y)=${F2}$: $c(y)=${C.soma([[c, 'y^3'], [d, 'y']])}+k$.`, R`$\varphi(0;0)=0$ dá $k=0$.`],
        solucao: R`<p>$\varphi=${phi}$.</p>` };
    },
    dois(p) {
      p = p || { k: C.ri(1, 2), m: C.ri(1, 2), n: C.ri(1, 3) };
      const { k, m, n } = p, kk = k === 1 ? '' : k, mm = m === 1 ? '' : m, nn = n === 1 ? '' : n;
      const phi = R`${kk}x^2y+${mm}xz^2+${nn}yz`;
      return { titulo: 'Dois parâmetros', tipo: 'potencial', resposta: `(${2 * k};${n})`, _p: p,
        formato: R`Escreve $(a;b)$, por exemplo <code>(3;-1)</code>.`,
        enunciado: R`<p>Determine $a$ e $b$ para que $F=(axy+${mm}z^2;\ ${kk}x^2+${nn}z;\ ${2 * m}xz+by)$ seja gradiente em $\mathbb R^3$, e calcule um potencial.</p>`,
        dicas: [R`$\mathbb R^3$ é simplesmente conexo: basta que $F$ seja fechado (as três igualdades de derivadas cruzadas).`],
        passos: [R`$\frac{\partial F_1}{\partial y}=ax$ e $\frac{\partial F_2}{\partial x}=${2 * k}x$: $a=${2 * k}$.`, R`$\frac{\partial F_2}{\partial z}=${n}$ e $\frac{\partial F_3}{\partial y}=b$: $b=${n}$. E $\frac{\partial F_1}{\partial z}=${2 * m}z=\frac{\partial F_3}{\partial x}$ já se verifica.`, R`$\varphi=\int(${2 * k}xy+${mm}z^2)\,dx=${kk}x^2y+${mm}xz^2+c(y;z)$; comparando com $F_2$ e $F_3$: $c=${nn}yz$.`],
        solucao: R`<p>$a=${2 * k}$, $b=${n}$, $\varphi=${phi}$.</p>` };
    },
    buracos(p) {
      p = p || { k: C.escolher([1, 2, 3, -1, -2]) };
      const { k } = p, kk = k === 1 ? '+' : k === -1 ? '-' : (k > 0 ? '+' : '') + k, tot = 2 * (1 + k);
      const tT = C.piT(tot);
      return { titulo: 'Um campo com dois buracos', tipo: 'domínio', resposta: [tot === 0 ? '0' : `${tot}pi`, '2pi'], _p: p,
        formato: R`Escreve os dois valores separados por <code>;</code>.`,
        enunciado: R`<p>Seja $F=\frac{(-y;\,x-1)}{(x-1)^2+y^2}${kk}\frac{(-y;\,x+1)}{(x+1)^2+y^2}$, definido fora de $(1;0)$ e $(-1;0)$. Calcule $\oint F\cdot dr$ na circunferência $x^2+y^2=4$ e na circunferência $(x-1)^2+y^2=\frac14$, ambas no sentido direto.</p>`,
        dicas: [R`Cada parcela é um vórtice centrado num dos buracos: dá $2\pi$ à volta do seu centro e $0$ num caminho que não o rodeia.`, R`Fora dos dois pontos, $\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}=0$ (para cada parcela).`],
        passos: [R`$V_1=\frac{(-y;x-1)}{(x-1)^2+y^2}$ é o vórtice centrado em $(1;0)$: em circunferências à volta de $(1;0)$ dá $2\pi$; em curvas que não rodeiam $(1;0)$ dá $0$ (Green, com rotacional nulo). O mesmo para $V_2$ e $(-1;0)$.`, R`$x^2+y^2=4$ rodeia os dois pontos: $\oint=2\pi${kk}\cdot2\pi=${tT}$.`.replace('+\\cdot', '+').replace('-\\cdot', '-'), R`$(x-1)^2+y^2=\frac14$ só rodeia $(1;0)$: $\oint=2\pi+0=2\pi$.`],
        solucao: R`<p>$${tT}$ e $2\pi$.</p>` };
    },
    angulo(p) {
      const L = [[[1, 0], 0, '0'], [[1, 1], 1, R`\frac\pi4`], [[0, 2], 2, R`\frac\pi2`], [[-1, 1], 3, R`\frac{3\pi}4`], [[-1, -1], -3, R`-\frac{3\pi}4`], [[0, -1], -2, R`-\frac\pi2`], [[2, -2], -1, R`-\frac\pi4`], [[3, 0], 0, '0'], [[0, 3], 2, R`\frac\pi2`]];
      p = p || (() => { let i = C.ri(0, L.length - 1), j = C.ri(0, L.length - 1); while (L[j][1] === L[i][1]) j = C.ri(0, L.length - 1); return { i, j }; })();
      const [P, a, aT] = L[p.i], [Q, b, bT] = L[p.j], d = b - a, w = fr(d, 4), wT = C.piT(d, 4);
      return { titulo: 'O ângulo como potencial', tipo: 'domínio', resposta: `${w}*pi`, _p: p,
        enunciado: R`<p>Seja $F=\frac{(-y;x)}{x^2+y^2}$ em $D=\mathbb R^2\setminus\{(x;0):\ x\le0\}$ (o plano sem o semieixo negativo dos $x$). Calcule o trabalho de $F$ de $(${P.join(';')})$ a $(${Q.join(';')})$ ao longo de qualquer caminho contido em $D$.</p>`,
        dicas: [R`Em $D$, o ângulo polar $\theta(x;y)\in\,]-\pi;\pi[$ é uma função $C^1$, e $\nabla\theta=F$.`],
        passos: [R`$D$ é simplesmente conexo e $F$ é fechado em $D$; um potencial é o ângulo polar $\theta\in\,]-\pi;\pi[$ (que é contínuo em $D$, porque o corte ficou de fora).`, R`$\theta(${P.join(';')})=${aT}$ e $\theta(${Q.join(';')})=${bT}$.`, R`Trabalho $=\theta(${Q.join(';')})-\theta(${P.join(';')})=${wT}$.`],
        solucao: R`<p>$${wT}$.</p>` };
    },
  };
  const X = (k, p) => Object.assign({ gerar: k }, G[k](p));
  const VORT = '(-y/(x^2+y^2); x/(x^2+y^2))';
  C.materia({
    id: 'gradientes', ordem: 11, grupo: 'Cálculo integral', curto: 'Campos gradientes', paginas: 'pp. 50 e 52',
    titulo: 'Campos vetoriais gradientes de campos escalares',
    resumo: R`Quando é que $F=\nabla\varphi$: campos fechados, domínios simplesmente conexos, o vórtice e como calcular o potencial.`,
    modelos: ['novo2.trabalho', 'green.potencial', 'novo.vetorial'],
    aprender: [
      { cap: 'Condições', tipo: 'def', titulo: 'Campo gradiente', modelo: 'vetorial', estado: { F: '(2x; -2y)', p: [0.8, 0.4], linha: true },
        texto: R`<p>$F:D\to\mathbb R^n$ é <b>gradiente</b> (ou conservativo) em $D$ se existe $\varphi\in C^1(D)$ com $F=\nabla\varphi$. As linhas de campo cruzam os conjuntos de nível de $\varphi$ em ângulo reto.</p><p>Aqui $F=(2x;-2y)=\nabla(x^2-y^2)$.</p>` },
      { tipo: 'prop', titulo: 'Condição necessária: F fechado', modelo: 'trabalho', estado: { F: '(2xy+z; x^2+2yz; x+y^2)', g: '(cos t; sen t; t/4)', ga: '0', gb: '2pi', phi: '', t: 1 },
        texto: R`<p>Se $F=\nabla\varphi$ é de classe $C^1$, então $\frac{\partial F_i}{\partial x_j}=\frac{\partial^2\varphi}{\partial x_j\partial x_i}=\frac{\partial F_j}{\partial x_i}$ (Schwarz): a Jacobiana $DF$ é <b>simétrica</b>. Um campo assim chama-se <b>fechado</b>.</p><p>Em $\mathbb R^2$: $\frac{\partial F_1}{\partial y}=\frac{\partial F_2}{\partial x}$. Em $\mathbb R^3$: $\operatorname{rot}F=0$.</p>` },
      { tipo: 'def', titulo: 'Simplesmente conexo', modelo: 'potencial', estado: { F: VORT, phi: '', mapa: true, A: [1.4, 0.2], B: [-1.2, 0.6], K: [0.2, -1.7] },
        texto: R`<p>Um aberto $D$ conexo por arcos é <b>simplesmente conexo</b> se toda a curva fechada em $D$ se pode deformar continuamente, dentro de $D$, até um ponto. Convexos e conjuntos em estrela são simplesmente conexos.</p><p>$\mathbb R^2\setminus\{0\}$ não é: uma circunferência à volta da origem não encolhe sem passar por ela.</p>` },
      { cap: 'Teorema', tipo: 'teo', titulo: 'Fechado em simplesmente conexo ⇒ gradiente', modelo: 'potencial', estado: { F: '(x+y; x+e^y+1)', phi: 'xy+x^2/2+e^y+y', mapa: true },
        texto: R`<p>Se $F$ é $C^1$ e fechado num aberto <b>simplesmente conexo</b> $D$, então $F$ é gradiente em $D$.</p>`,
        demo: R`<p>Num conjunto em estrela em relação a $0$, define-se $\varphi(x)=\int_0^1F(tx)\cdot x\,dt$ (o trabalho no segmento de $0$ a $x$). Derivando dentro do integral e usando a simetria de $DF$, $\frac{\partial\varphi}{\partial x_i}=\int_0^1\frac{d}{dt}\big(tF_i(tx)\big)dt=F_i(x)$. No caso geral usa-se Green (em $\mathbb R^2$) ou Stokes para mostrar que os integrais não dependem do caminho.</p>` },
      { tipo: 'contra', titulo: 'O vórtice', modelo: 'potencial', estado: { F: VORT, phi: '', mapa: true, A: [1.4, 0.2], B: [-1.2, 0.6], K: [0.2, -1.7] },
        texto: R`<p>$F=\frac{(-y;x)}{x^2+y^2}$ é fechado em $\mathbb R^2\setminus\{0\}$, mas $\oint F\cdot dr=2\pi$ na circunferência unitária: <b>não é gradiente</b>. O domínio não é simplesmente conexo.</p><p>Em $\{x>0\}$ (simplesmente conexo) já é: $F=\nabla\arctan\frac yx$.</p>` },
      { cap: 'Métodos', tipo: 'met', titulo: 'Calcular um potencial', modelo: 'trabalho', estado: { F: '(2xy+z; x^2+2yz; x+y^2)', g: '(t; t; t)', ga: '0', gb: '1', phi: 'x^2y+xz+y^2z', t: 1 },
        texto: R`<p>Para $F=(2xy+z;\,x^2+2yz;\,x+y^2)$:</p><ol><li>$\varphi=\int(2xy+z)\,dx=x^2y+xz+c(y;z)$.</li><li>$\frac{\partial\varphi}{\partial y}=x^2+\frac{\partial c}{\partial y}=x^2+2yz$, logo $c=y^2z+k(z)$.</li><li>$\frac{\partial\varphi}{\partial z}=x+y^2+k'(z)=x+y^2$, logo $k$ é constante.</li></ol><p>$\varphi=x^2y+xz+y^2z$. Escreve-o na caixa e a app confirma.</p>` },
      { tipo: 'obs', titulo: 'Em ℝ³ os buracos são outros', modelo: 'trabalho', estado: { F: '(-y/(x^2+y^2); x/(x^2+y^2); 0)', g: '(cos t; sen t; t/4)', ga: '0', gb: '2pi', phi: '', t: 1 },
        texto: R`<p>$\mathbb R^3\setminus\{0\}$ <b>é</b> simplesmente conexo (um laço desvia-se do ponto). $\mathbb R^3$ sem o eixo dos $z$ não é. O vórtice $\frac{(-y;x;0)}{x^2+y^2}$ é fechado neste último e o trabalho numa volta à volta do eixo é $2\pi$: não é gradiente.</p>` },
      { tipo: 'ex', titulo: 'Campos centrais', modelo: 'vetorial', estado: { F: '(x; y; z)', z0: 0.4, linha: true },
        texto: R`<p>$F(x)=h(\|x\|)\,x$ é gradiente em $\mathbb R^n\setminus\{0\}$: $F=\nabla H(\|x\|)$ com $H'(r)=r\,h(r)$. Exemplo: o campo gravítico $-\frac{x}{\|x\|^3}=\nabla\frac1{\|x\|}$.</p>` },
    ],
    aquecimento: [
      { p: R`$F=(P;Q)$ é $C^1$ em $\mathbb R^2$ e $\frac{\partial P}{\partial y}=\frac{\partial Q}{\partial x}$. Então $F$ é gradiente em $\mathbb R^2$?`, op: [R`Sim: $\mathbb R^2$ é simplesmente conexo`, R`Não necessariamente`, R`Só se $F$ for limitado`, R`Só se $P=Q$`], certa: 0, porque: R`Fechado num simplesmente conexo implica gradiente.` },
      { p: R`Qual destes conjuntos é simplesmente conexo?`, op: [R`$\mathbb R^2\setminus\{(0;0)\}$`, R`$\mathbb R^3\setminus\{(0;0;0)\}$`, R`$\mathbb R^3$ sem o eixo dos $z$`, R`uma coroa circular`], certa: 1, porque: R`Em $\mathbb R^3$, um laço pode sempre desviar-se de um ponto.` },
      { p: R`$F=\frac{(x;y)}{x^2+y^2}$ em $\mathbb R^2\setminus\{0\}$ é…`, op: [R`gradiente, de $\tfrac12\ln(x^2+y^2)$`, R`fechado mas não gradiente`, R`não fechado`, R`gradiente de $\arctan\frac yx$`], certa: 0, porque: R`$\nabla\tfrac12\ln(x^2+y^2)=\frac{(x;y)}{x^2+y^2}$. O domínio não ser simplesmente conexo não impede um campo de ser gradiente.` },
    ],
    exercicios: [
      { titulo: 'Escolher o parâmetro', tipo: 'potencial', gerar: 'parametro', resposta: '2', modelo: 'trabalho', estado: { F: '(2xy+z^2; x^2+z; 2xz+y)', g: '(t; t; t)', ga: '0', gb: '1', phi: 'x^2y+xz^2+yz' },
        enunciado: R`<p>Determine $a$ para que $F=(axy+z^2;\,x^2+z;\,2xz+y)$ seja gradiente em $\mathbb R^3$ e calcule um potencial. Na caixa, escreva $a$.</p>`,
        dicas: [R`$\mathbb R^3$ é simplesmente conexo: basta que $F$ seja fechado.`],
        passos: [R`$\frac{\partial F_1}{\partial y}=ax$ e $\frac{\partial F_2}{\partial x}=2x$: $a=2$.`, R`$\frac{\partial F_1}{\partial z}=2z=\frac{\partial F_3}{\partial x}$ e $\frac{\partial F_2}{\partial z}=1=\frac{\partial F_3}{\partial y}$.`, R`$\varphi=\int(2xy+z^2)\,dx=x^2y+xz^2+c(y;z)$; comparando com $F_2$ e $F_3$: $c=yz$.`],
        solucao: R`<p>$a=2$, $\varphi=x^2y+xz^2+yz$.</p>` },
      X('forarig', { v: 1, k: 1 }),
      X('fechado3', { k: 1, R: 1, c: 0, e: 0 }),
      { titulo: 'Potencial e trabalho', tipo: 'potencial', gerar: 'exp', resposta: 'e+pi^2/4', modelo: 'trabalho', estado: { F: '(e^x sen y; e^x cos y + 2y)', g: '(t; pi t/2)', ga: '0', gb: '1', phi: 'e^x sen y + y^2' },
        enunciado: R`<p>Determine um potencial de $F=(e^x\operatorname{sen}y;\,e^x\cos y+2y)$ e calcule o trabalho de $(0;0)$ a $\big(1;\frac\pi2\big)$.</p>`,
        dicas: [R`Integra a primeira componente em ordem a $x$.`],
        passos: [R`$\varphi=e^x\operatorname{sen}y+c(y)$; $\frac{\partial\varphi}{\partial y}=e^x\cos y+c'(y)$, logo $c=y^2$.`, R`Trabalho $=\varphi\big(1;\frac\pi2\big)-\varphi(0;0)=e+\frac{\pi^2}4$.`],
        solucao: R`<p>$\varphi=e^x\operatorname{sen}y+y^2$; trabalho $e+\frac{\pi^2}{4}$.</p>` },
      X('anula', { a: 1, b: 0, c: 0, d: 1 }),
      X('dois', { k: 1, m: 1, n: 1 }),
      X('buracos', { k: 1 }),
      X('angulo', { i: 0, j: 3 }),
    ],
    geradores: Object.assign(G, {
      parametro() {
        const k = C.ri(1, 3), a = 2 * k;
        return { titulo: 'Escolher o parâmetro', tipo: 'potencial', resposta: String(a), _p: { k }, modelo: 'trabalho', estado: { F: `(${a}xy+z^2; ${k}x^2+z; 2xz+y)`, g: '(t; t; t)', ga: '0', gb: '1', phi: `${k}x^2y+xz^2+yz` },
          enunciado: R`<p>Determine $a$ para que $F=(axy+z^2;\,${k === 1 ? '' : k}x^2+z;\,2xz+y)$ seja gradiente em $\mathbb R^3$ e calcule um potencial. Na caixa, escreva $a$.</p>`,
          dicas: [R`Basta que as derivadas cruzadas coincidam.`],
          passos: [R`$\frac{\partial F_1}{\partial y}=ax$, $\frac{\partial F_2}{\partial x}=${2 * k}x$: $a=${a}$.`, R`As outras igualdades verificam-se ($2z$ e $1$).`, R`$\varphi=${k === 1 ? '' : k}x^2y+xz^2+yz$.`],
          solucao: R`<p>$a=${a}$, $\varphi=${k === 1 ? '' : k}x^2y+xz^2+yz$.</p>` };
      },
      exp() {
        const b = C.ri(1, 3);
        return { titulo: 'Potencial e trabalho', tipo: 'potencial', _p: { b }, resposta: `e+${b}pi^2/4`, modelo: 'trabalho', estado: { F: `(e^x sen y; e^x cos y + ${2 * b}y)`, g: '(t; pi t/2)', ga: '0', gb: '1', phi: `e^x sen y + ${b}y^2` },
          enunciado: R`<p>Determine um potencial de $F=(e^x\operatorname{sen}y;\,e^x\cos y+${2 * b}y)$ e calcule o trabalho de $(0;0)$ a $\big(1;\frac\pi2\big)$.</p>`,
          dicas: [R`Integra a primeira componente em ordem a $x$.`],
          passos: [R`$\varphi=e^x\operatorname{sen}y+${b === 1 ? '' : b}y^2$.`, R`Trabalho $=e+${b === 1 ? '' : b}\frac{\pi^2}4$.`],
          solucao: R`<p>Trabalho $e+${C.frac(b, 4)}\pi^2$.</p>` };
      },
    }),
  });
})();
