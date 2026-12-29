# Easy Catálogo | Plano de experimentação e entrega da landing

**Entrega 0 aprovada e integrada no PR #79.** Os [ensaios 01 a 03](ensaios/README.md) orientam a construção. Na Entrega 1, as tarefas [04 e 05](landing-base.md) foram integradas no PR #80. A [abertura da tarefa 06](landing-abertura.md) foi integrada no PR #81. A [travessia da tarefa 07](landing-travessia.md) foi integrada no PR #82. Na Entrega 2, a [cena de publicação da tarefa 08](landing-publicacao.md) foi integrada no PR #83. A [montagem da vitrine da tarefa 09](landing-montagem.md) foi integrada no PR #84. A [personalização da tarefa 10](landing-personalizacao.md) segue para revisão. A confirmação dos direitos das fotos da camiseta e da bolsa continua pendente.

## Como revisar

D indica a cena A–F da [direção criativa](landing-creative-direction.md). V indica o capítulo da [especificação](landing-visual-motion-spec.md). M, B, R e P identificam os registros na [pesquisa](landing-references.md). Cada tarefa requer somente as leituras indicadas, o protocolo de evidências e as regras do repositório.

**Toda entrega com movimento inclui quatro evidências.**

1. Demonstração real no navegador, navegável com rolagem livre, acesso direto por fragmento e controles funcionais da cena. Identificar a revisão, o ambiente e como abri-la.
2. Gravações em desktop e celular, em velocidade normal, com entrada, pausa, inversão a meio caminho e ação interrompida. Para uma mudança de duração, fornecer vídeos comparáveis lado a lado ou no mesmo percurso.
3. Quadros inicial, intermediário e final com tempo ou progresso local. Destacar a passagem que precisa de avaliação humana. Screenshots complementam o filme.
4. Registro do Chrome DevTools MCP com estado semântico, geometria, preferência reduzida e trace de desempenho. Anotar perfil, rede, DPR e limitações. Incluir a alternativa sem movimento e a recuperação após um gesto interrompido.

**Roteiro de aprovação.** Primeiro assistir à navegação sem explicação. Perguntar a um lojista qual peça entrou no pedido, o que a etiqueta identifica, como acrescentar a bolsa e quem confirma a venda. Em seguida, pedir para voltar, alterar a quantidade e encontrar o preço do Pro. Registrar hesitações, perda de referência, sensação de atraso, legibilidade e vontade de explorar. Um vídeo fluido com destino incompreensível exige revisão de trajetória, contraste ou ordem. A comparação com a Bcommercy considera peso, continuidade, contraste de velocidades e resposta à inversão.

## Entrega 0 · Provar o movimento antes de fechar a composição

### 00 · Estudo da passagem da referência

**Estado** — primeiro ensaio realizado em ambiente temporário. **Consultar** D A–B, V3, V4 A–B, M1, M2 e M5.

Gravar abertura, travessia, inclusão da bolsa, retorno e novo encaixe. Medir centro da referência no destino e comportamento da preferência reduzida. O [registro M5](landing-references.md) documenta o teste no navegador, incluindo a correção de colisão entre título e etiqueta no celular.

**Aceite do ensaio.** A etiqueta chega ao destino com erro inferior a 1 px nos dois perfis e a seleção sobrevive à volta. O clique muda a soma de R$ 59,90 para R$ 138,90. O responsável aprovou o estudo inicial. Os controles completos, a arquitetura da aplicação e a experiência em telefone físico ainda precisam de validação.

### 01 · Comparar ritmos com conteúdo real

**Estado** — ensaio executado. [Ver resultados](ensaios/README.md).

**Depende de** 00 e autorização para continuar os ensaios. **Consultar** D A–B, V1–V4 A–B, M1, M2 e P6.

Incluir texto, prazo, marca, acesso, ações e alturas de conteúdo reais no protótipo. Comparar progresso direto e amortecimento de 105 e 185 ms no mesmo percurso. Ensaiar 76 e 92svh sem alterar o comportamento da roda ou do toque. Comparar os pontos de partida e de chegada em 320, 390, 820 e 1440 px.

