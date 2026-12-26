# Easy Catálogo | Referências e decisões de adaptação

Pesquisa de 26 de dezembro de 2026 · [Direção](landing-creative-direction.md) · [Especificação](landing-visual-motion-spec.md) · [Execução](landing-implementation-plan.md)

Os identificadores M, B, R e P permitem consultar só as fontes pertinentes a cada tarefa. Os fatos observados, as medições do relatório anterior e as hipóteses de design têm origens diferentes. As decisões de adaptação são propostas para o Easy Catálogo.

## M · Como o movimento conta a história

### M1 · Chegada, convergência e repetição

Releitura do capítulo 4 do relatório, do quadro intermediário `entrada.jpeg`, do quadro final `inicio.jpeg` e dos registros de movimento. Na Bcommercy o título parte 50 ms depois do notebook e chega 1050 ms antes dele. O deslocamento lateral de até 440 px continua depois que o texto já se tornou legível. É esse desacordo entre distâncias e tempos de chegada que dá peso ao objeto. A nova abertura dá às fotos percursos opostos e fins separados por apenas 70 ms. A etiqueta chega 30 ms antes da segunda foto. Assim, três trajetórias terminam como um único gesto.

O capítulo 4.2 revela uma hierarquia de movimentos. Duas metades convergem de ±56 px, um grupo ganha escala a partir de 0,93 e sequências sobem 40 px. A presença de desfoque e a desaceleração longa favorecem a passagem de plano. Os 160 px extras de saída amortecem pequenos retornos. Na cena C, transferimos essas qualidades para a foto ampliada, a manchete oposta e uma sequência com intervalos decrescentes de 105 e 70 ms. A foto reage à volta. A lista permanece disponível para releitura.

### M2 · O que faz o telefone da Lia parecer pesado

No capítulo 4.4, o invólucro entra por tempo e a mão com o telefone sobe por distância. A imagem pode partir de 45% da própria altura. O percurso estimado é de 320 px em desktop e 182 px em celular. A posição da seção determina o alvo. A cada quadro, o objeto percorre 8,5% do erro restante. Uma parada brusca deixa a mão terminar o gesto. A mesma correção leva cerca de 26 quadros para eliminar 90% do erro, aproximadamente 430 ms a 60 Hz e 217 ms a 120 Hz. A diferença é visualmente relevante para quem troca de dispositivo.

Na travessia, a folha conserva a entrada ampla pela base e a etiqueta ganha uma trajetória própria. A folha termina a 81% e recebe o objeto até 98%. A hipótese é que uma referência leve deva acompanhar o dedo mais de perto do que um telefone. Ensaiamos uma constante de 105 ms, com erro amortecido pelo tempo real. Comparar no próximo ensaio o mapeamento direto, 105 ms e 185 ms, este último próximo da sensação calculada da Lia a 60 Hz. Julgar pausas e inversões em vídeo.

### M3 · Ambiente, gesto e troca de posição

Nos capítulos 4.3, 4.5, 4.6 e 4.7, o notebook se desloca ±11 px, o tablet flutua 14 px e os avisos do painel têm fases opostas. A faixa anda 35 px/s e admite arraste. A comparação move a divisória de 50% a 72%, volta, alcança 28% e repousa. O carrossel compensa a posição após reordenar as peças e desliza 980 px em 800 ms, enquanto escala e foco mudam.

A transferência mais importante é a continuidade entre dois lugares. Na cena D duas fotos soltas chegam às células reais da vitrine. A ordem de chegada identifica qual peça observar primeiro. A troca de paletas adota direção e resistência de gesto do carrossel. A amostra reage durante o arraste e o tema muda só ao confirmar. A mesma seleção alimenta rádio, visual e anúncio. Em A, a flutuação tem um ciclo curto e a aproximação do ponteiro toma o controle. A passagem para B absorve a posição corrente para evitar um salto.

### M4 · O que acontece entre dois estados

Nos capítulos 4.8 e 4.9 a resposta do FAQ anima até a altura medida em 420 ms. A haste termina em 350 ms. A pergunta indica a intenção enquanto o texto ainda se acomoda. O cabeçalho e o hover de vários itens dividem propriedades com a entrada, e algumas transições efetivas divergem da regra isolada. Na proposta, o sinal antecipa o fim natural da expansão. As entradas de seção e as respostas de controle têm elementos distintos como alvo. O preço compara duas linhas em um só campo de leitura.

