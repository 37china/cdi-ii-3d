# Estado da app (7 de dezembro de 2026)

Versão no ar: **v5**, em https://37china.github.io/cdi-ii-3d/ (ramo `main`). A v2 continua em `/antiga/`.

## Regras do Francisco (não mudar sem perguntar)

- Ensinar **a partir das definições**: cada matéria começa nas definições das notas dele e avança para teoremas, exemplos e contraexemplos. As notas da Mariana e do Barbas são só apoio.
- As 11 matérias seguem as linhas do programa, pela ordem. Exceção pedida pelo Francisco (7/12/2026): a mudança de variáveis saiu dos integrais para uma matéria própria, «7′ Mudança de variáveis» (`js/materias/07b-variaveis.js`, id `variaveis`, `ordem: 7.5`, `num: '7′'`), logo a seguir aos integrais. «Superfícies em ℝ³» é Extra; «Conjuntos», «Laboratório livre» e o «Teste-relâmpago» estão em Ferramentas.
- Se houver erros nas notas, corrigem-se na app sem dizer na app que havia um erro.
- Exercícios originais, nunca enunciados de exames.
- Funções escritas pelo aluno em todo o lado; coordenadas separadas por `;`; vírgula decimal no que se mostra.
- Versões para PC, iPad e telemóvel. Enviar capturas de ecrã durante o trabalho. Uma só versão no fim.

## O que entrou na v5

- Fase A: painel do Laboratório com Controlos e Leituras à vista (Ajuda no «?»), «↺ Repor», atalhos de teclado, índice do Aprender só com o capítulo aberto, «Abrir no Laboratório» em cada passo, campo `ver` opcional nos passos (`'0'`, `'1'` ou `'ambas'`), folha de revisão por capítulos e compacta, formato da resposta nos exercícios (campo `formato` opcional), resumo e filtro dos exercícios, lista estreita com o modelo aberto, «Continuar onde ficaste», progresso nos cartões do início, tema no cabeçalho e guardado, exportar e importar o progresso, acessibilidade básica, cabeçalho preso em cima.
- Fase B: pontos notáveis (`CDI.criticos`, `CDI.notaveis1`), leitura do rato (`P.sonda`, `V.sonda3`), menu «Janela», números dos eixos sem se tocarem, «Guardar PNG» (`window.vistaPNG`), funções por ramos numa linha (`CDI.ramosNumaLinha`), notas das vistas nas etiquetas (`G.nota`).
- Fase C: limites escritos no próprio integral (modelo «Integrar: limites de um sólido», `M.topo`), o Desafio dos conjuntos compara também a fronteira (≤ ou <) em ℝ², procura global `Ctrl K` (`CDI.procurar`), barras com uma atualização por fotograma e superfícies mais grossas enquanto se arrasta (`CDI.aMexer`).

- Laboratório livre (7/12/2026): ferramenta à parte (`js/modelos/16-livre.js`, `js/materias/00-livre.js`). Lista de objetos escritos como no caderno (a app descobre se é função de x, função de x e y, conjunto, curva, ponto ou campo), todos nas mesmas vistas 2D e 3D com a mesma escala; «Calcular ▾» por objeto; tabelas de valores; valores exatos ao lado do decimal (`CDI.exato`, `CDI.numEx`, `CDI.vecEx`); cónicas e quádricas (`CDI.quadrica`).

## A lista das 44 melhorias (5/12/2026) e o que já está feito