**Aceite.** Parar a 24%, 55%, 81% e 98%. Medir o atraso depois de soltar. Conferir a passagem sem cobrir título, preço, marca ou botão. Inverter a 55% e a 90%. Verificar que o gesto de retorno é reconhecível e que o salto por link chega imediatamente ao pedido. Escolher o ritmo pelos filmes, pelo teste com toque e pelas medições.

### 02 · Prototipar a montagem da vitrine

**Estado** — ensaio executado. [Ver resultados](ensaios/README.md).

**Depende de** 00 e autorização para continuar os ensaios. **Consultar** D D, V2–V4 D, M3, M6 e P3.

Construir dois estudos da mesma cena com imagens de 1:1 e a prévia real em modo estático. Primeiro usar transformação de retângulos e WAAPI, depois uma linha do tempo GSAP com ScrollTrigger. Comparar as duas origens e as duas células de destino durante redimensionamento, rolagem rápida e mudança de tema. Usar Motion como terceira hipótese se a passagem entre componentes montados permanecer instável. Preservar rolagem nativa.

**Aceite.** Ambos os percursos permitem parar, retornar e tocar na paleta antes do encaixe. A troca de imagem visual pela célula real deve ter até 1 px de diferença, sem foto dupla, mudança inesperada de proporção ou perda de foco. Apresentar custo transferido, tarefas longas, código específico e limpeza após desmontagem. Justificar a arquitetura escolhida com os filmes.

### 03 · Provar a resposta às interrupções

**Estado** — ensaio executado. [Ver resultados](ensaios/README.md).

**Depende de** 01 e 02. **Consultar** D B, D e F, V3, V4 B/D/F, M4, R5 e R7.

Prototipar a inserção e retirada da bolsa, mudança de paleta por toque e teclado, expansão e recolhimento do FAQ. Acionar três vezes antes da conclusão. Trocar a preferência de movimento com resposta a meia altura. Redimensionar enquanto o título está grande.

**Aceite.** A última intenção coincide com o que está visível e anunciado. Os seletores permanecem alcançáveis. Nenhuma pergunta fica presa, o gesto vertical continua rolando e a prévia restaura o tema sem alterar o pedido.

**Revisão obrigatória antes da construção.** Mostrar os três ensaios funcionando, com filmes e comparativo técnico. Aprovar direção, enquadramento, tipografia, arquitetura, uso de dependência e oferta comercial. Documentar o motivo de ajustes de amplitude e tempo. Mudanças importantes de narrativa, arquitetura ou direção voltam para aprovação.

## Entrega 1 · Abertura e demonstração integradas

### 04 · Registrar a base e os contratos

**Depende de** 03 e aprovação. **Consultar** P1–P6, R9, B6 e V5.

Seguir AGENTS.md, a skill Git do projeto e os guias pertinentes de `node_modules/next/dist/docs/`. Atualizar develop antes de criar a feature. Medir a produção local da base, revisar sessão, rotas e configuração de suporte. Mapear seletores acoplados ao layout e arquivos utilizados fora da landing.

**Aceite.** Registrar os testes existentes, os resultados em `/`, as rotas de acesso e a comparação de carregamento. Delimitar alterações à apresentação da raiz. Preservar as lojas e os dados reais.

### 05 · Preparar materiais e navegação

**Depende de** 04. **Consultar** D A e C, V1, V2 e V5, R8, R9 e P6.

Validar direitos das fotos e fontes, preparar variantes e o detalhe de tecido. Montar a grade e a superfície da marca em escopo local. Implementar link de salto, índice, acesso por sessão, menu e âncoras antes de ligar as cenas.

**Aceite.** Conferir `#conteudo`, `#exemplo`, `#como-funciona`, `#recursos`, `#preco` e `#duvidas`. Testar foco, Escape, voltar e avançar, menu aberto durante rotação, ausência de fonte e foto bloqueada. Comparar com a base os estilos do painel e da loja pública.

### 06 · Montar a abertura já coreografada

**Estado** — implementada para revisão. [Filmes, quadros, medições e limites](landing-abertura.md).

