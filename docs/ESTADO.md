# Estado da app (5 de dezembro de 2026)

Versão no ar: **v5**, em https://37china.github.io/cdi-ii-3d/ (ramo `main`). A v2 continua em `/antiga/`.

## Regras do Francisco (não mudar sem perguntar)

- Ensinar **a partir das definições**: cada matéria começa nas definições das notas dele e avança para teoremas, exemplos e contraexemplos. As notas da Mariana e do Barbas são só apoio.
- As 11 matérias seguem as linhas do programa, pela ordem. «Superfícies em ℝ³» é Extra; «Conjuntos» está em Ferramentas.
- Se houver erros nas notas, corrigem-se na app sem dizer na app que havia um erro.
- Exercícios originais, nunca enunciados de exames.
- Funções escritas pelo aluno em todo o lado; coordenadas separadas por `;`; vírgula decimal no que se mostra.
- Versões para PC, iPad e telemóvel. Enviar capturas de ecrã durante o trabalho. Uma só versão no fim.

## O que entrou na v5

- Fase A: painel do Laboratório com Controlos e Leituras à vista (Ajuda no «?»), «↺ Repor», atalhos de teclado, índice do Aprender só com o capítulo aberto, «Abrir no Laboratório» em cada passo, campo `ver` opcional nos passos (`'0'`, `'1'` ou `'ambas'`), folha de revisão por capítulos e compacta, formato da resposta nos exercícios (campo `formato` opcional), resumo e filtro dos exercícios, lista estreita com o modelo aberto, «Continuar onde ficaste», progresso nos cartões do início, tema no cabeçalho e guardado, exportar e importar o progresso, acessibilidade básica, cabeçalho preso em cima.
- Fase B: pontos notáveis (`CDI.criticos`, `CDI.notaveis1`), leitura do rato (`P.sonda`, `V.sonda3`), menu «Janela», números dos eixos sem se tocarem, «Guardar PNG» (`window.vistaPNG`), funções por ramos numa linha (`CDI.ramosNumaLinha`), notas das vistas nas etiquetas (`G.nota`).
- Fase C: limites escritos no próprio integral (modelo «Integrar: limites de um sólido», `M.topo`), o Desafio dos conjuntos compara também a fronteira (≤ ou <) em ℝ², procura global `Ctrl K` (`CDI.procurar`), barras com uma atualização por fotograma e superfícies mais grossas enquanto se arrasta (`CDI.aMexer`).

## O que falta (numeração da lista de 44 melhorias de 5/12/2026)

- **Próxima sessão:** laboratório livre (pontos 1, 2, 5, 6 e 7) e integrais (17, 18 e 19).
- **Janeiro (a cadeira começa em fevereiro):** conteúdo dos exercícios (30, 31 e 32), 41, 42 (precisa das notas do Francisco), 43 e 44.

## Como verificar

- `node testes/estrutura.js`, `node testes/expr.js`, `node testes/contas.js`
- Percorrer a app toda num browser sem ecrã (Playwright com Chrome): todos os modelos, passos do Aprender, exercícios (dicas, passos, solução, gerar, modelo) e aquecimento, sem erros na consola.
- Capturas a 1707 e 1440 de largura, tema claro e escuro.