Laboratório
1. ✓ Laboratório livre: vários objetos no mesmo desenho 2D/3D (função, conjunto, curva, ponto, campo), cada um com cor, mostrar/esconder e menu.
2. ✓ Menu «Calcular» sobre o objeto: gradiente, derivada direcional, plano tangente, Taylor, pontos críticos, comprimento, trabalho, áreas e volumes.
3. ✓ Pontos de interesse automáticos, com o cursor a parar neles.
4. ✓ Painel da direita com Controlos e Leituras à vista; Ajuda no «?».
5. ✓ Tabela de valores ao longo de um caminho (t → 0), com coluna da derivada no 1D, e numa grelha à volta de $P$ (3×3, 5×5 ou 7×7 pontos, passo à escolha; os pontos aparecem na vista 2D, com o maior e o menor valor da grelha).
6. ✓ Valores exatos nas leituras (π/2 ≈ 1,5708), só quando não há dúvida (laboratório livre e «Desenha a tua função»).
7. ✓ Detalhes de cónicas e quádricas: tipo, centro, semi-eixos e eixos.
8. ✓ Menu «Janela».
9. ✓ Funções por ramos numa linha; o editor de ramos só abre se pedido.
10. ✓ Repor.
11. ✓ Atalhos de teclado.
12. ✓ Etiquetas que não tapam os rótulos.
13. ✓ Números dos eixos sem se tocarem.
14. ✓ Leitura do rato em 2D e 3D.
15. ✓ Guardar PNG.

Conjuntos e integrais
16. ✓ Limites escritos no próprio ∫.
17. ✓ Sombra e cortes com mais resolução (160 e 220 pontos por lado) e a fronteira desenhada, a cheio para o teu sólido e tracejada para a referência.
18. ✓ As 6 ordens de integração em cartesianas, cilíndricas e esféricas (estado `ordem`: «abc» = a de fora, b no meio, c dentro, na ordem canónica x,y,z / θ,ρ,z / θ,φ,r). Em cilíndricas `r` vale como ρ e em esféricas `ρ` vale como r.
19. ✓ Biblioteca com 15 sólidos e os limites guardados em cada sistema onde são simples (null onde não são).
20. ✓ Desafio distingue ≤ de < na fronteira (só em ℝ²).

Aprender
21. ✓ Índice lateral só com o capítulo aberto.
22. ✓ «Todos os passos» escondido no PC.
23. ✓ «Abrir no Laboratório» em cada passo.
24. ✓ A vista certa em cada passo: com largura, as duas lado a lado; sem largura, o passo escolhe a vista que o texto usa (3D para gráficos, superfícies e sólidos; 2D para níveis, regiões e caminhos). O campo `ver` num passo sobrepõe-se à escolha automática.
25. ✓ Setas do teclado.
26. ✓ Folha de revisão por capítulos e compacta.

Exercícios
27. ✓ Formato da resposta indicado (automático; campo `formato` opcional).
28. ✓ Lista encolhe para números com o modelo aberto.
29. ✓ Progresso no topo e filtro «só os que errei».
30. ✓ Respostas que são equações, funções ou retas (`tipoResp`: `eq`, `fn`, `fnc`, `reta`), verificadas em pontos ao acaso (`CDI.confereExpr`, teste em `testes/respostas.js`). Já usadas em 6 exercícios: planos tangentes, reta tangente, Taylor e potenciais.
31. ✓ 8 exercícios em cada uma das 14 matérias com exercícios (112), todos com «Gerar outro»; 102 têm resposta que a app corrige (os outros são demonstrações e classificações). Cada gerador devolve os parâmetros em `_p`, e `testes/geradores.js` refaz a resposta por contas numéricas independentes (quadratura, diferenças finitas, limites com k grande, amostragem). `testes/tex.js` compõe no KaTeX todas as fórmulas de muitas versões geradas. O Teste-relâmpago só tira exercícios com resposta.
32. ✓ Teste-relâmpago (`#/teste`): matérias à escolha, 5/8/12 perguntas, 10/20/30/60 min ou sem tempo, com ou sem escolha múltipla; corrige no fim e mostra as resoluções; histórico neste dispositivo.