**Depende de** 05. **Consultar** D A, V4 A, M1 e o filme aprovado em 01.

Implementar chegada, flutuação, ponteiro e interrupção na primeira rolagem. Garantir layout de repouso no HTML inicial, controles disponíveis desde a pintura e um único responsável por transformação. Usar as imagens escolhidas em 05.

**Aceite.** Rever 0, 200, 450 e 1100 ms. Validar que a ação principal aparece antes de a foto dominar o celular. Rolar antes do fim, trocar de aba e retornar por histórico. Confirmar ausência de replay e de saltos na transferência a B.

### 07 · Integrar a travessia ao pedido de exemplo

**Depende de** 06. **Consultar** D B, V3 e V4 B, M2, M5 e P1.

Ligar a posição das fotos à geometria da mensagem. Usar o formatador compartilhado, botões de quantidade e restauração. Separar representações visuais do conteúdo acessível. Implementar o acesso direto ao estado final e a composição reduzida.

**Aceite.** Repetir o ensaio 01 com formulário completo. Testar 0, 1 e 99, pedido vazio, R$ 79,00 só com a bolsa e R$ 138,90 com as duas peças. Remover a camiseta, voltar à abertura e confirmar a posição de #P1001. Verificar a ausência de envios, carrinho real, gravações de dados ou métricas da loja.

## Entrega 2 · Publicação e personalização

### 08 · Fazer o detalhe aparecer e explicar a publicação

**Depende de** 05 e do limite inferior de B definido em 07. **Consultar** D C, V4 C, M1 e P2.

Montar o recorte ampliado, o exemplo sem nome e sem preço e o grupo de três linhas. Ligar apenas o deslocamento interno da foto ao progresso. Usar a última linha para apresentar o endereço.

**Aceite.** Parar imediatamente após o disparo. A entrada termina e a posição interna acompanha a rolagem. Conferir reentrada após 160 px, foco antecipado e a ordem e-mail, WhatsApp, produto ativo com imagem e publicação. Validar a ausência de soma, o preço zero e o subtotal conhecido em casos mistos.

### 09 · Encaixar a vitrine real

**Depende de** 05 e ensaio 02 aprovado. **Consultar** D D, V4 D, M3, M6 e P3.

Integrar a arquitetura escolhida com `Shopfront` estático. Sincronizar fotos, recortes e título. Manter a prévia separada da identidade visual da página.

**Aceite.** Conferir geometria a 16%, 29%, 74%, 80% e 92%. Validar a abordagem por cima e por baixo, navegação por fragmento e ausência de controles de compra na vitrine simulada. Inspecionar custo de composição.

### 10 · Personalizar e demonstrar a permanência do link

**Depende de** 08 e 09. **Consultar** D D, V4 D, M3, R5, P3 e P4.

Integrar as três paletas, alinhamento, tamanho e restauração. Testar a troca horizontal opcional e entregar o exemplo de preço alterado com o mesmo endereço. Explicar a métrica de sessões com clique.

**Aceite.** Verificar Maré, Cacau e Noite, tamanhos de 24, 30 e 42 px, esquerda e centro. Testar cancelamento, segundo toque, navegação vertical, alto contraste e teclado. Conferir a camiseta de R$ 69,90 para R$ 59,90 e o endereço de exemplo como texto. A mudança de tema preserva a seleção da bolsa.

## Entrega 3 · Decisão e fechamento

### 11 · Coordenar a chegada dos valores

**Depende de** 05 e aprovação comercial. **Consultar** D E, V4 E, B4 e P5.

Apresentar o prazo e os valores simultâneos vindos de `src/lib/subscription.ts`. Explicar confirmação manual e indisponibilidade ao vencer. Identificar o Free em preparação e seus limites previstos.

**Aceite.** Conferir R$ 34,90 por mês e R$ 349,90 por ano por loja. Abrir por fragmento antes da revelação. Comparar as duas linhas em celular. A ação de criação ou acesso depende da sessão. Atualizar os testes antes acoplados à alternância mensal e anual.

### 12 · Animar dúvidas e reencontrar a abertura

