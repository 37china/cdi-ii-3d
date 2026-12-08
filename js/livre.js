/* Ajudas para modelos com funções escritas pelo aluno. */
(function () {
  const CDI = window.CDI;
  CDI.igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* exemplo pré-definido que coincide com o valor escrito (ou null) */
  CDI.preset = (lista, v) => lista.find((p) => CDI.igual(p.valor, v)) || null;
  /* faixa de alturas razoável para desenhar o gráfico de f numa caixa (ignora picos e singularidades) */
  CDI.faixaZ = (f, x0, x1, y0, y1, n = 26) => {
    const vs = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const v = f(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * j) / n); if (isFinite(v)) vs.push(v); }
    if (!vs.length) return [-1, 1];
    vs.sort((a, b) => a - b);
    let lo = vs[Math.floor(vs.length * 0.02)], hi = vs[Math.ceil(vs.length * 0.98) - 1];
    if (hi - lo < 0.4) { const m = (hi + lo) / 2; lo = m - 0.2; hi = m + 0.2; }
    const d = (hi - lo) * 0.12;
    return [lo - d, hi + d];
  };
  /* pontos críticos de f(x, y) no quadrado [-L, L]²: mínimos de |∇f|² numa grelha, afinados pelo método de Newton e classificados pela hessiana */
  CDI.criticos = (f, L, n = 28) => {
    const h = Math.max(1e-5, L * 1e-4);
    const gr = (x, y) => [(f(x + h, y) - f(x - h, y)) / (2 * h), (f(x, y + h) - f(x, y - h)) / (2 * h)];
    const he = (x, y) => { const k = h * 10, a = f(x + k, y), b = f(x - k, y), c = f(x, y + k), d = f(x, y - k), o = f(x, y); return [(a - 2 * o + b) / (k * k), (f(x + k, y + k) - f(x + k, y - k) - f(x - k, y + k) + f(x - k, y - k)) / (4 * k * k), (c - 2 * o + d) / (k * k)]; };
    const G = [];
    for (let i = 0; i <= n; i++) { G.push([]); for (let j = 0; j <= n; j++) { const x = -L + (2 * L * i) / n, y = -L + (2 * L * j) / n, g = gr(x, y); G[i].push(isFinite(g[0]) && isFinite(g[1]) ? g[0] * g[0] + g[1] * g[1] : Infinity); } }
    const res = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const v = G[i][j];
      if (!isFinite(v)) continue;
      let menor = true;
      for (let di = -1; di <= 1 && menor; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const w = (G[i + di] || [])[j + dj]; if (w != null && w < v) { menor = false; break; } }
      if (!menor) continue;
      let x = -L + (2 * L * i) / n, y = -L + (2 * L * j) / n, ok = false;
      for (let it = 0; it < 30; it++) {
        const g = gr(x, y), [a, b, c] = he(x, y), det = a * c - b * b;
        if (!isFinite(det) || Math.abs(det) < 1e-12) break;
        const dx = (c * g[0] - b * g[1]) / det, dy = (a * g[1] - b * g[0]) / det;
        x -= dx; y -= dy;
        if (Math.hypot(dx, dy) < 1e-10 * Math.max(1, L)) { ok = true; break; }
      }
      const g = gr(x, y);
      if (!ok || Math.abs(x) > L * 1.001 || Math.abs(y) > L * 1.001 || Math.hypot(g[0], g[1]) > 1e-5 * Math.max(1, Math.abs(f(x, y)))) {
        /* sem convergência (hessiana singular): aceita o mínimo da grelha só se o gradiente já for quase nulo */
        x = -L + (2 * L * i) / n; y = -L + (2 * L * j) / n;
        const g2 = gr(x, y); if (Math.hypot(g2[0], g2[1]) > 1e-6) continue;
      }
      if (res.some((p) => Math.hypot(p.p[0] - x, p.p[1] - y) < L * 0.03)) continue;
      const [a, b, c] = he(x, y), det = a * c - b * b, esc = a * a + c * c + 2 * b * b + 1e-12;
      const tipo = Math.abs(det) < 1e-6 * esc || Math.max(Math.abs(a), Math.abs(b), Math.abs(c)) < 1e-3 || !isFinite(det) ? 'degenerado' : det < 0 ? 'sela' : a > 0 ? 'min' : 'max';
      res.push({ p: [Math.abs(x) < 1e-9 ? 0 : x, Math.abs(y) < 1e-9 ? 0 : y], v: f(x, y), tipo });
      if (res.length >= 12) break;
    }
    return res;
  };
  CDI.nomeCritico = { min: 'mínimo local', max: 'máximo local', sela: 'ponto de sela', degenerado: 'crítico (hessiana não decide)' };
  CDI.curtoCritico = { min: 'mín', max: 'máx', sela: 'sela', degenerado: '?' };
  /* zeros e extremos locais de f: ℝ → ℝ em [a, b] (mudanças de sinal de f e de f') */
  CDI.notaveis1 = (f, a, b, n = 400) => {
    const out = [], h = (b - a) / n;
    const d = (x) => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
    const bis = (g, u, v) => { let gu = g(u); for (let k = 0; k < 60; k++) { const m = (u + v) / 2, gm = g(m); if (!isFinite(gm)) return null; if (gm === 0) return m; if ((gm < 0) === (gu < 0)) { u = m; gu = gm; } else v = m; } return (u + v) / 2; };
    let x0 = a, f0 = f(a), d0 = d(a);
    for (let i = 1; i <= n; i++) {
      const x1 = a + i * h, f1 = f(x1), d1 = d(x1);
      if (isFinite(f0) && isFinite(f1) && (f0 === 0 || (f0 < 0) !== (f1 < 0)) && Math.abs(f1 - f0) < 1e3 * (1 + Math.abs(f0) + Math.abs(f1))) { const z = f0 === 0 ? x0 : bis(f, x0, x1); if (z != null && Math.abs(f(z)) < 1e-6 * (1 + Math.abs(f0) + Math.abs(f1)) && !out.some((q) => q.tipo === 'zero' && Math.abs(q.p[0] - z) < h)) out.push({ p: [z, 0], tipo: 'zero' }); }
      if (isFinite(d0) && isFinite(d1) && (d0 < 0) !== (d1 < 0) && isFinite(f0) && isFinite(f1)) { const z = bis(d, x0, x1); if (z != null && isFinite(f(z))) out.push({ p: [z, f(z)], tipo: d0 < 0 ? 'min' : 'max' }); }
      x0 = x1; f0 = f1; d0 = d1;
      if (out.length > 16) break;
    }
    return out;
  };
  /* forma exata de um número, só quando não há dúvida: frações (denominador ≤ 12), múltiplos racionais de π, de √n e de e */
  CDI.exato = (v, tol = 1e-9) => {
    if (typeof v !== 'number' || !isFinite(v)) return null;
    const av = Math.abs(v);
    if (av < 1e-12 || av > 1e6) return null;
    const perto = (x) => Math.abs(x - Math.round(x)) < tol * Math.max(1, Math.abs(x));
    if (perto(v)) return null; // inteiros mostram-se como estão
    const sg = v < 0 ? '-' : '';
    const fr = (num, den, sufixo) => (den === 1 ? sg + (num === 1 && sufixo ? '' : num) + sufixo : sg + '\\frac{' + (num === 1 && sufixo ? '' : num) + sufixo + '}{' + den + '}');
    const tenta = (x, maxDen) => { for (let q = 1; q <= maxDen; q++) { const p = x * q; if (Math.abs(p) >= 0.5 && Math.abs(p) < 1000 && perto(p)) return [Math.round(Math.abs(p)), q]; } return null; };
    let r = tenta(av, 12);
    if (r) return fr(r[0], r[1], '');
    r = tenta(av / Math.PI, 12);
    if (r) return fr(r[0], r[1], '\\pi');
    for (const n of [2, 3, 5, 6, 7, 10]) { r = tenta(av / Math.sqrt(n), 6); if (r) return fr(r[0], r[1], '\\sqrt{' + n + '}'); }
    r = tenta(av / Math.E, 6);
    if (r) return fr(r[0], r[1], 'e');
    for (const n of [2, 3]) { r = tenta(av / (Math.sqrt(n) * Math.PI), 6); if (r) return fr(r[0], r[1], '\\sqrt{' + n + '}\\,\\pi'); }
    r = tenta(av / (Math.PI * Math.PI), 6);
    if (r) return fr(r[0], r[1], '\\pi^2');
    return null;
  };
  /* número em TeX: forma exata ≈ decimal, quando há forma exata */
  CDI.numEx = (v, d = 4, tol) => {
    if (typeof v !== 'number' || !isFinite(v)) return '\\text{—}';
    const e = CDI.exato(v, tol);
    return e ? e + '\\approx ' + TX.n(v, d) : TX.n(v, d);
  };
  /* vetor: exato só se todas as componentes o forem (senão, decimais) */
  CDI.vecEx = (v, d = 3, tol) => {
    const ex = v.map((x) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)).replace('-', '-') : CDI.exato(x, tol)));
    return '(' + (ex.every((x) => x != null) ? ex : v.map((x) => TX.n(x, d))).join(';\\,') + ')';
  };

  /* valores e vetores próprios de uma matriz simétrica (Jacobi) */
  CDI.jacobi = (A0) => {
    const n = A0.length, A = A0.map((r) => r.slice()), V = A.map((_, i) => A.map((__, j) => (i === j ? 1 : 0)));
    for (let it = 0; it < 60; it++) {
      let p = 0, q = 1, mx = 0;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.abs(A[i][j]) > mx) { mx = Math.abs(A[i][j]); p = i; q = j; }
      if (mx < 1e-13) break;
      const th = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(th), s = Math.sin(th);
      for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
    }
    return { val: A.map((r, i) => r[i]), vec: A.map((_, j) => V.map((r) => r[j])) };
  };

  /* cónica ou quádrica g(x) = 0, se g for um polinómio de grau 2 em dim variáveis */
  CDI.quadrica = (g, dim) => {
    const E = (i) => Array.from({ length: dim }, (_, k) => (k === i ? 1 : 0));
    const G = (v) => g(...v, ...Array(3 - dim).fill(0));
    const c = G(Array(dim).fill(0));
    if (!isFinite(c)) return null;
    const b = [], A = Array.from({ length: dim }, () => Array(dim).fill(0));
    for (let i = 0; i < dim; i++) {
      const p = G(E(i)), m = G(E(i).map((x) => -x));
      b.push((p - m) / 2);
      A[i][i] = (p + m - 2 * c) / 2;
      for (let j = 0; j < i; j++) {
        const pp = G(E(i).map((x, k) => x + E(j)[k])), pm = G(E(i).map((x, k) => x - E(j)[k])), mp = G(E(i).map((x, k) => -x + E(j)[k])), mm = G(E(i).map((x, k) => -x - E(j)[k]));
        A[i][j] = A[j][i] = (pp - pm - mp + mm) / 8;
      }
    }
    const q = (v) => v.reduce((s, x, i) => s + x * v.reduce((t, y, j) => t + A[i][j] * y, 0), 0) + v.reduce((s, x, i) => s + b[i] * x, 0) + c;
    for (let k = 0; k < 8; k++) { const v = Array.from({ length: dim }, () => Math.random() * 4 - 2), gv = G(v); if (!isFinite(gv) || Math.abs(gv - q(v)) > 1e-7 * (1 + Math.abs(gv))) return null; }
    const esc = Math.max(...A.flat().map(Math.abs));
    if (esc < 1e-10) return null; // grau 1: reta ou plano
    const tol = 1e-9 * Math.max(1, esc);
    const { val, vec } = CDI.jacobi(A);
    const nz = val.map((l, i) => [l, i]).filter(([l]) => Math.abs(l) > tol), z = val.map((l, i) => [l, i]).filter(([l]) => Math.abs(l) <= tol);
    const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
    const add = (u, v, t = 1) => u.map((x, i) => x + t * v[i]);
    /* centro na parte não degenerada: x0 = -½ Σ (b·e_i / λ_i) e_i */
    let x0 = Array(dim).fill(0);
    nz.forEach(([l, i]) => { x0 = add(x0, vec[i], -dot(b, vec[i]) / (2 * l)); });
    const bk = z.map(([, i]) => dot(b, vec[i])); // parte linear que sobra nas direções «planas»
    const temLinear = bk.some((x) => Math.abs(x) > 1e-9 * Math.max(1, Math.max(...b.map(Math.abs))));
    const k = G(x0);
    const ks = Math.abs(k) < 1e-9 * Math.max(1, Math.abs(c), esc) ? 0 : k;
    const r = { dim, centro: x0, val, vec, eixos: [] };
    const nomeC = (t) => Object.assign(r, { tipo: t });
    const pos = nz.filter(([l]) => l * (ks === 0 ? 1 : -ks) > 0).length; // termos com o sinal «certo» em Σ λ u² = -k
    if (dim === 2) {
      if (nz.length === 2) {
        if (ks === 0) return nomeC(nz[0][0] * nz[1][0] > 0 ? 'um ponto' : 'duas retas concorrentes');
        if (pos === 2) { r.eixos = nz.map(([l, i]) => [vec[i], Math.sqrt(-ks / l)]); return nomeC(Math.abs(nz[0][0] - nz[1][0]) < 1e-9 * esc ? 'circunferência' : 'elipse'); }
        if (pos === 1) { r.eixos = nz.map(([l, i]) => [vec[i], Math.sqrt(Math.abs(ks / l))]); return nomeC('hipérbole'); }
        return nomeC('conjunto vazio');
      }
      if (temLinear) {
        /* parábola: vértice na direção do eixo (vetor próprio de λ = 0) */
        const e = vec[z[0][1]], be = bk[0], v = add(x0, e, -G(x0) / be);
        r.centro = v; r.eixos = [[e, null]]; r.vertice = true;
        return nomeC('parábola');
      }
      const l = nz[0][0];
      if (ks === 0) return nomeC('uma reta (dupla)');
      return nomeC(-ks / l > 0 ? 'duas retas paralelas' : 'conjunto vazio');
    }
    /* dim 3 */
    if (nz.length === 3) {
      if (ks === 0) {
        const sinais = new Set(nz.map(([l]) => Math.sign(l)));
        return nomeC(sinais.size === 1 ? 'um ponto' : 'cone');
      }
      r.eixos = nz.map(([l, i]) => [vec[i], Math.sqrt(Math.abs(ks / l))]);
      if (pos === 3) { const igual = Math.abs(nz[0][0] - nz[1][0]) < 1e-9 * esc && Math.abs(nz[1][0] - nz[2][0]) < 1e-9 * esc; return nomeC(igual ? 'esfera' : 'elipsoide'); }
      if (pos === 2) return nomeC('hiperboloide de uma folha');
      if (pos === 1) return nomeC('hiperboloide de duas folhas');
      return nomeC('conjunto vazio');
    }
    if (nz.length === 2) {
      const mesmo = nz[0][0] * nz[1][0] > 0;
      if (temLinear) {
        const e = vec[z[0][1]], v = add(x0, e, -G(x0) / bk[0]);
        r.centro = v; r.vertice = true; r.eixos = [[e, null]];
        return nomeC(mesmo ? 'paraboloide elíptico' : 'paraboloide hiperbólico (sela)');
      }
      r.eixos = (ks !== 0 ? nz.map(([l, i]) => [vec[i], Math.sqrt(Math.abs(ks / l))]) : []).concat([[vec[z[0][1]], null]]);
      if (ks === 0) return nomeC(mesmo ? 'uma reta' : 'dois planos concorrentes');
      if (mesmo) return nomeC(pos === 2 ? (Math.abs(nz[0][0] - nz[1][0]) < 1e-9 * esc ? 'cilindro circular' : 'cilindro elíptico') : 'conjunto vazio');
      return nomeC('cilindro hiperbólico');
    }
    if (temLinear) return nomeC('cilindro parabólico');
    if (ks === 0) return nomeC('um plano (duplo)');
    return nomeC(-ks / nz[0][0] > 0 ? 'dois planos paralelos' : 'conjunto vazio');
  };

  /* respostas que são equações ou funções, comparadas em pontos ao acaso (sempre os mesmos):
     'eq'  equação (ou expressão = 0), certa a menos de um fator não nulo: planos, retas no plano, cónicas;
     'fn'  função igual; 'fnc' função igual a menos de uma constante (potenciais, primitivas);
     'reta' reta paramétrica (P + t v ou (x(t); y(t); z(t))), com qualquer ponto e qualquer vetor diretor */
  CDI.confereExpr = (dado, certo, tipo) => {
    const V = ['x', 'y', 'z', 't'];
    const lerF = (src) => EX.ler(String(src).trim(), V).f;
    const lados = (src) => {
      const m = String(src).split(/(?<![<>≤≥!=])=(?!=)/);
      if (m.length > 2) throw new Error('Há mais do que um sinal de igual.');
      if (m.length === 1) return lerF(m[0]);
      const L = lerF(m[0]), R = lerF(m[1]);
      return (...a) => L(...a) - R(...a);
    };
    let sem = 7;
    const rnd = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
    const P = Array.from({ length: 24 }, () => [rnd() * 3 - 1.487, rnd() * 3 - 1.493, rnd() * 3 - 1.481, rnd() * 2 - 0.97]);
    const perto = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
    if (tipo === 'eq') {
      const hs = lados(dado), hc = lados(certo);
      let k = null, n = 0;
      for (const p of P) {
        const a = hs(...p), b = hc(...p);
        if (!isFinite(a) || !isFinite(b)) continue;
        if (Math.abs(b) < 1e-9) { if (Math.abs(a) > 1e-6) return false; continue; }
        const r = a / b;
        if (k === null) k = r; else if (!perto(r, k)) return false;
        n++;
      }
      return n >= 6 && k !== null && Math.abs(k) > 1e-9;
    }
    if (tipo === 'fn' || tipo === 'fnc') {
      const tira = (src) => String(src).replace(/^\s*[A-Za-zφΦψ][\w']*(\s*\([^)]*\))?\s*=\s*/, '');
      const fs = lerF(tira(dado)), fc = lerF(tira(certo));
      let d0 = null, n = 0;
      for (const p of P) {
        const a = fs(...p), b = fc(...p);
        if (!isFinite(b)) continue;
        if (!isFinite(a)) return false;
        if (tipo === 'fn') { if (!perto(a, b)) return false; }
        else { const d = a - b; if (d0 === null) d0 = d; else if (!perto(d, d0)) return false; }
        n++;
      }
      return n >= 6;
    }
    if (tipo === 'reta') {
      const partes = (txt) => { const out = []; let nv = 0, cur = ''; for (const ch of txt) { if ('([{'.includes(ch)) nv++; if (')]}'.includes(ch)) nv--; if (ch === ';' && nv === 0) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map((x) => x.trim()); };
      const lerReta = (src) => {
        const t = String(src).replace(/λ|\blambda\b|(?<![A-Za-z])s(?![A-Za-z])/g, 't').trim();
        const m = /^\((.+)\)\s*\+\s*t\s*\*?\s*\((.+)\)$/.exec(t);
        if (m) { const A = partes(m[1]).map(lerF), B = partes(m[2]).map(lerF); if (A.length !== B.length) throw new Error('O ponto e o vetor têm de ter o mesmo número de coordenadas.'); return (s) => A.map((f, i) => f(0, 0, 0, 0) + s * B[i](0, 0, 0, 0)); }
        if (t[0] === '(' && t.slice(-1) === ')') { const F = partes(t.slice(1, -1)).map(lerF); return (s) => F.map((f) => f(0, 0, 0, s)); }
        throw new Error('Escreve a reta como (1;2;3)+t(1;0;-1).');
      };
      const rs = lerReta(dado), rc = lerReta(certo);
      const p0 = rc(0), v = rc(1).map((x, i) => x - p0[i]), nv = Math.hypot(...v);
      if (rs(0).length !== p0.length) return false;
      const dist = (q) => { const w = q.map((x, i) => x - p0[i]), pr = w.reduce((s, x, i) => s + x * v[i], 0) / (nv * nv); return Math.hypot(...w.map((x, i) => x - pr * v[i])); };
      const qs = [-1.3, 0, 0.7, 2.1].map(rs);
      if (qs.some((q) => !q.every(isFinite) || dist(q) > 1e-6 * Math.max(1, Math.hypot(...q)))) return false;
      return Math.hypot(...qs[3].map((x, i) => x - qs[0][i])) > 1e-6;
    }
    return false;
  };

  /* fator de escala vertical para que o gráfico caiba numa altura h */
  CDI.escalaZ = (faixa, h = 1.6) => { const m = Math.max(Math.abs(faixa[0]), Math.abs(faixa[1])); return m > h ? h / m : 1; };
  /* desenha z = k·f(x, y) num disco ou retângulo, cortando fora da faixa */
  CDI.grafico = (C, f, o = {}) => {
    const k = o.k || 1, [lo, hi] = o.faixa || [-Infinity, Infinity];
    const g = (x, y) => { const z = f(x, y); return isFinite(z) && z >= lo && z <= hi ? [x, y, k * z] : null; };
    if (o.raio) C.sup((r, t) => g((o.c || [0, 0])[0] + r * Math.cos(t), (o.c || [0, 0])[1] + r * Math.sin(t)), 0.01, o.raio, 0, 2 * Math.PI, o.nr || 26, o.nt || 72, o);
    else { const [x0, x1, y0, y1] = o.caixa || [-1.2, 1.2, -1.2, 1.2]; C.sup(g, x0, x1, y0, y1, o.n || 44, o.n || 44, o); }
  };
})();
(function () {
  const CDI = window.CDI;
  /* caminho g(t), t ∈ [a, b], escrito pelo aluno. Guarda S[id] (expressão), S[id+'a'], S[id+'b'] (texto).
     Devolve uma função que dá {g, a, b, tex, d (derivada numérica)}. */
  CDI.caminho = (M, id, o) => {
    const dim = o.dim === 0 ? 0 : o.dim || 2; /* 0: qualquer número de componentes */
    /* sem dimensão fixa: uma curva tem 2 componentes (no plano) ou 3 (no espaço), nunca uma só */
    const ler = dim ? undefined : (v) => { const r = CDI.compilar(v, ['t'], {}); if (r.n !== 2 && r.n !== 3) throw new Error(r.n === 1 ? 'Uma curva tem 2 componentes (no plano) ou 3 (no espaço), entre parêntesis e separadas por «;»: por exemplo (cos t; sen t).' : 'Uma curva tem 2 ou 3 componentes; escreveste ' + r.n + '.'); return r; };
    const w = M.funcao(id, { rot: o.rot || `$g(t)=$`, vars: ['t'], componentes: dim || undefined, ler, valor: o.valor, dica: o.dica, exemplos: (o.exemplos || []).map(([r, v, a, b, extra]) => [r, v, Object.assign({ [id + 'a']: a, [id + 'b']: b }, extra || {})]), em: o.em });
    M.S[id + 'a'] = o.a; M.S[id + 'b'] = o.b;
    CDI.intervalo(M, w, id + 'a', id + 'b', '$t$ entre');
    const val = CDI.valorConst;
    return () => {
      const F = M.F[id], a = val(M.S[id + 'a']), b = val(M.S[id + 'b']);
      const g = (t) => F.f(t);
      const d = (t, h = 1e-6) => { const p = g(t + h), q = g(t - h); return p.map((x, i) => (x - q[i]) / (2 * h)); };
      return { g, a: a == null ? 0 : a, b: b == null ? 1 : b, tex: F.tex, d };
    };
  };
})();
(function () {
  const CDI = window.CDI;
  /* curva G(x, y) = 0 numa janela w, percorrida por um parâmetro t ∈ [0, 2π) proporcional ao comprimento */
  CDI.curvaImplicita = (G, w, n = 160) => {
    const [x0, x1, y0, y1] = w;
    const comps = CM.cadeias(CM.contorno(G, x0, x1, y0, y1, n, Math.max(20, Math.round((n * (y1 - y0)) / (x1 - x0))), 0)).filter((c) => c.length > 3);
    const acum = [];
    let L = 0;
    comps.forEach((c, ci) => { for (let i = 0; i < c.length - 1; i++) { const d = Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]); acum.push({ ci, i, s0: L, d }); L += d; } });
    const g = (t) => {
      if (!acum.length) return [NaN, NaN];
      let s = (((t / (2 * Math.PI)) % 1) + 1) % 1 * L;
      let lo = 0, hi = acum.length - 1;
      while (lo < hi) { const m = (lo + hi + 1) >> 1; if (acum[m].s0 <= s) lo = m; else hi = m - 1; }
      const a = acum[lo], c = comps[a.ci], u = a.d > 0 ? (s - a.s0) / a.d : 0;
      return [c[a.i][0] + (c[a.i + 1][0] - c[a.i][0]) * u, c[a.i][1] + (c[a.i + 1][1] - c[a.i][1]) * u];
    };
    return { g, comps, G, w, vazia: !acum.length };
  };
})();

