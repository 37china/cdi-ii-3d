/* Estrutura da app CDI II IST.
   Cada matéria (uma linha do programa) regista-se com CDI.materia({...}) num ficheiro em js/materias/.
   Modos: Aprender (definições → teoremas → exemplos), Laboratório (modelos livres) e Exercícios (aquecimento + exercícios). */
(function () {
  const CDI = (window.CDI = { materias: [], modelos: {}, antigos: {} });
  CDI.materia = (m) => CDI.materias.push(m);
  /* modelos partilhados: registados por grupo e usados pelas matérias como 'grupo.modelo' */
  CDI.modelosDe = (grupo, obj) => { obj.modelos.forEach((md) => (CDI.modelos[grupo + '.' + md.id] = md)); CDI.antigos[grupo] = obj; };
  function resolverModelos(m) {
    m.modelos = m.modelos.map((x) => {
      if (typeof x === 'string') x = { de: x };
      if (!x.de) return x;
      const base = CDI.modelos[x.de];
      if (!base) { console.error('Modelo em falta: ' + x.de); return { id: x.id || x.de, nome: x.nome || x.de, montar: () => {} }; }
      return Object.assign({}, base, { id: x.id || x.de.split('.')[1], nome: x.nome || base.nome });
    });
  }

  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  CDI.esc = esc;

  const GRUPOS = ['Ferramentas', 'Cálculo diferencial', 'Cálculo integral', 'Extra'];
  /* ferramentas para explorar, por esta ordem, e o que cada uma é (na página inicial) */
  const FERR_EXPLORAR = ['livre', 'conjuntos'];
  const FERR_TXT = {
    livre: 'O teu caderno de rascunho: escreves funções, conjuntos, curvas, pontos e campos, todos no mesmo desenho 2D e 3D, e pedes as contas (gradiente, Taylor, pontos críticos, tabelas, integrais, trabalho…).',
    conjuntos: 'Aprender a escrever conjuntos de $\\mathbb R^2$ e $\\mathbb R^3$ como no caderno: fronteira, interior, operações, sombras e limites de integração, com desafios e exercícios.',
  };
  const MODOS = [['lab', 'Laboratório'], ['aprender', 'Aprender'], ['exercicios', 'Exercícios']];
  const SVGM = (d) => `<svg class="mico" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICONE_MODO = {
    lab: SVGM('<path d="M4 4v16h16"/><path d="M7 16c2.5-5 5.5-8 12-9"/><circle cx="12.5" cy="10.6" r="1.6"/>'),
    aprender: SVGM('<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>'),
    exercicios: SVGM('<path d="M4 20h4L18.5 9.5l-4-4L4 16z"/><path d="M13 7l4 4"/>'),
  };
  const CURTO = { def: 'DEF', teo: 'TEO', prop: 'PROP', ex: 'EX', contra: 'CONTRA', obs: 'OBS', met: 'MÉT', lema: 'LEMA', cor: 'COR' };
  const TIPOS = { def: 'Definição', teo: 'Teorema', prop: 'Proposição', ex: 'Exemplo', contra: 'Contraexemplo', obs: 'Observação', met: 'Método', lema: 'Lema', cor: 'Corolário' };
  /* endereços da versão anterior */
  const ANTIGOS = { diferenciabilidade: 'campos', cadeia: 'campos', gradiente: 'campos', hessiana: 'taylor', lagrange: 'taylor', mudanca: 'variaveis', coordenadas: 'variaveis' };

  let atual = null; // { m, modo, modelo, passo, M, painel }
  const pont = {}; // respostas do aquecimento nesta sessão
  const exAbertos = {}; // estado dos exercícios abertos nesta sessão
  /* progresso guardado neste dispositivo: passos vistos e estado dos exercícios */
  const GUARDA = 'cdi-ii-ist';
  const prog = (() => { try { return JSON.parse(localStorage.getItem(GUARDA)) || {}; } catch (e) { return {}; } })();
  prog.vistos = prog.vistos || {}; prog.ex = prog.ex || {};
  const gravar = () => { try { localStorage.setItem(GUARDA, JSON.stringify(prog)); } catch (e) { /* sem armazenamento */ } };
  CDI.progresso = prog;
  /* número que se mostra (7′ para a mudança de variáveis, que vem logo a seguir aos integrais) */
  const numDe = (m) => m.num || m.ordem;
  /* v6: a mudança de variáveis saiu dos integrais; o progresso antigo muda de sítio (o guardado e o importado) */
  const migrarV6 = (d) => {
    const vi = d.vistos.integrais;
    if (Array.isArray(vi)) {
      const V = { 6: 1, 7: 2, 8: 3, 9: 4, 11: 5 }, I = new Set(), Vv = new Set(d.vistos.variaveis || []);
      vi.forEach((k) => { if (k <= 5) I.add(k); else if (k === 10) I.add(6); else if (V[k] != null) Vv.add(V[k]); });
      d.vistos.integrais = [...I]; d.vistos.variaveis = [...Vv];
    }
    const ei = d.ex.integrais;
    if (ei && typeof ei === 'object') {
      const I = {}, Vv = Object.assign({}, d.ex.variaveis || {});
      const mapa = { 0: ['i', 0], 1: ['v', 0], 2: ['v', 1], 3: ['i', 1], 4: ['i', 2], 5: ['v', 2] };
      for (const k in ei) { const m = mapa[k]; if (!m) continue; if (m[0] === 'i') I[m[1]] = ei[k]; else Vv[m[1]] = ei[k]; }
      d.ex.integrais = I; d.ex.variaveis = Vv;
    }
  };
  if ((prog.v || 0) < 6) {
    migrarV6(prog);
    prog.v = 6;
    try { localStorage.setItem(GUARDA, JSON.stringify(prog)); } catch (e) { /* sem armazenamento */ }
  }
  /* onde o aluno ficou, para «Continuar onde ficaste» no início */
  const lembrar = (id, modo, arg) => { const u = prog.ultimo; if (u && u.id === id && u.modo === modo && u.arg === arg) return; prog.ultimo = { id, modo, arg }; gravar(); };
  const progressoDe = (m) => {
    const ap = (m.aprender || []).length, ex = (m.exercicios || []).length;
    const vs = new Set(prog.vistos[m.id] || []).size, ok = Object.values(prog.ex[m.id] || {}).filter((v) => v === 'certo').length;
    return { ap, vs: Math.min(vs, ap), ex, ok };
  };

  /* ---------------- funções escritas pelo aluno ---------------- */
  /* valor: texto, ou {r: [[expr, cond], …], z: expr} para funções por ramos */
  CDI.compilar = (valor, vars, o = {}) => {
    if (valor && typeof valor === 'object') return EX.ramos(valor.r.map(([e, c]) => ({ expr: e, cond: c })), valor.z, vars, o);
    const rm = !o.condicao && CDI.ramosNumaLinha(valor);
    if (rm) return EX.ramos(rm.r.map(([e, c]) => ({ expr: e, cond: c })), rm.z, vars, o);
    return EX.ler(valor, vars, o);
  };
  /* «x^2 se x>0; -x senão» → ramos. Separa por «;» fora de parêntesis; só se houver «se» */
  CDI.ramosNumaLinha = (txt) => {
    if (typeof txt !== 'string' || !/(^|[\s)])(se|if)\s/.test(txt)) return null;
    const partes = [];
    let nivel = 0, cur = '';
    for (const ch of txt) { if ('([{'.includes(ch)) nivel++; if (')]}'.includes(ch)) nivel--; if (ch === ';' && nivel === 0) { partes.push(cur); cur = ''; } else cur += ch; }
    partes.push(cur);
    const r = [];
    let z = null;
    for (const p0 of partes.map((x) => x.trim()).filter(Boolean)) {
      let m;
      if ((m = /^(.*?)\s+(?:senão|senao|caso contrário|caso contrario|otherwise|else)$/i.exec(p0)) || (m = /^(?:senão|senao|caso contrário|caso contrario|otherwise|else)\s+(.*)$/i.exec(p0))) { z = m[1].trim(); continue; }
      if ((m = /^(.*?)\s+(?:se|if)\s+(.+)$/i.exec(p0))) { r.push([m[1].trim(), m[2].trim()]); continue; }
      return null; // um pedaço sem «se» nem «senão»: não é uma função por ramos
    }
    if (!r.length) return null;
    return { r, z };
  };

  /* ---------------- guardar uma vista em PNG (desenho + rótulos como texto) ---------------- */
  window.vistaPNG = (v) => {
    const cv = v.cv, r0 = v.el.getBoundingClientRect(), k = cv.width / r0.width;
    const out = document.createElement('canvas');
    out.width = cv.width; out.height = cv.height;
    const g = out.getContext('2d');
    let bg = getComputedStyle(v.el).backgroundColor;
    if (!bg || bg === 'transparent' || /rgba\(.*,\s*0\)/.test(bg)) bg = getComputedStyle(document.documentElement).getPropertyValue('--st-bg').trim() || '#fff';
    g.fillStyle = bg; g.fillRect(0, 0, out.width, out.height);
    if (v.renderer) v.renderer.render(v.scene, v.camera);
    g.drawImage(cv, 0, 0);
    v.el.querySelectorAll('.rot2 .r2, .rotulos .rot3').forEach((d) => {
      if (d.hidden || !d.offsetParent || getComputedStyle(d).display === 'none') return;
      const r = d.getBoundingClientRect();
      if (r.right < r0.left || r.left > r0.right || r.bottom < r0.top || r.top > r0.bottom) return;
      const t = (d.querySelector('.katex-html') || d).textContent.replace(/\s+/g, ' ').trim();
      if (!t) return;
      const cs = getComputedStyle(d);
      g.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) * k}px ${cs.fontFamily}`;
      g.fillStyle = cs.color; g.textBaseline = 'middle';
      g.fillText(t, (r.left - r0.left) * k, (r.top - r0.top + r.height / 2) * k);
    });
    const nome = 'cdi-' + (atual ? atual.m.id + '-' + (atual.modelo || '') : 'vista') + '-' + (v.renderer ? '3d' : '2d') + '.png';
    out.toBlob((b) => {
      if (!b) return;
      const a = el('a');
      a.href = URL.createObjectURL(b); a.download = nome;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    }, 'image/png');
  };

  /* superfícies de conjuntos em ℝ³ calculadas num Worker; a última pedida ganha (as antigas são abandonadas).
     Sem Worker (por exemplo, ao abrir o ficheiro diretamente no disco), os modelos fazem a conta na página. */
  CDI.calc = (() => {
    let w = null, ok = typeof Worker !== 'undefined', seq = 0, pend = null;
    const cache = new Map();
    const novo = () => {
      try {
        w = new Worker('js/calc-worker.js?v=6');
        w.onmessage = (e) => {
          const { id, pecas, int3, erro } = e.data;
          if (!pend || pend.id !== id) return;
          const p = pend; pend = null;
          if (cache.size > 30) cache.clear();
          cache.set(p.k, erro ? { erro } : { pecas, int3 });
          p.depois();
        };
        w.onerror = (e) => { e.preventDefault && e.preventDefault(); ok = false; if (w) w.terminate(); w = null; const p = pend; pend = null; if (p) p.depois(); };
      } catch (e) { ok = false; w = null; }
    };
    return {
      disponivel: () => ok,
      superficies(src, L, n, depois, par) {
        const k = src + '|' + L + '|' + n + '|' + JSON.stringify(par || {});
        const c = cache.get(k);
        if (c) return c.erro ? null : c;
        if (!ok) return null;
        if (pend && pend.k === k) return null;
        if (pend && w) { w.terminate(); w = null; } // pedido novo: abandona o antigo
        if (!w) novo();
        if (!w) return null;
        pend = { id: ++seq, k, depois };
        w.postMessage({ id: pend.id, src, L, n, par: par || {} });
        return null;
      },
    };
  })();

  /* enquanto se arrasta uma barra, os modelos pesados podem desenhar mais grosso; no fim, volta a resolução toda */
  let ultMexe = 0;
  CDI.aMexer = () => performance.now() - ultMexe < 300;

  /* ---------------- contexto de um modelo ---------------- */
  /* barra de teclas com os símbolos que não estão no teclado: cada tecla escreve onde está o cursor
     da última caixa usada dentro de «raiz» (ou na caixa «padrao»); √ abre sqrt() com o cursor lá dentro */
  function barraTeclas(teclas, raiz, padrao) {
    const tb = el('div', 'fteclas');
    tb.setAttribute('role', 'toolbar'); tb.setAttribute('aria-label', 'Símbolos');
    let alvoT = padrao || null;
    raiz.addEventListener('focusin', (e) => { if (e.target.classList && e.target.classList.contains('finp')) alvoT = e.target; });
    const visivel = (x) => x && raiz.contains(x) && !x.hidden && !x.closest('[hidden]') && x.offsetParent !== null;
    teclas.forEach(([rot, ins, nome]) => {
      const b = el('button', 'tecla'); b.type = 'button';
      b.textContent = rot; b.title = nome || 'escrever ' + ins.trim(); b.setAttribute('aria-label', nome || 'escrever ' + ins.trim());
      /* carregar na tecla não tira o cursor da caixa */
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', () => {
        let i = alvoT;
        if (!visivel(i)) i = [...raiz.querySelectorAll('.finp')].find(visivel) || padrao;
        if (!i) return;
        const a = i.selectionStart != null ? i.selectionStart : i.value.length, z = i.selectionEnd != null ? i.selectionEnd : a;
        i.value = i.value.slice(0, a) + ins + i.value.slice(z);
        const pos = a + ins.length - (/\(\)$/.test(ins) ? 1 : 0);
        i.focus();
        try { i.setSelectionRange(pos, pos); } catch (e) { /* alguns tipos de caixa não deixam */ }
        i.dispatchEvent(new Event('input', { bubbles: true }));
      });
      tb.appendChild(b);
    });
    return tb;
  }
  CDI.barraTeclas = barraTeclas;

  function criarContexto(palco, legenda) {
    const ctl = el('div', 'ctl'), out = el('div', 'out'), info = el('div', 'info');
    const M = { S: {}, F: {}, vistas: [], sync: [], leit: [], leitCards: [], infos: [], loops: [], ctl, out, info, palco, legenda };

    M.vista3d = (o) => { const v = new Vista3D(palco, o); M.vistas.push(v); palco.dataset.n = M.vistas.length; return v; };
    M.plano = (o) => { const v = new Plano(palco, o); M.vistas.push(v); palco.dataset.n = M.vistas.length; return v; };
    M.cena = (v, fn) => v.definirCena((C) => fn(C, M.S));
    M.atualizar = () => {
      M.sync.forEach((f) => f());
      M.vistas.forEach((v) => v.pedir());
      M.leit.forEach((f) => f());
      M.infos.forEach((f) => f());
      if (M.etq) {
        const fs = [].concat(...M.leitCards.map((c) => c._fortes || [])).slice(0, 3);
        const h = fs.map((r) => `<span><i>${tex(r[0])}</i>${tex(r[1])}</span>`).join('');
        if (M.etq._h !== h) { M.etq.innerHTML = h; M.etq._h = h; }
      }
      guardarEstado();
    };
    M.definir = (o) => { Object.assign(M.S, o); M.atualizar(); };
    /* barras: no máximo uma atualização por fotograma, para não encravar nos modelos pesados */
    let pendA = false;
    M.pedirAtualizar = () => { if (pendA) return; pendA = true; requestAnimationFrame(() => { pendA = false; if (!M._morto) M.atualizar(); }); };

    M.grupo = (titulo) => { const g = el('div', 'grp'); if (titulo) g.appendChild(el('h3', null, tex(titulo))); ctl.appendChild(g); return g; };
    const alvo = (o) => (o && o.em) || ctl;

    M.barra = (id, o) => {
      const fmt = o.fmt || ((x) => CM.fmt(x, 2));
      M.S[id] = o.valor;
      const r = el('div', 'barra');
      /* com «log: true», a barra anda em [0;1000] e o valor vai de min a max em escala logarítmica (dá jeito para n de 2 a 500) */
      const LG = o.log ? Math.log(o.max / o.min) : 0;
      const daBarra = (t) => { if (!o.log) return t; const v = o.min * Math.exp((LG * t) / 1000); return o.passo ? Math.round(v / o.passo) * o.passo : v; };
      const paraBarra = (v) => (o.log ? Math.round((1000 * Math.log(Math.max(o.min, v) / o.min)) / LG) : v);
      r.innerHTML = o.log ? `<label class="var" style="color:${o.cor || 'var(--ink)'}"></label><input type="range" min="0" max="1000" step="1"><output class="mono"></output>` : `<label class="var" style="color:${o.cor || 'var(--ink)'}"></label><input type="range" min="${o.min}" max="${o.max}" step="${o.passo || 0.01}"><output class="mono"></output>`;
      r.querySelector('label').innerHTML = autoTex(o.rot);
      /* rótulos compridos («Janela ±L», «segmentos») ganham uma coluna mais larga, para a barra não os tapar */
      if (String(o.rot).replace(/\$[^$]*\$/g, 'X').length > 3) r.querySelector('label').classList.add('longa');
      const inp = r.querySelector('input'), sai = r.querySelector('output');
      inp.style.setProperty('--c', o.cor || 'var(--accent)');
      inp.setAttribute('aria-label', o.nome || o.rot);
      let anim = null;
      if (o.animar !== false) {
        const b = el('button', 'play', '▶');
        b.type = 'button';
        b.setAttribute('aria-label', 'Animar ' + (o.nome || o.rot));
        b.addEventListener('click', () => {
          if (anim) { anim.parar(); return; }
          const t0 = performance.now(), dur = o.dur || 4500, a0 = M.S[id];
          const mn = parseFloat(inp.min), mx = parseFloat(inp.max), L = mx - mn;
          let vivo = true;
          b.textContent = '■';
          const passo = (t) => {
            if (!vivo) return;
            const u = (t - t0) / dur;
            let v;
            if (o.circular) v = mn + ((((a0 - mn) + u * L) % L) + L) % L;
            else { const a = o.log ? paraBarra(a0) : a0, s = (a - mn) / L + u * 2; const f = s % 2; v = mn + L * (f <= 1 ? f : 2 - f); }
            if (o.log) v = daBarra(v);
            M.S[id] = v;
            if (o.aoMudar) o.aoMudar(v);
            M.atualizar();
            requestAnimationFrame(passo);
          };
          anim = { parar: () => { vivo = false; anim = null; b.textContent = '▶'; } };
          M.loops.push(anim);
          requestAnimationFrame(passo);
        });
        r.appendChild(b);
        r.classList.add('com-play');
      }
      inp.addEventListener('input', () => { if (anim) anim.parar(); M.S[id] = daBarra(parseFloat(inp.value)); if (o.aoMudar) o.aoMudar(M.S[id]); sai.textContent = fmt(M.S[id]); ultMexe = performance.now(); M.pedirAtualizar(); clearTimeout(M._tFim); M._tFim = setTimeout(() => { if (!M._morto) M.atualizar(); }, 330); });
      M.sync.push(() => { const v = M.S[id], b = paraBarra(v); if (parseFloat(inp.value) !== b) inp.value = b; sai.textContent = fmt(v); });
      alvo(o).appendChild(r);
      if (o.dica) alvo(o).appendChild(el('p', 'dica', tex(o.dica)));
      return r;
    };

    M.escolha = (id, o) => {
      M.S[id] = o.valor;
      const w = el('div', 'escolha');
      if (o.rot) w.appendChild(el('span', 'rot', tex(o.rot)));
      const bs = el('div', 'chips');
      o.opcoes.forEach(([v, t]) => {
        const b = el('button', 'chip');
        b.type = 'button';
        b.innerHTML = tex(t);
        b.addEventListener('click', () => { M.S[id] = v; if (o.aoMudar) o.aoMudar(v); M.atualizar(); });
        b._v = v;
        bs.appendChild(b);
      });
      w.appendChild(bs);
      M.sync.push(() => bs.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', b._v === M.S[id])));
      alvo(o).appendChild(w);
      return w;
    };

    M.caixa = (id, o) => {
      M.S[id] = !!o.valor;
      const l = el('label', 'tog');
      l.innerHTML = '<input type="checkbox"><span></span>';
      l.querySelector('span').innerHTML = tex(o.rot);
      const c = l.querySelector('input');
      c.addEventListener('change', () => { M.S[id] = c.checked; M.atualizar(); });
      M.sync.push(() => { c.checked = !!M.S[id]; });
      let g = alvo(o).querySelector(':scope > .togs');
      if (!g) { g = el('div', 'togs'); alvo(o).appendChild(g); }
      g.appendChild(l);
      return l;
    };

    M.botoes = (lista, o) => {
      const w = el('div', 'btns');
      lista.forEach(([t, f, cls]) => { const b = el('button', 'btn' + (cls ? ' ' + cls : ''), tex(t)); b.type = 'button'; b.addEventListener('click', () => { M.parar(); f(); }); w.appendChild(b); });
      alvo(o).appendChild(w);
      return w;
    };

    /* caixa para escrever uma função: o.vars, o.ramos (permite ramos), o.componentes, o.exemplos [[rótulo, valor]], o.condicao */
    M.funcao = (id, o) => {
      M.S[id] = o.valor;
      const w = el('div', 'fbox');
      w.dataset.id = id;
      const vs = o.vars.map((v) => ({ 'θ': '\\theta', 'φ': '\\varphi', 'ρ': '\\rho' })[v] || v).join(';\\,');
      w.innerHTML = `<label class="frot">${tex(o.rot || '$f(' + vs + ')=$')}</label>
        <div class="fsimples"><input type="text" class="finp" spellcheck="false" autocomplete="off" autocapitalize="off" inputmode="text"></div>
        <div class="framos" hidden></div>
        <div class="fpecas" hidden></div>
        <div class="fprev"></div><p class="ferr" hidden></p>
        <div class="facoes"></div>`;
      const inp = w.querySelector('.finp'), prev = w.querySelector('.fprev'), err = w.querySelector('.ferr'), ramosEl = w.querySelector('.framos'), simples = w.querySelector('.fsimples'), acoes = w.querySelector('.facoes'), pecasEl = w.querySelector('.fpecas');
      inp.setAttribute('aria-label', 'Escreve a função');
      inp.placeholder = o.exemplo || 'ex.: x^2 + y^2';
      let ultimo = null;
      /* parâmetros (a, b, R…): uma barra por cada letra que não é variável; os valores ficam em M.S['par' + id] */
      const parId = 'par' + id;
      let parEl = null, parK = null, parRaf = 0;
      const chave = () => JSON.stringify([M.S[id], o.parametros ? M.S[parId] : 0]);
      const condTex = (c) => String(c || '').replace(/<=|≤/g, '\\le ').replace(/>=|≥/g, '\\ge ').replace(/,\s*/g, ',\\ ');
      const desenharPar = (r) => {
        if (!parEl) return;
        const ps = (r && r.par) || [];
        parEl.hidden = !ps.length;
        if (!ps.length) { parEl.innerHTML = ''; parK = null; return; }
        const k = JSON.stringify(ps.map((p) => [p.n, p.lo, p.hi])) + (r.parCond || '');
        if (k !== parK) {
          parK = k;
          parEl.innerHTML = '<p class="fpart">' + (ps.length > 1 ? 'Parâmetros' : 'Parâmetro') + (r.parCond ? ' ' + tex('$(' + condTex(r.parCond) + ')$') : '') + '</p>' +
            ps.map((p) => `<div class="fparl" data-n="${esc(p.n)}"><label>${tex('$' + p.n + '$')}</label><input type="range" min="${p.lo}" max="${p.hi}" step="0.05" aria-label="valor de ${esc(p.n)}"><input type="text" class="fpv" inputmode="decimal" spellcheck="false" aria-label="valor de ${esc(p.n)}"></div>`).join('') +
            '<p class="fparav" hidden></p>';
        }
        ps.forEach((p) => {
          const d = [...parEl.querySelectorAll('.fparl')].find((x) => x.dataset.n === p.n);
          if (!d) return;
          const rg = d.querySelector('input[type=range]'), tx = d.querySelector('.fpv');
          if (document.activeElement !== rg) rg.value = p.v;
          if (document.activeElement !== tx) tx.value = CM.fmtC(p.v, 2);
        });
        const av = parEl.querySelector('.fparav');
        av.hidden = r.parOk !== false;
        if (!av.hidden) av.innerHTML = tex('Com estes valores, $' + condTex(r.parCond) + '$ não se verifica: o conjunto pode não ser o do enunciado.');
      };
      const compilar = (v, mostrar = true) => {
        if (o.opcional && typeof v === 'string' && !v.trim()) { M.F[id] = null; err.hidden = true; w.classList.remove('mal'); prev.innerHTML = '<span class="fvazio">(vazio)</span>'; return true; }
        try {
          const r = o.ler ? o.ler(v, o.parametros ? M.S[parId] : undefined) : CDI.compilar(v, o.vars, { componentes: o.componentes, condicao: o.condicao });
          M.F[id] = r;
          err.hidden = true;
          w.classList.remove('mal');
          prev.innerHTML = tex('$' + (o.prefixo || '') + r.tex + '$');
          desenharPar(r);
          return true;
        } catch (e) {
          if (mostrar) { err.textContent = e.message || 'Não percebi a expressão.'; err.hidden = false; w.classList.add('mal'); }
          return false;
        }
      };
      const lerUI = () => {
        if (!pecasEl.hidden) return { u: [...pecasEl.querySelectorAll('.fpeca .finp')].map((i) => i.value) };
        if (ramosEl.hidden) return inp.value;
        const r = [...ramosEl.querySelectorAll('.framo')].map((d) => [d.querySelector('.fe').value, d.querySelector('.fc').value]);
        return { r, z: ramosEl.querySelector('.fz').value };
      };
      let t = null;
      const aoEscrever = () => {
        clearTimeout(t);
        t = setTimeout(() => {
          const v = lerUI();
          if (compilar(v)) { M.S[id] = v; ultimo = chave(); if (o.aoMudar) o.aoMudar(v); M.atualizar(); }
        }, 280);
      };
      const linhaRamo = (e = '', c = '') => {
        const d = el('div', 'framo');
        d.innerHTML = '<input type="text" class="finp fe" spellcheck="false" autocomplete="off" aria-label="Expressão do ramo"><span>se</span><input type="text" class="finp fc" spellcheck="false" autocomplete="off" aria-label="Condição do ramo"><button type="button" class="fx" aria-label="Apagar ramo">×</button>';
        d.querySelector('.fe').value = e; d.querySelector('.fc').value = c;
        d.querySelector('.fx').addEventListener('click', () => { d.remove(); if (!ramosEl.querySelector('.framo')) desligarRamos(); else aoEscrever(); });
        return d;
      };
      const desenharRamos = (v) => {
        ramosEl.innerHTML = '';
        v.r.forEach(([e, c]) => ramosEl.appendChild(linhaRamo(e, c)));
        const z = el('div', 'framo fresto');
        z.innerHTML = '<input type="text" class="finp fz" spellcheck="false" autocomplete="off" aria-label="Valor nos restantes pontos"><span>caso contrário</span>';
        z.querySelector('.fz').value = v.z || '';
        ramosEl.appendChild(z);
        const mais = el('button', 'btn fino', '+ ramo'); mais.type = 'button';
        mais.addEventListener('click', () => { ramosEl.insertBefore(linhaRamo(), z); });
        ramosEl.appendChild(mais);
      };
      const ligarRamos = (v) => { simples.hidden = true; ramosEl.hidden = false; desenharRamos(v); };
      const desligarRamos = () => { const z = ramosEl.querySelector('.fz'); inp.value = z ? z.value : inp.value; simples.hidden = false; ramosEl.hidden = true; aoEscrever(); };
      /* conjunto feito de vários conjuntos (a união), um por linha, como uma função por ramos */
      const linhaPeca = (v = '', k = 0) => {
        const d = el('div', 'fpeca');
        d.innerHTML = `<i class="fsw" aria-hidden="true"></i><span class="fop">${k ? '∪' : ''}</span><input type="text" class="finp fp" spellcheck="false" autocomplete="off" aria-label="Conjunto ${k + 1}"><button type="button" class="fx" aria-label="Tirar este conjunto">×</button>`;
        d.querySelector('.fp').value = v;
        d.querySelector('.fp').placeholder = o.exemplo || '';
        d.querySelector('.fx').addEventListener('click', () => { d.remove(); renumerar(); if (pecasEl.querySelectorAll('.fpeca').length < 2) desligarPecas(); else aoEscrever(); });
        return d;
      };
      const renumerar = () => pecasEl.querySelectorAll('.fpeca').forEach((d, k) => {
        d.querySelector('.fop').textContent = k ? '∪' : '';
        d.querySelector('.fp').setAttribute('aria-label', 'Conjunto ' + (k + 1));
        d.querySelector('.fsw').style.background = o.corPeca ? o.corPeca(k) : '';
      });
      const desenharPecas = (v) => {
        pecasEl.innerHTML = '';
        v.u.forEach((x, k) => pecasEl.appendChild(linhaPeca(x, k)));
        const mais = el('button', 'btn fino', '+ outro conjunto (∪)'); mais.type = 'button';
        mais.addEventListener('click', () => { const d = linhaPeca('', 1); pecasEl.insertBefore(d, mais); renumerar(); d.querySelector('.fp').focus(); });
        pecasEl.appendChild(mais);
        renumerar();
      };
      /* com várias linhas, a caixa única esconde-se mas a linha dela fica (na barra do laboratório tem os «Exemplos») */
      let bJunta = null;
      const umaSo = (sim) => { inp.hidden = !sim; if (bJunta) bJunta.hidden = !sim; };
      const ligarPecas = (v) => { simples.hidden = false; ramosEl.hidden = true; umaSo(false); pecasEl.hidden = false; desenharPecas(v); };
      const desligarPecas = () => { const i = pecasEl.querySelector('.fp'); inp.value = i ? i.value : inp.value; umaSo(true); pecasEl.hidden = true; pecasEl.innerHTML = ''; aoEscrever(); };
      w.addEventListener('input', aoEscrever);
      if (o.pecas) {
        /* ao lado da caixa: juntar outro conjunto (fica visível mesmo na barra fechada do laboratório) */
        bJunta = el('button', 'btn fino fjunta', '+ conjunto (∪)'); bJunta.type = 'button';
        bJunta.title = 'Juntar outro conjunto: a figura passa a ser a união, como uma função por ramos';
        bJunta.addEventListener('click', () => { ligarPecas({ u: [inp.value, ''] }); const ps = pecasEl.querySelectorAll('.fp'); ps[ps.length - 1].focus(); });
        inp.after(bJunta);
        const bVolta = el('button', 'btn fino', 'Voltar a um só conjunto'); bVolta.type = 'button';
        bVolta.addEventListener('click', desligarPecas);
        acoes.appendChild(bVolta);
        M.sync.push(() => { bVolta.hidden = pecasEl.hidden; });
      }
      /* teclas para os símbolos que não estão no teclado (≤, ≥, ≠, ∈, …): escrevem onde está o cursor */
      if (o.teclas) w.insertBefore(barraTeclas(o.teclas, w, inp), prev);
      if (o.parametros) {
        if (!M.S[parId] || typeof M.S[parId] !== 'object') M.S[parId] = {};
        parEl = el('div', 'fpar'); parEl.hidden = true;
        prev.after(parEl);
        const refazer = () => { ultimo = chave(); if (compilar(lerUI())) M.atualizar(); };
        parEl.addEventListener('input', (e) => {
          e.stopPropagation();
          const d = e.target.closest('.fparl'); if (!d) return;
          const v = e.target.type === 'range' ? +e.target.value : parseFloat(String(e.target.value).replace(',', '.').replace('−', '-'));
          if (!Number.isFinite(v)) return;
          M.S[parId] = Object.assign({}, M.S[parId], { [d.dataset.n]: v });
          if (e.target.type === 'range') { ultMexe = performance.now(); const tx = d.querySelector('.fpv'); tx.value = CM.fmtC(v, 2); }
          if (!parRaf) parRaf = requestAnimationFrame(() => { parRaf = 0; refazer(); });
        });
        parEl.addEventListener('change', () => { ultMexe = 0; refazer(); });
      }
      /* colar de um PDF ou de LaTeX: converte para a escrita da app e diz que converteu (em todas as caixas) */
      const colarF = o.colar === false ? null : o.colar || (window.CJ && (o.condicao ? (t) => CJ.colar(t, { corpo: true }) : CJ.colar));
      if (colarF) {
        const nota = el('p', 'fcolado'); nota.hidden = true;
        prev.before(nota);
        w.addEventListener('paste', (e) => {
          const i = e.target;
          if (!i.classList || !i.classList.contains('finp') || i.closest('.fpar')) return;
          const t = (e.clipboardData || window.clipboardData).getData('text');
          if (!t) return;
          let c;
          try { c = colarF(t); } catch (er) { return; }
          if (c == null || c === t) return;
          e.preventDefault();
          const a = i.selectionStart != null ? i.selectionStart : i.value.length, z = i.selectionEnd != null ? i.selectionEnd : a;
          i.value = i.value.slice(0, a) + c + i.value.slice(z);
          try { i.setSelectionRange(a + c.length, a + c.length); } catch (er) { /* sem cursor */ }
          if (o.parametros) M.S[parId] = {};
          nota.hidden = false;
          nota.textContent = 'Convertido do que colaste. Confirma a fórmula por baixo.';
          i.dispatchEvent(new Event('input', { bubbles: true }));
        });
        w.addEventListener('input', (e) => { if (e.isTrusted && e.inputType && e.inputType !== 'insertFromPaste') nota.hidden = true; });
      }
      if (o.ramos) {
        const b = el('button', 'btn fino', 'Definir por ramos'); b.type = 'button';
        b.addEventListener('click', () => { if (ramosEl.hidden) { ligarRamos({ r: [[inp.value, '(x;y)≠(0;0)']], z: '0' }); aoEscrever(); } else desligarRamos(); });
        acoes.appendChild(b);
        M.sync.push(() => { b.textContent = ramosEl.hidden ? 'Definir por ramos' : 'Uma só expressão'; });
      }
      if (o.exemplos && o.exemplos.length) {
        const ex = el('div', 'fex');
        ex.appendChild(el('span', null, 'Exemplos:'));
        o.exemplos.forEach(([rot, v, extra]) => {
          const b = el('button', 'chip mini'); b.type = 'button';
          b.innerHTML = tex(rot);
          b.addEventListener('click', () => { M.S[id] = v; if (extra) Object.assign(M.S, extra); if (o.aoMudar) o.aoMudar(v); M.atualizar(); });
          ex.appendChild(b);
        });
        w.appendChild(ex);
      }
      if (o.ajuda !== false) w.appendChild(el('p', 'fajuda', 'Escreve como no caderno: <code>2x</code>, <code>xy</code>, <code>x^2</code> ou <code>x²</code>, <code>sen</code>/<code>sin</code>, <code>√</code> ou <code>sqrt</code>, <code>|x|</code>, <code>pi</code>, <code>e</code>, decimais com vírgula ou ponto' + (o.componentes > 1 ? ', componentes separadas por <code>;</code>' : '') + '.' + (!o.condicao && !o.ler && !(o.componentes > 1) ? ' Por ramos numa linha: <code>x^2 se x>0; -x senão</code>.' : '')));
      /* quando o valor muda de fora (passos, exemplos, link) */
      M.sync.push(() => {
        const v = M.S[id], k = chave();
        if (k === ultimo) return;
        ultimo = k;
        if (v && typeof v === 'object' && Array.isArray(v.u)) {
          /* só redesenha as linhas se o que lá está não for já isto (assim não se perde o cursor) */
          const agora = [...pecasEl.querySelectorAll('.fp')].map((i) => i.value);
          if (pecasEl.hidden || JSON.stringify(agora) !== JSON.stringify(v.u)) ligarPecas(v);
        } else if (v && typeof v === 'object') { pecasEl.hidden = true; umaSo(true); ligarRamos(v); }
        else { simples.hidden = false; ramosEl.hidden = true; pecasEl.hidden = true; umaSo(true); if (document.activeElement !== inp) inp.value = v; }
        compilar(v);
      });
      compilar(o.valor);
      ultimo = null;
      alvo(o).appendChild(w);
      if (o.dica) alvo(o).appendChild(el('p', 'dica', tex(o.dica)));
      return w;
    };

    /* leituras: fn(S) → [[rótulo, valor, classe?], …]; '—' como separador */
    M.leituras = (titulo, fn, o = {}) => {
      const c = el('div', 'card leit');
      M.leitCards.push(c);
      if (titulo) c.appendChild(el('h3', null, tex(titulo)));
      const corpo = el('div', 'rows');
      c.appendChild(corpo);
      (o.em || out).appendChild(c);
      M.leit.push(() => {
        let rows;
        try { rows = fn(M.S); } catch (e) { console.error(e); rows = []; }
        c._fortes = rows.filter((r) => Array.isArray(r) && /forte/.test(r[2] || ''));
        const h = rows.map((r) => (r === '—' ? '<hr>' : typeof r === 'string' ? `<p class="veredito">${tex(r)}</p>` : `<div class="row ${r[2] || ''}"><span>${tex(r[0])}</span><b>${tex(r[1])}</b></div>`)).join('');
        if (corpo._h !== h) { corpo.innerHTML = h; corpo._h = h; }
      });
      return c;
    };

    /* caixa de texto (fixa ou dinâmica): tipo 'nota' | 'aviso' | 'chave' | 'ok' */
    M.texto = (conteudo, tipo = 'nota', o = {}) => {
      const c = el('div', 'box ' + tipo);
      (o.em || info).appendChild(c);
      if (typeof conteudo === 'function') M.infos.push(() => { const h = conteudo(M.S); const t = tex(h || ''); if (c._h !== t) { c.innerHTML = t; c._h = t; } c.hidden = !h; });
      else c.innerHTML = tex(conteudo);
      return c;
    };

    M.legenda = (itens) => { legenda.innerHTML = itens.map(([c, t]) => `<span><i style="background:${c}"></i>${tex(t)}</span>`).join(''); };

    M.loop = (fn) => {
      let vivo = true, t0 = performance.now();
      const L = { parar: () => (vivo = false), fixo: true };
      const passo = (t) => { if (!vivo) return; fn((t - t0) / 1000); t0 = t; requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
      M.loops.push(L);
      return L;
    };
    /* pára as animações das barras (os laços fixos, como o fluido, continuam) */
    M.parar = () => { M.loops.filter((l) => !l.fixo).forEach((l) => l.parar()); M.loops = M.loops.filter((l) => l.fixo); };
    M.destruir = () => { M._morto = true; M.loops.forEach((l) => l.parar()); M.loops = []; M.vistas.forEach((v) => v.destruir()); };
    M.cores = () => {
      const g = (n, f) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || f;
      return { u: g('--c1', '#FF9548'), v: g('--c2', '#34D399'), n: g('--c3', '#A78BFA'), b: g('--c4', '#60A5FA'), r: g('--st-bad', '#F87171'), a: g('--st-acc', '#F472B6'), m: g('--st-muted', '#8A97AD'), i: g('--st-ink', '#E8EDF5'), sup: g('--sup', '#4F8CF0'), sup2: g('--sup2', '#8B7CF6'), ouro: g('--ouro', '#F5C542'), ok: g('--st-ok', '#4ADE80') };
    };
    return M;
  }

  /* ---------------- estado no link ---------------- */
  let tGuardar = null, aAplicar = false;
  function estadoCompacto(S) {
    const o = {};
    for (const k in S) {
      if (k[0] === '_') continue;
      const v = S[k];
      if (typeof v === 'number') o[k] = +v.toFixed(4);
      else if (Array.isArray(v)) o[k] = v.map((x) => (typeof x === 'number' ? +x.toFixed(4) : x));
      else o[k] = v;
    }
    return o;
  }
  function guardarEstado() {
    if (aAplicar || !atual || atual.modo === 'exercicios') return;
    clearTimeout(tGuardar);
    tGuardar = setTimeout(() => { if (atual && atual.M) escreverRota(estadoCompacto(atual.M.S)); }, 350);
  }
  function escreverRota(estado) {
    const a = atual;
    let h = '#/' + a.m.id + '/' + a.modo;
    if (a.modo === 'aprender') h += '/' + (a.passo + 1);
    else if (a.modo === 'lab') h += '/' + a.modelo;
    else if (a.modo === 'exercicios' && a.exSel != null) h += '/' + (a.exSel === 'aq' ? 'aquecimento' : a.exSel + 1);
    if (estado && a.modo !== 'exercicios') h += '?s=' + encodeURIComponent(JSON.stringify(estado));
    if (location.hash !== h) history.replaceState(null, '', h);
  }

  /* ---------------- navegação ---------------- */
  function montarNav() {
    const nav = $('#lista');
    nav.innerHTML = '';
    const ini = el('a', 'item ini', 'Início');
    ini.href = '#/';
    nav.appendChild(ini);
    GRUPOS.forEach((g) => {
      const ms = CDI.materias.filter((m) => m.grupo === g);
      if (!ms.length && g !== 'Ferramentas') return;
      /* as ferramentas dividem-se em «Explorar» (mexer sem seguir uma matéria) e «Treinar» (testar-te) */
      if (g === 'Ferramentas') {
        const item = (h, id, ic, nome) => { const a = el('a', 'item fer'); a.href = h; a.dataset.id = id; a.innerHTML = `<span class="num">${ic}</span><span>${esc(nome)}</span>`; nav.appendChild(a); return a; };
        nav.appendChild(el('p', 'gtit', 'Explorar'));
        FERR_EXPLORAR.forEach((id) => { const m = ms.find((x) => x.id === id); if (!m) return; item('#/' + m.id, m.id, m.icone, m.curto || m.titulo); const sub = el('div', 'subnav'); sub.dataset.id = m.id; nav.appendChild(sub); });
        nav.appendChild(el('p', 'gtit', 'Treinar'));
        item('#/teste', 'teste', '⏱', 'Teste-relâmpago');
        item('#/solucoes', 'solucoes', '✓', 'Todas as soluções');
        return;
      }
      nav.appendChild(el('p', 'gtit', esc(g)));
      ms.forEach((m) => {
        const a = el('a', 'item' + (m.icone ? ' fer' : ''));
        a.href = '#/' + m.id;
        a.dataset.id = m.id;
        a.innerHTML = `<span class="num">${m.icone || (m.extra ? '+' : numDe(m))}</span><span>${esc(m.curto || m.titulo)}</span>`;
        nav.appendChild(a);
        const sub = el('div', 'subnav');
        sub.dataset.id = m.id;
        nav.appendChild(sub);
      });
    });
  }
  /* capítulos do Aprender: cada passo herda o capítulo do anterior */
  function capitulos(m) {
    const caps = [];
    (m.aprender || []).forEach((p, i) => { if (p.cap || !caps.length) caps.push({ nome: p.cap || 'Definições', ini: i, passos: [] }); caps[caps.length - 1].passos.push(i); });
    return caps;
  }
  /* índice do Aprender dentro do menu lateral, debaixo da matéria aberta */
  function subnav(m, k) {
    document.querySelectorAll('#lista .subnav').forEach((d) => { if (d.dataset.id !== m.id || k == null) d.innerHTML = ''; });
    if (k == null) return;
    const d = document.querySelector(`#lista .subnav[data-id="${m.id}"]`);
    if (!d) return;
    const vistos = new Set(prog.vistos[m.id] || []);
    /* só o capítulo do passo aberto mostra os passos; os outros ficam fechados com a contagem */
    d.innerHTML = capitulos(m).map((c) => {
      const aberto = c.passos.includes(k), n = c.passos.filter((i) => vistos.has(i)).length;
      const cab = `<a class="scap${aberto ? ' on' : ''}" href="#/${m.id}/aprender/${c.ini + 1}"${aberto ? ' aria-current="true"' : ''}><b>${aberto ? '▾' : '▸'} ${esc(c.nome)}</b><span>${n}/${c.passos.length}</span></a>`;
      if (!aberto) return cab;
      return cab + c.passos.map((i) => { const p = m.aprender[i]; return `<a class="spasso${i === k ? ' on' : ''}${vistos.has(i) ? ' visto' : ''}" href="#/${m.id}/aprender/${i + 1}"${i === k ? ' aria-current="page"' : ''}><span class="stp t-${p.tipo}">${CURTO[p.tipo] || ''}</span><span>${tex(p.titulo)}</span></a>`; }).join('');
    }).join('');
    const on = d.querySelector('.on');
    if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
  }

  function rota() {
    const bruto = location.hash.replace(/^#\/?/, '');
    const [cam, q] = bruto.split('?');
    const partes = decodeURIComponent(cam || '').split('/');
    let [id, modo, arg] = partes;
    if (id && !CDI.materias.find((m) => m.id === id) && ANTIGOS[id]) { id = ANTIGOS[id]; modo = null; arg = null; }
    if (!MODOS.find(([k]) => k === modo) && modo !== 'revisao') { modo = 'lab'; arg = null; }
    let estado = null;
    if (q) { const m = /(?:^|&)s=([^&]*)/.exec(q); if (m) { try { estado = JSON.parse(decodeURIComponent(m[1])); } catch (e) { estado = null; } } }
    return { id, modo, arg, estado };
  }

  function inicio() {
    if (atual && atual.M) atual.M.destruir();
    atual = null;
    document.body.classList.add('home');
    document.body.dataset.modo = '';
    marcarNav('ini');
    $('#kicker').textContent = 'Cálculo Diferencial e Integral II · IST';
    $('#titulo').textContent = 'Aprender a partir das definições';
    $('#modos').hidden = true;
    $('#modelos').innerHTML = '';
    const corpo = $('#corpo');
    corpo.innerHTML = '';
    const w = el('div', 'home-w');
    const u = prog.ultimo, mu = u && CDI.materias.find((x) => x.id === u.id);
    let cont = '';
    if (mu) {
      let onde = '', h = '#/' + mu.id + '/' + u.modo;
      if (u.modo === 'aprender') { const p = (mu.aprender || [])[+u.arg - 1]; if (p) { onde = `Aprender · passo ${u.arg}: ${tex(p.titulo)}`; h += '/' + u.arg; } }
      else if (u.modo === 'lab') { const md = mu.modelos.find((x) => x.id === u.arg); if (md) { onde = 'Laboratório · ' + tex(md.nome); h += '/' + u.arg; } }
      else if (u.modo === 'exercicios') { onde = u.arg === 'aquecimento' ? 'Exercícios · aquecimento' : 'Exercícios · exercício ' + u.arg; if (u.arg) h += '/' + u.arg; }
      else if (u.modo === 'revisao') onde = 'Folha de revisão';
      if (onde) cont = `<a class="continuar" href="${h}"><span>Continuar onde ficaste</span><b>${tex(mu.curto || mu.titulo)}</b><small>${onde}</small><i aria-hidden="true">→</i></a>`;
    }
    w.innerHTML = cont + `<p class="lead">Cada matéria segue uma linha do programa e tem três partes: o <b>Laboratório</b>, onde escreves as tuas funções e conjuntos e mexes nos modelos à vontade; <b>Aprender</b>, que parte das definições e avança para os teoremas, exemplos e contraexemplos; e os <b>Exercícios</b>, com aquecimento e exercícios do tipo dos testes, com dicas, resolução passo a passo ou só a solução.</p>`;
    GRUPOS.forEach((g) => {
      const ms = CDI.materias.filter((m) => m.grupo === g);
      if (!ms.length) return;
      if (g === 'Ferramentas') {
        const card = (grid, h, ic, nome, txt) => { const a = el('a', 'mcard'); a.href = h; a.innerHTML = `<span class="num">${ic}</span><b>${nome}</b><span>${tex(txt)}</span>`; grid.appendChild(a); };
        w.appendChild(el('h2', 'gh', 'Explorar'));
        w.appendChild(el('p', 'ghsub', 'Para mexer à vontade, sem seguir uma matéria.'));
        const g1 = el('div', 'cards');
        FERR_EXPLORAR.forEach((id) => { const m = ms.find((x) => x.id === id); if (m) card(g1, '#/' + m.id, m.icone, tex(m.titulo), FERR_TXT[id] || m.resumo); });
        w.appendChild(g1);
        w.appendChild(el('h2', 'gh', 'Treinar'));
        w.appendChild(el('p', 'ghsub', 'Para te testares e veres as resoluções.'));
        const g2 = el('div', 'cards');
        card(g2, '#/teste', '⏱', 'Teste-relâmpago', 'Perguntas de várias matérias, geradas na hora e com tempo; a app corrige no fim.');
        card(g2, '#/solucoes', '✓', 'Todas as soluções', 'Todos os exercícios com a resposta, os passos e a solução numa página, para imprimir ou rever.');
        w.appendChild(g2);
        return;
      }
      w.appendChild(el('h2', 'gh', esc(g)));
      const grid = el('div', 'cards');
      ms.forEach((m) => {
        const a = el('a', 'mcard');
        a.href = '#/' + m.id;
        const pg = progressoDe(m);
        const barra = pg.vs || pg.ok ? `<span class="mprog" aria-label="Progresso"><i style="--p:${pg.ap ? (100 * pg.vs) / pg.ap : 0}%"></i><small>${pg.ap ? `${pg.vs}/${pg.ap} passos` : ''}${pg.ex ? ` · ${pg.ok}/${pg.ex} exercícios` : ''}</small></span>` : '';
        a.innerHTML = `<span class="num">${m.icone || (m.extra ? '+' : numDe(m))}</span><b>${tex(m.titulo)}</b><span>${tex(m.resumo)}</span>${barra}`;
        grid.appendChild(a);
      });
      w.appendChild(grid);
    });
    w.appendChild(el('p', 'priv', '<b>Sem contas nem servidor.</b> A app só guarda neste dispositivo os passos que já viste e o estado dos teus exercícios. Para partilhar o que estás a ver, usa «Partilhar»: o endereço leva a matéria, o passo e as funções que escreveste. Para levar o progresso para outro computador, exporta-o aqui e importa-o lá.'));
    const dados = el('div', 'dados');
    dados.innerHTML = '<button type="button" class="btn fino" data-exp>Exportar progresso</button><label class="btn fino"><input type="file" accept="application/json,.json" hidden>Importar progresso</label><span class="dmsg" role="status"></span>';
    dados.querySelector('[data-exp]').onclick = () => {
      const blob = new Blob([JSON.stringify({ app: 'cdi-ii-ist', versao: 6, vistos: prog.vistos, ex: prog.ex, ultimo: prog.ultimo || null }, null, 1)], { type: 'application/json' });
      const a = el('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'cdi-ii-ist-progresso.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    dados.querySelector('input').onchange = (e) => {
      const f = e.target.files[0], msg = dados.querySelector('.dmsg');
      if (!f) return;
      f.text().then((t) => {
        const o = JSON.parse(t);
        if (!o || !o.vistos || !o.ex || typeof o.vistos !== 'object' || typeof o.ex !== 'object') throw new Error('formato');
        /* ficheiro de antes da v6 (sem a matéria «variaveis» e com passos dos integrais que já não existem): muda de sítio como o guardado */
        if ((o.versao || 0) < 6 && !('variaveis' in o.vistos) && !('variaveis' in o.ex) && (o.vistos.integrais || []).some((k) => k >= 7)) migrarV6(o);
        /* junta: passos vistos somam-se; nos exercícios fica a marca do ficheiro */
        for (const id in o.vistos) if (Array.isArray(o.vistos[id])) prog.vistos[id] = [...new Set([...(prog.vistos[id] || []), ...o.vistos[id].filter((x) => Number.isInteger(x))])];
        for (const id in o.ex) if (o.ex[id] && typeof o.ex[id] === 'object') prog.ex[id] = Object.assign(prog.ex[id] || {}, o.ex[id]);
        if (o.ultimo && o.ultimo.id) prog.ultimo = o.ultimo;
        gravar();
        inicio();
        const m2 = document.querySelector('.dados .dmsg');
        if (m2) m2.textContent = 'Progresso importado.';
      }).catch(() => { msg.textContent = 'Este ficheiro não é um progresso exportado pela app.'; });
    };
    w.appendChild(dados);
    w.appendChild(el('p', 'priv', 'Para professores e colegas que queiram ajudar: <a href="#/solucoes">todas as soluções numa página</a>, para rever.'));
    corpo.appendChild(w);
    fecharMenu();
    window.scrollTo(0, 0);
  }

  function abrir(r) {
    /* a antiga página «Todos os modelos» já não existe: as ligações guardadas vão para o início */
    if (r.id === 'laboratorio') { location.replace('#/'); return; }
    if (r.id === 'teste') return teste();
    if (r.id === 'solucoes') return solucoes();
    const m = CDI.materias.find((x) => x.id === r.id);
    if (!m) return inicio();
    document.body.classList.remove('home');
    marcarNav(m.id);
    $('#kicker').textContent = m.grupo === 'Ferramentas' ? 'Explorar' : (m.extra ? 'Extra' : 'Programa · ' + numDe(m)) + (m.paginas ? ' · ' + m.paginas : '');
    $('#titulo').innerHTML = tex(m.titulo);
    let modo = r.modo;
    if (modo === 'aprender' && !(m.aprender || []).length) modo = 'lab';
    document.body.dataset.modo = modo;
    const modos = $('#modos');
    modos.hidden = false;
    modos.innerHTML = '';
    MODOS.forEach(([k, t]) => {
      if (k === 'aprender' && !(m.aprender || []).length) return;
      if (k === 'exercicios' && !(m.aquecimento || []).length && !(m.exercicios || []).length) return;
      /* separador com ícone, nome e quantos há (modelos, passos, exercícios) */
      const n = k === 'lab' ? m.modelos.length : k === 'aprender' ? m.aprender.length : (m.exercicios || []).length;
      const dica = k === 'lab' ? `${n} ${n === 1 ? 'modelo' : 'modelos'}` : k === 'aprender' ? `${n} passos` : `${n} exercícios` + ((m.aquecimento || []).length ? ` e ${m.aquecimento.length} de aquecimento` : '');
      const b = el('button', null, `${ICONE_MODO[k]}<span>${t}</span>${n ? `<small>${n}</small>` : ''}`);
      b.type = 'button';
      b.dataset.k = k;
      b.title = dica;
      b.setAttribute('aria-pressed', k === modo);
      b.addEventListener('click', () => abrir({ id: m.id, modo: k, arg: k === 'lab' && atual && atual.m === m ? atual.modelo : null }));
      modos.appendChild(b);
    });
    /* um só separador (o Laboratório livre) não precisa de separadores */
    if (modos.children.length < 2) modos.hidden = true;
    fecharMenu();
    subnav(m, null);
    if (modo === 'revisao') { lembrar(m.id, 'revisao', null); return revisao(m); }
    if (modo === 'exercicios') return abrirExercicios(m, r.arg);

    let passo = 0, modeloId;
    if (modo === 'aprender') {
      passo = CM.clamp((parseInt(r.arg, 10) || 1) - 1, 0, m.aprender.length - 1);
      modeloId = m.aprender[passo].modelo || m.modelos[0].id;
    } else modeloId = m.modelos.find((x) => x.id === r.arg) ? r.arg : m.modelos[0].id;

    const mesmo = atual && atual.m === m && atual.modelo === modeloId && atual.modo === modo && atual.M && !atual.forcar;
    if (!mesmo) montarModelo(m, modeloId, modo);
    atual.passo = passo;
    aAplicar = true;
    if (modo === 'aprender') { aplicarPasso(m, passo, !!mesmo); subnav(m, passo); }
    if (r.estado) atual.M.definir(r.estado);
    aAplicar = false;
    lembrar(m.id, modo, modo === 'aprender' ? String(passo + 1) : modeloId);
    escreverRota(r.estado ? estadoCompacto(atual.M.S) : null);
  }

  const nomeVista = (v) => (v.opts && v.opts.nomeVista ? v.opts.nomeVista : v instanceof Plano ? 'Vista 2D' : 'Vista 3D');
  /* catálogo de modelos da matéria (no telemóvel: um seletor que abre a lista) */
  function catalogo(m, sel) {
    const c = el('nav', 'cat');
    c.setAttribute('aria-label', 'Modelos');
    const usos = (md) => (m.aprender || []).filter((p) => p.modelo === md.id);
    const mdSel = m.modelos.find((x) => x.id === sel);
    c.innerHTML = `<button type="button" class="cat-sel" aria-expanded="false"><span>${tex(mdSel.nome)}</span><b aria-hidden="true">▾</b></button><div class="cat-lista"><input type="search" class="cat-proc" placeholder="Procurar modelo" aria-label="Procurar modelo"></div>`;
    const lista = c.querySelector('.cat-lista');
    const usados = new Set();
    (m.grupos || [[null, m.modelos.map((x) => x.id)]]).concat([[null, m.modelos.map((x) => x.id)]]).forEach(([g, ids]) => {
      const novos = ids.filter((id) => !usados.has(id) && m.modelos.find((x) => x.id === id));
      if (!novos.length) return;
      if (g) lista.appendChild(el('p', 'cat-g', esc(g)));
      novos.forEach((id) => {
        usados.add(id);
        const md = m.modelos.find((x) => x.id === id), u = usos(md)[0];
        const a = el('a', 'cat-i' + (id === sel ? ' on' : ''));
        a.href = `#/${m.id}/lab/${id}`;
        a.innerHTML = `<b>${tex(md.nome)}</b>${u ? `<span>${tex(u.titulo)}</span>` : ''}`;
        a.dataset.txt = (md.nome + ' ' + (u ? u.titulo : '')).toLowerCase();
        lista.appendChild(a);
      });
    });
    const b = c.querySelector('.cat-sel');
    b.onclick = () => { const on = !c.classList.contains('aberto'); c.classList.toggle('aberto', on); b.setAttribute('aria-expanded', on); };
    c.querySelector('.cat-proc').oninput = (e) => { const q = e.target.value.toLowerCase().trim(); lista.querySelectorAll('.cat-i').forEach((a) => (a.hidden = !!q && !a.dataset.txt.includes(q))); };
    return c;
  }
  /* dimensão da função ou do conjunto na barra: ℝ² → ℝ, ⊂ ℝ³, … */
  function dimensao(F) {
    if (!F) return '';
    const R = (n) => '\\mathbb R' + (n > 1 ? '^' + n : '');
    if (F.dim && F.pert) return '$\\subset ' + R(F.dim) + '$';
    const u = F.usa || [];
    if (u.includes('t') && !u.some((v) => 'xyz'.includes(v))) return '$' + R(1) + '\\to' + R(F.n || 1) + '$';
    const n = u.includes('z') ? 3 : u.includes('y') ? 2 : u.includes('x') ? 1 : 0;
    return n ? '$' + R(n) + '\\to' + R(F.n || 1) + '$' : '';
  }

  function montarModelo(m, modeloId, modo) {
    if (atual && atual.M) atual.M.destruir();
    const corpo = $('#corpo');
    corpo.innerHTML = '';
    corpo.className = modo === 'lab' ? 'lab' + (m.modelos.length > 1 ? '' : ' um') : 'apr';
    $('#modelos').innerHTML = '';
    /* com um só modelo não há nada para escolher */
    if (modo === 'lab' && m.modelos.length > 1) corpo.appendChild(catalogo(m, modeloId));
    const centro = el('section', 'centro');
    const fbar = el('div', 'fbar');
    const palcoW = el('div', 'palco');
    const vistas = el('div', 'vistas');
    const leg = el('div', 'legenda');
    const troca = el('div', 'vtroca');
    const etq = el('div', 'etq'), etqF = el('div', 'etq-f');
    vistas._notas = etq; // notas das vistas («corte z = …») e, depois, as leituras fortes
    etq.appendChild(etqF);
    palcoW.append(troca, vistas, etq, leg);
    centro.append(fbar, palcoW);
    const painel = el('section', 'painel');
    corpo.append(centro, painel);
    const M = criarContexto(vistas, leg);
    M.etq = etqF;
    const md = m.modelos.find((x) => x.id === modeloId);
    atual = { m, modelo: modeloId, modo, passo: 0, M, painel, fbar, ajuda: !!(atual && atual.ajuda) };
    try { md.montar(M); } catch (e) { console.error(e); painel.appendChild(el('p', 'err', 'Erro ao montar o modelo: ' + esc(e.message))); }
    /* «caderno» (Laboratório livre): a lista de objetos à esquerda e o desenho a ocupar o resto */
    if (M.caderno) corpo.classList.add('caderno');
    /* vistas: 2D, 3D ou as duas */
    M.vistas.forEach((v, i) => { const d = vistas.children[i]; if (d) { d.setAttribute('role', 'group'); d.setAttribute('aria-label', nomeVista(v)); } });
    atual.verVista = () => {};
    atual.palco = palcoW;
    if (M.vistas.length > 1) {
      /* as duas lado a lado só quando há largura para ficarem quase quadradas; senão, uma de cada vez e grande */
      const larg = palcoW.getBoundingClientRect().width;
      const ops = M.vistas.map((v, i) => [String(i), nomeVista(v)]).concat([['ambas', 'Ambas']]);
      troca.setAttribute('role', 'group');
      troca.setAttribute('aria-label', 'Vistas');
      atual.verVista = (k) => {
        if (!ops.find((o) => o[0] === k)) return;
        vistas.dataset.sel = k;
        troca.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', ops[j][0] === k));
        requestAnimationFrame(() => M.vistas.forEach((q) => q.tamanho()));
      };
      ops.forEach(([k, t]) => {
        const b = el('button', k === 'ambas' ? 'ambas' : null, esc(t));
        b.type = 'button';
        b.addEventListener('click', () => atual.verVista(k));
        troca.appendChild(b);
      });
      /* as duas lado a lado quando cabem; senão uma (no Aprender, cada passo escolhe a sua) */
      vistas.dataset.sel = M.caderno ? (palcoW.getBoundingClientRect().width >= 1000 ? 'ambas' : '0') : larg >= 860 ? 'ambas' : '0';
      troca.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', ops[j][0] === vistas.dataset.sel));
    }
    /* um modelo pode pôr o seu próprio editor por cima do desenho (ex.: os limites no próprio integral) */
    if (M.topo) { fbar.appendChild(M.topo.el); M.topo.esconder.forEach((w) => (w.hidden = true)); }
    /* a função principal sobe para a barra por cima do desenho */
    if (modo === 'lab' && !M.semBarra) {
      const f = [...M.ctl.children].find((x) => x.classList.contains('fbox') && x.querySelector('.finp'));
      if (f) {
        f.classList.add('na-barra');
        const extra = [f.querySelector('.fex'), f.querySelector('.fajuda'), f.nextElementSibling && f.nextElementSibling.classList.contains('dica') ? f.nextElementSibling : null].filter(Boolean);
        fbar.appendChild(f);
        extra.forEach((x) => { if (x.parentNode !== f) f.appendChild(x); });
        const dim = el('span', 'fdim');
        const tog = el('button', 'btn fino ftog', 'Exemplos ▾');
        tog.type = 'button';
        tog.setAttribute('aria-expanded', 'false');
        tog.onclick = () => { const on = !f.classList.contains('aberta'); f.classList.toggle('aberta', on); tog.setAttribute('aria-expanded', on); tog.textContent = on ? 'Fechar ▴' : 'Exemplos ▾'; };
        f.querySelector('.fsimples').append(dim, tog);
        M.sync.push(() => { const h = tex(dimensao(M.F[f.dataset.id])); if (dim._h !== h) { dim.innerHTML = h; dim._h = h; } });
      }
    }
    organizarPainel();
    M.atualizar();
    requestAnimationFrame(() => M.vistas.forEach((v) => v.tamanho()));
  }

  function organizarPainel() {
    const { M, painel, modo, m } = atual;
    painel.innerHTML = '';
    if (modo === 'lab' && M.caderno) {
      /* caderno: cabeçalho, ajuda e a lista de objetos, sem gaveta nem cartão à volta */
      const ajuda = el('div', 'card ajuda');
      ajuda.id = 'ajuda-modelo';
      ajuda.innerHTML = '<h3>Como se usa</h3>';
      ajuda.appendChild(M.info);
      ajuda.hidden = !atual.ajuda;
      const cab = el('div', 'pcab');
      cab.innerHTML = `<span>${esc(M.caderno.titulo || 'Objetos')}</span><button type="button" class="btn fino" data-repor title="Apagar tudo e voltar ao início">↺ Repor</button><button type="button" class="btn fino redondo" data-ajuda aria-controls="ajuda-modelo" aria-expanded="${!ajuda.hidden}" aria-label="Como se usa">?</button>`;
      cab.querySelector('[data-ajuda]').onclick = (e) => { atual.ajuda = ajuda.hidden; ajuda.hidden = !ajuda.hidden; e.currentTarget.setAttribute('aria-expanded', !ajuda.hidden); };
      cab.querySelector('[data-repor]').onclick = repor;
      painel.append(cab, ajuda, M.ctl);
      if (M.out.childElementCount) painel.appendChild(M.out);
      return;
    }
    if (modo === 'lab') {
      const usos = (m.aprender || []).map((p, i) => [p, i]).filter(([p]) => p.modelo === atual.modelo);
      const ajuda = el('div', 'card ajuda');
      ajuda.id = 'ajuda-modelo';
      ajuda.innerHTML = '<h3>Sobre este modelo</h3>';
      ajuda.appendChild(M.info);
      if (usos.length) ajuda.appendChild(el('div', 'usos', '<h3>No Aprender</h3>' + usos.map(([p, i]) => `<a href="#/${m.id}/aprender/${i + 1}"><span class="stp t-${p.tipo}">${CURTO[p.tipo] || ''}</span>${tex(p.titulo)}</a>`).join('')));
      ajuda.appendChild(el('p', 'atalhos-l', 'Teclas: <kbd>/</kbd> escrever a função · <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> mudar de separador · <kbd>Esc</kbd> fechar · <kbd>?</kbd> todas as teclas'));
      ajuda.hidden = !atual.ajuda;
      const cab = el('div', 'pcab');
      cab.innerHTML = `<span>Controlos</span><button type="button" class="btn fino" data-repor title="Voltar ao estado inicial do modelo">↺ Repor</button><button type="button" class="btn fino redondo" data-ajuda aria-controls="ajuda-modelo" aria-expanded="${!ajuda.hidden}" aria-label="Ajuda sobre este modelo">?</button>`;
      cab.querySelector('[data-ajuda]').onclick = (e) => { atual.ajuda = ajuda.hidden; ajuda.hidden = !ajuda.hidden; e.currentTarget.setAttribute('aria-expanded', !ajuda.hidden); };
      cab.querySelector('[data-repor]').onclick = repor;
      /* no telemóvel e no iPad o painel é uma gaveta que sobe de baixo; a pega abre e fecha (toque ou deslizar) */
      const pega = el('button', 'gaveta-pega', '<span>Controlos e leituras</span><i aria-hidden="true">▲</i>');
      pega.type = 'button';
      pega.setAttribute('aria-expanded', 'false');
      const abrirG = (v) => { painel.classList.toggle('aberta', v); pega.setAttribute('aria-expanded', v); };
      pega.onclick = () => abrirG(!painel.classList.contains('aberta'));
      let y0 = null;
      pega.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; }, { passive: true });
      pega.addEventListener('touchend', (e) => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; if (Math.abs(dy) > 30) { e.preventDefault(); abrirG(dy < 0); } });
      painel.append(pega, cab, ajuda);
      if (M.ctl.childElementCount) { const c = el('div', 'card'); c.appendChild(M.ctl); painel.appendChild(c); }
      if (M.out.childElementCount) { painel.appendChild(el('p', 'psec', 'Leituras')); painel.appendChild(M.out); }
    } else {
      const topo = el('div', 'card passos');
      painel.appendChild(topo);
      atual.topo = topo;
      const d = el('details', 'card mexer');
      d.open = !matchMedia('(max-width: 640px)').matches;
      d.innerHTML = '<summary>Mexer no modelo</summary>';
      const rp = el('button', 'btn fino repor', '↺ Repor este passo');
      rp.type = 'button';
      rp.onclick = repor;
      d.append(rp, M.ctl);
      if (M.ctl.childElementCount) painel.appendChild(d);
      painel.appendChild(M.out);
    }
  }

  /* volta a montar o modelo no estado inicial (no Aprender: o do passo) */
  function repor() {
    if (!atual || !atual.M) return;
    atual.forcar = true;
    abrir({ id: atual.m.id, modo: atual.modo, arg: atual.modo === 'aprender' ? String(atual.passo + 1) : atual.modelo });
  }

  /* ---------------- Aprender ---------------- */
  /* sem espaço para as duas vistas, cada passo mostra a que o texto usa: 3D para gráficos, superfícies e sólidos; 2D para níveis, regiões e caminhos */
  function vistaDoPasso(p, M) {
    const i3 = M.vistas.findIndex((v) => v.renderer), i2 = M.vistas.findIndex((v) => !v.renderer);
    if (i3 < 0 || i2 < 0) return 0;
    const t = ((p.titulo || '') + ' ' + (p.texto || '') + ' ' + (p.demo || '')).toLowerCase();
    const n = (re) => (t.match(re) || []).length;
    const s3 = n(/gráfico de|superfície|sólido|plano tangente|volume|parabol[óo]ide|esfera|cone|cilindro|hiperbol[óo]ide|elips[óo]ide|mathbb r\^3|ℝ³|tridimensional|em 3d/g) + (p.vista ? 2 : 0);
    const s2 = n(/linhas? de nível|curvas? de nível|conjuntos? de nível|região|domínio|sombra|plano \$?xy|campo vetorial|caminho|trajetória|circula/g);
    return s3 > s2 ? i3 : s2 > s3 ? i2 : 0;
  }
  function aplicarPasso(m, k, mesmo) {
    const ps = m.aprender, p = ps[k];
    const { M, topo } = atual;
    M.parar();
    if (p.ver != null) atual.verVista(String(p.ver));
    else if (M.vistas.length > 1 && atual.palco && atual.palco.getBoundingClientRect().width < 860) atual.verVista(String(vistaDoPasso(p, M)));
    if (p.vista && M.vistas[0] && M.vistas[0].vistaDe) M.vistas[0].vistaDe(p.vista[0], p.vista[1]);
    M.definir(Object.assign({}, M.base || {}, p.estado || {}));
    const vs = new Set(prog.vistos[m.id] || []);
    if (!vs.has(k)) { vs.add(k); prog.vistos[m.id] = [...vs]; gravar(); }
    const caps = capitulos(m), cap = caps.find((c) => c.passos.includes(k));
    const tipo = TIPOS[p.tipo] || '';
    topo.innerHTML = `<div class="ptopo"><span>${esc(cap.nome)} · passo ${k + 1} de ${ps.length}</span><span class="plinks"><a class="frev" href="#/${m.id}/lab/${atual.modelo}" data-lab title="Abrir este modelo no Laboratório, como está agora">Abrir no Laboratório</a><a class="frev" href="#/${m.id}/revisao">Folha de revisão</a></span></div>
      <div class="caps">${caps.map((c) => `<button type="button" class="cap${c === cap ? ' on' : ''}" data-i="${c.ini}" title="${esc(c.nome)}"><span>${esc(c.nome)}</span><i style="--p:${(100 * c.passos.filter((i) => vs.has(i)).length) / c.passos.length}%"></i></button>`).join('')}</div>
      ${tipo ? `<span class="tipo t-${p.tipo}">${tipo}</span>` : ''}
      <h2 class="ptit">${tex(p.titulo)}</h2>
      <div class="ptexto">${tex(p.texto)}</div>
      ${p.demo ? `<details class="demo"><summary>Esboço da demonstração</summary><div>${tex(p.demo)}</div></details>` : ''}
      ${p.experimenta ? `<p class="exp"><b>Experimenta:</b> ${tex(p.experimenta)}</p>` : ''}
      <div class="pnav"><button type="button" class="btn" data-d="-1" ${k === 0 ? 'disabled' : ''}>← Anterior</button><button type="button" class="btn pri" data-d="1" ${k === ps.length - 1 ? 'disabled' : ''}>Seguinte →</button></div>
      <details class="indice"><summary>Todos os passos</summary>${caps.map((c) => `<p class="scap">${esc(c.nome)}</p><ol start="${c.ini + 1}">${c.passos.map((i) => `<li class="${i === k ? 'on' : ''}${vs.has(i) ? ' visto' : ''}"><button type="button" data-i="${i}"><span class="stp t-${ps[i].tipo}">${CURTO[ps[i].tipo] || ''}</span> ${tex(ps[i].titulo)}</button></li>`).join('')}</ol>`).join('')}</details>`;
    const ir = (i) => { if (i >= 0 && i < ps.length) { abrir({ id: m.id, modo: 'aprender', arg: String(i + 1) }); if (matchMedia('(max-width: 900px)').matches) topo.scrollIntoView({ block: 'start' }); } };
    topo.onclick = (e) => {
      const l = e.target.closest('[data-lab]');
      if (l) { e.preventDefault(); location.hash = `#/${m.id}/lab/${atual.modelo}?s=${encodeURIComponent(JSON.stringify(estadoCompacto(atual.M.S)))}`; return; }
      const b = e.target.closest('button');
      if (!b) return;
      ir(b.dataset.i != null ? +b.dataset.i : k + +b.dataset.d);
    };
    /* deslizar o dedo no texto muda de passo */
    let x0 = null, y0 = null;
    topo.ontouchstart = (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
    topo.ontouchend = (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) ir(k + (dx < 0 ? 1 : -1)); };
  }

  /* ---------------- Folha de revisão: definições e teoremas da matéria ---------------- */
  function revisao(m) {
    if (atual && atual.M) atual.M.destruir();
    atual = { m, modo: 'revisao', M: null };
    $('#modelos').innerHTML = '';
    document.querySelectorAll('#modos button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    const corpo = $('#corpo');
    corpo.innerHTML = '';
    corpo.className = 'rev';
    const ESSENCIAL = ['def', 'teo', 'prop', 'lema', 'cor'];
    const w = el('article', 'folha' + (prog.compacta ? ' compacta' : ''));
    const caps = capitulos(m).map((c) => Object.assign({}, c, { it: c.passos.filter((i) => ESSENCIAL.includes(m.aprender[i].tipo)) })).filter((c) => c.it.length);
    w.innerHTML = `<div class="folha-topo"><a class="btn" href="#/${m.id}/aprender">← Voltar ao Aprender</a><button type="button" class="btn" data-compacta aria-pressed="${!!prog.compacta}">Versão compacta</button><button type="button" class="btn" data-imp>Imprimir ou guardar em PDF</button></div><h2>Folha de revisão</h2><p class="priv">Só as definições, teoremas, proposições e corolários desta matéria, pela ordem do Aprender. Escolhe os capítulos que queres rever; a impressão sai só com esses.</p>
      <div class="fcaps chips" role="group" aria-label="Capítulos"><button type="button" class="chip" data-c="todos" aria-pressed="true">Todos</button>${caps.map((c, j) => `<button type="button" class="chip" data-c="${j}" aria-pressed="false">${esc(c.nome)} <small>${c.it.length}</small></button>`).join('')}</div>` +
      caps.map((c, j) => `<div class="fbloco" data-c="${j}"><h3 class="fcap">${esc(c.nome)}</h3>` + c.it.map((i) => { const p = m.aprender[i]; return `<section class="fitem"><span class="tipo t-${p.tipo}">${TIPOS[p.tipo]}</span> <a href="#/${m.id}/aprender/${i + 1}"><b>${tex(p.titulo)}</b></a><div>${tex(p.texto)}</div></section>`; }).join('') + '</div>').join('');
    w.querySelector('[data-imp]').onclick = () => window.print();
    w.querySelector('[data-compacta]').onclick = (e) => { prog.compacta = !prog.compacta; gravar(); w.classList.toggle('compacta', prog.compacta); e.currentTarget.setAttribute('aria-pressed', prog.compacta); };
    /* filtro por capítulos: «Todos» ou uma escolha de vários */
    const fc = w.querySelector('.fcaps');
    fc.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const bs = [...fc.querySelectorAll('button')];
      if (b.dataset.c === 'todos') bs.forEach((x) => x.setAttribute('aria-pressed', x === b));
      else { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); bs[0].setAttribute('aria-pressed', !bs.slice(1).some((x) => x.getAttribute('aria-pressed') === 'true')); }
      const todos = bs[0].getAttribute('aria-pressed') === 'true';
      w.querySelectorAll('.fbloco').forEach((d) => (d.hidden = !todos && fc.querySelector(`[data-c="${d.dataset.c}"]`).getAttribute('aria-pressed') !== 'true'));
    };
    corpo.appendChild(w);
    window.scrollTo(0, 0);
  }

  /* ---------------- Teste-relâmpago: perguntas de várias matérias, com tempo ---------------- */
  let T = null, tRelogio = null;
  const PROGRAMA = () => CDI.materias.filter((m) => m.grupo !== 'Ferramentas' || (m.exercicios || []).length).sort((a, b) => (a.extra ? 99 : a.ordem) - (b.extra ? 99 : b.ordem));
  const instancia = (m, k) => {
    const ex = m.exercicios[k];
    if (ex.gerar && m.geradores && m.geradores[ex.gerar]) { try { return Object.assign({}, ex, m.geradores[ex.gerar]()); } catch (e) { return ex; } }
    return ex;
  };
  function piscina(m, comAq) {
    const ps = (m.exercicios || []).map((ex, k) => [ex, k]).filter(([ex]) => ex.resposta != null).map(([, k]) => ({ tipo: 'ex', m, k }));
    if (comAq) (m.aquecimento || []).forEach((q, k) => ps.push({ tipo: 'aq', m, k, q }));
    return ps;
  }
  const baralhar = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function paginaFerramenta(id, titulo) {
    if (atual && atual.M) atual.M.destruir();
    atual = null;
    document.body.classList.remove('home');
    document.body.dataset.modo = 'geral';
    marcarNav(id);
    document.querySelectorAll('#lista .subnav').forEach((d) => (d.innerHTML = ''));
    $('#kicker').textContent = 'Treinar';
    $('#titulo').textContent = titulo;
    $('#modos').hidden = true;
    fecharMenu();
    const corpo = $('#corpo');
    corpo.className = '';
    corpo.innerHTML = '';
    return corpo;
  }
  function teste() {
    const corpo = paginaFerramenta('teste', 'Teste-relâmpago');
    clearInterval(tRelogio);
    if (T && !T.fim) return testeCorrer(corpo);
    if (T && T.fim) return testeResultado(corpo);
    const ult = prog.ultTeste || {};
    const ms = PROGRAMA().filter((m) => piscina(m, true).length);
    const w = el('div', 'teste-w');
    const escolhidas = new Set(ult.mats || ms.filter((m) => !m.extra).map((m) => m.id));
    /* tempos do teste (0 = sem tempo); um tempo guardado que já não existe volta aos 20 min */
    const TEMPOS = [15, 20, 30, 45, 60, 90, 120, 0], tUlt = TEMPOS.includes(ult.t) ? ult.t : 20;
    w.innerHTML = `<p class="lead">Perguntas tiradas ao acaso das matérias que escolheres, muitas geradas na hora. A app corrige no fim e mostra as resoluções. Bom para treinar antes de um teste.</p>
      <div class="card tcfg">
        <h3>Matérias</h3><div class="chips tmats">${ms.map((m) => `<button type="button" class="chip" data-id="${m.id}" aria-pressed="${escolhidas.has(m.id)}">${esc(m.icone ? m.curto : (m.extra ? '+ ' : numDe(m) + ' · ') + (m.curto || m.titulo))}</button>`).join('')}</div>
        <p class="tlinks"><button type="button" class="lnk" data-t="todas">todas</button> · <button type="button" class="lnk" data-t="nenhuma">nenhuma</button></p>
        <h3>Perguntas</h3><div class="chips tn">${[5, 8, 12].map((n) => `<button type="button" class="chip" data-n="${n}" aria-pressed="${(ult.n || 8) === n}">${n}</button>`).join('')}</div>
        <h3>Tempo</h3><div class="chips tt">${TEMPOS.map((t) => `<button type="button" class="chip" data-t="${t}" aria-pressed="${tUlt === t}">${t ? t + ' min' : 'sem tempo'}</button>`).join('')}</div>
        <label class="taq"><input type="checkbox" ${ult.aq === false ? '' : 'checked'}> Incluir perguntas de escolha múltipla (do aquecimento)</label>
        <p class="tmsg" role="status"></p>
        <button type="button" class="btn pri" data-comecar>Começar</button>
      </div>`;
    const hist = (prog.testes || []).slice(-6).reverse();
    if (hist.length) w.appendChild(el('div', 'card thist', '<h3>Últimos testes</h3>' + hist.map((h) => `<p><b>${h.certas}/${h.n}</b> · ${esc(h.mats.map((id) => (CDI.materias.find((m) => m.id === id) || {}).curto || id).join(', '))} <span>${new Date(h.quando).toLocaleDateString('pt-PT')} · ${mmss(h.ms)}</span></p>`).join('')));
    corpo.appendChild(w);
    const toggle = (sel, uma) => w.querySelector(sel).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (uma) w.querySelectorAll(sel + ' button').forEach((x) => x.setAttribute('aria-pressed', x === b)); else b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
    toggle('.tmats', false); toggle('.tn', true); toggle('.tt', true);
    w.querySelector('.tlinks').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) w.querySelectorAll('.tmats button').forEach((x) => x.setAttribute('aria-pressed', b.dataset.t === 'todas')); };
    w.querySelector('[data-comecar]').onclick = () => {
      const mats = [...w.querySelectorAll('.tmats [aria-pressed="true"]')].map((b) => b.dataset.id);
      const n = +w.querySelector('.tn [aria-pressed="true"]').dataset.n, t = +w.querySelector('.tt [aria-pressed="true"]').dataset.t, aq = w.querySelector('.taq input').checked;
      if (!mats.length) { w.querySelector('.tmsg').textContent = 'Escolhe pelo menos uma matéria.'; return; }
      prog.ultTeste = { mats, n, t, aq }; gravar();
      /* uma pergunta de cada matéria à vez, para o teste não ficar só numa */
      const pools = mats.map((id) => baralhar(piscina(CDI.materias.find((m) => m.id === id), aq)));
      const qs = [];
      for (let r = 0; qs.length < n && pools.some((p) => p.length); r++) pools.forEach((p) => { if (qs.length < n && p.length) qs.push(p.pop()); });
      qs.forEach((q) => { if (q.tipo === 'ex') q.ex = instancia(q.m, q.k); });
      T = { qs: baralhar(qs), resp: {}, i: 0, ini: Date.now(), lim: t ? t * 60000 : 0, mats, fim: null };
      testeCorrer(corpo);
    };
  }
  function testeCorrer(corpo) {
    corpo.innerHTML = '';
    const w = el('div', 'teste-w');
    corpo.appendChild(w);
    const desenhar = () => {
      const q = T.qs[T.i], r = T.resp[T.i];
      let h = `<div class="tbar"><span>Pergunta ${T.i + 1} de ${T.qs.length}</span><span class="trel mono" role="timer"></span><button type="button" class="btn fino" data-fim>Terminar</button></div>
        <div class="tpontos">${T.qs.map((_, k) => `<button type="button" class="tp${k === T.i ? ' on' : ''}${T.resp[k] != null && T.resp[k] !== '' ? ' feita' : ''}" data-k="${k}" aria-label="Pergunta ${k + 1}">${k + 1}</button>`).join('')}</div>
        <div class="card tq"><p class="tmat">${esc(q.m.curto || q.m.titulo)}</p>`;
      if (q.tipo === 'ex') h += `<h3>${tex(q.ex.titulo)}</h3>${tex(q.ex.enunciado)}<div class="exresp"><input type="text" class="finp" spellcheck="false" autocomplete="off" aria-label="A tua resposta" placeholder="A tua resposta" value="${esc(r || '')}"><p class="exfmt">${formatoDe(q.ex)}</p></div>`;
      else h += `<p class="perg">${tex(q.q.p)}</p><div class="tops" role="radiogroup">${q.q.op.map((o, k) => `<button type="button" class="op" role="radio" aria-checked="${r === k}" data-o="${k}">${tex(o)}</button>`).join('')}</div>`;
      h += `</div><div class="pnav"><button type="button" class="btn" data-d="-1" ${T.i ? '' : 'disabled'}>← Anterior</button><button type="button" class="btn pri" data-d="1">${T.i < T.qs.length - 1 ? 'Seguinte →' : 'Terminar e corrigir'}</button></div>`;
      w.innerHTML = h;
      const inp = w.querySelector('.exresp input');
      if (inp) { inp.oninput = () => { T.resp[T.i] = inp.value; }; inp.onkeydown = (e) => { if (e.key === 'Enter') w.querySelector('[data-d="1"]').click(); }; inp.focus(); }
      relogio();
    };
    const relogio = () => {
      const e = w.querySelector('.trel');
      if (!e) return;
      const gasto = Date.now() - T.ini;
      if (T.lim) { const falta = T.lim - gasto; e.textContent = mmss(falta); e.classList.toggle('pouco', falta < 60000); if (falta <= 0) return terminar(); }
      else e.textContent = mmss(gasto);
    };
    const terminar = () => { clearInterval(tRelogio); T.fim = Date.now(); corrigir(); testeResultado(corpo); window.scrollTo(0, 0); };
    w.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.o != null) { T.resp[T.i] = +b.dataset.o; return desenhar(); }
      if (b.dataset.k != null) { T.i = +b.dataset.k; return desenhar(); }
      if (b.dataset.fim != null) return terminar();
      if (b.dataset.d) { const d = +b.dataset.d; if (d > 0 && T.i === T.qs.length - 1) return terminar(); T.i = CM.clamp(T.i + d, 0, T.qs.length - 1); desenhar(); }
    };
    clearInterval(tRelogio);
    tRelogio = setInterval(() => { if (!document.body.contains(w)) return clearInterval(tRelogio); relogio(); }, 1000);
    desenhar();
  }
  function corrigir() {
    T.certo = T.qs.map((q, k) => {
      const r = T.resp[k];
      if (r == null || r === '') return false;
      if (q.tipo === 'aq') return r === q.q.certa;
      try { return confere(r, q.ex.resposta, q.ex.tipoResp); } catch (e) { return false; }
    });
    const certas = T.certo.filter(Boolean).length;
    prog.testes = (prog.testes || []).concat([{ quando: Date.now(), n: T.qs.length, certas, mats: T.mats, ms: T.fim - T.ini }]).slice(-30);
    gravar();
  }
  function testeResultado(corpo) {
    corpo.innerHTML = '';
    const certas = T.certo.filter(Boolean).length;
    const w = el('div', 'teste-w');
    w.innerHTML = `<div class="card tres"><p class="tnota"><b>${certas}</b> de ${T.qs.length} certas</p><p>${mmss(T.fim - T.ini)}${T.lim && T.fim - T.ini >= T.lim ? ' (acabou o tempo)' : ''}</p><div class="tacoes"><button type="button" class="btn pri" data-rep>Outro com as mesmas escolhas</button><button type="button" class="btn" data-novo>Mudar as escolhas</button></div></div>` +
      T.qs.map((q, k) => {
        const r = T.resp[k], ok = T.certo[k];
        const tua = r == null || r === '' ? '<i>sem resposta</i>' : q.tipo === 'aq' ? tex(q.q.op[r]) : esc(r);
        const certa = q.tipo === 'aq' ? tex(q.q.op[q.q.certa]) : esc([].concat(q.ex.resposta).join(' ; '));
        const sol = q.tipo === 'aq' ? (q.q.porque ? tex(q.q.porque) : '') : tex(q.ex.solucao || '') + ((q.ex.passos || []).length ? '<ol>' + q.ex.passos.map((p) => '<li>' + tex(p) + '</li>').join('') + '</ol>' : '');
        return `<div class="card titem ${ok ? 'ok' : 'mal'}"><p class="tmat">${k + 1} · ${esc(q.m.curto || q.m.titulo)} <span>${ok ? '✓ certa' : '✗ ' + (r == null || r === '' ? 'em branco' : 'errada')}</span></p><h3>${tex(q.tipo === 'aq' ? q.q.p : q.ex.titulo)}</h3>${q.tipo === 'ex' ? tex(q.ex.enunciado) : ''}<p>A tua: ${tua}${ok ? '' : ' · certa: ' + certa}</p>${sol ? `<details><summary>Resolução</summary>${sol}</details>` : ''}</div>`;
      }).join('');
    corpo.appendChild(w);
    w.querySelector('[data-rep]').onclick = () => { T = null; teste(); const b = $('#corpo [data-comecar]'); if (b) b.click(); };
    w.querySelector('[data-novo]').onclick = () => { T = null; teste(); };
  }

  /* ---------------- Todas as soluções, para um professor ou colega rever ---------------- */
  function solucoes() {
    const corpo = paginaFerramenta('solucoes', 'Todas as soluções');
    const ms = PROGRAMA().filter((m) => (m.exercicios || []).length);
    const w = el('article', 'folha sols');
    w.innerHTML = `<div class="folha-topo"><button type="button" class="btn" data-imp>Imprimir ou guardar em PDF</button></div><p class="priv">Todos os exercícios da app com a resposta que ela aceita, os passos e a solução, para um professor ou um colega forte rever. Os exercícios gerados mostram um exemplo; os números mudam de cada vez, o raciocínio não. Se encontrares um erro, diz a matéria e o número do exercício.</p>
      <div class="fcaps chips" role="group" aria-label="Matérias"><button type="button" class="chip" data-c="todos" aria-pressed="true">Todas</button>${ms.map((m, j) => `<button type="button" class="chip" data-c="${j}" aria-pressed="false">${esc(m.icone ? m.curto : (m.extra ? '+' : numDe(m)) + ' · ' + (m.curto || m.titulo))}</button>`).join('')}</div>` +
      ms.map((m, j) => `<div class="fbloco" data-c="${j}"><h3 class="fcap">${tex(m.titulo)}</h3>` + m.exercicios.map((ex0, k) => { const ex = instancia(m, k); return `<section class="fitem"><b>${k + 1}. ${tex(ex.titulo)}</b>${ex0.gerar ? ' <span class="tipo">gerado</span>' : ''}<div>${tex(ex.enunciado)}</div>${ex.resposta != null ? `<p><b>Resposta aceite:</b> <code>${esc([].concat(ex.resposta).join(' ; '))}</code>${ex.tipoResp ? ' (qualquer forma equivalente)' : ''}</p>` : ''}${(ex.passos || []).length ? '<ol>' + ex.passos.map((p) => '<li>' + tex(p) + '</li>').join('') + '</ol>' : ''}<div><b>Solução.</b> ${tex(ex.solucao || '')}</div></section>`; }).join('') + '</div>').join('');
    corpo.appendChild(w);
    w.querySelector('[data-imp]').onclick = () => window.print();
    const fc = w.querySelector('.fcaps');
    fc.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      fc.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      w.querySelectorAll('.fbloco').forEach((d) => (d.hidden = b.dataset.c !== 'todos' && d.dataset.c !== b.dataset.c));
    };
    window.scrollTo(0, 0);
  }

  /* ---------------- Exercícios ---------------- */
  /* resposta do aluno: valores separados por «;» (fora de parêntesis) ou «e»; tuplos (1;2) */
  function lerValores(txt) {
    const partes = [];
    let nivel = 0, cur = '';
    for (const ch of String(txt).replace(/\s+e\s+/g, ' ; ')) { if (ch === '(') nivel++; if (ch === ')') nivel--; if (ch === ';' && nivel === 0) { partes.push(cur); cur = ''; } else cur += ch; }
    partes.push(cur);
    return partes.map((x) => x.trim()).filter(Boolean).map((x) => { const r = EX.ler(x, []); const v = r.f(); return Array.isArray(v) ? v : [v]; });
  }
  function confere(dado, certo, tipo) {
    if (tipo) return [].concat(certo).some((c) => CDI.confereExpr(dado, c, tipo));
    const A = lerValores(dado), B = [].concat(certo).flatMap((c) => lerValores(c));
    if (A.length !== B.length) return false;
    const usado = new Set();
    const igual = (a, b) => a.length === b.length && a.every((x, k) => Math.abs(x - b[k]) <= 1e-6 * Math.max(1, Math.abs(b[k])));
    return A.every((a) => { const k = B.findIndex((b, j) => !usado.has(j) && igual(a, b)); if (k < 0) return false; usado.add(k); return true; });
  }

  /* como escrever a resposta: o campo «formato» do exercício, ou uma regra tirada da resposta certa (sem revelar quantos valores são) */
  function formatoDe(ex) {
    if (ex.formato) return tex(ex.formato);
    const FMT = {
      eq: 'Escreve a equação, por exemplo <code>z = 2x - y + 1</code> ou <code>x + 3y + 4z = 8</code>: qualquer forma equivalente serve.',
      fn: 'Escreve a expressão em <code>x</code>, <code>y</code> (e <code>z</code>), por exemplo <code>x - x^2/2 + 3xy</code>: qualquer forma equivalente serve.',
      fnc: 'Escreve a expressão em <code>x</code>, <code>y</code> (e <code>z</code>): qualquer forma equivalente serve, e a constante que somares não conta.',
      reta: 'Escreve <code>(1;2;3)+t(1;0;-1)</code> ou <code>(1+t; 2; 3-t)</code>: qualquer ponto da reta e qualquer vetor diretor servem.',
    };
    if (ex.tipoResp) return FMT[ex.tipoResp] || '';
    let vs;
    try { vs = [].concat(ex.resposta).flatMap((c) => lerValores(c)); } catch (e) { return ''; }
    if (!vs.length) return '';
    const n = vs[0].length;
    if (n > 1) return `Pontos escrevem-se <code>${n === 2 ? '(x;y)' : n === 3 ? '(x;y;z)' : '(a;b;…)'}</code>, por exemplo <code>${n === 2 ? '(1;-2)' : '(0;1;pi)'}</code>. Se houver vários, separa-os com <code>;</code>; a ordem não conta.`;
    return 'Números: podes escrever <code>3/4</code>, <code>2pi</code>, <code>sqrt(2)</code>, <code>e^2</code>, <code>ln(3)</code>. Se houver vários, separa-os com <code>;</code>; a ordem não conta.';
  }

  function abrirExercicios(m, arg) {
    if (atual && atual.M) atual.M.destruir();
    const lista = m.exercicios || [], temAq = (m.aquecimento || []).length;
    let sel = arg === 'aquecimento' || !lista.length ? 'aq' : CM.clamp((parseInt(arg, 10) || 1) - 1, 0, lista.length - 1);
    atual = { m, modo: 'exercicios', M: null, exSel: sel };
    escreverRota(null);
    $('#modelos').innerHTML = '';
    const corpo = $('#corpo');
    corpo.innerHTML = '';
    corpo.className = 'exs';
    const est = (exAbertos[m.id] = exAbertos[m.id] || {});
    const marcas = (prog.ex[m.id] = prog.ex[m.id] || {});
    const sub = el('div', 'exsub seg');
    if (lista.length) sub.appendChild(Object.assign(el('button', null, `Exercícios <small>${lista.length}</small>`), { type: 'button', onclick: () => irPara(typeof atual.exSel === 'number' ? atual.exSel : 0) }));
    if (temAq) sub.appendChild(Object.assign(el('button', null, `Aquecimento <small>${m.aquecimento.length}</small>`), { type: 'button', onclick: () => irPara('aq') }));
    const grid = el('div', 'exgrid');
    const nav = el('nav', 'exlista');
    nav.setAttribute('aria-label', 'Exercícios');
    const cx = el('section', 'exatual');
    const mod = el('section', 'exmod');
    mod.hidden = true;
    grid.append(nav, cx, mod);
    corpo.append(sub, grid);
    let exM = null, exModelo = null;
    const fecharModelo = () => { if (exM) exM.destruir(); exM = null; exModelo = null; mod.hidden = true; mod.innerHTML = ''; grid.classList.remove('commod'); };
    /* ao mudar de tema, o modelo aberto ao lado do exercício volta a montar-se com as cores novas */
    atual.remontarEx = () => { if (exM && exModelo) abrirModelo(exModelo, true); };
    const ICON = { certo: '✓', errado: '✗', rever: '↻' };
    const NOMES = { certo: 'resolvido', errado: 'errado', rever: 'a rever' };
    const desenharLista = () => {
      const c = { certo: 0, errado: 0, rever: 0 };
      lista.forEach((_, i) => { if (c[marcas[i]] != null) c[marcas[i]]++; });
      const maus = c.errado + c.rever, filtro = !!est.filtro && maus > 0;
      const itens = lista.map((ex, i) => [ex, i]).filter(([, i]) => !filtro || marcas[i] === 'errado' || marcas[i] === 'rever' || i === atual.exSel);
      nav.innerHTML = `<div class="exresumo"><span class="exconta" title="Resolvidos"><b>${c.certo}</b>/${lista.length} resolvidos</span>${c.errado ? `<span class="m-errado" title="Errados">✗ ${c.errado}</span>` : ''}${c.rever ? `<span class="m-rever" title="A rever">↻ ${c.rever}</span>` : ''}${maus ? `<button type="button" class="exfiltro" aria-pressed="${filtro}">Só os que errei ou estão a rever</button>` : ''}</div>` +
        itens.map(([ex, i]) => `<button type="button" class="exli${i === atual.exSel ? ' on' : ''} m-${marcas[i] || 'nada'}" data-i="${i}"${i === atual.exSel ? ' aria-current="true"' : ''} title="${esc(ex.titulo.replace(/\$/g, ''))}"><span class="exn">${i + 1}</span><span class="exlt">${tex(ex.titulo)}<small>${esc(ex.tipo || '')}</small></span><span class="exst" aria-label="${NOMES[marcas[i]] || ''}">${ICON[marcas[i]] || ''}</span></button>`).join('');
    };
    nav.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.classList.contains('exfiltro')) { est.filtro = !est.filtro; return desenharLista(); }
      irPara(+b.dataset.i);
    };
    function irPara(k) {
      fecharModelo();
      atual.exSel = k;
      lembrar(m.id, 'exercicios', k === 'aq' ? 'aquecimento' : String(k + 1));
      sub.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', (k === 'aq') === (lista.length ? j === 1 : true)));
      grid.classList.toggle('aq', k === 'aq');
      escreverRota(null);
      if (k === 'aq') { cx.className = 'exatual card aquec'; mostrarAquecimento(m, cx, 0); return; }
      cx.className = 'exatual';
      desenharLista();
      desenharEx(k);
    }
    function abrirModelo(ex, semRolar) {
      fecharModelo();
      const md = m.modelos.find((x) => x.id === ex.modelo);
      if (!md) return;
      exModelo = ex;
      mod.hidden = false;
      grid.classList.add('commod');
      const topo = el('div', 'exmod-topo', `<b>${tex(md.nome)}</b><a class="btn fino" href="#/${m.id}/lab/${md.id}">Abrir no Laboratório</a><button type="button" class="btn fino" aria-label="Fechar o modelo">✕</button>`);
      const palcoW = el('div', 'palco'), vistas = el('div', 'vistas'), leg = el('div', 'legenda'), troca = el('div', 'vtroca');
      palcoW.append(troca, vistas, leg);
      const d = el('details', 'card mexer');
      d.innerHTML = '<summary>Mexer no modelo</summary>';
      mod.append(topo, palcoW, d);
      topo.querySelector('button').onclick = fecharModelo;
      const M = criarContexto(vistas, leg);
      exM = M;
      try { md.montar(M); } catch (er) { console.error(er); }
      d.appendChild(M.ctl);
      d.appendChild(M.out);
      if (M.vistas.length > 1) {
        vistas.dataset.sel = '0';
        M.vistas.forEach((v, i) => { const b = el('button', null, esc(nomeVista(v))); b.type = 'button'; b.setAttribute('aria-pressed', i === 0); b.onclick = () => { vistas.dataset.sel = String(i); troca.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', j === i)); requestAnimationFrame(() => M.vistas.forEach((q) => q.tamanho())); }; troca.appendChild(b); });
      }
      if (ex.estado) M.definir(Object.assign({}, M.base || {}, ex.estado)); else M.atualizar();
      requestAnimationFrame(() => M.vistas.forEach((v) => v.tamanho()));
      if (!semRolar && matchMedia('(max-width: 1000px)').matches) mod.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    function desenharEx(i) {
      const ex0 = lista[i];
      const s = (est[i] = est[i] || { modo: null, passo: 0, dica: 0, hist: [], resp: '', fb: null });
      const ex = s.gerado || ex0;
      const gerador = ex0.gerar && m.geradores && m.geradores[ex0.gerar];
      const passos = ex.passos || [], dicas = ex.dicas || [];
      let res = '';
      if (s.modo === 'dicas') res = `<div class="box chave"><b class="t">Dica${dicas.length > 1 ? 's' : ''}</b>${dicas.slice(0, s.dica + 1).map((d) => `<p>${tex(d)}</p>`).join('') || '<p>Este exercício não tem dicas.</p>'}${s.dica < dicas.length - 1 ? '<button type="button" class="btn fino" data-a="dica">Mais uma dica</button>' : ''}</div>`;
      if (s.modo === 'passos') res = `<ol class="exp-passos">${passos.slice(0, s.passo + 1).map((p) => `<li>${tex(p)}</li>`).join('')}</ol>${s.passo < passos.length - 1 ? '<button type="button" class="btn pri" data-a="mais">Próximo passo</button>' : `<div class="box ok"><b class="t">Solução</b>${tex(ex.solucao)}</div>`}`;
      if (s.modo === 'sol') res = `<div class="box ok"><b class="t">Solução</b>${tex(ex.solucao)}</div>`;
      const fb = s.fb === 'certo' ? '<p class="fb ok">Certo.</p>' : s.fb === 'errado' ? '<p class="fb mau">Ainda não. Revê as contas ou pede uma dica.</p>' : s.fb ? `<p class="fb mau">${esc(s.fb)}</p>` : '';
      cx.innerHTML = `<article class="card exc">
        <div class="exh"><span class="exn">${i + 1}</span><div><h3 class="ext">${tex(ex.titulo)}</h3>${ex.tipo ? `<span class="extp">${esc(ex.tipo)}${s.gerado ? ' · gerado' : ''}</span>` : ''}</div></div>
        <div class="exe">${tex(ex.enunciado)}</div>
        ${ex.resposta != null && ex.resposta !== '' ? `<div class="exresp"><input type="text" class="finp" spellcheck="false" autocomplete="off" placeholder="A tua resposta" aria-label="A tua resposta" aria-describedby="exfmt-${i}" value="${esc(s.resp)}"><button type="button" class="btn" data-a="ver">Verificar</button><p class="exfmt" id="exfmt-${i}">${formatoDe(ex)}</p><div class="fbw" role="status">${fb}</div></div>` : ''}
        <div class="exb"><div class="seg3" role="group" aria-label="Ajuda"><button type="button" data-a="dicas" aria-pressed="${s.modo === 'dicas'}">Dicas</button><button type="button" data-a="passos" aria-pressed="${s.modo === 'passos'}">Passo a passo</button><button type="button" data-a="sol" aria-pressed="${s.modo === 'sol'}">Solução</button></div>
          <div class="exb2">${ex.modelo ? '<button type="button" class="btn fino" data-a="modelo">Abrir no modelo</button>' : ''}${gerador ? '<button type="button" class="btn fino" data-a="gerar">Gerar outro</button>' : ''}${s.hist.length ? '<button type="button" class="btn fino" data-a="voltar">← Anterior</button>' : ''}</div></div>
        ${res}
        <div class="exmarca"><span>Como correu?</span>${[['certo', 'Resolvi'], ['errado', 'Errei'], ['rever', 'A rever']].map(([k, t]) => `<button type="button" class="btn fino" data-m="${k}" aria-pressed="${marcas[i] === k}">${t}</button>`).join('')}<button type="button" class="lnk exref" data-a="ref">Há um erro? Copiar a referência</button></div>
      </article>
      <div class="pnav"><button type="button" class="btn" data-a="ant" ${i === 0 ? 'disabled' : ''}>← Exercício anterior</button><button type="button" class="btn pri" data-a="seg" ${i === lista.length - 1 ? 'disabled' : ''}>Seguinte →</button></div>`;
      const inp = cx.querySelector('.exresp input');
      if (inp) { inp.oninput = () => (s.resp = inp.value); inp.onkeydown = (e) => { if (e.key === 'Enter') verificar(); }; }
      function verificar() {
        if (inp) s.resp = inp.value;
        if (!inp || !inp.value.trim()) { s.fb = 'Escreve primeiro a tua resposta.'; return desenharEx(i); }
        try { s.fb = confere(inp.value, ex.resposta, ex.tipoResp) ? 'certo' : 'errado'; } catch (e) { s.fb = 'Não percebi a resposta: ' + (e.message || ''); }
        if (s.fb === 'certo') { marcas[i] = 'certo'; gravar(); desenharLista(); }
        desenharEx(i);
      }
      cx.onclick = (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        const a = b.dataset.a;
        if (b.dataset.m) { marcas[i] = marcas[i] === b.dataset.m ? undefined : b.dataset.m; if (!marcas[i]) delete marcas[i]; gravar(); desenharLista(); return desenharEx(i); }
        if (a === 'dicas' || a === 'passos' || a === 'sol') { s.modo = s.modo === a ? null : a; s.passo = 0; s.dica = 0; }
        if (a === 'mais') s.passo++;
        if (a === 'dica') s.dica++;
        if (a === 'ver') return verificar();
        if (a === 'gerar') { s.hist.push(s.gerado || null); try { s.gerado = gerador(); } catch (er) { console.error(er); } Object.assign(s, { modo: null, passo: 0, dica: 0, resp: '', fb: null }); fecharModelo(); }
        if (a === 'voltar') { s.gerado = s.hist.pop() || null; Object.assign(s, { modo: null, passo: 0, dica: 0, resp: '', fb: null }); fecharModelo(); }
        if (a === 'modelo') return abrirModelo(ex);
        if (a === 'ref') {
          /* referência para mandar numa mensagem: matéria, número, enunciado (o gerado também) e endereço */
          const txt = (h) => { const d = el('div'); d.innerHTML = tex(h || ''); d.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return d.textContent.replace(/\s+/g, ' ').trim(); };
          const ref = `CDI II IST · ${m.curto || m.titulo} · exercício ${i + 1}${s.gerado ? ' (gerado)' : ''}: ${txt(ex.titulo)}\n${txt(ex.enunciado)}\nResposta da app: ${ex.resposta != null ? [].concat(ex.resposta).join(' ; ') : '—'}\n${location.href.split('?')[0]}`;
          const ok = () => { b.textContent = 'Copiado: cola-o numa mensagem'; setTimeout(() => { b.textContent = 'Há um erro? Copiar a referência'; }, 2500); };
          if (navigator.clipboard) navigator.clipboard.writeText(ref).then(ok, () => {}); else ok();
          return;
        }
        if (a === 'ant' || a === 'seg') { irPara(i + (a === 'seg' ? 1 : -1)); return window.scrollTo(0, 0); }
        desenharEx(i);
      };
    }
    irPara(sel);
    window.scrollTo(0, 0);
  }

  function mostrarAquecimento(m, c, k) {
    const qs = m.aquecimento, q = qs[k];
    const P = (pont[m.id] = pont[m.id] || { r: {} });
    const resp = P.r[k];
    const certas = Object.keys(P.r).filter((i) => P.r[i] === qs[i].certa).length;
    const feitas = Object.keys(P.r).length;
    c.innerHTML = `<div class="ptopo"><span>Aquecimento · ${k + 1} de ${qs.length}</span><span class="mono">${feitas ? `${certas} de ${feitas} certas` : ''}</span></div>
      <p class="perg">${tex(q.p)}</p>
      <div class="ops">${q.op.map((o, i) => `<button type="button" class="op ${resp == null ? '' : i === q.certa ? 'certa' : i === resp ? 'errada' : 'apagada'}" data-o="${i}" ${resp != null ? 'disabled' : ''}><span class="ol">${'ABCDE'[i]}</span><span>${tex(o)}</span></button>`).join('')}</div>
      ${resp != null ? `<div class="box ${resp === q.certa ? 'ok' : 'aviso'}"><b>${resp === q.certa ? 'Certo.' : 'Não é essa.'}</b> ${tex(q.porque)}</div>` : ''}
      <div class="pnav"><button type="button" class="btn" data-d="-1" ${k === 0 ? 'disabled' : ''}>← Anterior</button>${k === qs.length - 1 ? '<button type="button" class="btn" data-rec>Recomeçar</button>' : '<button type="button" class="btn pri" data-d="1">Seguinte →</button>'}</div>`;
    c.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.o != null) { P.r[k] = +b.dataset.o; mostrarAquecimento(m, c, k); return; }
      if (b.dataset.rec != null) { pont[m.id] = { r: {} }; mostrarAquecimento(m, c, 0); return; }
      const i = k + +b.dataset.d;
      if (i >= 0 && i < qs.length) mostrarAquecimento(m, c, i);
    };
  }

  /* ---------------- menu, tema e modo apresentação ---------------- */
  function fecharMenu() { document.body.classList.remove('menu'); const b = $('#bmenu'); if (b) b.setAttribute('aria-expanded', 'false'); }
  function marcarNav(id) { document.querySelectorAll('#lista .item').forEach((a) => { const on = id === 'ini' ? a.classList.contains('ini') : a.dataset.id === id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  /* as cores dos modelos vêm do tema: ao mudar de tema volta-se a montar o modelo */
  function corMeta() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim() || '#F6F4EE';
  }
  function remontar() {
    corMeta();
    if (atual && atual.M && (atual.modo === 'lab' || atual.modo === 'aprender')) { atual.forcar = true; abrir(rota()); }
    else if (atual && atual.modo === 'exercicios' && atual.remontarEx) atual.remontarEx();
  }
  /* ---------------- procura global (Ctrl K) ---------------- */
  const semAc = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const limpo = (t) => String(t).replace(/\$|\\[a-zA-Z]+|[{}^_]/g, ' ').replace(/\s+/g, ' ').trim();
  let indice = null;
  function indexar() {
    const L = [{ t: 'Início', s: 'página inicial', h: '#/' }, { t: 'Teste-relâmpago', s: 'perguntas de várias matérias com tempo', h: '#/teste' }, { t: 'Todas as soluções', s: 'todos os exercícios e resoluções numa página', h: '#/solucoes' }];
    CDI.materias.forEach((m) => {
      const mt = m.curto || m.titulo;
      L.push({ t: m.titulo, s: (m.extra ? 'Extra' : m.grupo === 'Ferramentas' ? 'Explorar' : 'Matéria ' + numDe(m)), h: '#/' + m.id, k: 'mat' });
      m.modelos.forEach((md) => L.push({ t: md.nome, s: 'Laboratório · ' + mt, h: `#/${m.id}/lab/${md.id}`, k: 'lab' }));
      const caps = capitulos(m);
      (m.aprender || []).forEach((p, i) => { const c = caps.find((x) => x.passos.includes(i)); L.push({ t: p.titulo, s: (TIPOS[p.tipo] || 'Passo') + ' · ' + mt + (c ? ' · ' + c.nome : ''), h: `#/${m.id}/aprender/${i + 1}`, k: p.tipo, extra: limpo(p.texto || '').slice(0, 400) }); });
      (m.exercicios || []).forEach((e, i) => L.push({ t: e.titulo, s: 'Exercício ' + (i + 1) + ' · ' + mt, h: `#/${m.id}/exercicios/${i + 1}`, k: 'exe', extra: (e.tipo || '') }));
      if ((m.aprender || []).length) L.push({ t: 'Folha de revisão', s: mt, h: `#/${m.id}/revisao`, k: 'rev' });
    });
    L.forEach((x) => { x.a = semAc(limpo(x.t)); x.b = semAc(limpo(x.s + ' ' + (x.extra || ''))); });
    return L;
  }
  function procurar(q) {
    indice = indice || indexar();
    const ts = semAc(q).split(/\s+/).filter(Boolean);
    if (!ts.length) return indice.filter((x) => x.k === 'mat').slice(0, 20);
    const res = [];
    for (const x of indice) {
      let p = 0, ok = true;
      for (const t of ts) {
        if (x.a.startsWith(t)) p += 6; else if (new RegExp('(^|[^a-z0-9])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(x.a)) p += 4; else if (x.a.includes(t)) p += 3; else if (x.b.includes(t)) p += 1; else if (t.length >= 6 && (x.a.includes(t.slice(0, -2)) || x.b.includes(t.slice(0, -2)))) p += 0.5; else { ok = false; break; }
      }
      if (ok) res.push([p + (x.k === 'mat' ? 1 : 0) + (x.k === 'def' || x.k === 'teo' ? 0.5 : 0), x]);
    }
    return res.sort((a, b) => b[0] - a[0]).slice(0, 30).map((r) => r[1]);
  }
  function abrirProcura() {
    const d = $('#procura'), inp = $('#proc-in'), ul = $('#proc-lista');
    let sel = 0, itens = [];
    const ICK = { mat: '§', lab: '◈', exe: '✎', rev: '≡' };
    const desenhar = () => {
      itens = procurar(inp.value);
      ul.innerHTML = itens.length ? itens.map((x, i) => `<li role="option" id="proc-${i}" aria-selected="${i === sel}" data-i="${i}"><span class="pk ${CURTO[x.k] ? 'stp t-' + x.k : ''}">${CURTO[x.k] || ICK[x.k] || '→'}</span><span class="pt"><b>${tex(x.t)}</b><small>${esc(x.s)}</small></span></li>`).join('') : '<li class="vazio">Nada encontrado. Experimenta outra palavra.</li>';
      inp.setAttribute('aria-activedescendant', itens.length ? 'proc-' + sel : '');
      const on = ul.querySelector('[aria-selected="true"]');
      if (on) on.scrollIntoView({ block: 'nearest' });
    };
    const ir = (i) => { const x = itens[i]; if (!x) return; fechar(); if (location.hash === x.h) abrir(rota()); else location.hash = x.h; };
    const fechar = () => { d.hidden = true; if (d._antes && d._antes.focus) d._antes.focus(); };
    d._fechar = fechar;
    d._antes = document.activeElement;
    d.hidden = false;
    inp.value = '';
    sel = 0;
    desenhar();
    inp.focus();
    inp.oninput = () => { sel = 0; desenhar(); };
    inp.onkeydown = (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, itens.length - 1); desenhar(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); desenhar(); }
      else if (e.key === 'Enter') { e.preventDefault(); ir(sel); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechar(); }
    };
    ul.onclick = (e) => { const li = e.target.closest('li[data-i]'); if (li) ir(+li.dataset.i); };
    d.onclick = (e) => { if (e.target === d) fechar(); };
  }
  CDI.procurar = procurar;

  /* ---------------- teclado ---------------- */
  function atalhos() {
    const dlg = $('#atalhos');
    const fecharDlg = () => { dlg.hidden = true; if (dlg._antes) dlg._antes.focus(); };
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-fechar]')) fecharDlg(); });
    const clicar = (sel) => { const b = document.querySelector(sel); if (b && !b.disabled) { b.click(); return true; } return false; };
    $('#bproc').addEventListener('click', abrirProcura);
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); if ($('#procura').hidden) abrirProcura(); else $('#procura')._fechar(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      if (!$('#procura').hidden) return;
      const alvo = e.target, escrever = alvo.closest && alvo.closest('input, textarea, select, [contenteditable="true"]');
      if (e.key === 'Escape') {
        if (!dlg.hidden) return fecharDlg();
        if (escrever) { alvo.blur(); return; }
        const cat = document.querySelector('.cat.aberto');
        if (cat) { cat.classList.remove('aberto'); cat.querySelector('.cat-sel').setAttribute('aria-expanded', 'false'); return; }
        const aj = document.querySelector('.pcab [data-ajuda][aria-expanded="true"]');
        if (aj) { aj.click(); return; }
        const fb = document.querySelector('.na-barra.aberta .ftog');
        if (fb) { fb.click(); return; }
        if (document.body.classList.contains('menu')) fecharMenu();
        return;
      }
      if (escrever || !dlg.hidden && e.key !== '?') return;
      if (e.key === '?') { e.preventDefault(); if (dlg.hidden) { dlg._antes = document.activeElement; dlg.hidden = false; dlg.querySelector('[data-fechar]').focus(); } else fecharDlg(); return; }
      if (e.key === '/') {
        const vis = (x) => x && x.offsetParent !== null;
        const i = [...document.querySelectorAll('.fbar .finp, .painel .finp, .exresp .finp')].find(vis);
        if (i) { e.preventDefault(); i.focus(); i.select && i.select(); }
        return;
      }
      if ('123'.includes(e.key) && e.key.length === 1) {
        const bs = document.querySelectorAll('#modos:not([hidden]) button');
        const b = [...bs].find((x) => x.dataset.k === MODOS[+e.key - 1][0]);
        if (b) { e.preventDefault(); b.click(); }
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        if (alvo.closest && alvo.closest('.vista, canvas')) return;
        const d = e.key === 'ArrowRight' ? 1 : -1, modo = atual && atual.modo;
        let ok = false;
        if (modo === 'aprender') ok = clicar(`.passos .pnav [data-d="${d}"]`);
        else if (modo === 'exercicios') ok = clicar(`.exatual .pnav [data-a="${d > 0 ? 'seg' : 'ant'}"]`) || clicar(`.exatual .pnav [data-d="${d}"]`);
        if (ok) e.preventDefault();
      }
    });
  }

  function iniciar() {
    CDI.materias.sort((a, b) => (a.extra ? 1 : 0) - (b.extra ? 1 : 0) || (a.ordem || 0) - (b.ordem || 0));
    CDI.materias.forEach(resolverModelos);
    montarNav();
    $('#bmenu').addEventListener('click', () => { const on = document.body.classList.toggle('menu'); $('#bmenu').setAttribute('aria-expanded', on); });
    $('#veu').addEventListener('click', fecharMenu);
    $('#bsaltar').addEventListener('click', () => { const c = $('#corpo'); c.focus(); c.scrollIntoView({ block: 'start' }); });
    /* tema: automático, claro ou escuro; fica guardado neste dispositivo */
    const temas = ['auto', 'claro', 'escuro'], ICT = { auto: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>', claro: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>', escuro: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>' }, NT = { auto: 'automático', claro: 'claro', escuro: 'escuro' };
    let t = Math.max(0, temas.indexOf(prog.tema || 'auto'));
    const porTema = () => {
      const v = temas[t];
      if (v === 'auto') document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', v === 'claro' ? 'light' : 'dark');
      const b = $('#btema');
      b.innerHTML = ICT[v];
      b.setAttribute('aria-label', 'Tema: ' + NT[v]);
      b.title = 'Tema: ' + NT[v] + ' (clica para mudar)';
    };
    porTema();
    $('#btema').addEventListener('click', () => { t = (t + 1) % 3; prog.tema = temas[t]; gravar(); porTema(); remontar(); });
    atalhos();
    /* teclado do telemóvel aberto: o desenho encolhe e deixa de estar preso, para se ver o que se escreve */
    const vv = window.visualViewport, toque = matchMedia('(pointer: coarse)');
    const ajustaTeclado = () => {
      const ae = document.activeElement;
      const aEscrever = !!ae && (ae.tagName === 'TEXTAREA' || (ae.tagName === 'INPUT' && !['range', 'checkbox', 'radio', 'button', 'file'].includes(ae.type)));
      if (vv) {
        document.documentElement.style.setProperty('--kb', Math.max(0, window.innerHeight - vv.height - vv.offsetTop) + 'px');
        document.documentElement.style.setProperty('--vvh', vv.height + 'px');
      }
      document.body.classList.toggle('teclado', toque.matches && aEscrever);
    };
    if (vv) { vv.addEventListener('resize', ajustaTeclado); vv.addEventListener('scroll', ajustaTeclado); }
    document.addEventListener('focusin', () => setTimeout(ajustaTeclado, 50));
    document.addEventListener('focusout', () => setTimeout(ajustaTeclado, 50));
    /* cabeçalho preso em cima: mais baixo depois de rolar; a altura vai para --topo-h */
    const topo = $('.topo');
    const altura = () => document.documentElement.style.setProperty('--topo-h', topo.getBoundingClientRect().height + 'px');
    if (window.ResizeObserver) new ResizeObserver(altura).observe(topo);
    /* com folga para não piscar: encolhe depois de 60 px, volta a crescer só no topo */
    window.addEventListener('scroll', () => { const y = window.scrollY, b = document.body; if (y > 60) b.classList.add('rolado'); else if (y < 4) b.classList.remove('rolado'); }, { passive: true });
    $('#bapres').addEventListener('click', () => {
      const on = !document.body.classList.contains('apres');
      document.body.classList.toggle('apres', on);
      $('#bapres').setAttribute('aria-pressed', on);
      try { if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* sem ecrã inteiro */ }
      setTimeout(() => atual && atual.M && atual.M.vistas.forEach((v) => v.tamanho()), 250);
    });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('apres')) { document.body.classList.remove('apres'); $('#bapres').setAttribute('aria-pressed', false); setTimeout(() => atual && atual.M && atual.M.vistas.forEach((v) => v.tamanho()), 250); } });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', remontar);
    $('#bpart').addEventListener('click', async () => {
      const url = location.href, b = $('#bpart');
      try {
        if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: document.title, url });
        else { await navigator.clipboard.writeText(url); b.textContent = 'Endereço copiado'; setTimeout(() => (b.textContent = 'Partilhar'), 1800); }
      } catch (e) { /* cancelado */ }
    });
    window.addEventListener('hashchange', () => { const r = rota(); if (!r.id) inicio(); else abrir(r); });
    const r = rota();
    if (!r.id) inicio(); else abrir(r);
    corMeta();
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  CDI.abrir = (id, modo, arg, estado) => abrir({ id, modo, arg, estado });
  document.addEventListener('DOMContentLoaded', iniciar);
})();