**Depende de** 06 e 11. **Consultar** D F, V4 F, M4, R7 e P6.

Implementar perguntas nativas, movimento interrompível de altura e a mesma mecânica na nota do Free. Integrar o fecho com fotos da abertura, contato válido, marca, índice e ano corrente.

**Aceite.** Alternar perguntas rapidamente, abrir duas, fechar uma e testar teclado, zoom e preferência reduzida. Validar reflow e posição de foco. Conferir o contato válido e a ausência de link inválido. Rever as fotos nos extremos da tela sem cobrir a chamada.

### 13 · Dirigir a passagem completa

**Depende de** 07 a 12. **Consultar** storyboard da direção, V3–V5, M5, M6 e B6.

Gravar a jornada em três ritmos, leitura pausada, navegação contínua e busca rápida do preço. Comparar com o ensaio aprovado e fazer uma rodada de correções de continuidade. Verificar se há mais de uma cena disputando a atenção ou se uma âncora deixa a pessoa esperando.

**Aceite.** Demonstrar as três cenas principais ao vivo com mouse, teclado e toque, incluindo o retorno ao pedido. Entregar filmes, quadros intermediários e traces. Registrar os resultados de compreensão da tarefa e os limites dos dispositivos disponíveis.

### 14 · Revisar integração e liberar a troca de entrada

**Depende de** 13 e revisão do conjunto. **Consultar** P1, P5, P6, R9 e V5.

Manter o trabalho em feature revisável por commits. Usar a raiz local para ensaios integrados. Registrar a troca definitiva do ponto de entrada em commit próprio. Remover a apresentação anterior em outro commit após verificar importações e uso externo dos assets. Documentar nos PRs o efeito, testes, evidências, configuração, impacto em dados, pendências e reversão.

**Aceite.** Completar o protocolo abaixo, comparar com a base e registrar evidências dos fluxos públicos e autenticados. A integração e publicação dependem de autorização.

## Validação comum

### Preparação

