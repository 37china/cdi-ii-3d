/* Extra · Superfícies em ℝ³ (complemento). */
(function () {
  const R = String.raw, C = window.CDI, A = C.antigos.superficies || {};
  const fr = (p, q = 1) => { const m = (a, b) => (b ? m(b, a % b) : Math.abs(a)), d = m(p, q) * (q < 0 ? -1 : 1); p /= d; q /= d; return q === 1 ? String(p) : `${p}/${q}`; };
  const raiz = (n) => (Number.isInteger(Math.sqrt(n)) ? null : n);
  const G = {
    esfera(p) {
      p = p || { R: C.ri(1, 4) };
      const { R: Rr } = p, rr = Rr === 1 ? '' : Rr, r2 = Rr * Rr === 1 ? '' : Rr * Rr;
      return { titulo: 'Área de uma esfera', tipo: 'área de superfície', resposta: `${4 * Rr * Rr}pi`, modelo: 'esfera', _p: p,
        enunciado: R`<p>Usando $g(\theta;\varphi)=(${rr}\operatorname{sen}\varphi\cos\theta;\,${rr}\operatorname{sen}\varphi\operatorname{sen}\theta;\,${rr}\cos\varphi)$, $\theta\in[0;2\pi]$, $\varphi\in[0;\pi]$, calcule a área da esfera de raio $${Rr}$.</p>`,
        dicas: [R`$\operatorname{área}=\iint\Big\|\frac{\partial g}{\partial\theta}\times\frac{\partial g}{\partial\varphi}\Big\|\,d\theta\,d\varphi$.`],
        passos: [R`$\Big\|\frac{\partial g}{\partial\theta}\times\frac{\partial g}{\partial\varphi}\Big\|=${r2}\operatorname{sen}\varphi$ (com $\operatorname{sen}\varphi\ge0$).`, R`$\int_0^{2\pi}\int_0^\pi ${r2}\operatorname{sen}\varphi\,d\varphi\,d\theta=2\pi\cdot${r2 || 1}\cdot2=${4 * Rr * Rr}\pi$.`],
        solucao: R`<p>$${4 * Rr * Rr}\pi$.</p>` };
    },
    normalp(p) {
      p = p || { u: C.ri(-2, 2), v: C.ri(-2, 2), c: C.ri(-2, 2) };
      const { u, v, c } = p, P = [u + v, u - v, u * v + c], n = [u + v, v - u, -2];
      const eq = C.soma([[n[0], 'x'], [n[1], 'y'], [n[2], 'z']]) + '=' + (n[0] * P[0] + n[1] * P[1] + n[2] * P[2]);
      return { titulo: 'Plano tangente a uma superfície parametrizada', tipo: 'plano tangente', resposta: eq, tipoResp: 'eq', _p: p,
        enunciado: R`<p>Seja $S$ a superfície $g(u;v)=(u+v;\,u-v;\,uv${c ? (c > 0 ? '+' : '') + c : ''})$. Determine um vetor normal a $S$ e o plano tangente no ponto $g(${u};${v})=(${P.join(';')})$. Na caixa, escreva a equação do plano.</p>`,
        dicas: [R`Os vetores $\frac{\partial g}{\partial u}$ e $\frac{\partial g}{\partial v}$ são tangentes; o produto externo é normal.`],
        passos: [R`$\frac{\partial g}{\partial u}=(1;1;v)=(1;1;${v})$ e $\frac{\partial g}{\partial v}=(1;-1;u)=(1;-1;${u})$ em $(${u};${v})$.`, R`$n=\frac{\partial g}{\partial u}\times\frac{\partial g}{\partial v}=(1\cdot${C.par(u)}-${C.par(v)}\cdot(-1);\ ${C.par(v)}\cdot1-1\cdot${C.par(u)};\ 1\cdot(-1)-1\cdot1)=(${n.join(';')})$.`, R`Plano: $n\cdot\big((x;y;z)-(${P.join(';')})\big)=0$, isto é, $${eq}$.`],
        solucao: R`<p>$n=(${n.join(';')})$; plano $${eq}$.</p>` };
    },
    paraboloide(p) {
      p = p || { k: C.escolher([3, 5, 7, 9]) };
      const { k } = p, R2 = (k * k - 1) / 4, A = [k ** 3 - 1, 6];
      return { titulo: 'Área de um parabolóide', tipo: 'área de superfície', resposta: `${fr(...A)}*pi`, modelo: 'grafico', _p: p,
        enunciado: R`<p>Calcule a área da parte do parabolóide $z=x^2+y^2$ com $x^2+y^2\le${R2}$.</p>`,
        dicas: [R`Num gráfico, $\operatorname{área}=\iint_D\sqrt{1+\|\nabla f\|^2}\,dx\,dy$.`, R`Passa para polares.`],
        passos: [R`$\|\nabla f\|^2=4x^2+4y^2=4r^2$.`, R`$\operatorname{área}=\int_0^{2\pi}\int_0^{\sqrt{${R2}}}\sqrt{1+4r^2}\,r\,dr\,d\theta=2\pi\Big[\frac{(1+4r^2)^{3/2}}{12}\Big]_0^{\sqrt{${R2}}}=\frac{\pi}{6}\big(${k * k}^{3/2}-1\big)$.`, R`$=\frac\pi6(${k ** 3}-1)=${C.piT(...A)}$.`],
        solucao: R`<p>$${C.piT(...A)}$.</p>` };
    },
    plano(p) {
      p = p || { a: C.ri(-3, 3), b: C.ri(-3, 3), c: C.ri(-2, 2), R: C.ri(1, 3) };
      const { a, b, c, R: Rr } = p, n2 = 1 + a * a + b * b, s = raiz(n2), sT = s ? R`\sqrt{${n2}}` : String(Math.sqrt(n2)), r2 = Rr * Rr;
      const resp = s ? `${r2}*pi*sqrt(${n2})` : `${r2 * Math.sqrt(n2)}pi`, f = C.soma([[a, 'x'], [b, 'y'], [c, '']]);
      return { titulo: 'Área de um bocado de plano', tipo: 'área de superfície', resposta: resp, _p: p,
        enunciado: R`<p>Calcule a área da parte do plano $z=${f}$ que fica por cima do disco $x^2+y^2\le${r2}$.</p>`,
        dicas: [R`$\operatorname{área}=\iint_D\sqrt{1+f_x^2+f_y^2}\,dx\,dy$, e aqui a raiz é constante.`],
        passos: [R`$\sqrt{1+f_x^2+f_y^2}=\sqrt{1+${a * a}+${b * b}}=${sT}$.`, R`$\operatorname{área}=${sT}\cdot\operatorname{área}(D)=${sT}\cdot${r2 === 1 ? '' : r2}\pi$.`],
        solucao: R`<p>$${s ? (r2 === 1 ? '' : r2) + '\\sqrt{' + n2 + '}\\,\\pi' : C.piT(r2 * Math.sqrt(n2))}$.</p>` };
    },
    cone(p) {
      const L = [[1, 1], [2, 1], [3, 4], [4, 3]];
      p = p || (() => { const [kp, kq] = C.escolher(L); return { kp, kq, h: C.ri(1, 3) }; })();
      const { kp, kq, h } = p, n2 = kp * kp + kq * kq, N = Math.sqrt(n2), ok = Number.isInteger(N), kT = kq === 1 ? String(kp) : `\\frac{${kp}}{${kq}}`;
      const base = [h * kq, kp], area = ok ? [h * h * kq * N, kp * kp] : [h * h * kq, kp * kp];
      const resp = ok ? `${fr(...area)}*pi` : `${fr(...area)}*pi*sqrt(${n2})`, aT = ok ? C.piT(...area) : `${C.piT(...area)}\\sqrt{${n2}}`;
      return { titulo: 'Área de um cone', tipo: 'área de superfície', resposta: resp, _p: p,
        enunciado: R`<p>Calcule a área lateral do cone $z=${kT === '1' ? '' : kT}\sqrt{x^2+y^2}$, $0\le z\le${h}$.</p>`,
        dicas: [R`Parametriza: $g(r;\theta)=(r\cos\theta;\,r\operatorname{sen}\theta;\,${kT === '1' ? '' : kT}r)$.`, R`O cone acaba onde $${kT === '1' ? '' : kT}r=${h}$.`],
        passos: [R`$\Big\|\frac{\partial g}{\partial r}\times\frac{\partial g}{\partial\theta}\Big\|=r\sqrt{1+${kT === '1' ? '1' : kT + '^2'}}=${ok ? C.frac(N, kq) : R`\sqrt{${n2}}`}${!ok && kq !== 1 ? '/' + kq : ''}\,r$.`, R`$0\le r\le${C.frac(...base)}$, $0\le\theta\le2\pi$.`, R`$\operatorname{área}=2\pi\cdot${ok ? C.frac(N, kq) : R`\sqrt{${n2}}`}\cdot\frac12\Big(${C.frac(...base)}\Big)^2=${aT}$.`],
        solucao: R`<p>$${aT}$.</p>` };
    },
    toro(p) {
      p = p || (() => { const R0 = C.ri(2, 4); return { R: R0, r: C.ri(1, R0 - 1) }; })();
      const { R: R0, r } = p;
      return { titulo: 'Área de um toro', tipo: 'área de superfície', resposta: `${4 * R0 * r}pi^2`, _p: p,
        enunciado: R`<p>O toro $g(\theta;\varphi)=\big((${R0}+${r === 1 ? '' : r}\cos\varphi)\cos\theta;\,(${R0}+${r === 1 ? '' : r}\cos\varphi)\operatorname{sen}\theta;\,${r === 1 ? '' : r}\operatorname{sen}\varphi\big)$, $\theta,\varphi\in[0;2\pi]$, obtém-se rodando a circunferência de raio $${r}$ e centro $(${R0};0;0)$ à volta do eixo dos $z$. Calcule a sua área.</p>`,
        dicas: [R`Calcula $\frac{\partial g}{\partial\theta}$ e $\frac{\partial g}{\partial\varphi}$: são perpendiculares, e a área do paralelogramo é o produto dos comprimentos.`],
        passos: [R`$\Big\|\frac{\partial g}{\partial\theta}\Big\|=${R0}+${r === 1 ? '' : r}\cos\varphi$ e $\Big\|\frac{\partial g}{\partial\varphi}\Big\|=${r}$, e são perpendiculares.`, R`$\operatorname{área}=\int_0^{2\pi}\int_0^{2\pi}${r === 1 ? '' : r}(${R0}+${r === 1 ? '' : r}\cos\varphi)\,d\varphi\,d\theta=2\pi\cdot${r === 1 ? '' : r}\cdot${R0}\cdot2\pi$.`, R`$=${4 * R0 * r}\pi^2$.`],
        solucao: R`<p>$${4 * R0 * r}\pi^2$.</p>` };
    },
    zona(p) {
      p = p || (() => { const R0 = C.ri(2, 4); const a = C.ri(-R0, R0 - 1); return { R: R0, a, b: C.ri(a + 1, R0) }; })();
      const { R: R0, a, b } = p, v = 2 * R0 * (b - a);
      return { titulo: 'Uma zona esférica', tipo: 'área de superfície', resposta: `${v}pi`, _p: p,
        enunciado: R`<p>Calcule a área da parte da esfera $x^2+y^2+z^2=${R0 * R0}$ entre os planos $z=${a}$ e $z=${b}$.</p>`,
        dicas: [R`Em esféricas, $z=${R0}\cos\varphi$, e o elemento de área é $${R0 * R0}\operatorname{sen}\varphi\,d\varphi\,d\theta$.`],
        passos: [R`A zona é $\{${a}\le${R0}\cos\varphi\le${b}\}$, isto é, $\varphi$ entre $\varphi_1=\arccos\frac{${b}}{${R0}}$ e $\varphi_2=\arccos\frac{${a}}{${R0}}$.`, R`$\operatorname{área}=\int_0^{2\pi}\int_{\varphi_1}^{\varphi_2}${R0 * R0}\operatorname{sen}\varphi\,d\varphi\,d\theta=2\pi\cdot${R0 * R0}\,(\cos\varphi_1-\cos\varphi_2)$.`, R`$\cos\varphi_1-\cos\varphi_2=\frac{${b}-${C.par(a)}}{${R0}}$, logo a área é $2\pi\cdot${R0}\cdot${b - a}=${v}\pi$ (só depende da distância entre os planos: resultado de Arquimedes).`],
        solucao: R`<p>$${v}\pi$.</p>` };
    },
  };
  const X = (k, p) => Object.assign({ gerar: k }, G[k](p));
  const TIPOS = ['def', 'prop', 'ex', 'def'];
  C.materia({
    id: 'superficies', ordem: 12, extra: true, grupo: 'Extra', curto: 'Superfícies em ℝ³', paginas: 'complemento',
    titulo: 'Superfícies em ℝ³',
    resumo: R`Parametrizações, vetores tangentes, normal, plano tangente e área como soma de paralelogramos.`,
    modelos: ['superficies.esfera', 'superficies.grafico', 'superficies.area'],
    aprender: (A.explicar || []).map((p, i) => Object.assign({ tipo: TIPOS[i] || 'obs' }, i === 0 ? { cap: 'Superfícies' } : {}, p)),
    aquecimento: A.testa || [],
    exercicios: [
      X('esfera', { R: 1 }),
      { titulo: 'Plano tangente a um gráfico', tipo: 'plano tangente', gerar: 'grafico', resposta: 'z=2x+2y-2', tipoResp: 'eq', modelo: 'grafico',
        enunciado: R`<p>Determine o plano tangente à superfície $z=x^2+y^2$ no ponto $(1;1;2)$.</p>`,
        dicas: [R`Num gráfico $z=f(x;y)$: $z=f(a)+\nabla f(a)\cdot(x-a)$.`],
        passos: [R`$\nabla f=(2x;2y)=(2;2)$ em $(1;1)$.`, R`$z=2+2(x-1)+2(y-1)$, isto é, $z=2x+2y-2$.`],
        solucao: R`<p>$z=2x+2y-2$.</p>` },
      X('normalp', { u: 1, v: 1, c: 0 }),
      X('paraboloide', { k: 3 }),
      X('plano', { a: 2, b: 2, c: 1, R: 1 }),
      X('cone', { kp: 1, kq: 1, h: 1 }),
      X('toro', { R: 2, r: 1 }),
      X('zona', { R: 2, a: 0, b: 1 }),
    ],
    geradores: Object.assign(G, {
      grafico() {
        const a = C.ri(-2, 2), b = C.ri(1, 2), c = a * a + b * b;
        const X = a < 0 ? `(x+${-a})` : a === 0 ? 'x' : `(x-${a})`, Y = `(y-${b})`;
        const plano = `${C.termo(2 * a, 'x', true)}${C.termo(2 * b, 'y', !a)}-${c}`;
        return { titulo: 'Plano tangente a um gráfico', tipo: 'plano tangente', _p: { a, b }, resposta: `z=${plano}`, tipoResp: 'eq', modelo: 'grafico',
          enunciado: R`<p>Determine o plano tangente à superfície $z=x^2+y^2$ no ponto $(${a};${b};${c})$.</p>`,
          dicas: [R`$z=f(a)+\nabla f(a)\cdot(x-a)$.`],
          passos: [R`$\nabla f(${a};${b})=(${2 * a};${2 * b})$.`, R`$z=${c}${C.termo(2 * a, X)}${C.termo(2 * b, Y)}$, isto é, $z=${plano}$.`],
          solucao: R`<p>$z=${plano}$.</p>` };
      },
    }),
  });
})();
