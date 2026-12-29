# 10 · Personalização e permanência do link

Na branch `feature/personalizar-vitrine`, rode `pnpm dev` e abra [a página inicial](http://localhost:3000/). Os vídeos e quadros mostram a revisão `4752cff`. O ajuste de custo das trocas consecutivas entrou em `9032189`.

## Roteiro de revisão

1. Em [Exemplo](http://localhost:3000/#exemplo), acrescente a bolsa. Role até Recursos, pare antes do encaixe, inverta e retome o gesto. O [acesso por fragmento](http://localhost:3000/#recursos) abre a vitrine montada.
2. Em celular ou tablet, arraste uma das fotos um pouco para a esquerda e solte devagar. Repita passando de um quinto da largura da grade. A primeira tentativa devolve a amostra e a segunda confirma Cacau. Teste a volta para Maré, um segundo dedo e uma rolagem vertical.
3. Use as setas nos grupos de opção. Alterne as três cores rapidamente. Selecione Esquerda e Grande. Em 320 px, observe a quebra do nome em duas linhas. Restaure a aparência e confira Maré, Centro e Médio. Ao voltar ao pedido, a bolsa continua selecionada e o total é R$ 138,90.
4. Compare a camiseta #P1001 na vitrine com a linha de edição logo abaixo. O preço passa de R$ 69,90 para R$ 59,90. O endereço de exemplo continua sendo `/atelie-aurora` em texto. A explicação dos cliques segue o agrupamento por sessão em `src/lib/metrics.ts`. A venda depende da confirmação do lojista.

Os filmes em velocidade normal incluem entrada, pausa, inversão, interrupção da troca, restauração e movimento reduzido. Os três quadros isolam a escolha de Cacau a partir de Maré pelo rádio. **Na metade da troca**, confira se o texto permanece legível dos dois lados da máscara e se a foto continua no lugar.

| Filme | Maré | Máscara | Cacau |
| --- | --- | --- | --- |
| [Celular 390 × 844](evidencias/personalizacao-celular.webm) | [0 ms](evidencias/personalizacao-390-0.jpg) | [140 ms](evidencias/personalizacao-390-140.jpg) | [280 ms](evidencias/personalizacao-390-280.jpg) |
| [Desktop 1440 × 900](evidencias/personalizacao-desktop.webm) | [0 ms](evidencias/personalizacao-1440-0.jpg) | [140 ms](evidencias/personalizacao-1440-140.jpg) | [280 ms](evidencias/personalizacao-1440-280.jpg) |

## Como a interação funciona

- A vitrine usa as paletas reais de `starterPalettes`. O mesmo estado local alimenta os rádios, a região de status e o `Shopfront` estático. O pedido tem estado independente. A demonstração não registra cliques nem grava preferências.
- Até 1023 px, a captura começa após 10 px de movimento com predominância horizontal de 1,5 para 1. A amostra acompanha o dedo até 60 px e percorre 25% do excedente. Após 100 px de arraste, o deslocamento medido foi de 70 px. A confirmação exige 18% da largura da grade ou velocidade acima de 0,45 px/ms na direção do gesto. Uma tentativa curta retorna em 180 ms. Rolagem vertical e zoom permanecem nativos.
- A máscara parte da amostra de cor e revela fundo e texto em 280 ms. Até duas camadas temporárias, inertes e ocultas da árvore acessível, preservam as cores anteriores durante a interrupção. A mudança de posição usa os retângulos antes e depois da atualização, com resposta de 240 ms. Quando o texto muda de linha, a opacidade faz a troca em 140 ms. O ponteiro preciso desloca apenas a moldura traseira em 12 px no desktop.
- O movimento reduzido dispensa a máscara e as transições de layout. Sem JavaScript, o visitante pode ler a vitrine inicial, a edição de preço e o endereço.

## Medições

Chrome DevTools MCP em Chrome 159 headless, perfil isolado, DPR 1, produção local e rede livre. O celular usou toque e CPU 4× mais lenta. A árvore acessível mostrou Cacau marcado, uma região de prévia e o nome Ateliê Aurora como título de nível 4. Após a troca restaram duas imagens. Com redução ativa, a cena ficou com zero animações.

| Perfil | X do título em Centro → Esquerda | Y da primeira célula em 30 → 42 px | X e Y após restaurar |
| --- | --- | --- | --- |
| 390 × 844 | 99 → 46 | 390 → 403 | 99 e 390 |
| 1440 × 900 | 888 → 760 | 383 → 390 | 888 e 383 |

Os valores em px CSS são relativos à janela, com a prévia centralizada verticalmente. A restauração reproduziu as medidas iniciais. Os deslocamentos de layout registrados na troca de tamanho e na restauração ocorreram após entrada do usuário.

Na primeira gravação com CPU limitada, uma tarefa de 69 ms coincidiu com a troca. Passei a ler as dimensões antes de inserir a camada temporária quando só muda a paleta. No trace final, as seis tarefas acima de 50 ms no celular começaram nos primeiros 1,2 s da carga. Não houve tarefa longa durante a interação em nenhum perfil. A partir de 1,4 s, os maiores eventos de pintura e layout duraram 8,12 e 7,75 ms no celular e 0,77 e 1,16 ms no desktop. Os traces brutos ficaram locais.

Em outra rodada com CPU 4× mais lenta, comparei 12 trocas com máscara e 12 instantâneas com redução ativa, alternando blocos de seis. O tempo síncrono do clique programático teve mediana de 9 ms e máximo de 24 ms com máscara e 6,5 ms e 12 ms com redução. O maior intervalo entre quadros foi 21 ms nos dois modos. Mantive a máscara. Esta comparação inclui os demais efeitos da preferência de movimento e não mede INP de campo.

O [roteiro de carga](medir-landing.mjs) registrou cinco cargas frias e uma quente por perfil. O desktop usou rede e CPU nativas. O celular usou CPU 4× mais lenta, 150 ms de latência, download de 1,6 Mbps e upload de 750 kbps.

| Perfil | LCP frio mediano / pior | LCP quente | Recursos frios medianos | CLS máximo |
| --- | --- | --- | --- | --- |
| 390 × 844 | 852 / 1396 ms | 316 ms | 350,0 kB | 0,001 |
| 1440 × 900 | 152 / 1652 ms | 60 ms | 468,4 kB | 0 |

A transferência cresceu cerca de 1,8 kB em relação à [09](landing-montagem.md) nos dois perfis. A mediana de LCP variou +8 ms no celular e +20 ms no desktop.

## Verificação

- Lint, TypeScript, build e 16 testes unitários e de integração passaram com PostgreSQL 17 isolado. Os 62 testes de ponta a ponta de landing, loja e métricas passaram com um worker, em Chromium e Mobile Chrome, com Mailpit. O servidor registrou avisos de autenticação durante os testes de loja.
- Após otimizar as trocas, repeti lint, TypeScript, build e os 18 casos de ponta a ponta da cena, incluindo a sequência de nove mudanças rápidas.
- Em 820 px, um primeiro gesto rápido logo após centralizar a imagem manteve Maré. Com a página estabilizada, quatro gestos rápidos de 40 px avançaram uma paleta por vez. A seção coube em 17 larguras de 320 a 1920 px. Em 320 px com fonte a 200%, a seta decorativa entre os preços sai quando os valores precisam de linhas separadas. A FAQ mantém o excesso de largura já registrado na 09.
- Axe-core 4.14 não apontou violações em Recursos nas três paletas em 390 e 1440 px. O teste automático de contraste foi inconclusivo. Pelas cores computadas, título, preço e nome do produto tiveram no mínimo 7,87:1 nas três paletas. A seleção tem marca, texto e fundo distinto em cores forçadas.

Continuam pendentes a revisão com lojistas, a conferência em dispositivo físico e com leitor de tela e a autorização das fotos da camiseta e da bolsa.