(function () {
  const CDI = window.CDI;
  /* valor numérico de uma expressão sem variáveis (ex.: 2pi, √2, 1/3) */
  CDI.valorConst = (s) => { try { const r = EX.ler(String(s), []); const v = r.f(); return isFinite(v) ? v : null; } catch (e) { return null; } };
  /* linha «x entre a e b» dentro de uma caixa de função; guarda o texto em S[ka] e S[kb] */
  CDI.intervalo = (M, w, ka, kb, rot) => {
    const linha = document.createElement('div');
    linha.className = 'fint';
    linha.innerHTML = '<span></span><input class="finp" aria-label="início do intervalo"><span>e</span><input class="finp" aria-label="fim do intervalo">';
    linha.querySelector('span').innerHTML = tex(rot);
    const [ia, ib] = linha.querySelectorAll('input');
    w.insertBefore(linha, w.querySelector('.fprev'));
    const ler = () => { const a = CDI.valorConst(ia.value), b = CDI.valorConst(ib.value); if (a != null && b != null && b > a) { M.S[ka] = ia.value; M.S[kb] = ib.value; linha.classList.remove('mal'); M.atualizar(); } else linha.classList.add('mal'); };
    let t = null;
    linha.addEventListener('input', (e) => { e.stopPropagation(); clearTimeout(t); t = setTimeout(ler, 300); });
    M.sync.push(() => { if (document.activeElement !== ia) ia.value = M.S[ka]; if (document.activeElement !== ib) ib.value = M.S[kb]; });
    return linha;
  };
})();

