# CDI II IST

App de Cálculo Diferencial e Integral II (IST) que parte das definições: em cada matéria, definição → teoremas e proposições (com as hipóteses) → exemplos → contraexemplos → exercícios. Ao lado há sempre um modelo 2D/3D onde escreves as tuas próprias funções.

**App:** https://37china.github.io/cdi-ii-3d/ · versão anterior: https://37china.github.io/cdi-ii-3d/antiga/

## Matérias (uma por linha do programa)

| # | Linha do programa | Modelos |
|---|---|---|
| 1 | Noções básicas topológicas em ℝⁿ, sucessões | bolas e pontos em ℝ², bolas em ℝ³, sucessões e fecho |
| 2 | Campos escalares e vetoriais. Limite e continuidade. Diferenciabilidade e gradiente | desenha a tua função (ℝ, ℝ², ℝ³), campo vetorial, limites por caminhos, plano tangente e o(h), derivada direcional, Jacobiana, regra da cadeia, gradiente e níveis, plano tangente a superfícies de nível |
| 3 | Teorema de valor intermédio | valor intermédio num caminho (com domínio e funções descontínuas) |
| 4 | Funções Cᵏ, lema de Schwarz. Extremos e pontos de sela | derivadas de 2.ª ordem, pontos críticos |
| 5 | Weierstrass, Taylor, Hessiana, multiplicadores de Lagrange | extremos num compacto, polinómio de Taylor, Hessiana, Lagrange em ℝ² e ℝ³ |
| 6 | Inversa e implícita | inversa em ℝ e em ℝ², função implícita |
| 7 | Integrais múltiplos e aplicações | volume e somas de Riemann, cortes e ordens, integrais triplos, sólido pelos limites (o aluno propõe, a app verifica, nas 6 ordens e nos três sistemas) |
| 7′ | Mudança de variáveis (parte da linha 7, numa matéria à parte) | polares, células e jacobiano, mudar de coordenadas passo a passo, cilíndricas, esféricas, os sólidos das aulas |
| 8 | Curvas, caminhos e integrais de linha | vetor tangente, comprimento e ∫f ds (massa, centro de massa, inércia), trabalho ∫F·dr |
| 9 | TFC para integrais de linha | trabalho com potencial proposto pelo aluno, potencial e caminhos |
| 10 | Green | teorema de Green (fluido e roda de pás), área com Green |
| 11 | Campos vetoriais gradientes de campos escalares | campos fechados, potencial, vórtice |
| + | Superfícies em ℝ³ (extra) | esfera parametrizada, gráfico, área |

Em **Explorar** há o **Laboratório livre** e **Conjuntos**. Podes colar conjuntos copiados dos enunciados (PDF ou LaTeX), como `S = {(x, y, z) ∈ R3 : z = √(a² − x² − y²)} (a > 0)`: a app converte a escrita e cria uma barra para cada parâmetro. Em Conjuntos escreves um conjunto de ℝ, ℝ² ou ℝ³ como no caderno e a app desenha-o (fronteira incluída a cheio, não incluída a tracejado, uma cor por condição), com cortes, sombra no plano xy, interior, fronteira e fecho, união, interseção e complementar, limites de integração verificados (a app só mostra os dela depois de tentares) e desafios.

## Ferramentas

- **Laboratório livre:** um caderno com a lista de objetos à esquerda e o desenho a ocupar o resto (no telemóvel, o desenho em cima e a lista por baixo). Escreves vários objetos como no caderno (funções, conjuntos, curvas, pontos, campos), cada linha mostra a fórmula tal como foi lida e a app desenha-os juntos em 2D e 3D; os botões por baixo da linha aberta dão o gradiente, a derivada direcional, o plano tangente, Taylor, pontos críticos, tabelas de valores, integrais, comprimento, trabalho, áreas, volumes e o tipo de cónica ou quádrica, com a forma exata quando não há dúvida.
- **Conjuntos:** escrever, ver, classificar, operar e integrar conjuntos em ℝ, ℝ² e ℝ³.
- **Teste-relâmpago** (em Treinar): perguntas de várias matérias, muitas geradas na hora, com 10, 20, 30 ou 60 min; a app corrige no fim e mostra as resoluções.
- **Todas as soluções** (em Treinar): todos os exercícios, respostas e resoluções numa página que se imprime, para um professor ou colega rever.

