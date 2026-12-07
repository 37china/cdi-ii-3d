/* Ferramentas · Laboratório livre: vários objetos no mesmo desenho e contas sobre cada um. */
(function () {
  const R = String.raw, C = window.CDI;
  C.materia({
    id: 'livre', ordem: 0, grupo: 'Ferramentas', icone: '✚', curto: 'Laboratório livre',
    titulo: 'Laboratório livre',
    resumo: R`Escreves funções, conjuntos, curvas, pontos e campos, todos no mesmo desenho 2D e 3D, e pedes as contas: gradiente, plano tangente, Taylor, pontos críticos, tabelas, integrais, trabalho, cónicas e quádricas.`,
    modelos: ['livre.livre'],
  });
})();