(function () {
  const CDI = window.CDI;
  /* ajudas para os geradores de exercícios */
  CDI.ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  CDI.escolher = (l) => l[Math.floor(Math.random() * l.length)];
  const mdc = (a, b) => (b ? mdc(b, a % b) : Math.abs(a));
  /* fração p/q simplificada, em TeX */
  CDI.frac = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const d = mdc(p, q) || 1; p /= d; q /= d; return q === 1 ? String(p) : (p < 0 ? '-' : '') + '\\frac{' + Math.abs(p) + '}{' + q + '}'; };
  /* termo c·s com sinal (o primeiro termo não leva «+») */
  CDI.termo = (c, s = '', primeiro = false) => { if (c === 0) return ''; const a = Math.abs(c); return (c < 0 ? '-' : primeiro ? '' : '+') + (s && a === 1 ? '' : String(a)) + s; };
  /* soma de termos [[c, s], …] com os sinais certos; '0' se todos forem nulos */
  CDI.soma = (ts) => { let o = ''; ts.forEach(([c, s]) => { o += CDI.termo(c, s, !o); }); return o || '0'; };
  /* (p/q)·π em TeX: π, 3π, \frac{π}{2}, -\frac{3π}{4} */
  CDI.piT = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const d = mdc(p, q) || 1; p /= d; q /= d; if (p === 0) return '0'; const s = p < 0 ? '-' : '', a = Math.abs(p), n = (a === 1 ? '' : a) + '\\pi'; return q === 1 ? s + n : s + '\\frac{' + n + '}{' + q + '}'; };
  /* número entre parêntesis quando é negativo (para substituir numa fórmula) */
  CDI.par = (n) => (n < 0 ? '(' + n + ')' : String(n));
  /* x - a, com o sinal certo: CDI.menos('x', -2) = 'x+2', CDI.menos('x', 0) = 'x' */
  CDI.menos = (v, a) => (a === 0 ? v : v + (a > 0 ? '-' : '+') + Math.abs(a));
  /* inteiro ao acaso diferente de zero */
  CDI.riNZ = (a, b) => { let n = 0; while (n === 0) n = CDI.ri(a, b); return n; };
})();