Início e geral
33. ✓ Continuar onde ficaste e progresso nos cartões.
34. ✓ Tema no cabeçalho.
35. ✓ Cores do menu consistentes.
36. ✓ Cabeçalho e separadores fixos.
37. ✓ Procura global (Ctrl K).
38. ✓ Exportar e importar o progresso.
39. ✓ Cálculos pesados sem travar: as superfícies de conjuntos em ℝ³ calculam-se num Worker (`js/calc-worker.js`, `CDI.calc`), com uma versão grossa enquanto se espera; a última pedida ganha. Aberta como ficheiro no disco, a app faz a conta na página. Também uma atualização por fotograma nas barras.
40. ✓ Acessibilidade básica.

Conteúdo
41. ◐ Revisão das soluções: a página «Soluções para rever» (`#/solucoes`) junta todos os exercícios, a resposta aceite, os passos e a solução, para imprimir; cada exercício tem «Há um erro? Copiar a referência». A revisão em si tem de ser feita por uma pessoa.
42. ✓ Páginas confirmadas nas notas (PDF de 53 páginas): inversa passou a pp. 28–33 (a p. 27 ainda é a classificação de pontos críticos), Green a pp. 50–53 (começa a meio da p. 50); juntei TFC p. 52 e campos gradientes pp. 50 e 52. Curvas e integrais de linha e o valor intermédio não aparecem nas notas.

Telemóvel e iPad
43. ✓ No telemóvel e no iPad (até 900 px), o painel do Laboratório é uma gaveta que sobe de baixo (toque ou deslizar na pega).
44. ✓ Com o teclado aberto (ecrã tátil e uma caixa de texto ativa), o desenho encolhe, deixa de estar preso e o cabeçalho esconde-se.

Falta só a revisão das soluções por uma pessoa (41). Os exercícios novos são originais (nenhum é enunciado de teste ou exame); os testes de 22-23 a 24-25 só serviram para acertar o estilo e a dificuldade.

Como se escreve um exercício com gerador (desde o ponto 31): no topo da matéria, `const G = { nome(p) { p = p || {…ao acaso…}; …; return { titulo, tipo, enunciado, dicas, passos, solucao, resposta, _p: p } } }` e `const X = (k, p) => Object.assign({ gerar: k }, G[k](p))`; na lista, `X('nome', {…parâmetros fixos…})` dá o exercício base, e `geradores: G` (ou `Object.assign(G, {…})`) dá o «Gerar outro». Para cada gerador novo, junta uma conferência em `testes/geradores.js`.

## Depois dos 44 pontos (8/12/2026)

- Ferramentas divididas em dois grupos, no menu e no início: **Explorar** (Laboratório livre, Conjuntos, Todos os modelos — antes «Laboratório (todos os modelos)») e **Treinar** (Teste-relâmpago, Todas as soluções). Internamente as matérias continuam com `grupo: 'Ferramentas'`; a ordem e os textos estão em `FERR_EXPLORAR` e `FERR_TXT` (`js/app.js`).
- Separadores com um só desenho: os modos da matéria (Laboratório · Aprender · Exercícios) ficam numa linha própria por baixo do título, com ícone e quantos há; Exercícios · Aquecimento e Vista 2D · 3D · Ambas usam o mesmo grupo de botões. Com um só modo ou um só modelo, não aparecem separadores nem a escolha do modelo. O item aberto no menu lateral tem uma barra de cor.
- Barras com escala logarítmica (`log: true` em `M.barra`). A soma de Riemann do modelo «Volume debaixo de f» vai até $n=500$; acima de 100 o desenho mostra $100\times100$ prismas e a soma usa o $n$ escolhido, com a diferença para o volume.
- O envio da resolução em foto para correção ficou de fora, a pedido do Francisco.
- Laboratório livre: o início do painel mostra «Novo objeto» e a grelha de exemplos «O que posso escrever?»; a superfície de $z=f(x;y)$ é cortada com planos (sem dentes nas bordas); os rótulos compridos das barras já não se sobrepõem; uma conta que falha mostra a mensagem em vez de partir o desenho.

## Revisão geral de erros (8/12/2026)