## Três modos

- **Laboratório:** catálogo de modelos da matéria, a função escrita numa barra por cima do desenho, vistas 2D, 3D ou as duas, as leituras principais em etiquetas sobre o desenho e um painel com os Controlos e as Leituras à vista (a Ajuda está no «?», «↺ Repor» volta ao início). Nos desenhos: pontos notáveis (pontos críticos classificados, zeros, extremos), leitura do rato em 2D e 3D, menu «Janela» (automática ou fixa, com ou sem a mesma escala) e «Guardar PNG».
- **Aprender:** os passos da matéria por capítulos, partindo das definições, com o modelo ao lado e «Abrir no Laboratório» para continuar a mexer. O índice está no menu lateral (só o capítulo aberto), com os passos já vistos marcados. Os teoremas centrais têm um esboço da demonstração. A «Folha de revisão» junta as definições e os teoremas numa página que se imprime, por capítulos e numa versão compacta.
- **Exercícios:** 8 exercícios originais por matéria, do tipo dos testes, todos com «Gerar outro», um de cada vez, com caixa de resposta (a app verifica), dicas uma a uma, resolução passo a passo ou só a solução, o modelo ao lado do enunciado, «Gerar outro» (com volta atrás) e «Resolvi / Errei / A rever», com o resumo do progresso e o filtro «só os que errei». A caixa de resposta diz como escrever (pontos `(x;y)`, vários valores separados por `;`) e aceita também equações, funções e retas em qualquer forma equivalente. O aquecimento de escolha múltipla está à parte.

Em todos os modelos podes escrever as funções como no caderno: `2x`, `xy`, `x^2` ou `x²`, `sen`/`sin`, `√` ou `sqrt`, `|x|`, `pi`, `e`, decimais com vírgula ou ponto, coordenadas separadas por `;`, funções por ramos (também numa linha: `x^2 se x>0; -x senão`) e condições com `≤`, `≥`, `≠`, `e`, `ou`, `não`.

O endereço guarda a matéria, o passo e as funções que escreveste: «Partilhar» copia-o. A app não tem contas nem servidor; guarda só neste dispositivo os passos já vistos, o estado dos exercícios, onde ficaste e o tema; o progresso exporta-se e importa-se num ficheiro. O tema claro e o escuro aplicam-se também aos desenhos.

Teclado: `Ctrl K` procura em toda a app, `/` escreve a função, `1` `2` `3` mudam de modo, `←` `→` passo ou exercício, `Esc` fecha, `?` mostra os atalhos.

## Estrutura

- `index.html`, `css/app.css`, `sw.js` (funciona sem internet depois da primeira visita)
- `js/expr.js`: leitor de expressões (texto → função e TeX, conversão de coordenadas)
- `js/conjuntos.js`: conjuntos escritos pelo aluno (notação, pertença, fronteira, superfícies em ℝ³, topologia numérica)
- `js/math.js`, `js/tex.js`, `js/vista3d.js`, `js/plano.js`, `js/app.js`, `js/livre.js`
- `js/modelos/`: os modelos interativos
- `js/materias/`: uma matéria por linha do programa (Aprender, aquecimento, exercícios e geradores)
- `testes/`: `node testes/contas.js`, `node testes/expr.js`, `node testes/estrutura.js`, `node testes/respostas.js`, `node testes/geradores.js` (as respostas dos exercícios gerados, conferidas com contas numéricas) e `node testes/tex.js` (todas as fórmulas dos exercícios compõem no KaTeX)
- `antiga/`: a versão anterior
- `docs/ESTADO.md`: em que ponto está a app e o que falta fazer

Bibliotecas: three.js e KaTeX (em `vendor/`); tipos de letra Newsreader e IBM Plex (OFL), guardados localmente.
