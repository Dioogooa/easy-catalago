# 09 · A montagem da vitrine

Na branch `feature/montagem-vitrine`, rode `pnpm dev` e abra [a página inicial](http://localhost:3000/). A cena entrou em `f52aebb`, revisão das gravações. O ajuste de texto ampliado entrou em `6cb0b58`.

1. Role de Como funciona até Recursos. Pare quando a camiseta e a bolsa estiverem chegando e volte um pouco. Observe principalmente **entre 55% e 92%** se dá para acompanhar cada peça até seu lugar, inclusive ao mudar de direção.
2. Avance além da vitrine e volte por baixo. A moldura já deve estar alinhada quando a bolsa começar a sair.
3. Durante a montagem, selecione Cacau. A vitrine termina o encaixe no mesmo gesto. Confira o tema, saia da cena por inteiro e volte. O movimento retorna com o tema escolhido.
4. Use o menu ou entre em [Recursos](http://localhost:3000/#recursos). O destino já vem montado. Percorra as opções pelo teclado. As escolhas afetam só o exemplo.

Os filmes em velocidade normal incluem pausa, inversão, troca antecipada de tema, retorno e redução de movimento. Os quadros indicam o progresso local da cena.

| Filme | Entrada | Aproximação | Repouso |
| --- | --- | --- | --- |
| [Celular 390 × 844](evidencias/montagem-celular.webm) | [16%](evidencias/montagem-390-16.jpg) | [68%](evidencias/montagem-390-68.jpg) | [100%](evidencias/montagem-390-100.jpg) |
| [Desktop 1440 × 900](evidencias/montagem-desktop.webm) | [16%](evidencias/montagem-1440-16.jpg) | [68%](evidencias/montagem-1440-68.jpg) | [100%](evidencias/montagem-1440-100.jpg) |

## Encaixe

O topo da grade percorre de 90% a 18% da altura disponível sob o cabeçalho. Até 1023 px, a referência passa a ser o topo da prévia na coluna única. A âncora de medição fica fora das transformações. O painel petróleo sobe 35% da própria altura até 54% do percurso. Moldura e nome da loja viajam juntos de 8% a 74%. A camiseta chega de 16% a 80% e a bolsa de 29% a 92%. Cada legenda aparece após o encaixe da foto.

O componente cliente controla o tempo das animações nativas com uma constante de suavização de 80 ms. O laço de quadros para ao atingir o destino. O `Shopfront` em modo estático fornece as próprias fotos, com recorte quadrado e uma instância de cada produto. Foco ou uso dos controles mantém o resultado montado até a saída completa.

O Chrome DevTools MCP registrou os valores abaixo após 890 ms de estabilização. Cada trio indica **deslocamento vertical da moldura / erro da camiseta / erro da bolsa**, em px CSS. O erro é a maior diferença absoluta entre a foto e o quadrado da célula, considerando esquerda, topo, largura e altura.

| Progresso | 390 × 844 | 1440 × 900 |
| --- | --- | --- |
| 16% | 88,27 / 59,93 / 52,27 | 172,80 / 168,05 / 93,25 |
| 29% | 70,11 / 55,21 / 54,16 | 137,20 / 154,02 / 93,81 |
| 55% | 18,53 / 22,43 / 37,16 | 36,00 / 61,74 / 62,32 |
| 74% | 0 / 1,85 / 12,09 | 0 / 4,91 / 20,39 |
| 80% | 0 / 0 / 5,78 | 0 / 0 / 9,73 |
| 92% e 100% | 0 / 0 / 0 | 0 / 0 / 0 |

A volta a 55% e 16% reproduziu as mesmas medidas. De 74% até o fim, o título ficou a 77,80 px do topo da moldura no celular e 82,11 px no desktop. Ao interromper com Cacau, o erro das duas fotos caiu a zero no mesmo evento.

## Verificação

- A árvore de acessibilidade mostrou o título da seção, a região “Prévia da vitrine”, o título “Ateliê Aurora” e duas imagens. A simulação não oferece ações de compra.
- Em 17 tamanhos entre 320 e 1920 px, a entrada por fragmento manteve as fotos alinhadas antes e depois de ampliar a largura em 36 px e voltar. Em 390 px com movimento reduzido ou JavaScript desativado, as fotos mediram 154 × 154 px, com zero animações.
- Em 320 px com fonte raiz a 200% e cores forçadas, os produtos empilham para manter os preços inteiros. A FAQ ainda excede essa largura em 5 px, como na [08](landing-publicacao.md).
- Axe-core 4.14 sem violações na cena em 390 e 1440 px. O teste automático de contraste ficou inconclusivo. Pelas cores computadas, os contrastes com o petróleo são 5,67:1 para coral, 9,16:1 para creme e 8,72:1 para papel.
- Lint, TypeScript, build e 16 testes unitários e de integração com PostgreSQL 17 isolado passaram.
- Os 52 casos da landing passaram na rodada final com um worker em Chromium e Mobile Chrome. Os seis casos de loja e métricas passaram, incluindo a repetição isolada do cadastro com Mailpit. Em rodadas anteriores, o cadastro excedeu o tempo de espera e o foco em “Ver exemplo” falhou uma vez no celular. O servidor registrou avisos de autenticação.

## Custo da composição

Chrome DevTools MCP, Chrome 159 headless, perfil isolado, DPR 1, produção local e rede livre. O trace incluiu recarga e inversões. As tarefas acima de 50 ms começaram nos primeiros 400 ms da recarga, três no celular e duas no desktop. CLS zero nos dois traces. A tabela considera a página inteira a partir de 1,4 s, com contagem e maior duração de cada evento. Os traces brutos ficaram locais.

| Perfil | Paint | Layerize | Layout |
| --- | --- | --- | --- |
| 390 × 844 com toque e CPU 4× mais lenta | 26 / 9,49 ms | 629 / 17,66 ms | 5 / 3,34 ms |
| 1440 × 900 nativo | 17 / 1,20 ms | 589 / 6,96 ms | 3 / 0,32 ms |

Em outra rodada, usei o [roteiro de carga](medir-landing.mjs) em produção local, com cinco cargas frias e uma quente por perfil. O celular usou CPU 4× mais lenta, download de 1,6 Mbps, upload de 750 kbps e latência de 150 ms. Desktop com CPU e rede nativas.

| Perfil | LCP frio mediano / pior | LCP quente | Recursos frios medianos | CLS máximo |
| --- | --- | --- | --- | --- |
| 390 × 844 | 844 / 1152 ms | 368 ms | 348,3 kB | 0,001 |
| 1440 × 900 | 132 / 1660 ms | 60 ms | 466,7 kB | 0 |

A transferência cresceu cerca de 1,2 kB nos dois perfis em relação à 08. O pior LCP desktop foi na primeira carga, acima dos 612 ms da rodada anterior. As outras quatro amostras ficaram entre 112 e 136 ms. As medições de laboratório não estimam o desempenho em aparelhos reais.

Ficam pendentes a avaliação com lojistas, a conferência em aparelho físico e com leitor de tela e a confirmação dos direitos das fotos da camiseta e da bolsa.