O método também incorpora a coreografia por papel, a interrupção a partir da posição corrente e a verificação por gravação das skills locais de coreografia, engenharia de design de Emil Kowalski, UI/UX e desempenho. O foco da revisão é o instante em que um objeto entrega a atenção ao próximo.

### M5 · Ensaio registrado em navegador

**Evidência visual.** [Desktop 1280 × 800, 12,24 s](evidencias/etiqueta-desktop.webm) e [celular 390 × 844, 12,72 s](evidencias/etiqueta-celular.webm). O Playwright gravou em Chromium a entrada, a rolagem programada com pausas, o clique ou toque para incluir a bolsa e o retorno. O ensaio usa as imagens locais `atelie-camiseta.webp` e `atelie-bolsa.webp`. A prévia abreviada e o botão único servem ao teste espacial. A montagem da vitrine e o formulário de quantidades completo ainda precisam de protótipos.

**Descoberta.** No primeiro ensaio móvel a referência passava sobre o título enquanto a folha subia. Reordenamos a folha estreita para receber a etiqueta no alto. No desktop a etiqueta chega de lado, depois que a linha estaciona. Uma faixa opaca no cabeçalho evita que o título atravesse a marca. A gravação permite conferir os dois ajustes durante o retorno.

**Medição separada dos filmes.** Chrome DevTools MCP em perfil isolado, arquivo local, DPR 1. Uma execução instrumentada por perfil após a entrada. Três percursos lineares de 1250 ms cada, com 700 ms de acomodação a cada parada, topo → fim → 34% → fim. Clique na inclusão da bolsa, inspeção da soma e mudança de preferência em execução. Os intervalos são de callbacks de `requestAnimationFrame`. A coleta inclui a própria rolagem programada.

| Observação | 1280 × 800 · CPU 1× | 390 × 844 · toque e CPU 4× mais lenta |
| --- | ---: | ---: |
| Deslocamento da página até o encaixe | 736 px | 776 px |
| Coordenadas X/Y da etiqueta nas duas chegadas | 726 / 354 px | 43 / 392 px |
| Desvio absoluto no encaixe, X / Y | 0,19 / 0,41 px | 0,39 / 0,36 px |
| Amostras, mediana, p95 e maior intervalo | 846 · 6,9 / 7,0 / 13,8 ms | 846 · 6,9 / 7,1 / 8,1 ms |
| Layouts e duração somada | 7 · 1,04 ms | 7 · 5,24 ms |
| Pinturas e duração somada | 18 · 0,95 ms | 24 · 6,02 ms |
| Maior tarefa na thread principal | 8,23 ms | 51,57 ms |
| Total após a ação e depois de reduzir movimento | R$ 138,90 | R$ 138,90 |
| Altura do documento no modo reduzido | 800 px | 844 px |

A tarefa móvel de 51,57 ms contém 49,57 ms de `CpuProfiler::StartProfiling`. O trace também registra 789 atualizações da árvore de estilos no perfil móvel, 438,4 ms somados. Próximo teste, comparar o custo de escrever todas as transformações com o de atualizar somente os intervalos ativos. Os tempos podem estar aninhados. A amostragem em navegador headless não mede quadros exibidos em aparelho físico. Testar por toque real, verificar a GPU e repetir o percurso com a página integrada antes de aprovar fluidez.

### M6 · Escolha técnica e custo medido

**Proposta inicial.** Começar com CSS para as entradas autônomas, WAAPI para interrupção e correção de layout, IntersectionObserver para ativação e um controlador local de progresso amortecido em B. O ensaio demonstrou o encaixe nos dois sentidos. A montagem da vitrine em D é o teste decisivo para escolher entre estender o controlador e adotar uma linha do tempo com ScrollTrigger.