- Usar o PostgreSQL isolado com sufixo `_test` e `TEST_DATABASE_URL`. Seguir o [roteiro do projeto](../../README.md#-testes-e-qualidade-de-código) para migrações e seed. O Playwright usa a porta 3101 e os projetos Chromium e Mobile Chrome. Usar contas e produtos sintéticos.
- Em mudanças de código, executar `pnpm lint`, `pnpm typecheck` e os testes afetados. Conferir as versões e licenças de eventuais dependências aprovadas. Para a mensagem, incluir `pnpm test tests/unit/foundation.test.ts`. Para integrações, revisar `tests/integration/catalog.test.ts`, `metrics.test.ts`, `register-user.test.ts` e `panel.test.ts` conforme o contrato envolvido.
- Antes de publicar, executar `pnpm build`, `pnpm test:e2e tests/e2e/landing.spec.ts` e `pnpm test:e2e tests/e2e/store.spec.ts`. Executar também `pnpm test:e2e tests/e2e/metrics.spec.ts` para verificar o fluxo real do pedido. Incluir os testes do painel quando houver alteração compartilhada. Confirmar a lista efetiva na base da implementação.
- Usar o Chrome DevTools MCP com perfil isolado, página local e dados de teste. Registrar a versão, tamanho, DPR, toque, preferência de movimento e condição de rede. Evitar dados pessoais, tokens e comentários em capturas, traces e relatórios.

### Matriz visual e de interação

| Caso | Cobertura | Verificação |
| --- | --- | --- |
| Móvel | 320 × 568, 360 × 800, 390 × 844, 412 × 915 e paisagem | Toque em ações, quantidade, menu e restauração. Confirmar ordem, margens e visibilidade dos valores. |
| Transições | 599/600, 767/768, 820, 1023/1024, 1025 e 1100 px | Conferir largura útil, soma dos links, recortes da foto e altura do título. Redimensionar com menu aberto e exemplo alterado. |
| Desktop | 1280 × 720, 1440 × 900 e 1920 × 1080 | Usar ponteiro e teclado. Confirmar eixo, proporção, espaço negativo, largura da mensagem e limites do container. |
| Ampliação | Texto a 200%, zoom de 400% em 1280 px, contraste forçado | Testar foco, nomes, seleção, quebra de preços e navegação. Verificar cada alvo e o documento inteiro. |
| Contingência | JS desligado, fonte ou foto bloqueada, rede lenta, histórico | Preservar a leitura, o acesso, o preço e a explicação estática. Conferir recuperação e ausência de erros de hidratação. |

No MCP, navegar pela raiz e por cada fragmento. Coletar snapshots da árvore de acessibilidade e capturas antes e depois dos gestos. Inspecionar retângulos dos links e botões, largura do documento e posição do foco. Usar emulação de dispositivo com toque para celular. Redimensionar uma janela de desktop é uma verificação adicional. Revisar também em navegador móvel real quando disponível e registrar a cobertura efetiva.

### Movimento e acessibilidade

1. Gravar a abertura e o percurso em tempo normal e reduzido. Conferir a linha do tempo, o primeiro quadro legível, a ausência de ciclos e a posição da marca de quantidade. Desacelerar a reprodução no DevTools para identificar efeitos concorrentes.
2. Emular `prefers-reduced-motion` antes da carga e alternar durante a entrada, durante um destaque e no meio da rolagem. Inspecionar animações ativas, posição das camadas e callbacks após estabilização. A versão reduzida mantém o estado, o foco e a posição. Verificar retorno à aba e ausência de tarefas contínuas.
3. Rodar auditoria automatizada de acessibilidade no Chrome e revisar manualmente WCAG 2.2 AA. Usar teclado, NVDA com Chrome e, quando disponível, VoiceOver no celular. Conferir títulos, regiões, salto, foco, contraste, alvo, anúncio da seleção e mensagem. Validar resposta aberta e fechamento do menu por Escape.
4. Comparar foto, referência, quantidade, soma e mensagem. Verificar no pedido de exemplo o vazio, a recuperação e o limite. Confirmar que a alteração de tema não afeta a página e que abrir uma revisão real não registra clique.

### Desempenho comparável

Usar o mesmo computador, navegador, configuração de build de produção, dados, tamanho de janela e condições da tarefa 04. Fazer cinco recargas frias por perfil, com cache desativado. Registrar mediana e pior execução. Repetir uma carga quente. Medir desktop sem limitação e celular com CPU 4× mais lenta, 1,6 Mbps de download, 750 kbps de upload e latência de 150 ms. Registrar limites efetivamente aplicados.

- No trace do Chrome DevTools MCP, identificar o elemento LCP e decompor espera do servidor, início da transferência, download e atraso de renderização. Inspecionar eventos de layout e elementos responsáveis por CLS.
- Em rede, conferir tamanho transferido da imagem escolhida, arquivos de fonte, pacotes exclusivos da página, requisições duplicadas e carregamento de mídia abaixo da dobra.
- Gravar 10 segundos de rolagem, sequência rápida de quantidades, mudança de paleta e FAQ. Examinar tarefas acima de 50 ms, repinturas, camadas e tempo da ação até a próxima pintura. Comparar repouso com página oculta.
- Confrontar resultados com V5 e com a base. Para dados de campo, almejar LCP ≤ 2,5 s, CLS ≤ 0,1 e INP ≤ 200 ms no percentil 75. Investigar regressões na primeira pintura e na resposta dos controles antes de aprovar. Usar métricas de laboratório para diagnóstico. A avaliação do percentil 75 de campo exige dados reais após o lançamento.

## Encerramento e reversão

A aprovação final exige revisão dos fluxos do visitante e do lojista autenticado, preço correto, conteúdo legível, foco acessível, movimento reduzido integral e resultados documentados nos dois perfis de navegador. Registrar evidências de falha e correção, decisões de implementação, limites da medição e verificações ainda pendentes.

Em caso de regressão, reverter primeiro a remoção dos módulos antigos e depois a troca da entrada. Verificar `/`, as âncoras, a criação de loja e o acesso ao painel. A reversão desta apresentação dispensa restauração do banco. Seguir o método de integração definido pela skill Git do projeto após autorização.
