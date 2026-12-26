# Easy Catálogo | Reconstrução incremental da landing

**Estado** — proposta em revisão. A implementação começa após aprovação da [direção criativa](landing-creative-direction.md), das condições comerciais e da [especificação](landing-visual-motion-spec.md).

A entrega substituirá a apresentação de `/`. A base estudada é `develop` em `29f8215`. A rota pública da loja, o painel, a autenticação, o formato de pedido e as regras de assinatura são integrações existentes. A proposta exige apenas mudanças de apresentação, dados fictícios locais e testes da landing. Nenhuma migração ou configuração de produção é necessária.

## Como trabalhar

Seguir o AGENTS.md e a skill Git. Partir de develop atualizada, conferir os guias da versão instalada do Next.js em `node_modules/next/dist/docs/` antes de escrever código e revisar os contratos na base efetiva. Manter commits pequenos. Em cada revisão, anexar capturas, lista de estados testados, medidas, pendências e forma de reverter.

A equipe pode investigar uma técnica ou componente durante a tarefa. Registrar origem, licença, ganho observado e custo de uma melhoria local. Ajustes de recorte, ritmo, foco ou carregamento cabem na tarefa. Mudanças de conceito, narrativa, ordem das áreas, oferta, arquitetura técnica, dependências ou fluxos do produto exigem aprovação antes da execução. Quando uma solução já atende ao aceite, seguir para a próxima entrega.

**Estratégia de integração.** Construir a nova composição em módulos locais da página. Manter o ponto de entrada atual até haver uma sequência estática completa. Para revisões intermediárias, conectar o conjunto em construção a `/` somente na árvore de trabalho local e restaurar o ponto de entrada antes de integrar módulos parciais. Evitar uma rota pública de demonstração, flags permanentes ou colisões com endereços de lojas. A troca definitiva acontece em um commit reversível depois das revisões. O desenvolvimento visual é incremental mesmo com uma única troca de entrada.