| Recurso | O que resolve | Compatibilidade, manutenção e custo |
| --- | --- | --- |
| CSS Animations e transições | Abertura, máscara, pressão, resposta de cor e flutuação. | Nenhum pacote JS. As propriedades independentes evitam disputa. Testar recorte e desfoque por navegador. [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Animations/Using) |
| CSS Scroll-driven Animations | Progresso geométrico local da macro em C. | Nenhum pacote JS. Testar suporte a timeline e intervalos. Quadro final como alternativa. O atraso amortecido de B requer outro mecanismo. [Chrome](https://developer.chrome.com/docs/css-ui/scroll-driven-animations) |
| Web Animations API | Cancelar e inverter uma animação, mudar a altura do FAQ e reposicionar o total. | Nenhum pacote JS. Medições de altura podem exigir layout. Tratar cancelamento, término e retirada de estilos. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API) |
| IntersectionObserver | Gatilho de entrada, tolerância de saída e suspensão. | Entrega assíncrona, sem pacote JS. Observar marcadores imóveis. O progresso por quadro fica a cargo do controlador. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) |
| Motion | `scroll` para acompanhamento de elemento. Layout compartilhado e molas para alterações de composição. | A versão React simplifica a passagem entre elementos montados. Medir custo de montagem, correção de escala e mudança de texto. A camada híbrida usa timelines do navegador quando possível. [Scroll](https://motion.dev/docs/scroll) · [Layout](https://motion.dev/docs/react-layout-animations) · [Carga seletiva](https://motion.dev/docs/react-reduce-bundle-size) |
| GSAP e ScrollTrigger | Sequências com posições relativas, sobreposição e `scrub` numérico para aproximar o gesto do alvo. | Útil se a montagem de D requerer trilhas coordenadas e pontos de retorno complexos. Ensaiar sem captura de scroll. Medir custo por quadro, recálculo, desmontagem e licença da versão. [ScrollTrigger](https://github.com/greensock/GSAP/blob/master/src/ScrollTrigger.js) · [Timeline](https://github.com/greensock/GSAP/blob/master/types/timeline.d.ts) |
| Lenis | Suavização da roda na página inteira. | Adicionaria outro relógio entre gesto e posição, além de exigir coordenação com âncoras e toque. O efeito desejado é local à folha e às fotos. Manter rolagem nativa. [Lenis](https://github.com/darkroomengineering/lenis) |

**Medição de pacotes em ambiente temporário.** Exportações de navegador em ESM com esbuild 0.28.2, minificação, React e React DOM externos e gzip nível 9. Valores em bytes. Cada linha representa um pacote independente. O total do Next.js dependerá da importação e do código compartilhado.

| Versão e exportações medidas | Minificado | Gzip |
| --- | ---: | ---: |
| Motion 15.0.3 · scroll | 8.796 | 3.949 |
| Motion 15.0.3 · scroll, animate, inView, spring | 88.706 | 33.932 |
| Motion 15.0.3 · motion/react com motion, AnimatePresence, useScroll, useSpring e useTransform | 177.559 | 64.447 |
| GSAP 3.15.1 · gsap e ScrollTrigger | 115.754 | 45.445 |
| Lenis 1.3.32 · exportação padrão | 24.560 | 6.958 |

A decisão compara clareza da trajetória, reação à inversão, estabilidade do foco, manutenção e custo. Repetir a mesma sequência com as duas arquiteturas em D. Se o motor de linha do tempo eliminar correções manuais ou melhorar perceptivelmente a reversão com custo aceitável, submeter a escolha com filmes e medições. Evitar dois motores para o mesmo gesto. A comparação de bytes ainda não é um ensaio de desempenho de cada biblioteca.

## B · Bcommercy

Leitura integral de `docs/landing page/bcommercy-analise.md` e inspeção das 44 imagens de `docs/landing page/evidencias/`. O material está na árvore de trabalho original e no commit local `d75ea5f` de `feature/docs-landing-bcommercy`. A base `develop` em `29f8215` ainda não contém essas evidências. Os nomes abaixo são relativos ao diretório de evidências. O relatório de 24 de dezembro traz medições de laboratório com Chrome DevTools MCP. [Página de referência](https://bcommercy.com.br/)

### B1 · Hierarquia e ritmo

**Evidência.** Seções 1, 2, 3.1 a 3.3 e 6. Em `inicio.jpeg`, o prazo ganha peso e cor, e o notebook ocupa quase toda a metade direita. `entrada.jpeg` documenta a chegada em tempos diferentes. A faixa de palavras separa o hero dos benefícios. `ancora.jpeg`, `faixa.jpeg` e `passos.jpeg` mostram a troca entre texto, capturas e o tablet. Os eixos de 1343, 1152 e 1040 px variam a densidade. O H1 em Sora mede cerca de 62 px a 1440 px. A página chega a aproximadamente 14 telas no desktop e 18,5 no celular.

**Decisão.** Usar a escala do objeto para dar uma prova à manchete. As fotos se encontram sob o título e recuam quando a mensagem entra. Alternar uma largura ampla de 1280 px com uma coluna de leitura de 760 px. O ritmo vem do espaço entre objetos, da passagem do papel ao coral e ao petróleo e da mudança de escala. Dispensar a faixa repetida de benefícios e a sequência de aparelhos. O cadastro é feito pelo lojista e o prazo relevante é o início do teste.

### B2 · O mesmo objeto em dois estados

**Evidência.** Seções 3.4, 3.5 e 4.4 a 4.6. Em `lia.jpeg` a mão e o telefone situam a conversa. Em `fotos.jpeg`, `estudio.jpeg` e `celular.jpeg`, a embalagem permanece reconhecível enquanto muda o enquadramento. O comparador usa um controle de 0 a 100 sobre duas imagens. A introdução automática chegou a 70,59% enquanto o valor acessível ficou em 50. O foco do campo transparente é difícil de localizar. A faixa de imagens avança mesmo com a preferência de movimento reduzido.

**Decisão.** Conservar o ponto de reconhecimento, a referência. No Easy Catálogo, o mesmo código acompanha foto, pedido e edição de preço. O gesto de adicionar a bolsa muda o texto de verdade. Usar um estado único e controles explícitos. Descartar a simulação de tratamento de fotos e o assistente de cadastro, serviços da outra empresa. A demonstração começa preenchida para que o visitante compreenda a ação antes de tocar.

### B3 · Prova de autonomia e profundidade

**Evidência.** Seções 3.6, 3.7, 4.3 e 4.7. `catalogos.jpeg` usa vizinhos menores e desfocados para indicar continuação. `painel.jpeg` sobrepõe avisos à captura, e `recursos.jpeg` detalha funcionalidades. O carrossel avança em 4,5 s mesmo com foco. O carregamento remoto de exemplos falhou naquela sessão por CORS e sobraram seis exemplos locais. Os avisos combinam flutuação e deslocamento de até 10 px com o ponteiro. A última posição pode persistir.

**Decisão.** Mostrar uma loja de exemplo com dados locais. A pessoa muda a aparência por botões de opção, com o produto e o nome estáveis. As duas fotos trabalham em profundidades diferentes e reagem ao ponteiro em sentidos opostos. O gesto horizontal sobre a prévia muda a paleta. A prévia real demonstra autonomia sem exigir um catálogo de casos, uma API externa, notificações fictícias ou avanço automático.

### B4 · Da dúvida à decisão

**Evidência.** Seções 3.8 a 3.12, 4.8 e 5. `orcamento.jpeg`, `inclui.jpeg` e `garantia.jpeg` aproximam condições e ação. `duvidas.jpeg`, `faq-preco.jpeg` e `faq-fim.jpeg` mostram a leitura em duas colunas com contexto aderente. `fecho.jpeg` retoma a imagem de abertura. `rodape.jpeg` devolve o índice. A ação volta ao orçamento, de onde parte o contato. A resposta do FAQ anima altura por 420 ms e fecha a anterior.

**Decisão.** Reunir prazo, preço e destino em um único campo de leitura. Para o Easy Catálogo a ação final leva diretamente à criação da loja. O leitor pode comparar respostas abertas sem reposicionamento automático. As fotos da abertura voltam nas bordas da chamada final. A garantia da referência pertence à oferta dela.

### B5 · Movimento, acessibilidade e limites

**Evidência.** Seções 4 a 7. A abertura tem tempos entre 600 e 1700 ms, com botões chegando a 1950 ms. Dois observadores coordenam 42 revelações e permitem repetição. O telefone da Lia responde ao progresso com interpolação por quadro e ainda se move depois da parada. Faixas, halos e flutuações têm relógios próprios. A combinação de CSS e rotinas manuais mantém movimentos em `movimento-reduzido.jpeg` e na inspeção registrada. O relatório encontrou 356 ms de LCP e CLS zero numa recarga sem limitação de rede. Cerca de 81% do LCP ocorreu após a transferência. São medidas da sessão, sem atribuição causal e sem INP de campo.

**Decisão.** Separar resposta breve, entrada única e progresso reversível. Deixar conteúdo e CTA visíveis na primeira pintura. A etiqueta acompanha o progresso amortecido e a linha do pedido acompanha a escolha. Desativar as animações CSS e os controladores pela mesma preferência, inclusive durante a visita. Usar tempo de renderização após a transferência como diagnóstico do LCP. Nenhuma meta do Easy Catálogo deriva do resultado de laboratório da outra página.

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

**Aplicação.** O plano opaco permite encostar texto e foto com contraste previsível. Usar a etiqueta como objeto que separa as camadas da foto e da mensagem. No celular a etiqueta encaixa acima do título da folha. Dispensar a colagem animada, que competiria com a leitura do pedido. [Readymag](https://readymag.com/)

### R4 · Typewolf e Exat, tipografia como demonstração

**Observação.** No Typewolf, o nome de cada projeto e a identificação das famílias ficam junto da amostra visual. A repetição dá ao leitor uma maneira de comparar exemplos. O estudo de desenvolvimento do Exat descreve a exploração de eixos tipográficos e painéis cujo movimento acompanha a rolagem.

**Aplicação.** Fazer a identificação acompanhar cada produto. Separar o desenho expressivo da manchete da precisão dos números. Usar a rolagem para levar a referência da foto à mensagem. A leitura da referência exige algarismos estáveis, por isso os eixos da fonte permanecem fixos. [Typewolf](https://www.typewolf.com/) · [Estudo do Exat no Codrops](https://tympanus.net/codrops/2026/04/10/the-exat-microsite-pushing-a-typography-showcase-to-new-creative-extremes/)

### R5 · Radix, escolha única e retorno imediato

**Teste isolado.** Na demonstração View density, o estado inicial era Default. Após clicar na opção e pressionar ArrowDown, o snapshot de acessibilidade mostrou Comfortable marcada e focada, com Default desmarcada. O exemplo permite testar uma interação específica antes de escolher uma biblioteca.

**Aplicação.** Usar grupos nativos para cor, alinhamento e tamanho, com seleção visível e foco independente. Cada alteração modifica a prévia. O componente aberto do Radix é referência para comportamento. Os botões de opção nativos já cobrem o caso. [Radio Group do Radix](https://www.radix-ui.com/primitives/docs/components/radio-group) · [Padrão de teclado do W3C](https://www.w3.org/WAI/ARIA/apg/patterns/radio/)

### R6 · Progresso de rolagem e interrupção

**Teste isolado.** Na demonstração CSS de barra de leitura, o documento media 4044 px e a janela 800 px. A inspeção da linha do tempo registrou progresso 0 no topo, aproximadamente 0,5 em Y 1622 e 0 no retorno ao topo. O exemplo usa `ScrollTimeline` de documento. A proposta usa visibilidade local de uma seção, cuja faixa precisa de teste próprio.

**Aplicação.** A travessia da etiqueta acompanha um progresso amortecido e reversível. A entrada da lista responde à interseção e termina em tempo próprio. Reservar as linhas de tempo CSS para o movimento interno da macrofotografia e medir o controlador local da viagem principal. [Demonstração de Bramus](https://scroll-driven-animations.style/demos/progress-bar/css/) · [Guias de animação por rolagem](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations) · [Motion scroll](https://motion.dev/docs/scroll)

### R7 · Estado, foco e preferência de movimento

**Princípio.** As regras de acessibilidade aplicáveis incluem contraste, reflow, foco desobstruído, tamanho de alvo e alternativas ao arraste. Consultas de mídia podem mudar em tempo de execução. A Web Animations API permite cancelar um efeito ainda ativo. A interrupção pode rejeitar a promessa de conclusão.

**Aplicação.** Indicar estado por texto, forma e cor. Preservar foco na mudança de quantidade. Coordenar o indicador com a altura da resposta e preservar a operação nativa das perguntas. Cancelar destaques antigos antes de repetir. A preferência reduzida precisa atingir também os controladores JavaScript. [WCAG 2.2](https://www.w3.org/WAI/WCAG22/quickref/) · [Consulta de mídia](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia) · [Cancelamento de animação](https://developer.mozilla.org/en-US/docs/Web/API/Animation/cancel)

### R8 · Tipografia

**Origem.** Fraunces oferece controle de peso e tamanho óptico. Source Sans foi desenhada para interfaces. Os dois repositórios indicam licença OFL 1.1.

**Aplicação.** Fraunces e Source Sans 3 foram candidatas na primeira proposta. O novo ensaio usa Instrument Serif e DM Sans locais, com suas licenças em `src/app/fonts/`. A largura da primeira mantém o título em duas linhas no estudo. Comparar a composição com ações e texto completos antes de decidir. Verificar no arquivo escolhido os algarismos tabulares, acentos, travessão e símbolos monetários. Registrar versão, licença e origem dos arquivos locais antes de distribuir. [Fraunces](https://github.com/undercasetype/Fraunces) · [Source Sans](https://github.com/adobe-fonts/source-sans)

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

O roteiro de validação futura usa essas fontes como ponto de partida. Os testes da aplicação foram lidos nesta etapa de planejamento. O ensaio mediu uma cena isolada. Conversão, preferência dos lojistas e custo integrado dependem de validação futura.