- Funções com valores enormes (por exemplo $x^{1000}$, $e^{e^{e^x}}$) já não deixam a app presa: a grelha e os números dos eixos (2D e 3D) escolhem um passo redondo (1, 2, 2,5 ou 5 × 10ᵏ) para qualquer escala e têm um limite de linhas; a janela do desenho nunca fica com infinitos nem achatada (`limparJanela` em `js/plano.js`).
- Desenho 3D: pontos, rótulos, setas, caixas, prismas, curvas, segmentos, polígonos e superfícies ignoram coordenadas infinitas ou enormes (acima de $10^6$), que em Float32 estragavam a cena (avisos «computed radius is NaN» do three.js).
- Caminhos $g(t)$ sem dimensão fixa (integrais de linha) só aceitam 2 ou 3 componentes; com uma só componente a app partia.
- Números: infinitos aparecem como ∞ e os enormes como 1,2×10¹⁵ (`CM.fmtC` e `TX.n`), em vez de «Infinity» e «1e+15»; no Laboratório livre, retas tangentes e polinómios de Taylor com coeficientes infinitos mostram «—».
- Laboratório livre: as variáveis declaradas contam — `f(x,y) = x^2` é uma função de $x$ e $y$ (superfície que não depende de $y$), não o gráfico $y=x^2$; `g(x) = x*y` dá uma mensagem a pedir `g(x,y)`.
- Leituras: listas compridas de zeros partem a linha em vez de saírem do cartão. No exercício gerado do tetraedro em esféricas, o integral comprido passou para uma linha própria (saía do cartão no telemóvel).
- Exercícios: a caixa de resposta aparece sempre que há resposta (também se fosse o número 0); com o modelo aberto ao lado, mudar de tema volta a montá-lo com as cores novas.
- Progresso: o ficheiro exportado diz `versao: 6`; um ficheiro de antes da mudança de variáveis (sem «variaveis» e com passos dos integrais que já não existem) é migrado ao importar, como o progresso guardado.
- Telemóvel: Todos os modelos, Todas as soluções, Teste-relâmpago e Folha de revisão têm margem dos lados (o texto encostava à borda).
- Teste-relâmpago: tempos de 15, 20, 30, 45, 60, 90 e 120 min, ou sem tempo (um tempo guardado que já não existe volta aos 20 min).
- Ctrl K com a procura aberta fecha-a e devolve o foco a onde estava.
- Verificação (scripts Playwright fora do repositório): a auditoria de layout ignora o que está dentro de um `<details>` fechado; teste com entradas extremas em todas as caixas de função de todos os modelos (sem a página presa, sem erros na consola, sem «NaN»/«Infinity» no texto) e no Laboratório livre.

## Como verificar

- `node testes/estrutura.js` (agora exige 8 exercícios por matéria, todos com gerador), `node testes/expr.js`, `node testes/contas.js`, `node testes/respostas.js`, `node testes/geradores.js` (respostas geradas certas; `SO=green` só uma matéria, `TEMPO=1` mostra os tempos) e `node testes/tex.js` (fórmulas)
- Percorrer a app toda num browser sem ecrã (Playwright com Chrome): todos os modelos, passos do Aprender, exercícios (dicas, passos, solução, gerar, modelo) e aquecimento, sem erros na consola.
- Capturas a 1707 e 1440 de largura, tema claro e escuro.

## Função implícita com qualquer variável dependente (12/12/2026)

Os testes pedem muitas vezes derivadas como $\frac{dx}{dz}$: $x$ e $y$ como funções de $z$ (2.º teste de 2024/25), $(y;z)$ como funções de $x$ (exame de 2022/23), $(y;u)$ de $(x;v)$ (2.º teste de 2022/23), e o polinómio de Taylor de uma função implícita. A app só ensinava $y=g(x)$ e $z=g(x;y)$ e tinha um exercício com $(y;z)$ de $x$.