**Leitura por tarefa.** D indica a área A–F de [direção criativa](landing-creative-direction.md#o-percurso-visual). V indica o capítulo V1–V5 da [especificação](landing-visual-motion-spec.md). B, R e P indicam os registros da [pesquisa](landing-references.md). Cada tarefa usa as referências indicadas e o protocolo comum. Os números representam uma ordem possível, com dependências explícitas. Um módulo pode ser revisado isoladamente usando dados locais e o conjunto de seções disponível na árvore de trabalho.

## Entrega 1 · Base e primeira tela

### 00 · Confirmar contratos e medir a base

**Depende de** aprovação. **Consultar** D A, B e E, V5, P1, P5, P6 e B6.

Conferir os destinos públicos, a leitura da sessão, o suporte, os fragmentos, o exemplo e os preços. Verificar o comportamento de `/cadastro` e `/login` e a entrada em `/admin` com sessão válida. Inventariar dependências compartilhadas da vitrine, arquivos de mídia e seletores de teste.

**Aceite e validação.** Capturar a base em 390 e 1440 px e registrar rede, LCP, CLS, transferências e estado inicial. Executar `pnpm test:e2e tests/e2e/landing.spec.ts` nos dois projetos. Registrar falhas preexistentes. Listar as verificações semânticas a preservar e as expectativas de layout que precisarão mudar. A base serve para comparação funcional e de custo.

### 01 · Preparar as fotografias

**Depende de** 00. **Consultar** D B e C, V1 e V5, R2 e R3.

Produzir ou licenciar a foto da camiseta, a da bolsa e o detalhe de outra peça de lona. Planejar o recorte móvel, o detalhe de costura, a miniatura e as alternativas textuais. Preparar variantes de tamanho e registrar origem e licença. A fotografia precisa deixar uma área útil para a etiqueta em desktop.

**Aceite e validação.** Comparar os recortes em 320, 390, 820 e 1440 px com DPR 1 e 2. Aprovar a leitura da peça, a nitidez e o espaço livre. Medir bytes e verificar que a imagem não contém textos, dados privados ou marcas de terceiros.

### 02 · Estabelecer a composição local

**Depende de** 00. **Consultar** D A, V1, V2 e V5, R4, R8 e R9.

Preparar fontes, cores, grade, espaçamento, foco e superfícies da página em escopo próprio. Definir os limites de quebra pelo conteúdo. Usar componentes de servidor por padrão. Conferir os guias locais de CSS, fontes e componentes de servidor e cliente.

**Aceite e validação.** Provar a manchete e um parágrafo com fonte carregada e bloqueada. Verificar diacríticos, moeda, numerais e contraste. Comparar os estilos computados de uma loja pública e do painel com a base. Registrar peso das fontes e mudança de layout.

### 03 · Reconstruir acesso e navegação

**Depende de** 02. **Consultar** D A e F, V2 e V3, B6, R1, R7 e P6.

Compor marca, salto ao conteúdo, links, entrada e menu compacto. Preservar `#conteudo`, `#exemplo`, `#como-funciona`, `#recursos`, `#preco` e `#duvidas`. Manter os destinos da marca conforme a sessão. Oferecer o índice via navegação nativa quando o JavaScript estiver indisponível. Compartilhar apenas os dados de navegação necessários ao rodapé.

**Aceite e validação.** Validar com os destinos montados localmente. Conferir links com e sem sessão, Tab, Escape, toque, foco de destino, voltar e avançar. Testar o menu aberto durante redimensionamento. Medir as bordas da barra e verificar se o foco permanece visível em 320, 820, 1024, 1025 e 1100 px.

### 04 · Compor a abertura estática

**Depende de** 01, 02 e 03. **Consultar** D A e B, V1, V2 e V5, B1, R1, R2 e P6.

Montar manchete, texto, ações, prazo, fotografia, etiqueta e uma mensagem inicial gerada pelo formatador. Construir a versão estática primeiro. Reservar dimensões de mídia e verificar os guias locais de imagem.

**Aceite e validação.** Em 390 × 844, visualizar título, ação principal e início da foto. Em 1440 × 900, ver foto, referência e mensagem inicial. Conferir a ação “Ver exemplo” e a descrição acessível do teste. Verificar que o exemplo identifica a loja fictícia e que as duas referências estão junto às peças. Desativar JavaScript e bloquear a foto separadamente. Confirmar leitura, navegação e espaço estável.

### 05 · Ativar o pedido de exemplo

**Depende de** 04. **Consultar** D B, V3 e V5, B2, R5, R7 e P1.

Ligar quantidades e botões à mesma seleção local. Usar `buildWhatsAppMessage` e o formatador monetário do produto. Incluir restauração, estado vazio e anúncio breve da alteração. Manter uma única instância do exemplo, sem duplicar controles conforme a largura. Ajustar os testes de interação e remover apenas expectativas da apresentação anterior.

**Aceite e validação.** Partir de 1 e 0. Acrescentar bolsa e conferir R$ 138,90, depois remover a camiseta e conferir R$ 79,00. Testar zero, 99, toques rápidos, restauração e navegação por fragmento. Comparar texto e totais com o formatador. Usar teclado e leitor de tela. Conferir no painel de rede que nenhum gesto cria carrinho real, envia pedido ou dispara métrica.

**Revisão da entrega 1.** Mostrar a abertura em quatro larguras, o exemplo alterado e o estado vazio. Aprovar a leitura da promessa, o enquadramento e o comportamento da etiqueta antes de avançar para o acabamento.

## Entrega 2 · A loja e a decisão comercial

### 06 · Explicar o primeiro produto e a publicação

**Depende de** 01 e 02. **Consultar** D C, V1 e V2, B2, R4, P1 e P2.

Mostrar o recorte de detalhe e o exemplo sem nome nem preço. Montar as três linhas de publicação em ordem. Deixar espaço para o traço de ligação, inicialmente estático.

**Aceite e validação.** Conferir referência estável, texto “Preço a consultar”, pedido de confirmação e ausência de soma. Comparar com um item de preço zero e um pedido misto no formatador. Confirmar rascunho, e-mail, número válido e produto ativo com imagem antes de publicar. Revisar o trecho em 320 e 1440 px.

### 07 · Integrar a prévia de aparência

**Depende de** 01 e 02. **Consultar** D D, V2, V3 e V5, B3, R5, R7 e P3.

Integrar `Shopfront` em modo estático com dados locais e opções do produto. Montar os grupos de cor, alinhamento e tamanho. Separar o estado do exemplo de pedido. Manter a prévia sem ações de comércio.

**Aceite e validação.** Alterar Maré, Cacau e Noite, esquerda e centro, 24, 30 e 42 px. Restaurar e verificar a seleção inicial. Conferir contraste, leitor de tela, setas do teclado, alto contraste e quebra do título grande. Verificar que a cor do site, o pedido e as configurações da loja real permanecem independentes.

### 08 · Mostrar o endereço estável e a métrica

**Depende de** 02 e dos dados de exemplo definidos em 04. **Consultar** D D, V2, B3, P3 e P4.

Compor uma linha de edição da camiseta com referência e preço anterior e atual. Identificar o endereço como exemplo textual. Explicar o significado de sessão com clique no WhatsApp.

**Aceite e validação.** Conferir #P1001 e R$ 59,90 em todas as áreas. Identificar o preço anterior de R$ 69,90 sem depender do risco ou da cor. Testar a quebra do endereço, o texto ampliado e a ausência de navegação para uma loja fictícia. Conferir a distinção entre clique, envio e venda.

### 09 · Apresentar o Pro e a nota do Free

**Depende de** 02 e da aprovação comercial. **Consultar** D E, V2 e V3, B4, R7, P5 e P6.

Ler os dois preços da fonte compartilhada. Exibir valores simultâneos, unidades, início do teste, vencimento e confirmação manual. Compor a nota expansível do Free e a ação correta para cada sessão.

**Aceite e validação.** Confrontar com `src/lib/subscription.ts` e a operação descrita no README. Verificar 30 dias a partir da primeira publicação, R$ 34,90 por mês e R$ 349,90 por ano, por loja. Conferir que o Free aparece em preparação, com limites previstos e sem contratação. Adaptar os testes que hoje exigem alternância entre períodos para verificar a presença simultânea.

### 10 · Resolver dúvidas e fechar a página

**Depende de** 02 e 03. **Consultar** D F, V3, B4, R7, P1, P5 e P6.

Compor as cinco perguntas com controles nativos, chamada final e rodapé. Verificar a URL de suporte no servidor e omitir a ação quando inválida. Preservar a regra de configuração e o valor alternativo já usados pela aplicação. Manter a leitura do ano corrente e o índice da página.

**Aceite e validação.** Abrir duas respostas, fechar uma e voltar ao botão de criação pelo teclado. Conferir o acesso autenticado, marca, links de rodapé e suporte com configuração válida e inválida. Testar quando a resposta mais longa estiver aberta em 320 px.

### 11 · Revisar o percurso estático completo

**Depende de** 05 a 10. **Consultar** D A–F, V1 a V3, B6 e P6.

Montar todas as seções na entrada local. Verificar narrativa, hierarquia, conteúdo, espaço e ordem de leitura. Atualizar os testes de navegação e os contratos da apresentação. Identificar quais estilos antigos ainda são importados por telas externas à landing.

**Aceite e validação.** Percorrer os cinco fragmentos em ambas as direções. Verificar ausência de sobreposição, repetição de demonstrações e links mortos. Registrar uma captura integral e recortes por área em 390 e 1440 px. Usar a matriz de validação comum. Solicitar revisão visual antes de adicionar movimento.

## Entrega 3 · Movimento e integração

### 12 · Coreografar entrada e respostas

**Depende de** 11. **Consultar** D A, B e F, V4, B5, R7 e P1.

Aplicar a entrada breve da dobra e da linha, a resposta dos links e dos botões, o destaque da mudança do pedido e o indicador do FAQ. Tratar interrupção e preferência reduzida desde esta entrega.

**Aceite e validação.** Usar o painel de animações e gravação de quadros para verificar início, duração, fim e interrupção. Confirmar conteúdo visível no primeiro quadro. Repetir três toques antes do fim do destaque. Verificar que a última quantidade corresponde à mensagem e que a mudança de preferência interrompe os efeitos.

### 13 · Ligar detalhe e publicação à rolagem

**Depende de** 11 e 12. **Consultar** D C e F, V4, B5 e R6.

Aplicar entrada única aos fios e à dobra final. Ligar o traço da referência ao progresso local. Usar versão estática onde faltar suporte. Manter o movimento separado das ações de leitura.

**Aceite e validação.** Parar o traço em três posições e voltar pelo mesmo percurso. Comparar progresso e geometria na ida e na volta. Conferir chegada direta por âncora, rolagem rápida, retorno pelo histórico e aba oculta. A lista permanece legível em todos os quadros. Verificar que a revelação não se repete ao retornar.

### 14 · Avaliar profundidade da etiqueta

**Depende de** 12. **Consultar** D B, V4 e V5, B3 e B5.

Implementar em revisão isolada a sombra local associada ao ponteiro. Comparar a versão estática com a interativa. Manter o efeito apenas se o movimento melhora a percepção da dobra e preserva a leitura dos controles.

**Aceite e validação.** Testar centro, quatro extremos, saída, foco, pressão, toque e troca de preferência. Confirmar amplitude até 3 px e retorno ao centro. Inspecionar pintura e camadas no DevTools. Retirar a interação se causar repintura da foto, deslocamento de alvos ou trabalho contínuo em repouso.

### 15 · Auditar e integrar

**Depende de** 11 a 14. **Consultar** D A–F, V3 a V5, B6, R7, R9, P1, P5 e P6.

Revisar acessibilidade, desempenho e integração. Trocar o ponto de entrada em commit próprio. Remover a apresentação antiga em commit separado após verificar importações. Preservar componentes, estilos e assets utilizados em outros fluxos.

**Aceite e validação.** Passar pelo protocolo completo abaixo. Conferir a aplicação com sessão e sem sessão, a vitrine pública, o painel e a criação de uma loja de teste. Atualizar o relatório de revisão com a comparação antes e depois, decisões locais e pendências. A publicação depende da revisão do responsável.

## Validação comum

### Preparação

- Usar o PostgreSQL isolado com sufixo `_test` e `TEST_DATABASE_URL`. Seguir o [roteiro do projeto](../../README.md#-testes-e-qualidade-de-código) para migrações e seed. O Playwright usa a porta 3101 e os projetos Chromium e Mobile Chrome. Usar contas e produtos sintéticos.
- Em mudanças de código, executar `pnpm lint`, `pnpm typecheck` e os testes afetados. Para a mensagem, incluir `pnpm test tests/unit/foundation.test.ts`. Para integrações, revisar `tests/integration/catalog.test.ts`, `metrics.test.ts`, `register-user.test.ts` e `panel.test.ts` conforme o contrato envolvido.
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

Usar o mesmo computador, navegador, configuração de build de produção, dados, tamanho de janela e condições da tarefa 00. Fazer cinco recargas frias por perfil, com cache desativado. Registrar mediana e pior execução. Repetir uma carga quente. Medir desktop sem limitação e celular com CPU 4× mais lenta, 1,6 Mbps de download, 750 kbps de upload e latência de 150 ms. Registrar limites efetivamente aplicados.

- No trace do Chrome DevTools MCP, identificar o elemento LCP e decompor espera do servidor, início da transferência, download e atraso de renderização. Inspecionar eventos de layout e elementos responsáveis por CLS.
- Em rede, conferir tamanho transferido da imagem escolhida, arquivos de fonte, pacotes exclusivos da página, requisições duplicadas e carregamento de mídia abaixo da dobra.
- Gravar 10 segundos de rolagem, sequência rápida de quantidades, mudança de paleta e FAQ. Examinar tarefas acima de 50 ms, repinturas, camadas e tempo da ação até a próxima pintura. Comparar repouso com página oculta.
- Confrontar resultados com V5. Investigar regressões na primeira pintura e na resposta dos controles antes de aprovar. Usar métricas de laboratório para diagnóstico. A avaliação do percentil 75 de campo exige dados reais após o lançamento.

## Encerramento e reversão

A aprovação final exige revisão dos fluxos do visitante e do lojista autenticado, preço correto, conteúdo legível, foco acessível, movimento reduzido integral e resultados documentados nos dois perfis de navegador. Registrar evidências de falha e correção, decisões de implementação, limites da medição e verificações ainda pendentes.

Em caso de regressão, reverter primeiro a remoção dos módulos antigos e depois a troca da entrada. Verificar `/`, as âncoras, a criação de loja e o acesso ao painel. A reversão desta apresentação dispensa restauração do banco. Seguir o método de integração definido pela skill Git do projeto após autorização.
