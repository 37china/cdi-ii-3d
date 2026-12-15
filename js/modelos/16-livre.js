/* Laboratório livre: vários objetos no mesmo desenho (funções, conjuntos, curvas, pontos, campos)
   e «Calcular» sobre o objeto escolhido (gradiente, plano tangente, Taylor, pontos críticos, tabelas,
   integrais, comprimento, trabalho, área, volume, cónicas e quádricas). */
(function () {
  const CDI = window.CDI, PI = Math.PI;
  const fin = (v) => typeof v === 'number' && isFinite(v);
  const N = (x, d = 4) => (fin(x) ? TX.n(x, d) : '\\text{—}');
  const NEr = (x, d = 4, tol = 1e-7) => (fin(x) ? CDI.numEx(x, d, tol) : '\\text{—}');
  const VEr = (v, d = 3, tol = 1e-7) => (v.every(fin) ? CDI.vecEx(v, d, tol) : '\\text{—}');
  const NE = (x, d, tol) => '$' + NEr(x, d, tol) + '$';
  const VE = (v, d, tol) => '$' + VEr(v, d, tol) + '$';
  const AP = (x, d) => '$\\approx ' + N(x, d) + '$';
  const EXs = (v) => CDI.exato(v) || N(v, 3);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- ler um objeto escrito pelo aluno ---------- */
  const topSplit = (s, sep = ';') => {
    const out = [];
    let n = 0, cur = '';
    for (const ch of s) { if ('([{'.includes(ch)) n++; if (')]}'.includes(ch)) n--; if (ch === sep && n === 0) { out.push(cur); cur = ''; } else cur += ch; }
    out.push(cur);
    return out.map((x) => x.trim());
  };
  const fechaNoFim = (s) => { if (s[0] !== '(') return false; let n = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '(') n++; if (s[i] === ')') { n--; if (n === 0) return i === s.length - 1; } } return false; };
  const valor = (txt) => { const r = CDI.compilar(String(txt), []); return r.f(); };
  const POLAR = ['x', 'y', 'z', 't', 'r', 'ρ', 'θ', 'φ'];
  const TIPOS = { f1: 'função de $x$', f2: 'função de $x$ e $y$', conj: 'conjunto', curva: 'curva', ponto: 'ponto', campo: 'campo vetorial', par: 'parâmetro' };

  function compilarComps(partes, vars) { return partes.map((p) => CDI.compilar(p, vars)); }
  function lerObjeto(src) {
    let s = String(src || '').trim();
    if (!s) return { tipo: 'vazio' };
    let nome = '', m, decl = null;
    try {
      m = /^([A-Za-zα-ωΑ-Ω][0-9_']*)\s*(\(\s*[a-zα-ω]\s*([,;]\s*[a-zα-ω]\s*)*\))?\s*(:|=)\s*([\s\S]+)$/.exec(s);
      if (m) {
        const n = m[1], args = m[2] || '', op = m[4], rhs = m[5].trim();
        if (op === '=' && !args && POLAR.includes(n)) {
          if (n === 'z') { const o = tentarFuncao(rhs, ['x', 'y'], 'f2'); if (o) return Object.assign(o, { nome: 'z', grafico: true }); }
          if (n === 'y') { const o = tentarFuncao(rhs, ['x'], 'f1'); if (o) return Object.assign(o, { nome: 'y', grafico: true }); }
          return conjunto(s, '');
        }
        nome = n + args.replace(/\s/g, '').replace(/,/g, ';');
        /* variáveis declaradas: f(x,y) = x^2 é uma função de x e y, mesmo sem y na expressão */
        if (args) decl = args.replace(/[()\s]/g, '').split(/[,;]/);
        s = rhs;
      }
      /* curva com domínio: «(cos t; sen t), t ∈ [0; 2pi]» ou «…, 0 ≤ t ≤ 1» */
      const dom = /^(\(.+\))\s*,\s*(?:t\s*∈\s*\[(.+);(.+)\]|(.+?)\s*(?:≤|<=)\s*t\s*(?:≤|<=)\s*(.+))\s*$/.exec(s);
      if (dom && fechaNoFim(dom[1].trim())) {
        const a = valor(dom[2] || dom[4]), b = valor(dom[3] || dom[5]);
        if (!(b > a)) throw new Error('O intervalo de t tem de ter o início menor do que o fim.');
        return curva(dom[1].trim(), nome, a, b);
      }
      if (CDI.ramosNumaLinha(s)) return funcaoQualquer(s, nome, decl);
      if (/[<>≤≥≠∈×=]|\bou\b|\bnão\b|\bnao\b|^\{|B_?\s*\d*\s*\(/.test(s)) return conjunto(s, nome);
      if (fechaNoFim(s) && topSplit(s.slice(1, -1)).length >= 2) {
        const partes = topSplit(s.slice(1, -1));
        if (partes.length > 3) throw new Error('No máximo três coordenadas.');
        const cs = compilarComps(partes, ['x', 'y', 'z', 't']);
        const usa = new Set(cs.flatMap((c) => c.usa));
        if (usa.has('t') && (usa.has('x') || usa.has('y') || usa.has('z'))) throw new Error('Uma curva usa só $t$; um campo usa só $x$, $y$ e $z$.');
        if (usa.has('t')) { const trig = /sen|sin|cos|tan|tg/.test(s); return curva(s, nome, trig ? 0 : -2, trig ? 2 * PI : 2); }
        if (!usa.size) { const p = cs.map((c) => c.f(0, 0, 0, 0)); if (!p.every(fin)) throw new Error('As coordenadas do ponto não são números.'); return { tipo: 'ponto', p, k: p.length, nome, tex: '(' + cs.map((c) => c.tex).join(';\\,') + ')' }; }
        const k = partes.length;
        const vs = k === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
        const cc = compilarComps(partes, vs);
        return { tipo: 'campo', k, nome, F: (x, y, z) => cc.map((c) => c.f(x, y, z)), tex: '(' + cc.map((c) => c.tex).join(';\\,') + ')' };
      }
      return funcaoQualquer(s, nome, decl);
    } catch (e) {
      return { tipo: 'erro', msg: (e && e.message) || 'Não percebi.' };
    }
  }
  function tentarFuncao(s, vars, tipo) {
    try { const c = CDI.compilar(s, vars); return { tipo, nome: '', f: c.f, tex: c.tex, ast: c.ast }; } catch (e) { return null; }
  }
  function funcaoQualquer(s, nome, decl) {
    const c = CDI.compilar(s, ['x', 'y', 'z', 't']);
    const dxy = !!decl && decl.length === 2 && decl[0] === 'x' && decl[1] === 'y', dx = !!decl && decl.length === 1 && decl[0] === 'x';
    if (dx && c.usa.includes('y')) throw new Error('Escreveste $' + nome.replace(/\(.*$/, '') + '(x)$, mas a expressão usa $y$: escreve $' + nome.replace(/\(.*$/, '') + '(x;y)=\\dots$');
    if (dxy && !c.usa.includes('z') && !c.usa.includes('t')) { const d = CDI.compilar(s, ['x', 'y']); return { tipo: 'f2', nome, f: d.f, tex: d.tex }; }
    if (c.usa.includes('t')) throw new Error('Uma curva escreve-se entre parêntesis, por exemplo $(\\cos t;\\,\\operatorname{sen} t)$.');
    if (c.usa.includes('z')) throw new Error('Para ver uma função de $x$, $y$ e $z$, escreve uma superfície de nível, por exemplo «x^2+y^2+z^2 = 1».');
    if (c.usa.includes('y')) { const d = CDI.compilar(s, ['x', 'y']); return { tipo: 'f2', nome, f: d.f, tex: d.tex }; }
    const d = CDI.compilar(s, ['x']);
    return { tipo: 'f1', nome, f: d.f, tex: d.tex };
  }
  function conjunto(s, nome) {
    const C = CJ.ler(s);
    return { tipo: 'conj', nome, C, dim: C.dim, tex: C.tex };
  }
  function curva(s, nome, a, b) {
    const partes = topSplit(s.slice(1, -1));
    if (partes.length > 3) throw new Error('No máximo três coordenadas.');
    const cs = compilarComps(partes, ['t']);
    return { tipo: 'curva', nome, k: partes.length, r: (t) => cs.map((c) => c.f(t)), a, b, tex: '(' + cs.map((c) => c.tex).join(';\\,') + ')' };
  }

  /* ---------- contas ---------- */
  /* passo «torto» para não cair em cima de pontos especiais como x = 0 */
  const d1 = (f, x) => { const D = (h) => (f(x + h) - f(x - h)) / (2 * h); const h = 1.0137e-3; return (4 * D(h / 2) - D(h)) / 3; };
  const grad2 = (f, a, b) => [d1((x) => f(x, b), a), d1((y) => f(a, y), b)];
  const hess2 = (f, a, b) => {
    const R = (D) => (4 * D(5e-3) - D(1e-2)) / 3;
    const fxx = R((h) => (f(a + h, b) - 2 * f(a, b) + f(a - h, b)) / (h * h));
    const fyy = R((h) => (f(a, b + h) - 2 * f(a, b) + f(a, b - h)) / (h * h));
    const fxy = R((h) => (f(a + h, b + h) - f(a + h, b - h) - f(a - h, b + h) + f(a - h, b - h)) / (4 * h * h));
    return [[fxx, fxy], [fxy, fyy]];
  };
  const derivK = (f, a, k) => {
    if (k === 0) return f(a);
    if (k === 1) return d1(f, a);
    if (k === 2) { const R = (D) => (4 * D(5e-3) - D(1e-2)) / 3; return R((h) => (f(a + h) - 2 * f(a) + f(a - h)) / (h * h)); }
    const D3 = (h) => (f(a + 2 * h) - 2 * f(a + h) + 2 * f(a - h) - f(a - 2 * h)) / (2 * h * h * h);
    return (4 * D3(1e-2) - D3(2e-2)) / 3;
  };
  /* integral com verificação: Simpson com n e 2n; se não concordam, não há forma exata */
  const integral = (g, a, b) => {
    const s1 = CM.simpson(g, a, b, 1000), s2 = CM.simpson(g, a, b, 2000);
    return { v: s2, seguro: fin(s1) && fin(s2) && Math.abs(s1 - s2) < 1e-9 * Math.max(1, Math.abs(s2)) };
  };
  const vlin = (v, d = 3) => (v.every(fin) ? '(' + v.map((x) => N(x, d)).join(';\\,') + ')' : '\\text{—}');
  const termo = (c, txt, primeiro) => {
    if (Math.abs(c) < 1e-10) return '';
    const e = CDI.exato(c, 1e-7), mod = e ? e.replace(/^-/, '') : TX.n(Math.abs(c), 4);
    const um = Math.abs(Math.abs(c) - 1) < 1e-10 && txt;
    return (c < 0 ? (primeiro ? '-' : ' - ') : primeiro ? '' : ' + ') + (um ? '' : mod) + txt;
  };
  const desl = (v, a) => (Math.abs(a) < 1e-12 ? v : '(' + v + (a > 0 ? '-' : '+') + (CDI.exato(Math.abs(a), 1e-7) || TX.n(Math.abs(a), 3)) + ')');
  const poli = (termos) => { if (termos.some(([c]) => typeof c !== 'number' || !Number.isFinite(c))) return '\\text{—}'; const t = termos.map(([c, x], i) => termo(c, x, false)).join('').replace(/^ \+ /, '').replace(/^ - /, '-'); return t || '0'; };

  const OPS = {
    f2: [['grad', 'Gradiente em $P$'], ['dir', 'Derivada direcional em $P$'], ['plano', 'Plano tangente em $P$'], ['taylor2', 'Polinómio de Taylor de ordem 2 em $P$'], ['crit', 'Pontos críticos na janela'], ['tabela', 'Tabela de valores ao aproximar de $P$'], ['grelha', 'Tabela de valores numa grelha à volta de $P$'], ['integral2', 'Integral numa região'], ['detalhes', 'O gráfico é uma quádrica?']],
    f1: [['deriv', 'Derivada e reta tangente em $a$'], ['notaveis', 'Zeros e extremos na janela'], ['integral1', 'Integral de $a$ a $b$'], ['taylor1', 'Polinómio de Taylor em $a$'], ['tabela1', 'Tabela de valores perto de $a$']],
    curva: [['tangente', 'Vetor tangente em $t_0$'], ['comp', 'Comprimento'], ['trabalho', 'Trabalho de um campo'], ['linha', 'Integral de uma função ao longo da curva']],
    conj: [['medida', 'Área ou volume'], ['topo', 'Aberto, fechado, limitado?'], ['detalhes', 'Cónica ou quádrica: tipo, centro e eixos']],
    campo: [['divrot', 'Divergência e rotacional em $P$'], ['fluxo', 'Linhas de campo'], ['trabalho', 'Trabalho ao longo de uma curva']],
    ponto: [['valores', 'Valores dos outros objetos neste ponto']],
  };
  const ALVO = { trabalho: { curva: 'campo', campo: 'curva' }, linha: { curva: 'f2' }, integral2: { f2: 'conj' } };

  const EXEMPLOS = [
    ['Função de $x$ e $y$', 'f(x,y) = x^2 - y^2'],
    ['Gráfico de uma função de $x$', 'y = sen(x)'],
    ['Conjunto', 'x^2+y^2 ≤ 1, y ≥ 0'],
    ['Com parâmetro', 'S = {(x;y;z) ∈ ℝ³ : z = sqrt(a^2 - x^2 - y^2)} (a > 0)'],
    ['Superfície (quádrica)', 'x^2+y^2-z^2 = 1'],
    ['Curva', '(cos t; sen t; t/4), t ∈ [0; 4pi]'],
    ['Ponto', 'P = (1; 1)'],
    ['Campo vetorial', 'F = (-y; x)'],
    ['Por ramos', 'g = x^2 se x > 0; -x senão'],
  ];
  const INICIO = [{ t: 'f(x,y) = x^2 - y^2', c: 0, v: 1 }, { t: 'r(t) = (cos t; sen t)', c: 1, v: 1 }];

  /* nomes curtos das contas, para os botões por baixo de cada linha (o nome comprido fica na dica) */
  const CURTO = {
    grad: 'Gradiente', dir: 'Derivada direcional', plano: 'Plano tangente', taylor2: 'Taylor', crit: 'Pontos críticos', tabela: 'Aproximar de P', grelha: 'Grelha de valores', integral2: 'Integral duplo',
    deriv: 'Derivada e tangente', notaveis: 'Zeros e extremos', integral1: 'Integral', taylor1: 'Taylor', tabela1: 'Tabela de valores',
    tangente: 'Vetor tangente', comp: 'Comprimento', trabalho: 'Trabalho', linha: 'Integral de linha',
    medida: 'Área ou volume', topo: 'Aberto? Fechado?', divrot: 'Divergência e rotacional', fluxo: 'Linhas de campo', valores: 'Valores neste ponto',
  };
  const curtoDe = (tipo, k) => (k === 'detalhes' ? (tipo === 'f2' ? 'É uma quádrica?' : 'Cónica ou quádrica') : CURTO[k] || k);
  const semTex = (t) => String(t).replace(/\$([^$]*)\$/g, '$1').replace(/\\/g, '');
  /* teclas com os símbolos que não estão no teclado */
  const TECLAS = [['≤', ' ≤ ', 'menor ou igual'], ['≥', ' ≥ ', 'maior ou igual'], ['≠', ' ≠ ', 'diferente'], ['∈', ' ∈ ', 'pertence a'], ['√', 'sqrt()', 'raiz quadrada'], ['²', '^2', 'ao quadrado'], ['π', 'π', 'pi'], ['θ', 'θ', 'teta'], ['ρ', 'ρ', 'ró'], ['φ', 'φ', 'fi']];

  const livre = {
    id: 'livre', nome: 'Laboratório livre',
    montar(M) {
      const cor = M.cores(), PAL = [cor.b, cor.u, cor.v, cor.n, cor.a, cor.ouro, cor.r];
      const corDe = (o) => PAL[(o.c || 0) % PAL.length];
      const P = M.plano({ janela: [-2, 2, -2, 2], nomeVista: 'Vista 2D', dica: 'Arrasta o ponto dourado · arrasta o fundo para mover' });
      const V = M.vista3d({ ext: 1.9, alvo: [0, 0, 0], yaw: -0.7, pitch: 0.5, dica: 'Arrasta para rodar', nomeVista: 'Vista 3D' });
      Object.assign(M.S, { obj: INICIO.map((o) => Object.assign({}, o)), sel: 0, op: '', a: 0.5, b: 0.5, v: '(1;1)', t0: 0.25, ia: '0', ib: '1', ord: '2', alvo: -1, m: '1', cam: 'reta', hg: '0,5', ng: '5', L: 2, zc: 0 });
      M.semBarra = true;
      M.caderno = { titulo: 'Objetos' };

      /* cache: texto → objeto lido */
      /* parâmetros: uma linha «a = 1» é uma barra; as outras linhas podem usar a letra a */
      const PAR_RE = /^\s*([A-Za-zλ])\s*=\s*(-?\d+(?:[.,]\d+)?)\s*$/;
      const NAO_PAR = ['x', 'y', 'z', 't', 'r', 'e'];
      const parDe = (t) => { const m = PAR_RE.exec(t || ''); return m && !NAO_PAR.includes(m[1]) ? { n: m[1], v: parseFloat(m[2].replace(',', '.')) } : null; };
      let parMapa = {}, parK = '{}';
      const atualizarPar = () => { const m = {}; M.S.obj.forEach((o) => { const p = parDe(o.t); if (p && !(p.n in m)) m[p.n] = p.v; }); parMapa = m; parK = JSON.stringify(m); };
      const lidos = new Map();
      const ler = (t) => {
        atualizarPar();
        const p = parDe(t);
        if (p) return { tipo: 'par', nome: p.n, v: p.v, tex: (p.n === 'λ' ? '\\lambda' : p.n) + '=' + String(+p.v.toFixed(4)).replace('.', '{,}') };
        const k = t + '\u0001' + parK;
        if (!lidos.has(k)) { if (lidos.size > 200) lidos.clear(); lidos.set(k, EX.comPar(parMapa, () => lerObjeto(t))); }
        return lidos.get(k);
      };
      const objs = () => M.S.obj.map((o, i) => Object.assign({ i, o, cor: corDe(o), vis: !!o.v }, ler(o.t)));
      /* letras que a linha usa e que ainda não têm barra */
      const VARS_L = ['x', 'y', 'z', 't', 'r', 'ρ', 'θ', 'φ'];
      const semBarra = (t) => {
        if (parDe(t)) return [];
        let r = String(t || '').replace(/^\s*[A-Za-z][A-Za-z0-9_']*\s*(\([^)]*\))?\s*[:=]\s*(?=\S)/, '');
        try { r = /^\{/.test(r) ? CJ.normalizar(CJ.separarPar(r).corpo) : r.replace(/,\s*(t\s*∈.*|[^,]*≤\s*t\s*≤.*)$/, ''); } catch (e) { return []; }
        return EX.livres(r.replace(/∈|ℝ[²³]?/g, ' '), VARS_L).filter((c) => !(c in parMapa));
      };
      /* valor inicial e limites de uma barra: das condições que um conjunto escreve depois da chaveta, «(a > 0)» */
      const limitesPar = (n) => {
        for (const O of objs()) if (O.tipo === 'conj' && O.C && O.C.par) { const q = O.C.par.find((x) => x.n === n); if (q && O.C.parCond) return q; }
        return null;
      };
      const inserir = (pos, t) => {
        M.S.obj.splice(pos, 0, { t, c: 6, v: 1 });
        if (M.S.sel >= pos) M.S.sel++;
        if (M.S.alvo >= pos) M.S.alvo++;
        if (aberta >= pos) aberta++;
        calcBox.remove();
        lista.innerHTML = '';
      };
      const novaBarra = (n, pos) => { const q = limitesPar(n); inserir(pos, n + ' = ' + CM.fmtC(q ? q.v : 1, 2)); };
      const rot = (O, i) => (O.nome ? (/[a-zA-Z]/.test(O.nome) ? O.nome.replace(/^([A-Za-z])(\d+)/, '$1_$2') : O.nome) : String.fromCharCode(97 + (i % 26)) + "'");
      /* a fórmula tal como a app a leu, em TeX */
      const formula = (O) => {
        if (!O || O.tipo === 'vazio' || O.tipo === 'erro' || !O.tex) return '';
        const nm = O.nome ? rot(O, O.i).replace(/;/g, ';\\,') + '=' : '';
        if (O.tipo === 'curva') return nm + O.tex + ',\\ t\\in[' + EXs(O.a) + ';\\,' + EXs(O.b) + ']';
        if (O.tipo === 'par') return O.tex;
        const cond = O.tipo === 'conj' && O.C && O.C.parCond ? '\\ \\ (' + O.C.parCond.replace(/<=|≤/g, '\\le ').replace(/>=|≥/g, '\\ge ') + ')' : '';
        if (O.tipo === 'conj' && O.nome) return nm + '\\{' + (O.dim === 3 ? '(x;y;z)\\in\\mathbb R^3:\\ ' : O.dim === 2 ? '(x;y)\\in\\mathbb R^2:\\ ' : '') + O.tex + '\\}' + cond;
        return nm + O.tex + cond;
      };
      const tipoTxt = (O) => {
        let t = TIPOS[O.tipo];
        if (O.tipo === 'conj') t += ' em $\\mathbb R' + (O.dim > 1 ? '^' + O.dim : '') + '$';
        if (O.tipo === 'curva' || O.tipo === 'campo' || O.tipo === 'ponto') t += ' em $\\mathbb R^' + O.k + '$';
        return t;
      };

      /* ---------- a lista de objetos ---------- */
      const lista = document.createElement('div');
      lista.className = 'lv-lista';
      M.ctl.appendChild(lista);
      let aberta = M.S.sel || 0; // a linha que se está a editar (só interface, não vai para o estado)
      /* «+ barra para a»: cria a linha «a = 1» por cima da linha que a usa */
      lista.addEventListener('click', (e) => {
        const b = e.target.closest('.lv-addpar'); if (!b) return;
        const d = b.closest('.lv-obj'); if (!d) return;
        novaBarra(b.dataset.n, +d.dataset.i);
        M.atualizar();
      });
      /* colar de um PDF ou de LaTeX: converte; se o conjunto traz «(a > 0)», cria as barras que faltam */
      lista.addEventListener('paste', (e) => {
        const inp = e.target;
        if (!inp.classList || !inp.classList.contains('lv-in')) return;
        const t = (e.clipboardData || window.clipboardData).getData('text');
        if (!t) return;
        let c;
        try { c = CJ.colar(t); } catch (er) { return; }
        if (c == null || c === t) return;
        e.preventDefault();
        const i = +inp.closest('.lv-obj').dataset.i;
        const a = inp.selectionStart != null ? inp.selectionStart : inp.value.length, z = inp.selectionEnd != null ? inp.selectionEnd : a;
        inp.value = inp.value.slice(0, a) + c + inp.value.slice(z);
        clearTimeout(tEsc);
        M.S.obj[i].t = inp.value;
        const faltam = semBarra(inp.value);
        faltam.forEach((n, k) => novaBarra(n, i + k));
        M.atualizar();
        if (faltam.length) abrir(i + faltam.length, false);
      });
      const mais = document.createElement('div');
      mais.className = 'lv-mais';
      mais.innerHTML = '<button type="button" class="btn lv-novo"><span aria-hidden="true">+</span> Novo objeto</button>' +
        '<div class="lv-exw"><button type="button" class="btn fino lv-exb" aria-haspopup="true" aria-expanded="false">Exemplos ▾</button>' +
        '<div class="lv-exs" hidden>' + EXEMPLOS.map(([n, t], k) => `<button type="button" data-k="${k}"><b>${tex(n)}</b><code>${esc(t)}</code></button>`).join('') + '</div></div>';
      M.ctl.appendChild(mais);
      const exb = mais.querySelector('.lv-exb'), exs = mais.querySelector('.lv-exs');
      const menuEx = (v) => {
        exs.hidden = !v; exb.setAttribute('aria-expanded', v);
        if (!v) return;
        /* no PC a lista tem a sua própria barra de rolar: abre para cima quando não há espaço por baixo;
           no telemóvel e no iPad abre para baixo e a página rola até ele */
        exs.classList.remove('acima');
        if (getComputedStyle(M.ctl).overflowY !== 'auto') { exs.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
        const r = exb.getBoundingClientRect(), caixa = M.ctl.getBoundingClientRect();
        if (Math.min(caixa.bottom, window.innerHeight) - r.bottom < exs.offsetHeight + 70 && r.top - caixa.top > exs.offsetHeight + 10) exs.classList.add('acima');
      };
      exb.onclick = () => menuEx(exs.hidden);
      exs.onclick = (e) => { const b = e.target.closest('button[data-k]'); if (b) { menuEx(false); novo(EXEMPLOS[+b.dataset.k][1]); } };
      const foraEx = (e) => { if (!exs.hidden && !e.target.closest('.lv-exw')) menuEx(false); };
      document.addEventListener('pointerdown', foraEx);
      mais.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !exs.hidden) { e.stopPropagation(); menuEx(false); exb.focus(); } });
      const novo = (t) => {
        const usados = new Set(M.S.obj.map((o) => o.c));
        let c = 0; while (usados.has(c) && c < PAL.length) c++;
        M.S.obj.push({ t, c: c % PAL.length, v: 1 });
        aberta = M.S.obj.length - 1;
        M.atualizar();
        const d = lista.children[aberta];
        if (d) { const i = d.querySelector('.lv-in'); i.focus(); if (!t) return; i.setSelectionRange(i.value.length, i.value.length); }
      };
      mais.querySelector('.lv-novo').onclick = () => novo('');
      /* teclas dos símbolos, presas ao fundo da lista */
      const teclas = document.createElement('div');
      teclas.className = 'lv-teclas';
      teclas.appendChild(CDI.barraTeclas(TECLAS, lista));
      M.ctl.appendChild(teclas);

      /* a conta escolhida: parâmetros e resultado, por baixo da linha do objeto */
      const calcBox = document.createElement('div');
      calcBox.className = 'lv-calcw';
      calcBox.hidden = true;
      const calc = document.createElement('div'), resBox = document.createElement('div');
      resBox.className = 'lv-res';
      calcBox.append(calc, resBox);

      const abrir = (i, foco) => {
        aberta = i;
        [...lista.children].forEach((d, j) => mostrar(d, j));
        if (foco) { const inp = lista.children[i] && lista.children[i].querySelector('.lv-in'); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } }
      };
      const mostrar = (d, j) => {
        const ab = j === aberta;
        d.classList.toggle('aberta', ab);
        d.querySelector('.lv-in').hidden = !ab;
        d.querySelector('.lv-chips').hidden = !ab || !d.querySelector('.lv-chips').childElementCount;
        d.querySelector('.lv-ver').tabIndex = ab ? -1 : 0;
      };
      let tEsc = null;
      const linha = (i) => {
        const d = document.createElement('div');
        d.className = 'lv-obj';
        d.dataset.i = i;
        d.innerHTML = '<div class="lv-linha"><button type="button" class="lv-cor" aria-label="Mostrar ou esconder (Shift: mudar a cor)"></button>' +
          '<div class="lv-corpo"><input class="finp lv-in" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="escreve aqui: f(x,y) = …, x^2+y^2 ≤ 1, (cos t; sen t)…" aria-label="Objeto ' + (i + 1) + '">' +
          '<div class="lv-ver" role="button" aria-label="Editar o objeto ' + (i + 1) + '"></div><div class="lv-info"></div><input type="range" class="lv-slider" step="0.05" hidden aria-label="valor do parâmetro"></div>' +
          '<button type="button" class="lv-x" aria-label="Apagar este objeto">✕</button></div>' +
          '<div class="lv-chips" role="group" aria-label="Contas com este objeto" hidden></div>';
        const inp = d.querySelector('.lv-in');
        inp.value = M.S.obj[i].t;
        inp.addEventListener('input', () => { clearTimeout(tEsc); tEsc = setTimeout(() => { M.S.obj[i].t = inp.value; M.atualizar(); }, 220); });
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); clearTimeout(tEsc); M.S.obj[i].t = inp.value; if (i === M.S.obj.length - 1 && inp.value.trim()) novo(''); else { M.atualizar(); if (i + 1 < M.S.obj.length) abrir(i + 1, true); } }
          if (e.key === 'ArrowDown' && i + 1 < M.S.obj.length) { e.preventDefault(); abrir(i + 1, true); }
          if (e.key === 'ArrowUp' && i > 0) { e.preventDefault(); abrir(i - 1, true); }
        });
        const ver = d.querySelector('.lv-ver');
        /* barra de um parâmetro: escreve «a = 1,25» na própria linha */
        const sl = d.querySelector('.lv-slider');
        let slRaf = 0;
        sl.addEventListener('input', () => {
          const p = parDe(M.S.obj[i].t); if (!p) return;
          M.S.obj[i].t = p.n + ' = ' + CM.fmtC(+sl.value, 2);
          if (!slRaf) slRaf = requestAnimationFrame(() => { slRaf = 0; M.atualizar(); });
        });
        const abreEsta = (e) => { if (e.target.closest('.lv-cor, .lv-x, .lv-chips, .lv-calcw, .lv-in, .lv-slider, .lv-addpar')) return; if (aberta !== i) abrir(i, true); };
        d.querySelector('.lv-linha').addEventListener('click', abreEsta);
        ver.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(i, true); } });
        d.querySelector('.lv-cor').onclick = (e) => { if (e.shiftKey) M.S.obj[i].c = ((M.S.obj[i].c || 0) + 1) % PAL.length; else M.S.obj[i].v = M.S.obj[i].v ? 0 : 1; M.atualizar(); };
        d.querySelector('.lv-x').onclick = () => {
          M.S.obj.splice(i, 1);
          if (M.S.sel === i) { M.S.op = ''; M.S.sel = 0; } else if (M.S.sel > i) M.S.sel--;
          if (M.S.alvo === i) M.S.alvo = -1; else if (M.S.alvo > i) M.S.alvo--;
          if (aberta >= i) aberta = Math.max(0, aberta - 1);
          calcBox.remove();
          lista.innerHTML = '';
          M.atualizar();
        };
        d.querySelector('.lv-chips').onclick = (e) => {
          const b = e.target.closest('button[data-op]');
          if (!b) return;
          const op = b.dataset.op, O = ler(M.S.obj[i].t);
          if (M.S.sel === i && M.S.op === op) { M.definir({ op: '' }); return; }
          const S2 = { sel: i, op };
          /* o alvo (campo, curva, região) começa num objeto que faça sentido */
          const tipoAlvo = ALVO[op] && ALVO[op][O.tipo];
          if (tipoAlvo) S2.alvo = objs().findIndex((x) => x.tipo === tipoAlvo && (tipoAlvo !== 'conj' || x.dim <= 2));
          M.definir(S2);
        };
        return d;
      };
      M.sync.push(() => {
        if (lista.children.length !== M.S.obj.length) { calcBox.remove(); lista.innerHTML = ''; M.S.obj.forEach((_, i) => lista.appendChild(linha(i))); if (aberta >= M.S.obj.length) aberta = M.S.obj.length - 1; }
        const OS = objs();
        [...lista.children].forEach((d, i) => {
          const o = M.S.obj[i], O = OS[i], inp = d.querySelector('.lv-in');
          if (document.activeElement !== inp && inp.value !== o.t) inp.value = o.t;
          const c = d.querySelector('.lv-cor');
          d.style.setProperty('--c', corDe(o));
          c.classList.toggle('oco', !o.v);
          c.setAttribute('aria-pressed', !!o.v);
          d.classList.toggle('mal', O.tipo === 'erro');
          d.classList.toggle('vazio', O.tipo === 'vazio');
          inp.classList.toggle('mal', O.tipo === 'erro');
          /* a fórmula lida (ou o texto, se ainda não se percebe) e, por baixo, o tipo ou o erro */
          const f = formula(O);
          const hv = f ? tex('$' + f + '$') : O.tipo === 'vazio' ? '<span class="lv-vazio">vazio · toca para escrever</span>' : '<code>' + esc(o.t) + '</code>';
          const ver = d.querySelector('.lv-ver');
          if (ver._h !== hv) { ver.innerHTML = hv; ver._h = hv; }
          const falta = O.tipo === 'vazio' ? [] : semBarra(o.t);
          const botoes = falta.map((n) => `<button type="button" class="lv-addpar" data-n="${esc(n)}">+ barra para ${esc(n)}</button>`).join('');
          const hi = (O.tipo === 'erro' ? '<span class="ferr">' + tex(O.msg) + '</span>' : O.tipo === 'vazio' ? '' : '<span class="lv-tipo">' + tex(tipoTxt(O)) + (falta.length && O.tipo !== 'erro' ? ' · ' + falta.map((n) => '$' + n + '=1$').join(', ') + ' por agora' : '') + '</span>') + (botoes ? '<span class="lv-addw">' + botoes + '</span>' : '');
          d.classList.toggle('par', O.tipo === 'par');
          const sl = d.querySelector('.lv-slider');
          sl.hidden = O.tipo !== 'par';
          if (O.tipo === 'par' && document.activeElement !== sl) {
            const q = limitesPar(O.nome);
            const lo = Math.min(q ? q.lo : -5, O.v), hi2 = Math.max(q ? q.hi : 5, O.v);
            if (+sl.min !== lo) sl.min = lo;
            if (+sl.max !== hi2) sl.max = hi2;
            sl.value = O.v;
          }
          const di = d.querySelector('.lv-info');
          if (di._h !== hi) { di.innerHTML = hi; di._h = hi; }
          /* botões das contas que fazem sentido para este objeto */
          /* «cónica ou quádrica» só para conjuntos dados por uma só condição (senão a conta não se faz) */
          const lst = (OPS[O.tipo] || []).filter(([k]) => !(k === 'detalhes' && O.tipo === 'conj' && O.C.atomos.length !== 1));
          const hc = lst.map(([k, t]) => `<button type="button" class="lv-chip" data-op="${k}" title="${esc(semTex(t))}" aria-pressed="${M.S.sel === i && M.S.op === k}">${esc(curtoDe(O.tipo, k))}</button>`).join('');
          const ch = d.querySelector('.lv-chips');
          if (ch._h !== hc) { ch.innerHTML = hc; ch._h = hc; }
          mostrar(d, i);
        });
      });

      /* ---------- janela e corte: no rodapé do desenho ---------- */
      const rodape = document.createElement('div');
      rodape.className = 'lv-rodape';
      M.barra('L', { rot: 'Janela $\\pm L$', cor: cor.m, min: 0.5, max: 10, passo: 0.1, valor: 2, nome: 'tamanho da janela', em: rodape });
      M.barra('zc', { rot: 'Corte $z=c$', cor: cor.n, min: -1, max: 1, valor: 0, nome: 'altura do corte dos conjuntos em ℝ³', fmt: (t) => CM.fmtC(t * M.S.L, 2), em: rodape });
      const bCorte = rodape.lastElementChild;
      if (M.palco && M.palco.parentNode) M.palco.parentNode.appendChild(rodape); else M.ctl.appendChild(rodape);
      let Lant = null;
      M.sync.push(() => {
        if (M.S.L !== Lant) { Lant = M.S.L; P.janela([-M.S.L, M.S.L, -M.S.L, M.S.L]); }
        /* o corte só interessa quando há conjuntos ou campos em ℝ³ */
        const precisa = objs().some((O) => O.vis && ((O.tipo === 'conj' && O.dim === 3) || (O.tipo === 'campo' && O.k === 3)));
        bCorte.hidden = !precisa;
      });

      /* ---------- a conta escolhida (parâmetros), por baixo da linha ---------- */
      let kCalc = null;
      M.sync.push(() => {
        const OS = objs(), O = OS[M.S.sel], op = M.S.op;
        const valido = O && op && (OPS[O.tipo] || []).some(([k]) => k === op);
        const casa = valido && lista.children[M.S.sel];
        if (casa && calcBox.parentNode !== casa) casa.appendChild(calcBox);
        const tipoAlvo = valido && ALVO[op] && ALVO[op][O.tipo];
        const k = JSON.stringify([valido, M.S.sel, op, O && O.tipo, tipoAlvo && OS.map((x) => x.tipo + (x.dim || ''))]);
        if (k === kCalc) return;
        kCalc = k;
        if (!valido) { calc.innerHTML = ''; calcBox.hidden = true; return; }
        calcBox.hidden = false;
        const nomeOp = OPS[O.tipo].find(([kk]) => kk === op)[1];
        let h = `<p class="lv-ct">${tex(nomeOp)}<button type="button" class="lv-x" data-fecha aria-label="Fechar esta conta">✕</button></p>`;
        if (['grad', 'dir', 'plano', 'taylor2', 'tabela', 'grelha', 'divrot'].includes(op)) h += `<p class="lv-par"><span>Arrasta $P$ na vista 2D ou escreve $a$ e $b$:</span> <input class="finp lv-p" data-k="a" value="${esc(CM.fmtC(M.S.a, 3))}" aria-label="a"> <input class="finp lv-p" data-k="b" value="${esc(CM.fmtC(M.S.b, 3))}" aria-label="b"></p>`;
        if (op === 'dir') h += `<p class="lv-par">Direção $v=$ <input class="finp lv-t" data-k="v" value="${esc(M.S.v)}" aria-label="direção v"></p>`;
        if (op === 'tabela') h += `<p class="lv-par">Caminho: <select data-k="cam"><option value="reta"${M.S.cam === 'reta' ? ' selected' : ''}>reta y − b = m(x − a)</option><option value="parab"${M.S.cam === 'parab' ? ' selected' : ''}>parábola y − b = m(x − a)²</option><option value="vert"${M.S.cam === 'vert' ? ' selected' : ''}>reta vertical x = a</option></select> m = <input class="finp lv-t" data-k="m" value="${esc(M.S.m)}" aria-label="m"></p>`;
        if (op === 'grelha') h += `<p class="lv-par"><span>Passo $h$ entre pontos e tamanho da grelha:</span> <input class="finp lv-t" data-k="hg" value="${esc(M.S.hg)}" aria-label="passo h"> <select data-k="ng" aria-label="pontos por lado">${['3', '5', '7'].map((x) => `<option value="${x}"${M.S.ng === x ? ' selected' : ''}>${x}×${x} pontos</option>`).join('')}</select></p>`;
        if (['deriv', 'taylor1', 'tabela1'].includes(op)) h += `<p class="lv-par"><span>Arrasta $a$ na vista 2D ou escreve:</span> <input class="finp lv-p" data-k="a" value="${esc(CM.fmtC(M.S.a, 3))}" aria-label="a"></p>`;
        if (op === 'taylor1') h += `<p class="lv-par">Ordem <select data-k="ord">${['1', '2', '3'].map((x) => `<option${M.S.ord === x ? ' selected' : ''}>${x}</option>`).join('')}</select></p>`;
        if (op === 'integral1') h += `<p class="lv-par">De <input class="finp lv-t" data-k="ia" value="${esc(M.S.ia)}" aria-label="a"> a <input class="finp lv-t" data-k="ib" value="${esc(M.S.ib)}" aria-label="b"></p>`;
        if (op === 'tangente') h += `<p class="lv-par">$t_0$ <input type="range" min="0" max="1" step="0.001" value="${M.S.t0}" data-k="t0" aria-label="t0"></p>`;
        if (tipoAlvo) {
          const cand = OS.filter((x) => x.tipo === tipoAlvo && (tipoAlvo !== 'conj' || x.dim <= 2));
          h += cand.length ? `<p class="lv-par">${tipoAlvo === 'campo' ? 'Campo' : tipoAlvo === 'curva' ? 'Curva' : tipoAlvo === 'conj' ? 'Região' : 'Função'}: <select data-k="alvo">${cand.map((x) => `<option value="${x.i}"${M.S.alvo === x.i ? ' selected' : ''}>${esc(M.S.obj[x.i].t.slice(0, 40))}</option>`).join('')}</select></p>` : `<p class="lv-par aviso">Junta à lista ${tipoAlvo === 'campo' ? 'um campo, por exemplo <code>F = (-y; x)</code>' : tipoAlvo === 'curva' ? 'uma curva, por exemplo <code>(cos t; sen t)</code>' : tipoAlvo === 'conj' ? 'uma região do plano, por exemplo <code>x^2+y^2 ≤ 1</code>' : 'uma função de x e y'}.</p>`;
        }
        calc.innerHTML = tex(h);
      });
      calc.addEventListener('click', (e) => { if (e.target.closest('[data-fecha]')) M.definir({ op: '' }); });
      calc.addEventListener('input', (e) => {
        const t = e.target, k = t.dataset.k;
        if (!k) return;
        if (t.type === 'range') { M.S[k] = parseFloat(t.value); M.pedirAtualizar(); return; }
        clearTimeout(t._t);
        t._t = setTimeout(() => {
          if (t.classList.contains('lv-p')) { try { const v = valor(t.value); if (fin(v)) { M.S[k] = v; t.classList.remove('mal'); M.atualizar(); } else t.classList.add('mal'); } catch (er) { t.classList.add('mal'); } }
          else { M.S[k] = t.value; M.atualizar(); }
        }, 300);
      });
      calc.addEventListener('change', (e) => { const t = e.target; if (t.tagName === 'SELECT') { M.S[t.dataset.k] = t.dataset.k === 'alvo' ? +t.value : t.value; M.atualizar(); } });
      M.sync.push(() => calc.querySelectorAll('.lv-p').forEach((t) => { if (document.activeElement !== t) t.value = CM.fmtC(M.S[t.dataset.k], 3); }));

      /* ---------- resultados (com cache por estado) ---------- */
      let kRes = null, RES = null;
      const resultado = () => {
        const S = M.S, OS = objs(), O = OS[S.sel], op = S.op;
        const k = JSON.stringify([S.obj, S.sel, op, S.a, S.b, S.v, S.t0, S.ia, S.ib, S.ord, S.alvo, S.m, S.cam, S.hg, S.ng, S.L, S.zc]);
        if (k === kRes) return RES;
        kRes = k;
        RES = null;
        if (!O || !op || !(OPS[O.tipo] || []).some(([kk]) => kk === op)) return RES;
        try { RES = contas(O, op, S, OS); } catch (e) { RES = { rows: [['erro', e.message || 'não consegui calcular']], desenho: {} }; }
        return RES;
      };
      const alvoDe = (S, OS, tipo) => { const x = OS[S.alvo]; return x && x.tipo === tipo ? x : null; };
      function contas(O, op, S, OS) {
        const a = S.a, b = S.b, L = S.L, rows = [], R = { rows, desenho: {} };
        if (O.tipo === 'f2') {
          const f = O.f, fP = f(a, b);
          if (op === 'grad' || op === 'dir' || op === 'plano' || op === 'taylor2') {
            const g = grad2(f, a, b);
            R.desenho.P = [a, b]; R.desenho.g = g; R.desenho.fP = fP;
            rows.push(['$P$', VE([a, b])], ['$f(P)$', NE(fP)]);
            if (op === 'grad') {
              rows.push(['$\\nabla f(P)$', VE(g), 'forte'], ['$\\|\\nabla f(P)\\|$', NE(Math.hypot(...g))]);
              if (Math.hypot(...g) > 1e-9) rows.push('O gradiente é perpendicular à linha de nível que passa em $P$ e aponta para onde $f$ cresce mais depressa.');
              else rows.push('$\\nabla f(P)=0$: $P$ é um ponto crítico.');
            }
            if (op === 'dir') {
              const vs = topSplit(String(S.v).replace(/^\(|\)$/g, '')).map(valor);
              if (vs.length !== 2 || !vs.every(fin) || Math.hypot(...vs) < 1e-12) throw new Error('Escreve a direção como (1;1).');
              const u = vs.map((x) => x / Math.hypot(...vs)), D = g[0] * u[0] + g[1] * u[1];
              R.desenho.u = u;
              rows.push(['$u=v/\\|v\\|$', VE(u)], ['$D_u f(P)=\\nabla f(P)\\cdot u$', NE(D), 'forte']);
            }
            if (op === 'plano') {
              const eq = 'z=' + poli([[fP, ''], [g[0], desl('x', a)], [g[1], desl('y', b)]]);
              R.desenho.plano = true;
              rows.push(['plano tangente', '$' + eq + '$', 'forte'], ['vetor normal', VE([g[0], g[1], -1])]);
            }
            if (op === 'taylor2') {
              const H = hess2(f, a, b), dx = desl('x', a), dy = desl('y', b);
              const sq = (t) => (t.startsWith('(') ? t + '^2' : t + '^2');
              const p2 = poli([[fP, ''], [g[0], dx], [g[1], dy], [H[0][0] / 2, sq(dx)], [H[0][1], dx + dy], [H[1][1] / 2, sq(dy)]]);
              R.desenho.H = H; R.desenho.taylor = true;
              rows.push(['$T_2(x;y)$', '$' + p2 + '$', 'forte'], ['hessiana $H_f(P)$', '$' + TX.m(H, 3) + '$']);
            }
          }
          if (op === 'crit') {
            const cs = CDI.criticos((x, y) => f(x, y), L);
            R.desenho.crit = cs;
            rows.push(['pontos críticos', cs.length ? String(cs.length) : 'nenhum na janela', 'forte']);
            cs.slice(0, 8).forEach((c) => rows.push([VE(c.p), CDI.nomeCritico[c.tipo]]));
          }
          if (op === 'tabela') {
            const m = S.cam === 'vert' ? 0 : valor(S.m);
            if (!fin(m)) throw new Error('Escreve um número para m.');
            const cam = (h) => (S.cam === 'vert' ? [a, b + h] : S.cam === 'parab' ? [a + h, b + m * h * h] : [a + h, b + m * h]);
            const hs = [1, 0.1, 0.01, 0.001, 1e-4, 1e-5].map((x) => x * Math.min(1, L / 2));
            R.tabela = { cab: ['$h$', '$(x;\\,y)$', '$f(x;\\,y)$'], linhas: hs.flatMap((h) => [h, -h]).map((h) => { const q = cam(h); return [N(h, 6), vlin(q, 6), N(f(...q), 6)]; }) };
            R.desenho.P = [a, b]; R.desenho.cam = cam; R.desenho.hs = hs;
            rows.push(['$f(P)$', fin(fP) ? NE(fP) : 'não está definida']);
            rows.push('Compara os valores dos dois lados e por caminhos diferentes (muda o caminho e o $m$): se se aproximam de números diferentes, o limite não existe.');
          }
          if (op === 'grelha') {
            const hg = valor(S.hg), n = +S.ng || 5, k = (n - 1) / 2;
            if (!fin(hg) || hg <= 0) throw new Error('Escreve um passo h positivo.');
            const xs = Array.from({ length: n }, (_, i) => a + (i - k) * hg), ys = Array.from({ length: n }, (_, j) => b + (k - j) * hg);
            const vals = ys.map((y) => xs.map((x) => f(x, y)));
            R.tabela = { grelha: true, cab: ['$y\\,\\backslash\\,x$'].concat(xs.map((x) => '$' + N(x, 3) + '$')), linhas: ys.map((y, j) => [N(y, 3)].concat(vals[j].map((v, i) => (i === k && j === k ? '\\mathbf{' + N(v, 4) + '}' : N(v, 4))))) };
            R.desenho.P = [a, b];
            R.desenho.grelha = ys.flatMap((y) => xs.map((x) => [x, y]));
            const lista = [];
            vals.forEach((l, j) => l.forEach((v, i) => { if (fin(v)) lista.push([v, xs[i], ys[j]]); }));
            rows.push(['$f(P)$', fin(fP) ? NE(fP) : 'não está definida']);
            if (lista.length) {
              const mx = lista.reduce((p, q) => (q[0] > p[0] ? q : p)), mn = lista.reduce((p, q) => (q[0] < p[0] ? q : p));
              rows.push(['maior valor na grelha', '$' + N(mx[0], 4) + '$ em ' + VE([mx[1], mx[2]])], ['menor valor na grelha', '$' + N(mn[0], 4) + '$ em ' + VE([mn[1], mn[2]])]);
            }
            rows.push('Em cada linha o $y$ é o mesmo e em cada coluna o $x$ é o mesmo. Ao longo de uma linha vês como $f$ muda com $x$ (dá uma ideia de $\\frac{\\partial f}{\\partial x}$); ao longo de uma coluna, com $y$. O valor a negrito é $f(P)$.');
          }
          if (op === 'integral2') {
            const A = alvoDe(S, OS, 'conj');
            if (!A) throw new Error('Escolhe a região.');
            const ext = CJ.extensao(A.C);
            if (ext.vazio) throw new Error('A região é vazia.');
            if (ext.ilimitado) throw new Error('A região não é limitada: esta conta numérica só serve para regiões limitadas.');
            const E = ext.L, n = 360, hh = (2 * E) / n;
            let s = 0, area = 0;
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -E + (i + 0.5) * hh, y = -E + (j + 0.5) * hh; if (A.C.pert(x, y, 0)) { const v = f(x, y); if (fin(v)) s += v; area++; } }
            R.desenho.regiao = A;
            rows.push(['$\\iint_A f\\,dA$', AP(s * hh * hh, 3), 'forte'], ['área de $A$', AP(area * hh * hh, 3)]);
            rows.push('Conta numérica (soma de Riemann numa grelha): dá duas a três casas decimais certas.');
          }
          if (op === 'detalhes') qua(R, (x, y, z) => f(x, y) - z, 3, 'O gráfico $z=f(x;y)$ é');
        }
        if (O.tipo === 'f1') {
          const f = O.f;
          if (op === 'deriv') {
            const d = d1(f, a), fa = f(a);
            R.desenho.a = a; R.desenho.tg = [fa, d];
            rows.push(['$f(a)$', NE(fa)], ["$f'(a)$", NE(d), 'forte'], ['reta tangente', '$y=' + poli([[fa, ''], [d, desl('x', a)]]) + '$']);
          }
          if (op === 'notaveis') {
            const ns = CDI.notaveis1(f, -L, L);
            R.desenho.nots = ns;
            const zs = ns.filter((q) => q.tipo === 'zero'), ex = ns.filter((q) => q.tipo !== 'zero');
            rows.push(['zeros', zs.length ? zs.slice(0, 8).map((q) => NE(q.p[0])).join('; ') : 'nenhum na janela', 'forte']);
            rows.push(['extremos locais', ex.length ? ex.slice(0, 6).map((q) => '$x=' + NEr(q.p[0]) + '$ (' + (q.tipo === 'min' ? 'mín' : 'máx') + ')').join(', ') : 'nenhum na janela']);
          }
          if (op === 'integral1') {
            const ia = valor(S.ia), ib = valor(S.ib);
            if (!fin(ia) || !fin(ib)) throw new Error('Escreve os dois extremos.');
            const I = integral(f, ia, ib);
            R.desenho.int1 = [ia, ib];
            rows.push(['$\\int_a^b f(x)\\,dx$', I.seguro ? NE(I.v, 4, 1e-8) : AP(I.v, 4), 'forte']);
            if (!I.seguro) rows.push('A conta numérica não estabilizou (a função pode não ser integrável ou ter um salto grande): desconfia deste valor.');
          }
          if (op === 'taylor1') {
            const n = +S.ord, ds = [0, 1, 2, 3].slice(0, n + 1).map((k) => derivK(f, a, k));
            const fat = [1, 1, 2, 6];
            const t = poli(ds.map((d, k) => [d / fat[k], k === 0 ? '' : k === 1 ? desl('x', a) : desl('x', a) + '^' + k]));
            R.desenho.a = a; R.desenho.tay1 = (x) => ds.reduce((s, d, k) => s + (d / fat[k]) * (x - a) ** k, 0);
            rows.push(['$T_' + n + '(x)$', '$' + t + '$', 'forte']);
          }
          if (op === 'tabela1') {
            const hs = [1, 0.1, 0.01, 0.001, 1e-4].map((x) => x * Math.min(1, L / 2));
            R.tabela = { cab: ['$x$', '$f(x)$', "$f'(x)$"], linhas: [...hs.map((h) => a - h), a, ...hs.slice().reverse().map((h) => a + h)].map((x) => [N(x, 5), N(f(x), 6), N(d1(f, x), 5)]) };
            R.desenho.a = a;
          }
        }
        if (O.tipo === 'curva') {
          const r = O.r, t0 = O.a + S.t0 * (O.b - O.a);
          const dr = (t) => r(t).map((_, i) => d1((s) => r(s)[i], t));
          if (op === 'tangente') {
            const p = r(t0), v = dr(t0);
            R.desenho.tg = [p, v];
            rows.push(['$t_0$', NE(t0)], ['$r(t_0)$', VE(p)], ["$r'(t_0)$", VE(v), 'forte'], ["$\\|r'(t_0)\\|$", NE(Math.hypot(...v))]);
          }
          if (op === 'comp') {
            const I = integral((t) => Math.hypot(...dr(t)), O.a, O.b);
            R.desenho.real = true;
            rows.push(["comprimento $\\int_a^b\\|r'(t)\\|\\,dt$", I.seguro ? NE(I.v, 4, 1e-8) : AP(I.v, 4), 'forte']);
          }
          if (op === 'trabalho' || op === 'linha') {
            const F = op === 'trabalho' ? alvoDe(S, OS, 'campo') : alvoDe(S, OS, 'f2');
            if (!F) throw new Error(op === 'trabalho' ? 'Junta um campo à lista.' : 'Junta uma função de x e y à lista.');
            const pad = (p) => [p[0], p[1], p[2] || 0];
            const g = op === 'trabalho' ? (t) => { const p = pad(r(t)), v = pad(dr(t)), Fv = pad(F.F(...p)); return Fv[0] * v[0] + Fv[1] * v[1] + Fv[2] * v[2]; } : (t) => { const p = r(t); return F.f(p[0], p[1]) * Math.hypot(...dr(t)); };
            const I = integral(g, O.a, O.b);
            R.desenho.real = true;
            rows.push([op === 'trabalho' ? '$\\int_C F\\cdot dr$' : '$\\int_C f\\,ds$', I.seguro ? NE(I.v, 4, 1e-8) : AP(I.v, 4), 'forte']);
            if (op === 'trabalho') rows.push('Inverter o sentido da curva troca o sinal do trabalho.');
          }
        }
        if (O.tipo === 'campo') {
          const F = O.F, zc = S.zc * L;
          if (op === 'divrot') {
            const p = O.k === 2 ? [a, b] : [a, b, zc];
            const J = p.map((_, j) => p.map((__, i) => { const comp = (s) => { const q = p.slice(); q[i] = s; return F(...q)[j]; }; return d1(comp, p[i]); }));
            const div = J.reduce((s, r, i) => s + r[i], 0);
            R.desenho.P = [a, b];
            rows.push(['$P$', VE(p)], ['$F(P)$', VE(F(...p))], ['$\\operatorname{div}F(P)$', NE(div), 'forte']);
            let rotZero = true;
            const rotDe = (q) => { if (O.k === 2) { const Qx = d1((s) => F(s, q[1])[1], q[0]), Py = d1((s) => F(q[0], s)[0], q[1]); return [Qx - Py]; } const JJ = q.map((_, j) => q.map((__, i) => d1((s) => { const w = q.slice(); w[i] = s; return F(...w)[j]; }, q[i]))); return [JJ[2][1] - JJ[1][2], JJ[0][2] - JJ[2][0], JJ[1][0] - JJ[0][1]]; };
            const rP = rotDe(p);
            rows.push([O.k === 2 ? '$\\dfrac{\\partial Q}{\\partial x}-\\dfrac{\\partial P}{\\partial y}$ em $P$' : '$\\operatorname{rot}F(P)$', O.k === 2 ? NE(rP[0]) : VE(rP), 'forte']);
            for (let i = 0; i < 7 && rotZero; i++) for (let j = 0; j < 7 && rotZero; j++) { const q = [-L + (2 * L * (i + 0.5)) / 7, -L + (2 * L * (j + 0.5)) / 7]; if (O.k === 3) q.push(zc); const rr = rotDe(q); if (rr.every(fin) && Math.hypot(...rr) > 1e-5 * (1 + Math.hypot(...F(...q)))) rotZero = false; }
            rows.push(rotZero ? 'O rotacional parece nulo em toda a janela: se o domínio for simplesmente conexo, $F$ é um gradiente (conservativo).' : 'O rotacional não é nulo em toda a janela: $F$ não é um gradiente aí.');
          }
          if (op === 'fluxo') {
            R.desenho.fluxo = true;
            rows.push('Linhas de campo: curvas tangentes a $F$ em cada ponto (calculadas numericamente a partir de pontos espalhados pela janela).');
          }
          if (op === 'trabalho') {
            const Cv = alvoDe(S, OS, 'curva');
            if (!Cv) throw new Error('Junta uma curva à lista.');
            const pad = (p) => [p[0], p[1], p[2] || 0];
            const dr = (t) => Cv.r(t).map((_, i) => d1((s) => Cv.r(s)[i], t));
            const I = integral((t) => { const p = pad(Cv.r(t)), v = pad(dr(t)), Fv = pad(F(...p)); return Fv[0] * v[0] + Fv[1] * v[1] + Fv[2] * v[2]; }, Cv.a, Cv.b);
            R.desenho.curvaAlvo = Cv;
            rows.push(['$\\int_C F\\cdot dr$', I.seguro ? NE(I.v, 4, 1e-8) : AP(I.v, 4), 'forte']);
          }
        }
        if (O.tipo === 'conj') {
          const C = O.C;
          if (op === 'medida') {
            const ext = CJ.extensao(C);
            if (ext.vazio) rows.push(['medida', '0 (conjunto vazio)', 'forte']);
            else if (ext.ilimitado) rows.push(['medida', 'o conjunto não é limitado', 'forte']);
            else {
              const E = ext.L;
              if (O.dim === 1) { const n = 20000, h = (2 * E) / n; let c = 0; for (let i = 0; i < n; i++) if (C.pert(-E + (i + 0.5) * h)) c++; rows.push(['comprimento', AP(c * h, 4), 'forte']); }
              else if (O.dim === 2) { const n = 500, h = (2 * E) / n; let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (C.pert(-E + (i + 0.5) * h, -E + (j + 0.5) * h, 0)) c++; rows.push(['área', AP(c * h * h, 3), 'forte']); }
              else { const n = 90, h = (2 * E) / n; let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) if (C.pert(-E + (i + 0.5) * h, -E + (j + 0.5) * h, -E + (k + 0.5) * h)) c++; rows.push(['volume', AP(c * h * h * h, 2), 'forte']); }
              rows.push('Conta numérica (contagem numa grelha fina): as duas primeiras casas decimais são de confiança.');
            }
          }
          if (op === 'topo') {
            const ext = CJ.extensao(C), g = C.garantido;
            const fech = g === 'fechado' || g === 'ambos', abe = g === 'aberto' || g === 'ambos';
            rows.push(['fechado?', g ? (fech ? 'sim' : 'não') : 'não sei dizer', fech ? 'forte' : ''], ['aberto?', g ? (abe ? 'sim' : 'não') : 'não sei dizer'], ['limitado?', ext.vazio ? 'sim (vazio)' : ext.ilimitado ? 'não' : 'sim'], ['compacto?', g ? (fech && (ext.vazio || !ext.ilimitado) ? 'sim' : 'não') : 'não sei dizer', 'forte']);
            if (!g) rows.push('A app só decide «aberto» e «fechado» quando todas as condições são do mesmo tipo (todas $\\le,\\ge,=$ ou todas $<,>,\\ne$) e as funções são contínuas.');
            else rows.push('Condições $\\le,\\ \\ge,\\ =$ com funções contínuas dão conjuntos fechados; $<,\\ >,\\ \\ne$ dão abertos.');
          }
          if (op === 'detalhes') {
            if (C.atomos.length !== 1) throw new Error('Esta conta é para um conjunto dado por uma só condição, por exemplo «x^2/4+y^2 = 1».');
            if (O.dim < 2) throw new Error('Em $\\mathbb R$ não há cónicas: usa $x$ e $y$.');
            qua(R, (x, y, z) => C.atomo(0, x, y, z), O.dim, C.atomos[0].igual ? 'O conjunto é' : 'A fronteira é');
          }
        }
        if (O.tipo === 'ponto') {
          const p = O.p;
          rows.push(['ponto', VE(p), 'forte']);
          OS.forEach((x) => {
            if (x.i === O.i || x.tipo === 'erro' || x.tipo === 'vazio') return;
            const nm = x.nome ? '$' + rot(x, x.i).replace(/\(.*$/, '') + '$' : 'objeto ' + (x.i + 1);
            if (x.tipo === 'f2') rows.push([nm + ' no ponto', NE(x.f(p[0], p[1]))]);
            if (x.tipo === 'f1') rows.push([nm + ' em $x=' + N(p[0], 3) + '$', NE(x.f(p[0]))]);
            if (x.tipo === 'campo') rows.push([nm + ' no ponto', VE(x.F(p[0], p[1], p[2] || 0))]);
            if (x.tipo === 'conj') rows.push(['pertence a ' + nm + '?', x.C.pert(p[0], p[1] || 0, p[2] || 0) ? 'sim' : 'não']);
          });
        }
        return R;
      }
      /* cónica ou quádrica */
      function qua(R, g, dim, frase) {
        const q = CDI.quadrica(g, dim);
        if (!q) { R.rows.push(['tipo', 'não é uma ' + (dim === 2 ? 'cónica' : 'quádrica') + ' (não é de grau 2)', 'forte']); return; }
        R.rows.push(['tipo', q.tipo, 'forte']);
        R.rows.push([q.vertice ? 'vértice' : 'centro', VE(q.centro)]);
        const se = q.eixos.filter((e) => e[1] != null);
        if (se.length) R.rows.push(['semi-eixos', '$' + se.map((e) => NEr(e[1], 3)).join(';\\ ') + '$']);
        q.eixos.forEach((e, k) => R.rows.push([e[1] != null ? 'eixo ' + (k + 1) : 'eixo (sem limite)', VE(e[0].map((x) => (Math.abs(x) < 1e-10 ? 0 : x)))]));
        R.rows.push(frase + ' ' + (/^(um|uma|dois|duas|conjunto)/.test(q.tipo) ? '' : /^(elipse|circunferência|hipérbole|parábola|esfera|reta)/.test(q.tipo) ? 'uma ' : 'um ') + q.tipo + '.');
        R.desenho.quad = q;
      }
      M.leituras('', () => { const R = resultado(); return R ? R.rows : []; }, { em: resBox });
      M.texto(() => {
        const R = resultado();
        if (!R || !R.tabela) return '';
        const t = '<table class="lv-tab' + (R.tabela.grelha ? ' lv-grelha' : '') + '"><thead><tr>' + R.tabela.cab.map((c) => '<th>' + c + '</th>').join('') + '</tr></thead><tbody>' + R.tabela.linhas.map((l) => '<tr>' + l.map((c, i) => (R.tabela.grelha && i === 0 ? '<th>$' + c + '$</th>' : '<td>$' + c + '$</td>')).join('') + '</tr>').join('') + '</tbody></table>';
        return R.tabela.grelha ? '<div class="lv-tabw">' + t + '</div>' : t;
      }, 'nota', { em: resBox });

      /* ---------- conjuntos em ℝ³: superfícies com cache ---------- */
      const sup3 = new Map();
      const superficies = (O, L) => {
        const k = O.C.src + '|' + L + '|' + JSON.stringify(O.C.parV || {}), n = CDI.aMexer && CDI.aMexer() ? 16 : 30;
        const v = sup3.get(k);
        if (v && v.n >= n) return v.p;
        if (sup3.size > 20) sup3.clear();
        if (CDI.calc && CDI.calc.disponivel()) {
          const r = CDI.calc.superficies(O.C.src, L, n, () => { if (!M._morto) M.atualizar(); }, O.C.parV);
          if (r) { sup3.set(k, { p: r.pecas, n }); return r.pecas; }
          if (CDI.calc.disponivel()) { if (!v) sup3.set(k, { p: CJ.fronteira3(O.C, L, 12), n: 12 }); return sup3.get(k).p; }
        }
        const p = CJ.fronteira3(O.C, L, n);
        sup3.set(k, { p, n });
        return p;
      };
      const faixa = (f, L) => { let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) { const v = f(-L + (2 * L * i) / 24, -L + (2 * L * j) / 24); if (fin(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } } return [lo, hi]; };
      const niveis = (lo, hi) => { if (!(hi > lo)) return []; const bruto = (hi - lo) / 6, e10 = Math.pow(10, Math.floor(Math.log10(bruto))), p = [1, 2, 2.5, 5, 10].map((k) => k * e10).find((k) => k >= bruto * 0.999); const out = []; for (let c = Math.ceil(lo / p) * p; c <= hi && out.length < 9; c += p) out.push(Math.abs(c) < 1e-12 ? 0 : c); return out; };

      /* ---------- vista 2D ---------- */
      P.cena = (G) => {
        const S = M.S, L = S.L, zc = S.zc * L, OS = objs(), R = resultado(), cs = M.cores();
        G.grelha();
        OS.forEach((O) => {
          if (!O.vis) return;
          const c = O.cor;
          if (O.tipo === 'f1') G.funcao((x) => O.f(x), { cor: c, larg: 2.6 });
          if (O.tipo === 'f2') { const [lo, hi] = faixa(O.f, L); niveis(lo, hi).forEach((v) => G.nivel(O.f, v, { cor: c, larg: Math.abs(v) < 1e-12 ? 2.2 : 1.1, alfa: Math.abs(v) < 1e-12 ? 1 : 0.6 })); }
          if (O.tipo === 'conj') CDI.conjDesenho.plano2(G, O.C, cs, { lim: P.limites(), zc, umaCor: c, cor: c, alfa: 55 });
          if (O.tipo === 'curva') { const pts = []; for (let i = 0; i <= 500; i++) { const p = O.r(O.a + ((O.b - O.a) * i) / 500); pts.push([p[0], p[1]]); } G.curva(pts, { cor: c, larg: R && R.desenho.real && S.sel === O.i ? 3.6 : 2.4, trac: O.k === 3 ? [7, 4] : null }); }
          if (O.tipo === 'ponto') G.ponto([O.p[0], O.p[1]], { cor: c, r: 5.5, rot: O.nome ? '$' + rot(O, O.i) + '$' : null });
          if (O.tipo === 'campo') G.campo((x, y) => { const v = O.F(x, y, zc); return [v[0], v[1]]; }, { cor: c, n: 15 });
        });
        if (OS.some((O) => O.tipo === 'conj' && O.dim === 3 && O.vis)) G.nota('corte $z=' + N(zc, 2) + '$');
        G.eixos();
        /* desenho da conta escolhida */
        const D = R && R.desenho;
        P.notaveis = [];
        if (!D) return;
        const O = OS[S.sel], ouro = cs.ouro;
        if (D.crit) { D.crit.forEach((q) => { G.ponto(q.p, { cor: ouro, r: 5 }); G.texto(q.p, CDI.curtoCritico[q.tipo], { cor: ouro, dy: -14, tam: 11.5, peso: 600, texto: true }); }); P.notaveis = D.crit.map((q) => ({ p: q.p, rot: CDI.nomeCritico[q.tipo] })); }
        if (D.nots) { D.nots.forEach((q) => G.ponto(q.p, { cor: ouro, r: 4.5, rot: q.tipo === 'zero' ? null : q.tipo === 'min' ? 'mín' : 'máx' })); P.notaveis = D.nots.map((q) => ({ p: q.p, rot: q.tipo === 'zero' ? 'zero' : q.tipo === 'min' ? 'mínimo local' : 'máximo local' })); }
        if (D.g && D.P) {
          if (fin(D.fP)) G.nivel(O.f, D.fP, { cor: ouro, larg: 2, trac: [6, 4] });
          const gl = Math.hypot(...D.g), k = gl > 1e-12 ? Math.min(1, (0.35 * L) / gl) : 0;
          if (op() === 'grad' || op() === 'dir') G.seta(D.P, [D.g[0] * k, D.g[1] * k], { cor: ouro, larg: 2.6, rot: '$\\nabla f$' });
          if (D.u) G.seta(D.P, [D.u[0] * 0.3 * L, D.u[1] * 0.3 * L], { cor: cs.r, larg: 2.6, rot: '$u$' });
          if (D.taylor) { const [a, b] = D.P, H = D.H, T2 = (x, y) => D.fP + D.g[0] * (x - a) + D.g[1] * (y - b) + 0.5 * (H[0][0] * (x - a) ** 2 + 2 * H[0][1] * (x - a) * (y - b) + H[1][1] * (y - b) ** 2); const [lo, hi] = faixa(T2, L); niveis(lo, hi).forEach((v) => G.nivel(T2, v, { cor: ouro, larg: 1, trac: [4, 4], alfa: 0.8 })); }
        }
        if (D.grelha) D.grelha.forEach((q) => G.ponto(q, { cor: ouro, r: 2.5 }));
        if (D.cam) { const pts = []; for (let i = -200; i <= 200; i++) pts.push(D.cam((i / 200) * L)); G.curva(pts, { cor: ouro, larg: 1.6, trac: [6, 5] }); D.hs.forEach((h) => { G.ponto(D.cam(h), { cor: ouro, r: 3 }); G.ponto(D.cam(-h), { cor: ouro, r: 3 }); }); }
        if (D.P) G.ponto(D.P, { cor: ouro, r: 6, rot: '$P$', arr: (x, y) => M.definir({ a: +x.toFixed(4), b: +y.toFixed(4) }) });
        if (D.a != null && O && O.tipo === 'f1') {
          const fa = O.f(D.a);
          if (D.tg) G.funcao((x) => D.tg[0] + D.tg[1] * (x - D.a), { cor: ouro, larg: 2, trac: [7, 4] });
          if (D.tay1) G.funcao(D.tay1, { cor: ouro, larg: 2.2, trac: [7, 4] });
          G.ponto([D.a, fin(fa) ? fa : 0], { cor: ouro, r: 6, rot: '$a$', arr: (x) => M.definir({ a: +x.toFixed(4) }) });
        }
        if (D.int1 && O) { const [ia, ib] = D.int1, pts = [[ia, 0]]; for (let i = 0; i <= 300; i++) { const x = ia + ((ib - ia) * i) / 300; pts.push([x, O.f(x)]); } pts.push([ib, 0]); G.curva(pts, { cor: ouro, larg: 1.2, fechar: true, encher: ouro + '44' }); }
        if (D.tg && O && O.tipo === 'curva') G.seta([D.tg[0][0], D.tg[0][1]], [D.tg[1][0], D.tg[1][1]], { cor: ouro, larg: 2.6, rot: "$r'(t_0)$" });
        if (D.fluxo && O) fluxo(G, O, L, zc);
        if (D.curvaAlvo) { const Cv = D.curvaAlvo, pts = []; for (let i = 0; i <= 400; i++) { const p = Cv.r(Cv.a + ((Cv.b - Cv.a) * i) / 400); pts.push([p[0], p[1]]); } G.curva(pts, { cor: ouro, larg: 3.4 }); }
        if (D.quad && D.quad.dim === 2) { const q = D.quad; G.ponto(q.centro, { cor: ouro, r: 5, rot: q.vertice ? 'vértice' : 'centro' }); q.eixos.forEach((e) => { const l = e[1] != null ? e[1] : 0.4 * L; G.curva([[q.centro[0] - e[0][0] * l, q.centro[1] - e[0][1] * l], [q.centro[0] + e[0][0] * l, q.centro[1] + e[0][1] * l]], { cor: ouro, larg: 1.6, trac: [5, 4] }); }); }
      };
      const op = () => M.S.op;
      function fluxo(G, O, L, zc) {
        const F = (x, y) => { const v = O.F(x, y, zc); return [v[0], v[1]]; };
        const n = 6;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const x0 = -L + (2 * L * (i + 0.5)) / n, y0 = -L + (2 * L * (j + 0.5)) / n;
          [1, -1].forEach((sg) => {
            let p = [x0, y0];
            const pts = [p];
            const h = (0.012 * L);
            for (let k = 0; k < 260; k++) {
              const pa = (q) => { const v = F(...q), m = Math.hypot(...v); return m > 1e-12 && fin(m) ? [(sg * v[0]) / m, (sg * v[1]) / m] : null; };
              const k1 = pa(p); if (!k1) break;
              const k2 = pa([p[0] + (h / 2) * k1[0], p[1] + (h / 2) * k1[1]]); if (!k2) break;
              const k3 = pa([p[0] + (h / 2) * k2[0], p[1] + (h / 2) * k2[1]]); if (!k3) break;
              const k4 = pa([p[0] + h * k3[0], p[1] + h * k3[1]]); if (!k4) break;
              p = [p[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), p[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
              if (Math.abs(p[0]) > L * 1.2 || Math.abs(p[1]) > L * 1.2) break;
              pts.push(p);
            }
            G.curva(pts, { cor: M.cores().ouro, larg: 1.4, alfa: 0.9 });
          });
        }
      }

      /* ---------- vista 3D (escala comum: s = 1,5/L em x, y e z) ---------- */
      V.cena = (C3) => {
        const S = M.S, L = S.L, s = 1.5 / L, OS = objs(), R = resultado(), cs = M.cores(), ouro = cs.ouro;
        C3.eixos({ x: [-1.7, 1.7], y: [-1.7, 1.7], z: [-1.6, 1.7], esc: [s, s, s] });
        const dentro = (z) => fin(z) && Math.abs(z) <= L * 1.08;
        OS.forEach((O) => {
          if (!O.vis) return;
          const c = O.cor;
          if (O.tipo === 'f2') C3.sup((u, v) => { const z = O.f(u, v); return fin(z) && Math.abs(z) < 1e6 ? [s * u, s * v, s * z] : null; }, -L, L, -L, L, 72, 72, { cor: c, alfa: 0.82, corteZ: [-s * L * 1.08, s * L * 1.08] });
          if (O.tipo === 'f1') { const pts = []; for (let i = 0; i <= 300; i++) { const x = -L + (2 * L * i) / 300, y = O.f(x); pts.push(dentro(y) ? [s * x, s * y, 0] : null); } C3.curva(pts, { cor: c, larg: 2.6 }); }
          if (O.tipo === 'conj') {
            if (O.dim <= 2) {
              C3.sup((u, v) => (O.C.pert(u, v, 0) ? [s * u, s * v, 0] : null), -L, L, -L, L, 90, 90, { cor: c, alfa: 0.45, malha: false, plano: true });
              CDI.conjDesenho.pecas2(O.C, [-L, L, -L, L], 0, 90).forEach((p) => C3.segs(p.sim.concat(p.nao).map(([a, b]) => [[s * a[0], s * a[1], 0.004], [s * b[0], s * b[1], 0.004]]), { cor: c, larg: 2 }));
            } else {
              const e = (arr) => { const out = new Float32Array(arr.length); for (let i = 0; i < arr.length; i++) out[i] = arr[i] * s; return out; };
              superficies(O, L).forEach((p) => { C3.tri(e(p.sim), { cor: c, alfa: 0.78 }); C3.tri(e(p.nao), { cor: c, alfa: 0.35, arame: true }); });
            }
          }
          if (O.tipo === 'curva') { const pts = []; for (let i = 0; i <= 500; i++) { const p = O.r(O.a + ((O.b - O.a) * i) / 500); pts.push(p.every((x) => Math.abs(x) <= L * 1.1) ? [s * p[0], s * p[1], s * (p[2] || 0)] : null); } C3.curva(pts, { cor: c, larg: R && R.desenho.real && S.sel === O.i ? 4 : 2.6 }); }
          if (O.tipo === 'ponto') C3.ponto([s * O.p[0], s * O.p[1], s * (O.p[2] || 0)], { cor: c, r: 5, rot: O.nome ? '$' + rot(O, O.i) + '$' : null });
          if (O.tipo === 'campo') {
            const n = O.k === 2 ? 9 : 4, zs = O.k === 2 ? [0] : [-0.6, 0, 0.6].map((t) => t * L);
            let mx = 0; const lst = [];
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) zs.forEach((z) => { const x = -L + (2 * L * (i + 0.5)) / n, y = -L + (2 * L * (j + 0.5)) / n, v = O.F(x, y, z); const w = [v[0], v[1], v[2] || 0]; const m = Math.hypot(...w); if (fin(m)) { lst.push([x, y, z, w, m]); mx = Math.max(mx, m); } });
            const cel = (2 * L) / n;
            lst.forEach(([x, y, z, w, m]) => { if (m < 1e-9) return; const l = cel * (O.k === 2 ? 0.75 : 0.45) * Math.max(0.25, m / mx); C3.seta([s * x, s * y, s * z], w.map((t) => (s * t * l) / m), { cor: c, larg: 1.4 }); });
          }
        });
        const D = R && R.desenho;
        if (!D) return;
        const O = OS[S.sel];
        if (D.P && O && O.tipo === 'f2' && fin(D.fP)) {
          const [a, b] = D.P;
          C3.ponto([s * a, s * b, s * D.fP], { cor: ouro, r: 6, rot: '$P$' });
          if (D.plano) { const g = D.g, h = 0.45 * L; C3.sup((u, v) => { const z = D.fP + g[0] * (u - a) + g[1] * (v - b); return dentro(z) ? [s * u, s * v, s * z] : null; }, a - h, a + h, b - h, b + h, 12, 12, { cor: ouro, alfa: 0.55, malha: false }); C3.seta([s * a, s * b, s * D.fP], [g[0], g[1], -1].map((x) => (x * 0.35) / Math.hypot(g[0], g[1], 1)), { cor: ouro }); }
          if (D.taylor) { const H = D.H, g = D.g, h = 0.6 * L; C3.sup((u, v) => { const z = D.fP + g[0] * (u - a) + g[1] * (v - b) + 0.5 * (H[0][0] * (u - a) ** 2 + 2 * H[0][1] * (u - a) * (v - b) + H[1][1] * (v - b) ** 2); return dentro(z) ? [s * u, s * v, s * z] : null; }, a - h, a + h, b - h, b + h, 30, 30, { cor: ouro, alfa: 0.5 }); }
          if (D.g && (op() === 'grad' || op() === 'dir')) { const gl = Math.hypot(...D.g), k = gl > 1e-12 ? Math.min(1, (0.35 * L) / gl) : 0; C3.seta([s * a, s * b, 0], [s * D.g[0] * k, s * D.g[1] * k, 0], { cor: ouro }); }
        }
        if (D.crit && O) D.crit.forEach((q) => { const z = O.f(q.p[0], q.p[1]); if (dentro(z)) C3.ponto([s * q.p[0], s * q.p[1], s * z], { cor: ouro, r: 4, rot: '$\\text{' + CDI.curtoCritico[q.tipo] + '}$', tam: 11 }); });
        if (D.tg && O && O.tipo === 'curva') { const p = D.tg[0], v = D.tg[1]; C3.seta([s * p[0], s * p[1], s * (p[2] || 0)], [s * v[0], s * v[1], s * (v[2] || 0)], { cor: ouro }); }
        if (D.quad && D.quad.dim === 3) { const q = D.quad; C3.ponto(q.centro.map((x) => s * x), { cor: ouro, r: 5, rot: q.vertice ? '$\\text{vértice}$' : '$\\text{centro}$' }); q.eixos.forEach((e) => { const l = e[1] != null ? Math.min(e[1], L) : 0.5 * L; C3.segs([[q.centro.map((x, i) => s * (x - e[0][i] * l)), q.centro.map((x, i) => s * (x + e[0][i] * l))]], { cor: ouro, larg: 2 }); }); }
      };
      P.sonda = (x, y) => { const O = objs().find((o) => o.vis && (o.tipo === 'f2' || o.tipo === 'f1')); if (!O) return null; return O.tipo === 'f2' ? O.f(x, y) : null; };

      M.texto('<b>Cada linha é um objeto.</b> Escreve como no caderno e a app descobre sozinha o que é: função ($f(x,y)=x^2-y^2$, $y=\\operatorname{sen}x$), conjunto ($x^2+y^2\\le 1,\\ y\\ge 0$), superfície ($x^2+y^2-z^2=1$), curva ($(\\cos t;\\,\\operatorname{sen} t)$), ponto ($P=(1;1)$) ou campo ($F=(-y;\\,x)$). Por baixo aparece a fórmula tal como foi lida: confirma que é o que querias.');
      M.texto('<b>Contas.</b> Os botões por baixo da linha aberta fazem as contas que têm sentido para esse objeto. O resultado aparece logo ali e, no desenho, a dourado; arrasta o ponto dourado $P$ para mudar o sítio. Quando há forma exata clara, aparece ao lado do decimal ($\\frac{\\pi}{2}\\approx1{,}5708$); áreas, volumes e integrais duplos são numéricos ($\\approx$).');
      M.texto('<b>Teclas.</b> Enter cria uma linha nova; ↑ e ↓ mudam de linha; a bolinha colorida mostra ou esconde o objeto (com Shift, muda a cor). Os símbolos que não estão no teclado (≤, ≥, ≠, ∈, √, π, θ…) estão nas teclas por baixo da lista.');
    },
  };

  CDI.modelosDe('livre', { modelos: [livre] });
})();
