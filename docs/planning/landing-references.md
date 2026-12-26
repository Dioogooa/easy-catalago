# Easy Catálogo | Referências e decisões de adaptação

Pesquisa de 26 de dezembro de 2026 · [Direção](landing-creative-direction.md) · [Especificação](landing-visual-motion-spec.md) · [Execução](landing-implementation-plan.md)

Os identificadores B, R e P permitem consultar só as fontes pertinentes a cada tarefa. Os fatos observados, as medições do relatório anterior e as hipóteses de design têm origens diferentes. As decisões de adaptação são propostas para o Easy Catálogo.

## B · Bcommercy

Leitura integral de `docs/landing page/bcommercy-analise.md` e inspeção das 44 imagens de `docs/landing page/evidencias/`. O material está na árvore de trabalho original e no commit local `d75ea5f` de `feature/docs-landing-bcommercy`. A base `develop` em `29f8215` ainda não contém essas evidências. Os nomes abaixo são relativos ao diretório de evidências. O relatório de 24 de dezembro traz medições de laboratório com Chrome DevTools MCP. [Página de referência](https://bcommercy.com.br/)

### B1 · Hierarquia e ritmo

**Evidência.** Seções 1, 2, 3.1 a 3.3 e 6. Em `inicio.jpeg`, o prazo ganha peso e cor, e o notebook ocupa quase toda a metade direita. `entrada.jpeg` documenta a chegada em tempos diferentes. A faixa de palavras separa o hero dos benefícios. `ancora.jpeg`, `faixa.jpeg` e `passos.jpeg` mostram a troca entre texto, capturas e o tablet. Os eixos de 1343, 1152 e 1040 px variam a densidade. O H1 em Sora mede cerca de 62 px a 1440 px. A página chega a aproximadamente 14 telas no desktop e 18,5 no celular.

**Decisão.** Usar a escala do objeto para dar uma prova à manchete. A fotografia ocupa a faixa abaixo do título, ao lado da mensagem que o comprador enviaria. Alternar uma largura ampla de 1280 px com uma coluna de leitura de 760 px. O ritmo vem do espaço entre objetos, da passagem do papel ao azul e da mudança de escala. Dispensar a faixa repetida de benefícios e a sequência de aparelhos. O cadastro é feito pelo lojista e o prazo relevante é o início do teste.

### B2 · O mesmo objeto em dois estados

**Evidência.** Seções 3.4, 3.5 e 4.4 a 4.6. Em `lia.jpeg` a mão e o telefone situam a conversa. Em `fotos.jpeg`, `estudio.jpeg` e `celular.jpeg`, a embalagem permanece reconhecível enquanto muda o enquadramento. O comparador usa um controle de 0 a 100 sobre duas imagens. A introdução automática chegou a 70,59% enquanto o valor acessível ficou em 50. O foco do campo transparente é difícil de localizar. A faixa de imagens avança mesmo com a preferência de movimento reduzido.

**Decisão.** Conservar o ponto de reconhecimento, a referência. No Easy Catálogo, o mesmo código acompanha foto, pedido e edição de preço. O gesto de adicionar a bolsa muda o texto de verdade. Usar um estado único e controles explícitos. Descartar a simulação de tratamento de fotos e o assistente de cadastro, serviços da outra empresa. A demonstração começa preenchida para que o visitante compreenda a ação antes de tocar.

### B3 · Prova de autonomia e profundidade

**Evidência.** Seções 3.6, 3.7, 4.3 e 4.7. `catalogos.jpeg` usa vizinhos menores e desfocados para indicar continuação. `painel.jpeg` sobrepõe avisos à captura, e `recursos.jpeg` detalha funcionalidades. O carrossel avança em 4,5 s mesmo com foco. O carregamento remoto de exemplos falhou naquela sessão por CORS e sobraram seis exemplos locais. Os avisos combinam flutuação e deslocamento de até 10 px com o ponteiro. A última posição pode persistir.

**Decisão.** Mostrar uma loja de exemplo com dados locais. A pessoa muda a aparência por radios, com o produto e o nome estáveis. A dobra sobre a fotografia estabelece profundidade. Apenas a pequena sombra responde ao ponteiro e retorna ao centro. A prévia real demonstra autonomia sem exigir um catálogo de casos, uma API externa, notificações fictícias ou avanço automático.

### B4 · Da dúvida à decisão

**Evidência.** Seções 3.8 a 3.12, 4.8 e 5. `orcamento.jpeg`, `inclui.jpeg` e `garantia.jpeg` aproximam condições e ação. `duvidas.jpeg`, `faq-preco.jpeg` e `faq-fim.jpeg` mostram a leitura em duas colunas com contexto aderente. `fecho.jpeg` retoma a imagem de abertura. `rodape.jpeg` devolve o índice. A ação volta ao orçamento, de onde parte o contato. A resposta do FAQ anima altura por 420 ms e fecha a anterior.

**Decisão.** Reunir prazo, preço e destino em um único campo de leitura. Para o Easy Catálogo a ação final leva diretamente à criação da loja. O leitor pode comparar respostas abertas sem reposicionamento automático. O canto de papel retorna na chamada final. A garantia da referência pertence à oferta dela.

### B5 · Movimento, acessibilidade e limites

**Evidência.** Seções 4 a 7. A abertura tem tempos entre 600 e 1700 ms, com botões chegando a 1950 ms. Dois observadores coordenam 42 revelações e permitem repetição. O telefone da Lia responde ao progresso com interpolação por quadro e ainda se move depois da parada. Faixas, halos e flutuações têm relógios próprios. A combinação de CSS e rotinas manuais mantém movimentos em `movimento-reduzido.jpeg` e na inspeção registrada. O relatório encontrou 356 ms de LCP e CLS zero numa recarga sem limitação de rede. Cerca de 81% do LCP ocorreu após a transferência. São medidas da sessão, sem atribuição causal e sem INP de campo.

**Decisão.** Separar resposta breve, entrada única e progresso reversível. Deixar conteúdo e CTA visíveis na primeira pintura. A borda acompanha a rolagem diretamente e o destaque de mensagem acompanha a ação. Desativar CSS e controladores pela mesma preferência, inclusive durante a visita. Usar tempo de renderização após a transferência como diagnóstico do LCP. Nenhuma meta do Easy Catálogo deriva do resultado de laboratório da outra página.

### B6 · Leitura entre larguras

**Evidência.** Seção 6. A série `mobile-real` inclui abertura, benefícios, passos, Lia, fotos, catálogos, painel, orçamento, FAQ, fecho e rodapé. A série `tablet-real` inclui abertura, passos, Lia, fotos, catálogos, painel, orçamento, FAQ e fecho. A ordem do texto em relação à imagem muda, e o CTA antecede o objeto na abertura móvel. A captura do painel perde legibilidade quando reduzida. Em `estreito-real.jpeg` e `estreito-rolagem.jpeg`, parte da ação fica fora da tela a 320 px. `desktop-limite.jpeg` mostra o excesso a 1025 px. O relatório também registra excesso em 1100 px e texto desalinhado em 820 px.

**Decisão.** Preservar a prioridade das ações no celular. Reorganizar conteúdo real em vez de reduzir uma captura. Testar a soma das larguras do cabeçalho antes de revelar navegação extensa. Conferir limites dos elementos, além da largura do documento. Usar as larguras problemáticas da referência como casos de regressão.

## R · Pesquisa complementar

Inspeção com Chrome DevTools MCP em perfil isolado, em 1280 × 800. As verificações em 390 × 844 abaixo são redimensionamentos de janela. O registro descreve o quadro ou o gesto observado. Os materiais externos são referências de estudo. A proposta usa arte própria e componentes do projeto.

### R1 · Linear, uma promessa e uma prova

**Observação.** A abertura associa uma frase curta sobre o trabalho das equipes a uma vista do produto logo abaixo. Em 390 px, a navegação condensa em um botão, o acesso permanece visível e os dois caminhos aparecem antes da interface. O recorte da interface mostra apenas parte do contexto.

**Aplicação.** Em uma tela pequena o primeiro gesto deve estar ao alcance antes de a pessoa estudar a demonstração. Usar uma manchete e dois destinos. Na prova, manter o texto do pedido legível em vez de cortar a interface. [Linear](https://linear.app/)

### R2 · Shopify Brasil, o trabalho de quem vende

**Observação.** Na abertura inspecionada, a imagem de uma pessoa manipulando uma peça ocupa a tela. Manchete e ação ficam sobre uma área escura. O assunto do quadro é a atividade de quem vende.

**Aplicação.** A materialidade da mercadoria aproxima a página da rotina de uma loja. Usar foto de tecido em luz lateral, com manchete em área opaca. Evitar vídeo de fundo e promessas de automação. [Shopify Brasil](https://www.shopify.com/br)

### R3 · Readymag, um plano de leitura sobre outro

**Observação.** Dois quadros de abertura em desktop exibiram composições diferentes atrás de um bloco branco com uma ação nítida. Ao redimensionar para 390 px, parte do bloco central ficou fora do quadro. A sessão também registrou uma resposta 503. A observação móvel vale para esse carregamento.

**Aplicação.** O plano opaco permite encostar texto e foto com contraste previsível. Usar uma única etiqueta na borda da fotografia, deslocando-a para o fluxo em telas pequenas. Dispensar a colagem animada, que competiria com a leitura do pedido. [Readymag](https://readymag.com/)

### R4 · Typewolf e Exat, tipografia como demonstração

**Observação.** No Typewolf, o nome de cada projeto e a identificação das famílias ficam junto da amostra visual. A repetição dá ao leitor uma maneira de comparar exemplos. O estudo de desenvolvimento do Exat descreve a exploração de eixos tipográficos e painéis cujo movimento acompanha a rolagem.

**Aplicação.** Fazer a identificação acompanhar cada produto. Separar o desenho expressivo da manchete da precisão dos números. Usar a rolagem para ligar os registros da mesma peça. A leitura da referência exige algarismos estáveis, por isso os eixos da fonte permanecem fixos. [Typewolf](https://www.typewolf.com/) · [Estudo do Exat no Codrops](https://tympanus.net/codrops/2026/04/10/the-exat-microsite-pushing-a-typography-showcase-to-new-creative-extremes/)

### R5 · Radix, escolha única e retorno imediato

**Teste isolado.** Na demonstração View density, o estado inicial era Default. Após clicar na opção e pressionar ArrowDown, o snapshot de acessibilidade mostrou Comfortable marcada e focada, com Default desmarcada. O exemplo permite testar uma interação específica antes de escolher uma biblioteca.

**Aplicação.** Usar grupos nativos para cor, alinhamento e tamanho, com seleção visível e foco independente. Cada alteração modifica a prévia. O componente aberto do Radix é referência para comportamento. Os radios nativos já cobrem o caso. [Radio Group do Radix](https://www.radix-ui.com/primitives/docs/components/radio-group) · [Padrão de teclado do W3C](https://www.w3.org/WAI/ARIA/apg/patterns/radio/)

### R6 · Progresso de rolagem e interrupção

**Teste isolado.** Na demonstração CSS de barra de leitura, o documento media 4044 px e a janela 800 px. A inspeção da linha do tempo registrou progresso 0 no topo, aproximadamente 0,5 em Y 1622 e 0 no retorno ao topo. O exemplo usa `ScrollTimeline` de documento. A proposta usa visibilidade local de uma seção, cuja faixa precisa de teste próprio.

**Aplicação.** A linha de conexão acompanha o progresso, enquanto a entrada da lista responde apenas à primeira interseção. Motion documenta essa distinção e oferece uma alternativa em JavaScript. Para um traço decorativo basta CSS com detecção de suporte e versão estática. Evitar um observador de rolagem global e interpolação por quadro. [Demonstração de Bramus](https://scroll-driven-animations.style/demos/progress-bar/css/) · [Guias de animação por rolagem](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations) · [Motion scroll](https://motion.dev/docs/scroll)

### R7 · Estado, foco e preferência de movimento

**Princípio.** As regras de acessibilidade aplicáveis incluem contraste, reflow, foco desobstruído, tamanho de alvo e alternativas ao arraste. Consultas de mídia podem mudar em tempo de execução. A Web Animations API permite cancelar um efeito ainda ativo. A interrupção pode rejeitar a promessa de conclusão.

**Aplicação.** Indicar estado por texto, forma e cor. Preservar foco na mudança de quantidade. Animar apenas o indicador da pergunta, com resposta nativa. Cancelar destaques antigos antes de repetir. A preferência reduzida precisa atingir também os controladores JavaScript. [WCAG 2.2](https://www.w3.org/WAI/WCAG22/quickref/) · [Consulta de mídia](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia) · [Cancelamento de animação](https://developer.mozilla.org/en-US/docs/Web/API/Animation/cancel)

### R8 · Tipografia

**Origem.** Fraunces oferece controle de peso e tamanho óptico. Source Sans foi desenhada para interfaces. Os dois repositórios indicam licença OFL 1.1.

**Aplicação.** Reservar a serifa para manchetes e prazo. Usar Source Sans 3 no corpo e nos controles para preservar legibilidade em dimensões pequenas. Verificar no arquivo escolhido os algarismos tabulares, acentos, travessão e símbolos monetários. Registrar versão, licença e origem dos arquivos locais antes de distribuir. [Fraunces](https://github.com/undercasetype/Fraunces) · [Source Sans](https://github.com/adobe-fonts/source-sans)

### R9 · Entrega e desempenho

**Princípio.** O App Router permite manter conteúdo no servidor e delimitar módulos interativos. A estratégia de prioridade de imagem depende do provável elemento LCP. Os limites de Core Web Vitals são referências de campo.

**Aplicação.** Renderizar a mensagem inicial no servidor. Isolar os controles e medir a carga da vitrine de exemplo. Conferir o elemento LCP em cada largura antes de priorizar a imagem. Usar o percentil 75 de usuários reais para avaliar as metas após lançamento. [Componentes de servidor e cliente](https://nextjs.org/docs/app/getting-started/server-and-client-components) · [Imagens no Next.js](https://nextjs.org/docs/app/api-reference/components/image) · [Web Vitals](https://web.dev/articles/vitals)

## P · Evidência do produto

Fontes verificadas na base `29f8215`. O [README](../../README.md) descreve a operação. A implementação e os testes permitem distinguir um recurso disponível de uma intenção comercial. Os caminhos são relativos à raiz.

| ID | Fonte e observação | Uso na proposta |
| --- | --- | --- |
| P1 | `src/lib/whatsapp/index.ts`, `src/app/storefront.tsx`, `src/app/order-actions.ts` e `tests/unit/foundation.test.ts`. O formatador inclui referência, quantidade, valor e resumo. O servidor confere a seleção antes de abrir ou copiar. | Exemplo com o mesmo formatador. Mudanças no pedido real pedem revisão. A prévia da landing é isolada. |
| P2 | `src/modules/auth/services/register.user.ts`, `src/app/admin/manage.ts`, `src/lib/shop.ts` e `tests/integration/register-user.test.ts`. Conta e loja são criadas juntas. A publicação exige e-mail confirmado, número válido e peça ativa com imagem. | Mostrar a foto como exigência do produto e explicar as demais condições de publicação. |
| P3 | `src/lib/design.ts`, `src/app/shopfront.tsx`, `src/app/home-appearance-demo.tsx` e `tests/e2e/landing.spec.ts`. Paletas, tamanho e alinhamento já têm semântica e valores definidos. A vitrine oferece busca por nome ou referência. | Reusar o modo estático e as opções reais. Recriar livremente a apresentação. |
| P4 | `src/lib/public-shop.ts`, `src/lib/metrics.ts`, `tests/integration/metrics.test.ts` e migração `20261209160000_allow_empty_published_storefront`. O endereço fica protegido após publicar. A métrica de clique agrupa sessões. | Usar um exemplo de alteração de preço com endereço estável. Explicar a métrica sem contagem fictícia de vendas. |
| P5 | `src/lib/subscription.ts`, `src/app/admin/plan.tsx`, `src/app/home-pricing.tsx`, `tests/e2e/landing.spec.ts` e README, fases 4 e 5. A operação registra R$ 34,90 mensais ou R$ 349,90 anuais. O Free está em preparação. | A seção operacional esclarece o preço anual além da mensalidade do plano de execução. A nota do Free descreve uma proposta futura. |
| P6 | `src/app/page.tsx`, `src/app/session.ts`, `src/app/home-links.tsx`, `src/app/home-footer.tsx` e `tests/e2e/landing.spec.ts`. Sessão, fragmentos, contato e chamadas são contratos de navegação. | Preservar destinos, acesso e suporte configurado. A composição, os nomes internos e a ordem visual podem mudar. |

O roteiro de validação futura usa essas fontes como ponto de partida. Os testes da aplicação foram lidos nesta etapa de planejamento. A pesquisa não mediu conversão, preferência de lojistas nem desempenho de uma nova página.