- Modelo novo «Quem é função de quem (ℝ³)» (`inversa.quem`): uma ou duas equações em $x$, $y$, $z$; escolhe-se a dependente (uma equação) ou a independente (duas); mostra a matriz $D_{\text{dep}}F$ e o determinante, as derivadas $-\big(D_{\text{dep}}F\big)^{-1}D_{\text{ind}}F$, a função implícita local a verde, a reta ou plano tangente, o conjunto todo, os polinómios de Taylor de ordem 2 (duas equações) e, em cada ponto, que escolhas de variáveis o teorema garante. A barra «mexer em …» move a independente e a função implícita segue (até o determinante se anular).
- Aprender, «Função implícita», 4 passos novos: Quem é função de quem (regra $\frac{\partial(\text{dependente})}{\partial(\text{independente})}=-\frac{F_{\text{independente}}}{F_{\text{dependente}}}$), Duas equações: $x$ e $y$ como funções de $z$ (exemplo resolvido), Segunda derivada e polinómio de Taylor, Escolher a independente certa (contraexemplo na circunferência).
- Exercícios novos (com gerador e conferência numérica): «Uma equação, qualquer variável dependente» e «Duas equações: funções de uma só variável e Taylor» (as variáveis trocam de papel em cada versão gerada). A regra da estrutura passa a «pelo menos 8 exercícios por matéria».
- Aquecimento: 3 perguntas novas sobre quem depende de quem.
- A resposta do exercício gerado da reta tangente vem simplificada (−1/2 em vez de −2/4).

## Rato como no SolidWorks (12/12/2026)

- 3D: carregar na roda e arrastar roda o modelo; Ctrl + roda carregada desloca; Shift + roda carregada aproxima e afasta. O botão esquerdo continua a rodar e o direito a deslocar; Ctrl + rodar a roda faz zoom (sem Ctrl, a roda continua a fazer scroll à página).
- 2D: a roda carregada (como qualquer botão) arrasta o plano; só o botão esquerdo apanha pontos e marca cliques; o botão direito já não abre o menu do browser.
- Carregar na roda já não liga o deslocamento automático do browser (Windows).
- A lista de atalhos (`?`) passou a «Atalhos de teclado e rato», com os gestos do rato no 3D.

## Conjuntos por ramos e teclas de símbolos (12/12/2026)

- «Desenha o teu conjunto»: o botão «+ conjunto (∪)» ao lado da caixa abre linhas, uma por conjunto, como as funções por ramos da NumWorks. O conjunto desenhado é a união das linhas. Cada linha tem a sua cor no 2D, no 3D, na reta real e na legenda, e um × para a tirar; «Voltar a um só conjunto» junta tudo de novo. Os erros dizem em que linha estão («Conjunto 2: …»).
- Exemplos novos feitos por peças: casinha (quadrado com telhado), gelado (triângulo com meio disco em cima) e intervalos na reta real.
- Barra de teclas por baixo das caixas de conjuntos (desenhar, topologia, operações, desafio): ≤ ≥ < > ≠ ∈ ou não [ ] × √ ² π θ ρ φ. A tecla escreve onde está o cursor da última caixa usada; √ abre `sqrt()` com o cursor lá dentro.
- Aberto, fechado e compacto deixaram de enganar-se nas uniões e nos cantos: um bocado de fronteira só conta para o átomo de que o conjunto depende nesse ponto (no plano e no espaço). Exemplos: semidisco fechado ∪ retângulo semiaberto que o completa → fechado; semibola ∪ cilindro com $z<0$ → fechado.
- Na reta real, aberto e fechado passaram a decidir-se pelos extremos dos intervalos e pelos pontos isolados, em vez de ficarem sem resposta numérica.
- Lista de verificação: testes de node todos certos; auditoria das 21 rotas de Conjuntos a 1366, 820 e 390 sem problemas; fuzz nas caixas de Conjuntos e nas linhas por peças (vazias, a meio, misturas de dimensão, números enormes) sem erros nem «NaN» no ecrã.

