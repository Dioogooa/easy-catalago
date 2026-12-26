# Easy Catálogo | Especificação da etiqueta que vira pedido

Proposta restrita à página `/` · [Direção](landing-creative-direction.md) · [Referências](landing-references.md) · [Plano](landing-implementation-plan.md)

Os valores são alvos de projeto. A aprovação da composição depende da prova com fotos, texto real e fontes carregadas. As medidas em px correspondem a CSS em tamanho de texto padrão. Usar unidades relativas para dimensões ligadas ao texto.

## V1 · Cor, papel e luz

| Papel | Valor | Aplicação |
| --- | --- | --- |
| Papel | `#FFF9ED` | Fundo principal, etiqueta, texto claro sobre azul. |
| Tinta | `#192039` | Manchetes, texto, preços, referências e foco sobre amarelo. |
| Tinta secundária | `#4B5265` | Legendas e instruções sobre papel. |
| Azul | `#2539B9` | Ações, links, palavra WhatsApp no título e fundo de #recursos. |
| Amarelo | `#FFDD6D` | Linha recém-alterada e faixa de preço. |
| Pêssego | `#FFB59A` | Mesa da sessão fotográfica e canto da etiqueta. |
| Branco | `#FFFFFF` | Superfície da prévia quando o tema pedir. |
| Fio | `#747785` | Borda de controle sobre papel. Divisórias decorativas podem usar tinta a 18%. |

Distribuição aproximada das superfícies fora das fotos em desktop, 60% papel, 20% azul, 12% amarelo e 8% tinta, branco e pêssego. O conteúdo determina a altura final. No celular, preservar a sequência das cores mesmo que a proporção mude.

Contrastes calculados para cores sólidas por luminância relativa. Tinta sobre papel 15,32:1, secundária sobre papel 7,43:1, papel sobre azul 8,47:1, tinta sobre amarelo 12,10:1, tinta sobre pêssego 9,43:1, fio sobre papel 4,24:1. O fio serve a contornos. Recalcular os pares efetivos após a aplicação dos temas e testar foco, texto e ícones em alto contraste. Texto sempre sobre superfície opaca.

**Materialidade.** A textura vem da trama da camiseta, da costura da bolsa e da sombra fotográfica. A etiqueta é uma superfície de papel com raio de 4 px, ponta dobrada de 20 px e sombra de 0 8 24 px em tinta a 12%. A dobra é um pseudo-elemento triangular com gradiente linear de papel a pêssego. Reservar 24 px livres no canto. O recorte atua só no adorno. Botões com raio de 8 px, seletores com 6 px, fotos com cantos retos. A prévia tem uma sombra de 0 16 40 px em tinta a 16% sobre azul. A mensagem usa uma borda de 2 px e nenhum balão.

**Fotografia.** Produzir três imagens próprias ou licenciadas da mesma coleção. Camiseta azul sobre mesa pêssego, câmera a 45°, luz suave da esquerda e dobra diagonal. Bolsa de lona crua com alças visíveis. Evitar texto impresso, marcas de terceiros e símbolos de compra. Reservar o terço inferior da foto larga para a etiqueta. Em celular, reenquadrar a gola e a trama no centro. A foto da bolsa precisa suportar miniatura e ampliação. Conferir direitos, retirar metadados de localização e conservar a origem em registro de assets. Para o exemplo sem nome, fotografar a costura de outra peça de lona em detalhe.

## V2 · Tipografia e grade

