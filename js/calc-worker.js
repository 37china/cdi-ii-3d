/* Contas pesadas fora da página: superfícies da fronteira de conjuntos em ℝ³ (para não travar enquanto se escreve). */
self.window = self;
importScripts('math.js?v=6', 'expr.js?v=6', 'conjuntos.js?v=6');
self.onmessage = (e) => {
  const { id, src, L, n, par } = e.data;
  try {
    const C = self.CJ.ler(src, par);
    const pecas = self.CJ.fronteira3(C, L, n);
    const int3 = self.CJ.intersecoes(C, pecas);
    const out = pecas.map((p) => ({ i: p.i, tex: p.tex, sim: p.sim, nao: p.nao }));
    self.postMessage({ id, pecas: out, int3 }, out.flatMap((p) => [p.sim.buffer, p.nao.buffer]));
  } catch (er) {
    self.postMessage({ id, erro: String((er && er.message) || er) });
  }
};