## Laboratório livre como caderno e fim de «Todos os modelos» (12/12/2026)

- «Todos os modelos» saiu do menu, do início e da procura (Ctrl K). Uma ligação antiga para `#/laboratorio` vai para o início. A procura continua a encontrar cada modelo pelo nome.
- O Laboratório livre passou a ser um caderno, ao estilo do Desmos:
  - PC: a lista de objetos à esquerda (coluna com rolar próprio) e o desenho a ocupar o resto do ecrã, com «Vista 2D», «Vista 3D» e «Ambas» (uma por cima da outra; lado a lado quando o desenho tem 1000 px ou mais). A página cabe no ecrã sem rolar.
  - Telemóvel e iPad: o desenho preso em cima e a lista por baixo, sem gaveta; ao escrever, o desenho encolhe e as teclas dos símbolos ficam por cima do teclado.
- Cada linha mostra a fórmula tal como a app a leu (KaTeX) e o tipo («função de x e y», «curva em ℝ²»…). A linha aberta mostra a caixa de texto, a fórmula lida por baixo e os botões das contas que fazem sentido para esse objeto; as outras linhas mostram só a fórmula (tocar abre). Enter cria uma linha nova, ↑ e ↓ mudam de linha.
- A conta escolhida aparece por baixo da sua linha, num cartão dourado (a mesma cor do desenho da conta), com os parâmetros e o resultado. No PC o resultado já não se repete por cima do desenho; no telemóvel aparece em baixo no desenho, sem tapar os botões.
- «+ Novo objeto» e «Exemplos ▾» (menu que abre para cima quando não há espaço); a grelha fixa «O que posso escrever?» saiu e o texto foi para a ajuda (?).
- Teclas ≤ ≥ ≠ ∈ √ ² π θ ρ φ presas ao fundo da lista. A barra de teclas passou a ser uma função partilhada (`CDI.barraTeclas`), usada também em Conjuntos.
- Janela ±L e corte z = c passaram para o rodapé do desenho; o corte só aparece quando há conjuntos ou campos em ℝ³.
- «Cónica ou quádrica» só aparece para conjuntos dados por uma só condição (com várias, a conta não se faz).
- Modo Apresentar: lista estreita e desenho largo.
- Verificação: testes de node certos; auditoria do Laboratório livre a 1440, 1366, 1024, 820 e 390 (e 1440 escuro) sem problemas; auditoria de todas as rotas a 1366 sem problemas; passeio pela app toda (2072 ecrãs) sem problemas; todas as contas do Laboratório livre sobre objetos normais e extremos sem erros.

## Colar conjuntos dos enunciados e parâmetros (15/12/2026)

- **Colar** (`CJ.colar`, em `js/conjuntos.js`): o que se cola numa caixa de fórmulas (todas as caixas `M.funcao` e as linhas do Laboratório livre) passa para a escrita da app quando vem de um PDF ou de LaTeX:
  - `R3` → ℝ³ (só depois de ∈; noutros sítios `R2` é R²), `x2`, `y 2`, `(x − 1)2` → expoentes, `−` → `-`, `6=` e `̸=` → ≠;
  - a raiz sem parênteses (`√a2 − x2 − y2` ou o `p` que os PDFs do LaTeX deixam) apanha até ao fim desse lado;
  - `x, y ≥ 0` → `x ≥ 0, y ≥ 0`; `cos2 t` → `cos(t)^2`; `‖(x, y)‖` → raiz da soma dos quadrados; `x ∈ [0, 1]` → `[0; 1]`;
  - `S = {(x, y, z) ∈ R3 : …} (a > 0)` fica `S = {(x;y;z) ∈ ℝ³ : …} (a > 0)`; `{(cos2 t, …) ∈ R3 : 0 ≤ t ≤ π}` vira curva `(cos(t)^2; …), 0 ≤ t ≤ π`;
  - LaTeX: `\{ \}`, `\in`, `\mathbb{R}^3`, `\sqrt{}`, `\frac{}{}`, `\leq`, `\geq`, `\neq`, letras gregas.
  - Testado com os 13 conjuntos dos 17 enunciados do NEEGI: 11 passam bem; as duas descrições paramétricas com dois parâmetros ficam como estão; um com frações perdidas na cópia dá a mensagem «as frações às vezes perdem-se».
