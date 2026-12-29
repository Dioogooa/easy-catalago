# 07 · Da camiseta ao pedido de exemplo

## Percurso para revisão

Use a branch `feature/travessia-pedido`, implementação `6884496`. Rode `pnpm dev` e abra [a página inicial](http://localhost:3000/). Role devagar, pare aos 55%, inverta e repita perto de 90%. Observe se a etiqueta se destaca da camiseta, cruza o vão depois de a folha subir e repousa acima do título. Confira a passagem de 55 a 81% nos filmes em velocidade normal.

| Filme | Abertura | Inversão | Encaixe |
| --- | --- | --- | --- |
| [Celular 390 × 844](evidencias/travessia-celular.webm) | [0%](evidencias/travessia-390-0.jpg) | [55%](evidencias/travessia-390-55.jpg) | [100%](evidencias/travessia-390-100.jpg) |
| [Desktop 1440 × 900](evidencias/travessia-desktop.webm) | [0%](evidencias/travessia-1440-0.jpg) | [55%](evidencias/travessia-1440-55.jpg) | [100%](evidencias/travessia-1440-100.jpg) |

1. Abra [o pedido diretamente](http://localhost:3000/#exemplo) ou use Ver exemplo. Repita pelo teclado. O foco em um controle ou o primeiro toque durante a subida estabiliza a folha.
2. Adicione a bolsa, remova a camiseta e volte ao início. A soma passa de R$ 59,90 para R$ 138,90 e depois R$ 79,00. A etiqueta volta à camiseta e continua nela ao descer novamente.
3. Remova a bolsa para ver a orientação de recuperação. Restaure o pedido, alterne os botões rapidamente e teste 0 e 99. A seleção é local. Recarregar começa com uma camiseta.
4. Ative movimento reduzido no meio do percurso. As fotos e o pedido passam ao fluxo normal. A mensagem muda sem animação. Os vídeos terminam com essa alternativa.

## Movimento e interação

A [comparação do ensaio 01](ensaios/README.md) orientou a escolha de 92svh e amortecimento de 105 ms com rolagem nativa. O título sai até 44%, as fotos se acomodam até 72% e a folha sobe de 6 a 81%. A etiqueta viaja de 24 a 98%. O coral acompanha todo o trecho. As posições são calculadas a partir do centro da camiseta, do espaço disponível e da faixa de destino. A cópia em movimento fica fora da árvore de acessibilidade.

O controlador atualiza as transformações sem gravar progresso no estado do React. A leitura de geometria ocorre ao montar e ao mudar dimensões. O ciclo de quadros para em repouso e fora de cena. Os controles ficam em linhas fixas. O formatador compartilhado devolve o texto completo, então a animação de edição atua na mensagem inteira, com uma única região de anúncio.

Nos quadros finais, a diferença horizontal entre etiqueta e título foi inferior a 1 px. O vão vertical mediu 16 px no celular e 18 px no desktop. O acionamento antecipado a 67% em 393 × 727 e 1280 × 720 concluiu a chegada e aplicou a primeira adição da bolsa.

## Verificações

Na primeira execução, o plano coral invisível afastava as fotos sem JavaScript e a margem da folha impedia a travessia em 393 × 727. A correção retirou o plano do fluxo estático e compactou os espaços em telas baixas, mantendo alvos de 44 × 44 px. Quando a folha e as fotos não cabem juntas, como em 320 × 568, a leitura segue em fluxo normal. Sem JavaScript, a mensagem inicial e as âncoras permanecem legíveis. A edição depende de JavaScript.

- Passaram `pnpm lint`, `pnpm typecheck`, `pnpm build` e 11 testes de `pnpm test tests/unit`, incluindo o formatador.
- Os seis casos de loja e métricas passaram na rodada inicial com PostgreSQL 17 isolado e Mailpit. Houve avisos de autenticação no servidor. Após a correção, os 42 casos da landing passaram em Chromium e Mobile Chrome. Os testes verificam também a ausência de envios e mudanças no armazenamento do navegador durante a edição.
- Conferência de largura com os dois itens em 99 unidades, de 320 a 1920 px, incluindo paisagem e os cortes de 599/600, 767/768 e 1023/1024. Total de R$ 13.751,10. A 320 px com fonte raiz a 200% e contraste forçado, a travessia ocupa 320 px. A seção de perguntas frequentes, fora desta tarefa, alcança 325 px.

## Desempenho local

Chrome DevTools MCP, Chrome 159 headless isolado, build de produção em loopback, DPR 1, rede local sem limitação. O snapshot registrou a região Prévia do pedido, título de nível 2, botões nomeados e um único anúncio com `aria-live="polite"` e `aria-atomic="true"`. Com redução ativa, o contêiner ficou estático e não houve animações no pedido ao adicionar a bolsa.

| Perfil | CPU | Tarefas acima de 50 ms | Maior tarefa | Deslocamento de layout |
| --- | --- | ---: | ---: | ---: |
| 390 × 844, toque | 4× mais lenta | 6 | 279 ms | 0 |
| 1440 × 900, mouse | Nativa | 4 | 169 ms | 0 |

Os traces da primeira build incluem recarga, instrumentação e inversões. Todas as tarefas longas da thread principal começaram nos primeiros 1,2 s, antes da rolagem. Não houve tarefa longa durante as inversões observadas. Os registros brutos ficaram locais.

Na build final, o [roteiro da 04](medir-landing.mjs) apontou uma imagem como LCP. Foram cinco cargas frias e uma quente por perfil, com a porta local ajustada e até 2,5 s extras para aguardar a amostra. No celular, CPU 4× mais lenta, 1,6 Mbps de download, 750 kbps de upload e 150 ms de latência. Desktop sem limitação.

| Perfil | LCP frio mediano / pior | LCP quente | Recursos frios | Maior soma de deslocamentos |
| --- | --- | --- | --- | --- |
| 390 × 844 | 844 / 1568 ms | 388 ms | 307,5 kB | 0,001 |
| 1440 × 900 | 236 / 1896 ms | 140 ms | 368,8 kB | 0 |

Em relação à [06](landing-abertura.md), as medianas frias aumentaram 40 ms no celular e 128 ms no desktop. A primeira carga foi a mais lenta nos dois casos. Em uma rodada simultânea aos testes, as medianas foram 864 e 404 ms. A variação local não permite atribuir a diferença ao movimento nem estimar o percentil 75 de campo.

Permanecem pendentes a revisão em aparelho físico, a leitura com NVDA ou VoiceOver e a confirmação de direitos das fotos. A tarefa não altera o carrinho real, as métricas da loja, a configuração ou o banco.
