# 08 · Da costura ao endereço

A peça #P1003 mostra como o cliente identifica um produto que ainda não tem nome nem preço. A etiqueta e a mensagem usam a mesma referência. O formatador compartilhado apresenta o preço a consultar e pede confirmação dos valores pendentes. O endereço de exemplo encerra os três passos de publicação.

## Revisão no navegador

Na branch `feature/publicacao-landing`, rode `pnpm dev` e abra [a página inicial](http://localhost:3000/). A cena entrou em `23ab27a` e a faixa coral foi isolada em `575091a`.

1. Role da prévia do pedido até a costura. Pare quando a foto entrar. A moldura termina a chegada em 820 ms mesmo com a página parada.
2. Avance até a trama subir e inverta o gesto. A foto mantém a posição no fluxo. O recorte interno acompanha a rolagem nos dois sentidos.
3. Passe da foto até ela sair pelo topo. Volte após 100 px e depois após 180 px. Só na segunda volta a moldura entra novamente, em 480 ms. O texto e os passos continuam disponíveis.
4. Use o menu ou abra [Como funciona](http://localhost:3000/#como-funciona). O título recebe foco pelo menu. Com movimento reduzido ou JavaScript desativado, o conteúdo fica disponível de imediato.

Os filmes mostram a passagem pelo pedido, pausa, inversão, retorno e mudança para movimento reduzido. Os percentuais indicam a posição do topo da foto em relação à altura da janela.

| Filme | Início | Meio da entrada | Repouso |
| --- | --- | --- | --- |
| [Celular 390 × 844](evidencias/publicacao-celular.webm) | [91%](evidencias/publicacao-390-91.jpg) | [55%](evidencias/publicacao-390-55.jpg) | [25%](evidencias/publicacao-390-25.jpg) |
| [Desktop 1440 × 900](evidencias/publicacao-desktop.webm) | [91%](evidencias/publicacao-1440-91.jpg) | [55%](evidencias/publicacao-1440-55.jpg) | [25%](evidencias/publicacao-1440-25.jpg) |

## Imagem e movimento

A imagem de linho terracota foi gerada com ImageGen para a cena e convertida em WebP de 960 × 1440, 197.690 bytes. O recorte é 4:5 em desktop e tablet e 3:2 em celular. A moldura ocupa cinco colunas em desktop. A etiqueta permanece junto à borda inferior enquanto a trama se desloca.

O HTML da cena vem do servidor. O componente cliente observa a visibilidade e usa WAAPI nas entradas. O título começa 80 ms depois do disparo e a mensagem, 190 ms depois. A lista tem intervalos de 105 e 70 ms. No celular cada linha espera sua própria entrada na janela. A mudança de preferência, o foco e o salto por fragmento encerram os efeitos de entrada. A foto só pode repetir a entrada após sair por inteiro e ultrapassar mais 160 px.

A CSS View Timeline controla o recorte de 85% a 25% da janela. O recorte permanece imóvel quando o navegador não oferece suporte. A medição em Chrome confirmou os seguintes deslocamentos em pixels CSS.

| Perfil | 85% | 55% | 25% | Volta a 55% |
| --- | ---: | ---: | ---: | ---: |
| 390 × 844 | 0 | −9 | −18 | −9 |
| 820 × 900 | 0 | −16 | −32 | −16 |
| 1440 × 900 | 0 | −24 | −48 | −24 |

## Verificação

- Lint, TypeScript, build e 19 testes unitários e de integração com PostgreSQL 17 isolado. Cobertura de preço ausente, zero e subtotal conhecido, cadastro e publicação.
- Os seis casos de loja e métricas passaram com Mailpit. O servidor registrou avisos de autenticação. Na primeira rodada da landing, duas verificações usavam a capitalização antiga e uma media a lista antes do fim da entrada. Corrigi o texto esperado e a espera. Uma segunda rodada revelou leituras em quadros diferentes no pedido. Agora as linhas são medidas juntas. O foco em Ver exemplo oscilou em uma execução paralela. Na rodada final com um worker, os 46 casos da landing passaram em Chromium e Mobile Chrome.
- A seção coube em 17 tamanhos entre 320 e 1920 px, incluindo paisagem e as transições 599/600, 767/768 e 1023/1024. Em 320 px com fonte raiz a 200% e contraste forçado, a cena manteve 320 px. A FAQ continua com 325 px nesse cenário.
- Axe-core 4.14 sem violações na seção em 390 e 1440 px. A verificação automática de contraste ficou inconclusiva. Pelas cores computadas, a etiqueta tem 8,72:1, a mensagem 12,65:1, o texto de apoio 6,49:1 e a terracota sobre papel 5,78:1.

## Desempenho

Chrome DevTools MCP em Chrome 159 headless, perfil isolado, DPR 1, rede local e build de produção. A árvore de acessibilidade mostrou a região, o título, a referência, o pedido e os três subtítulos. Com redução ativa, a imagem ficou imóvel e a seção registrou zero animações. No trace da recarga e das inversões, a thread principal teve três tarefas acima de 50 ms no celular com CPU 4× mais lenta, máximo de 118 ms, e uma no desktop, de 74 ms. Todas começaram nos primeiros 320 ms. Os traces ficaram locais.

Na medição de produção anterior ao ajuste da faixa coral, o [roteiro da 04](medir-landing.mjs) registrou uma imagem como LCP. Foram cinco cargas frias e uma quente por perfil. O celular usou CPU 4× mais lenta, 1,6 Mbps de download, 750 kbps de upload e latência de 150 ms. O desktop usou rede e CPU nativas.

| Perfil | LCP frio mediano / pior | LCP quente | Recursos frios | CLS máximo |
| --- | --- | --- | --- | --- |
| 390 × 844 com toque | 840 / 1232 ms | 340 ms | 347,1 kB | 0,001 |
| 1440 × 900 | 208 / 612 ms | 68 ms | 465,5 kB | 0 |

Em relação à [07](landing-travessia.md), a página transferiu cerca de 40 kB a mais no celular e 97 kB no desktop. A imagem de costura respondeu por 38,2 e 96,3 kB, respectivamente. As medianas de LCP variaram −4 e −28 ms em laboratório.

Permanecem pendentes a revisão em aparelho físico, o teste com leitor de tela e a confirmação dos direitos das fotos da abertura.