Fraunces romana, peso 550, eixo óptico em torno de 72, para títulos e prazo. Source Sans 3 romana variável de 400 a 700 para texto, números e controles. Preparar arquivos WOFF2 locais com caracteres do português, símbolo monetário e travessão. Preservar licenças. Usar Georgia e Arial como alternativas métricas de partida. Validar acentos, caixa alta e largura antes de fixar quebras. [Fontes e licenças](landing-references.md#r8--tipografia)

| Uso | Escala fluida em rem | Peso | Altura de linha | Espaçamento |
| --- | --- | --- | --- | --- |
| H1 | 2,5 a 5,75 com preferência de 1,55rem + 4,6vw | 550 | 1,02 | −0,045em |
| H2 | 2 a 4 com 1,45rem + 2,8vw | 550 | 1,08 | −0,035em |
| Prazo | 2,75 a 6 com 1,75rem + 5vw | 550 | 1 | −0,04em |
| Título de exemplo e perguntas | 1,375 a 1,75 com 1,2rem + 0,7vw | 650 | 1,2 | −0,015em |
| Corpo de abertura | 1,125 a 1,375 com 1rem + 0,4vw | 400 | 1,4 | normal |
| Corpo e mensagem | 1 a 1,125 com 0,95rem + 0,2vw | 400 | 1,5 | normal |
| Ações e valores | 1 a 1,25 | 650 | 1,25 | normal |
| Referência e legenda | 0,9375 a 1 | 600 e 400 | 1,35 | 0,01em |

Usar limites com `clamp()`. Algarismos tabulares na referência, quantidades e preços. Manter valor e moeda juntos. A unidade pode quebrar para a linha seguinte. O corpo usa 42 a 62 caracteres por linha quando houver espaço. Balancear títulos curtos com quebra natural como alternativa. Nunca cortar uma palavra com reticências para manter uma altura. A escala da miniatura da loja respeita as opções do produto.

**Grade.** Container central de até 1280 px. Margem mínima de 16 px em 320, 18 px em 390, 32 px em tablet e 48 px em desktop. Unidade de 4 px. Vãos recorrentes de 8, 12, 16, 24, 32, 48, 64 e 96 px. Entre seções usar 48 a 112 px. Entre manchete e prova usar 24 a 44 px. Colunas flexíveis com mínimo zero. O texto e o tamanho dos alvos determinam a quebra.

| Faixa | Grade | Adaptação |
| --- | --- | --- |
| Até 599 px | 4 colunas e vão de 12 px | Fluxo único. Ações em linha se couberem, empilhadas em 320. Foto 5:3. Etiquetas em fluxo, controles com 44 px por alvo. |
| 600 a 767 px | 6 colunas e vão de 16 px | Manchete sobre texto. Foto e etiquetas podem dividir a faixa quando cada metade comportar a peça. Mensagem na largura do container. |
| 768 a 1023 px | 8 colunas e vão de 20 px | Prova em 4 + 4. Manchete em linha própria. Prévia e controles em sequência. Preços lado a lado. |
| A partir de 1024 px | 12 colunas e vão de 24 px | Manchete 8 + 4, prova 7 + 5, detalhe 4 + 8, aparência 5 + 7. Ação do preço passa para baixo se faltar espaço. |

Em 1440 px, a largura útil é 1280 px, com colunas de aproximadamente 84,7 px. A foto do exemplo mede cerca de 737 × 480 px. A mensagem dispõe de 519 px. Reservar a área dos controles antes de carregar imagens. O nome e os preços podem ocupar mais linhas. A partir de 1024 px, a etiqueta sobreposta avança no máximo 64 px além da borda inferior da foto, com espaço correspondente reservado no fluxo. Em desktop, manter pelo menos a referência e o primeiro seletor na área visível a 1440 × 900, ajustando a posição da etiqueta antes de reduzir o texto. Abaixo dessa largura a etiqueta fica no fluxo normal.

**Ordem de leitura.** Cabeçalho, H1, texto, ações, título do exemplo, figura, controles, mensagem, explicação. O título do exemplo fica acima da figura em tela estreita e no início da coluna da mensagem em desktop. O fragmento aponta para o início do conjunto. Reservar o espaço da barra na navegação por âncora e tornar o título focalizável. Os elementos focáveis seguem a mesma ordem no DOM e na tela.

## V3 · Estados e interações

| Elemento | Normal | Resposta e contingência |
| --- | --- | --- |
| Cabeçalho | Superfície opaca, 76 ou 60 px como base. | Altura estável ao rolar. Menu compacto quando a navegação deixar de caber. Em zoom ou janela baixa, liberar a fixação para manter o conteúdo acessível. |
| Ações | Azul com texto de papel. Link secundário sublinhado. | Hover escurece o fundo. Pressão desloca a seta 2 px. Foco com anel duplo de 2 px e afastamento de 3 px. |
| Quantidade | Menos, número e mais. Nome acessível inclui produto e operação. | 0 a 99 por peça no exemplo. Indicar limite e impedir repetição além dele. Preservar foco ao atingir o limite com estado indisponível anunciado. Caso o botão mantenha foco com aria-disabled, bloquear a operação também no evento. |
| Mensagem | Prévia integral em texto. | Atualização síncrona a partir das quantidades. Área de status curta anuncia quantidade, total ou orientação de vazio. A confirmação visual acompanha a linha alterada. |
| Aparência | Maré, Centro, Médio. | Cacau e Noite, Esquerda, Pequeno ou Grande. Radios nativos com marca e texto. Restaurar volta a Maré, Centro e 30 px. |
| Preço | Valores visíveis em texto. | A nota do Free abre e fecha com controle nativo. A ação permanece associada ao Pro. |
| Dúvidas | Todas recolhidas. | Abrir com toque, Espaço ou Enter. Preservar as outras respostas. Indicador acessível pelo estado do controle. |

**Pedido.** Uma única fonte de verdade para quantidades. O texto é produzido pelo formatador compartilhado. Para destacar a linha, acompanhar o índice do item na seleção e usar a estrutura de itens do formatador. Se a estrutura disponível for apenas texto, destacar a região da mensagem inteira. Não criar um segundo formatador. A prévia não recebe dados pessoais, número, comentário ou link de envio. A seleção dura enquanto a página estiver aberta. A navegação entre fragmentos preserva o estado. “Restaurar pedido” e “Restaurar exemplo” da aparência têm estados independentes.

**Teclado e toque.** A área mínima de interação é 44 × 44 px, com intervalo de 8 px entre alvos. Tab e Shift+Tab percorrem a página. Setas operam os radios. O menu usa um botão com estado expandido e navegação convencional. Escape fecha e devolve o foco. Ao escolher um destino, fechar, posicionar e focar seu título. Manter o foco visível acima da barra. Toques usam os mesmos controles do mouse. A rolagem vertical, o zoom e a seleção de texto permanecem disponíveis.

## V4 · Movimento

Usar três curvas. Resposta curta `cubic-bezier(.2,0,.2,1)`, acomodação `cubic-bezier(.22,1,.36,1)`, progresso linear. O movimento pertence ao elemento que comunica a mudança. Separar camadas visuais quando dois mecanismos precisarem atuar simultaneamente. O texto, a geometria de foco e o estado acessível ficam atualizados no mesmo evento.

| Evento | Movimento | Tempo e condição | Motivo |
| --- | --- | --- | --- |
| Abertura | A dobra da etiqueta se assenta de −6 a 0 px. O fio sob a mensagem cresce até a largura final. | 260 e 320 ms, acomodação. Fio começa 60 ms depois. Uma vez, com o exemplo visível e sem interação prévia. | Apresentar o caminho entre foto e texto. |
| Hover e pressão | Linha do link cresce da esquerda. Seta avança 2 px na pressão. | 140 e 90 ms, resposta curta. | Identificar ação e confirmar toque. |
| Quantidade | Fundo amarelo atrás da linha atual perde intensidade até ficar transparente. Na remoção, destacar a soma. | 240 ms, sem atraso. Reiniciar apenas a marca atual em sequência rápida. | Localizar a alteração sem deslocar o texto. |
| Entrada da publicação | Fios da lista revelados por escala horizontal, em ordem de leitura. | 300 ms por linha, intervalo de 55 ms, uma vez ao entrar. | Distinguir a preparação da publicação. |
| Ligação da referência | Traço azul entre foto e trecho cresce na direção da leitura. | Progresso local linear, reversível. | Relacionar peça sem nome à linha de consulta. |
| Paleta | Amostra selecionada ganha contorno. Faixa de cor da prévia acompanha a escolha. | 140 ms. Texto e fundo da vitrine mudam juntos no mesmo instante. | Mostrar a escolha sem criar contraste intermediário insuficiente. |
| FAQ | Haste vertical do sinal de mais encolhe. | 120 ms. Resposta entra no fluxo imediatamente. | Indicar o estado aberto. |
| Fecho | Dobra repete o gesto inicial. | 220 ms, uma vez ao aparecer. | Reconhecer a ação de criação. |

**Abertura.** O H1, a foto, a mensagem e os links são visíveis na primeira pintura. Não esperar carregamento de fonte, hidratação ou evento de rolagem para os mostrar. A entrada atua apenas sobre adornos. Chegada direta por âncora, restauração de histórico ou foco precoce apresenta o estado final. Se houver gesto durante a abertura, concluir a decoração imediatamente.

**Revelação por área.** Um observador local dispara a entrada dos fios da lista e da dobra final. Começar com pelo menos 15% do alvo visível. Observar elementos pequenos e independentes, sem depender da altura de uma seção longa. Desregistrar após a primeira entrada. Saltos de âncora e foco tornam o adorno imediatamente disponível. Sem observador, mostrar a versão estática. No celular, manter o intervalo apenas entre linhas simultaneamente visíveis.

**Progresso.** A partir de 1024 px, usar uma linha do tempo de visibilidade da composição de detalhe. Começar quando o topo do bloco cruza 85% da altura útil e completar ao atingir 35%. O traço varia de 0 a 100% por escala no eixo horizontal, com origem à esquerda. Recuar a mesma distância ao inverter a rolagem. A posição deve parar imediatamente com a página. Em janela curta, toque, suporte parcial ou movimento reduzido, o traço aparece completo. Evitar fixar a seção ou alterar a velocidade da rolagem.

**Ponteiro.** Apenas com ponteiro preciso e hover, sobre a etiqueta da fotografia, deslocar a sombra do canto até 3 px em cada eixo, em direção oposta ao ponteiro. Evitar iniciar o efeito sobre os botões. A superfície e os controles ficam imóveis. Calcular a posição relativa ao retângulo local, limitar a amplitude e agrupar no máximo uma escrita por quadro. Retornar ao centro em 160 ms ao sair. Desativar em foco de teclado, ponteiro pressionado, toque, perda de visibilidade ou preferência reduzida. A sombra pode ser uma camada pequena transformada. Remover o efeito se causar repintura da foto.

**Ambiente.** A dobra se acomoda uma vez na abertura. Em repouso, luz, papel e fotografia permanecem estáveis. Sem ciclos contínuos, reprodução automática ou gestos obrigatórios de arraste. As escolhas permanecem estáveis até a próxima ação da pessoa. A rolagem de âncoras é nativa e imediata.

**Movimento reduzido.** Começar pela versão estática e habilitar efeitos sob `prefers-reduced-motion: no-preference`. Ouvir mudanças da preferência durante a sessão. Ao reduzir, cancelar animações, atrasos, observadores de entrada e quadros pendentes. Mostrar a versão final e manter seleção, foco, estados abertos e posição de leitura. Ao voltar à preferência normal, permitir respostas futuras sem repetir a entrada. Aplicar a mesma regra ao retorno de aba e à desmontagem. Testar a preferência antes do carregamento e durante cada efeito.

## V5 · Engenharia, acessibilidade e custo

| Técnica | Decisão |
| --- | --- |
| Next.js App Router | Renderizar conteúdo, sessão, preço, FAQ e rodapé no servidor. Limitar componentes cliente ao menu, pedido e aparência. Manter o HTML inicial útil sem JavaScript. |
| CSS local | Módulos escopados para composição, estados de foco, transições e linha do tempo. Manter variáveis da loja dentro da prévia. Evitar regras globais e sobreposição de estilos do painel. |
| APIs nativas | Usar observação de interseção para entradas pontuais, consultas de mídia para preferências e eventos de ponteiro restritos à etiqueta. Remover listeners e cancelar quadros ao desmontar. |
| Web Animations API | Reservar para o destaque breve do pedido quando for preciso reiniciar a mesma animação. Cancelar a anterior e descartar efeitos obsoletos. A atualização do texto independe da conclusão. |
| Bibliotecas | Reutilizar a vitrine e os ícones já disponíveis. Radios e perguntas nativos atendem à interação. Motion e Radix foram avaliados. A proposta dispensa dependências novas. |
| Solução própria | Limitar ao estado local do exemplo e à geometria da sombra. Evitar motor compartilhado de animação, controle global de rolagem e abstrações fora da página. |

**Acessibilidade.** Meta WCAG 2.2 AA. Usar pelo menos 4,5:1 para texto normal, 3:1 para texto grande e 3:1 para contornos essenciais. Um H1, títulos hierárquicos, regiões nomeadas e link de salto. Alternativas textuais para fotos informativas. Usar alternativa vazia para miniatura redundante. A mensagem mantém separação de parágrafos e ordem de leitura. A prévia de aparência deve ter um título de contexto que preserve a hierarquia do H4 gerado pelo componente da vitrine. O status anuncia a alteração de modo conciso sem reler a saudação a cada toque. A seleção tem marca além da cor. Em cores forçadas, usar contornos e cores do sistema. Verificar reflow em 320 px, ampliação a 200%, zoom a 400% sobre 1280 px e alterações de espaçamento de texto. Sem JavaScript, mostrar o exemplo inicial com descrição estática e links funcionais.

**Carga.** A primeira foto tem dimensões reservadas, variantes responsivas, recorte específico e prioridade alta quando confirmada como elemento LCP. Usar uma única estratégia de prioridade. A miniatura da bolsa e a foto de detalhe recebem variantes adequadas ao tamanho de exibição. Adiar imagens fora da primeira tela. Servir fontes locais com fallback ajustado, sem esperar pelo arquivo para exibir o texto. Testar falha da foto, ausência da fonte e conexão lenta. O conteúdo principal deve permanecer legível.

**Orçamentos iniciais.** Até 150 KiB para a foto principal no celular e 240 KiB no desktop, até 110 KiB para as duas fontes, até 55 KiB de JavaScript comprimido específico da página na primeira carga além do código compartilhado. Inspecionar transferência e composição dos pacotes em produção. Se o limite for excedido, revisar variantes, eixos da fonte e dependências antes de alterar o orçamento. Não adiar a interação principal para cumprir uma meta de bytes.

**Desempenho.** Metas de campo no percentil 75 de LCP até 2,5 s, CLS até 0,1 e INP até 200 ms. Em laboratório, usar o tempo da interação até a próxima pintura como diagnóstico. Conferir estabilidade da primeira dobra e ausência de tarefas longas atribuídas aos efeitos. Medir com o [protocolo de revisão](landing-implementation-plan.md#validação-comum).