- **Dimensão declarada:** `{(x;y;z) ∈ ℝ³ : x^2+y^2 ≤ 1}` é um cilindro em ℝ³ (antes, por só usar x e y, era um disco).
- **Parâmetros:** letras que não são variáveis (`a`, `b`, `R`, …) passam a ser parâmetros (`EX.PAR`, `EX.comPar`, `EX.livres`; nós `num` com `nome` ficam com a letra no TeX). As condições depois da chaveta, `(a > 0)`, `(0 < a < b)`, dão os limites e os valores iniciais (1, ou 1, 2, … quando há a < b).
  - Conjuntos: uma barra por parâmetro por baixo da caixa (em `M.S.parA`, `parB`); ao mexer, a janela fica parada para se ver o conjunto crescer. O desafio continua a recusar letras desconhecidas (`semPar`).
  - Laboratório livre: uma linha `a = 1` é um parâmetro com barra; colar um conjunto com `(a > 0)` cria a barra; uma linha que usa uma letra sem barra mostra «+ barra para a».
  - O Worker recebe os valores dos parâmetros (`CDI.calc.superficies(…, par)`).
- **Gráficos sem dentes:** um átomo da forma `z = g(x, y)` (ou `≤`, `x = g(y, z)`, …) é desenhado como gráfico numa grelha do plano, com a orla do domínio encontrada por bissecção, em vez dos tetraedros em marcha. A semiesfera `z = √(a² − x² − y²)` fica lisa até ao equador. Nos outros átomos, os cantos fora do domínio de F deslizam até à borda.

## Mudança de variáveis reescrita para quem começa do zero (15/12/2026)

- O Aprender de 7′ passou de 6 para 17 passos, em seis capítulos: Porquê mudar · Integrar em polares · A regra geral · Cilíndricas · Esféricas · Escolher e não errar.
- Ordem: primeiro o problema (limites com raízes no disco), depois o que são $r$ e $\theta$ e como se traduz cada região, depois **de onde vem o $r$** (lados $\Delta r$ e $r\,\Delta\theta$ da célula, com a confirmação $\pi R^2$ e o erro $2\pi R$ sem ele). Só depois vem o jacobiano em geral (polares e elipse) e o teorema, lido como receita.
- Novos: receita em quatro passos com $e^{-(x^2+y^2)}$; regiões que não são discos (coroa, meio disco, setor, círculo fora da origem com $r\le2\cos\theta$ ou translação); **mudanças lineares** ($u=x+y$, $v=x-y$, jacobiano inverso); sólidos em cilíndricas pela «sombra e altura»; exemplo com «seja $a>0$»; esféricas com $\varphi$ medido a partir do eixo dos $z$, o fator $r^2\operatorname{sen}\varphi$ pelos três lados da célula, o que fica simples em esféricas (cones $z=k\sqrt{x^2+y^2}$ → $\operatorname{tg}\varphi=1/k$); como escolher as coordenadas; os erros que custam pontos.
- Cada passo tem «Experimenta» a dizer o que fazer no modelo.
- Modelo «Polares e o fator r»: nova região **Paralelogramo** (mudança linear, eixos $u$, $v$, $|\det|=\frac12$); as janelas passam a acompanhar a região quando ela vem de um passo ou de um link.
- Modelo «Células cilíndricas e esféricas»: as vistas chamam-se «Domínio» e «Imagem (x; y; z)».
- Colar numa caixa de condições que não é de conjuntos (ex.: «Sólido de referência») dá só as condições, ligadas por «e».
