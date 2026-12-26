# Easy Catálogo | Partitura de movimento e composição

Proposta em revisão · [Storyboard](landing-creative-direction.md) · [Filme desktop](evidencias/etiqueta-desktop.webm) · [Filme celular](evidencias/etiqueta-celular.webm) · [Medições](landing-references.md) · [Execução](landing-implementation-plan.md)

A e B foram ensaiadas em um estudo de movimento com conteúdo abreviado. Os valores seguintes são alvos para os próximos ensaios. A seção M5 da pesquisa registra os resultados reais. O percurso inclui cenas que funcionam por tempo, por distância e por ação da pessoa.

## V1 · Cor, material e tipografia

A paleta parte das variáveis de `.platform` em `src/app/globals.css`. Manter o arquivo oficial da marca. Aproximadamente metade da superfície contínua é papel, um quarto é petróleo e o restante se divide entre coral, fotografias e espaços de leitura. A composição muda de proporção conforme o gesto.

| Cor | Função e contraste calculado |
| --- | --- |
| Papel #FAF7F2 | Abertura, área de leitura e fechamento. Sobre petróleo, 8,72:1. |
| Petróleo #124E57 | Manchete, etiqueta, botão, ambiente da vitrine. Sobre papel, 8,72:1. |
| Tinta #1D2930 | Corpo e preços. 13,92:1 em papel e 6,22:1 em coral. |
| Coral #F38C6D | Plano que sobe na travessia, dobra e realce. Sobre papel, 2,24:1. Usar tinta para o texto nesse plano. |
| Secundária #526268 | Apoio sobre papel, 5,94:1. |
| Terracota #9B4935 | Acento tipográfico já presente em `home.css`. 5,78:1 sobre papel. |
| Creme #FFFDF7 e verde escuro #10373A | Folha da mensagem e sombra de contato. Recalcular contraste sobre cada tema real. |

Fotos com borda de papel de 6–10 px e sombra fixa de 0 22 44 px a 14% de tinta. Folha com raio 4 px e sombra de 0 24 48 px a 13%. Etiqueta com canto de 4 px, furo recortado e origem no centro esquerdo. Botões com raio 8 px. Recorte de molduras em janela local. Dobras em gradiente curto de creme a coral. A luz, a trama e a textura vêm das fotos. Evitar qualquer máscara sobre controles, foco e mensagem.

Instrument Serif 400 romana nas manchetes e DM Sans variável 400–700 em leitura, controles e moeda. Ensaiar os WOFF2 locais com as respectivas licenças. Referência e valor usam algarismos tabulares quando disponíveis. As expressões de tamanho indicam mínimo, preferência e máximo para `clamp()`, com base de 16 px.

| Uso | Tamanho | Peso / entrelinha / tracking |
| --- | --- | --- |
| H1 e prazo | 2,5rem · 1rem + 5,2vw · 6rem | 400 / 1,01 / −0,04em |
| H2 | 2,125rem · 1,4rem + 3vw · 4,25rem | 400 / 1,05 / −0,03em |
| Pergunta e preço | 1,125rem · 1rem + 0,75vw · 1,75rem | 650 / 1,24 / −0,015em |
| Corpo | 1rem · 0,94rem + 0,23vw · 1,25rem | 400 / 1,5 / normal |
| Controles e etiquetas | 0,9375rem · 0,85rem + 0,3vw · 1,125rem | 600 / 1,35 / 0,01em |

## V2 · Geometria que permite o movimento

Container de até 1280 px. Unidade de 4 px. Intervalos de 8, 12, 16, 24, 32, 48, 64 e 96 px. Reservar 64–120 px para costuras entre planos. Manter o apoio em 42–62 caracteres por linha quando houver espaço. Permitir mais linhas em zoom e texto longo.

| Perfil | Grade | Espaço de atuação |
| --- | --- | --- |
| D · desktop a partir de 1024 px | 12 colunas, vão 24 e margem mínima 48 px | Fotos e folha lado a lado. O vão da travessia pode ocupar duas colunas livres entre as superfícies. |
| T · tablet de 768 a 1023 px | 8 colunas, vão 20 e margem 32 px | Fotos à esquerda, folha à direita. Se a folha precisar de mais de 44% da largura, usar a trajetória vertical. |
| C · celular até 767 px | 4 colunas, vão 12 e margem de 16–24 px | Foto e mensagem empilhadas. Destino da etiqueta no alto da folha. Ações empilham quando não couberem. |

A barra mede cerca de 76/68/60 px em D/T/C. Quando faltar largura, usar o menu compacto. Um fundo opaco recorta a passagem da manchete por trás da barra. Reservar a altura real para as âncoras. Em janela baixa ou zoom, liberar a barra e a aderência da cena se a composição completa ultrapassar a área útil. A folha cresce com a mensagem e com o texto. Nenhuma rolagem interna de leitura.

**Estágio A–B.** O estudo usa um trecho de 192svh com área aderente de 100svh e percurso de 92svh. Na integração, dimensionar pela altura útil após a barra. Testar 76–92svh de percurso. Posicionar o destino `#exemplo` no fim do percurso, no início do conteúdo de pedido. Ações, títulos focáveis e texto real ficam no fluxo de origem. A apresentação móvel sobreposta usa representações visuais sem foco, com `aria-hidden` e eventos de ponteiro desativados. Entregar o plano final ao conteúdo real antes da interação. Uma única versão semântica da mensagem e dos controles. Checar coincidência dos limites das representações durante a passagem. Se faltarem espaço ou suporte, mover as fotos dentro de uma figura em fluxo e entregar a folha logo abaixo.

## V3 · Tempo, progresso e interrupção

| Regime | Disparo e relação com o gesto | Retorno |
| --- | --- | --- |
| Entrada por tempo | O alvo cruza a área de leitura. A partir daí, o relógio local termina a entrada mesmo se a rolagem parar. | Conservar o quadro em pequenas inversões. Só rearmar os grupos indicados depois de saírem por inteiro mais 160 px. |
| Progresso contínuo | A posição do trecho define um alvo de 0 a 1. A distância percorrida controla o quadro. | Voltar pelo mesmo caminho. Se a pessoa parar, só a distância residual do amortecimento termina. |
| Ação direta | O toque, o clique ou a tecla altera o estado no evento. A apresentação acompanha o resultado. | Novo gesto interrompe a transição a partir do quadro visível. A última intenção vence. |
| Ambiente | Depois do encaixe, uma camada sem controles pode fazer uma oscilação lenta, limitada a um ciclo. | Parar ao interagir, sair da cena, trocar de aba ou pedir redução. Retomar apenas em nova visita elegível. |

**Curvas.** Entrada E = `cubic-bezier(.22,1,.36,1)`. Acomodação A = `cubic-bezier(.2,.7,.2,1)`. Troca T = `cubic-bezier(.65,.05,.2,1)`. Resposta R = `cubic-bezier(.23,1,.32,1)`. Ambiente S = `ease-in-out`. Progresso geométrico usa a interpolação suave `s(u) = u² × (3 − 2u)` com u limitado a 0–1. Aplicar por intervalo, nunca à posição da página. Desfoque apenas em pequenas áreas, de 2 a 4 px até zero na primeira metade. Opacidade final 1, rotação 0° e escala 1 salvo indicação.

**Amortecimento.** Medir início e fim sobre âncoras imóveis. Alvo = fração da distância rolada entre elas, limitada a 0–1. A cada quadro, aproximar o progresso exibido pela fração `1 − exp(−Δt/τ)` da diferença restante. Δt e τ em ms. Começar com τ = 105 ms em B e 80 ms em D. Uma mudança instantânea perde 90% do erro em cerca de 242 ou 184 ms. Testar também τ = 0 como mapeamento direto. Ao inverter, recalcular o alvo preservando a posição atual. Em foco direto, restauração, salto de âncora ou retorno de aba, sincronizar no primeiro quadro. Parar com erro inferior a 0,00035 e conferir erro físico de até 1 px.

**Revelação e suspensão.** Usar IntersectionObserver para iniciar entradas discretas ao cruzar 12% do alvo visível. Para alvos altos, observar um marcador pequeno na chegada do conteúdo. O observador também habilita a leitura local da rolagem quando a cena se aproxima. Os deslocamentos contínuos usam uma única leitura da posição e escritas agrupadas por quadro. Atualizar geometria ao mudar largura, fonte, orientação ou conteúdo. Cancelar quadros fora da área e limpar observadores na desmontagem. Foco e ações antecipadas resolvem imediatamente a chegada do grupo afetado.

## V4 · Partitura por cena

As tabelas usam ms nas entradas e porcentagem do percurso local nas cenas contínuas. X positivo vai para a direita, Y positivo para baixo. Os números de três perfis seguem a ordem D/T/C. Cada transformação tem um dono. Uma camada move a composição e outra, interna, responde a um gesto. O fundo não recebe a mesma animação de entrada dos filhos.

### A · Encontro das fotografias

O H1 estabelece o assunto, as fotos convergem e a etiqueta chega quando a camiseta começa a frear. No início há espaço entre as fotos. Por volta de 360 ms elas se sobrepõem. Em 1100 ms os cantos formam uma diagonal aberta para a direita, por onde entrará o pedido.

| Elemento e papel | Início | Duração | Movimento | Relação |
| --- | ---: | ---: | --- | --- |
| Manchete, guia | 0 | 630 | Y +40/+32/+24 px, opacidade 0,55 → 1, E | Abre a leitura. |
| Camiseta, protagonista | 80 | 950 | X −26/−22/−18vw, Y +14/12/9vh, opacidade 0,3 → 1, rotação final −8°, E | Entra sob a manchete. |
| Bolsa, apoio | 200 | 900 | X +28/24/18vw, Y +14/12/9vh, opacidade 0,35 → 1, rotação final +11°, E | Passa atrás da camiseta. |
| Etiqueta, apoio | 290 | 780 | Y +95/72/54 px, desfoque 4 → 0 px, opacidade 0 → 1, E | Chega 30 ms antes do fim da bolsa. |
| Marca, ações e prazo | 0 | 0 | Fixos pela acessibilidade imediata | Formam a referência imóvel. |

**Diagrama de sobreposição** · Cada bloco representa aproximadamente 100 ms. O relógio exato está na tabela.

```text
             0          550        1100 ms
Manchete     ████████████
Camiseta       ███████████████████
Bolsa            ██████████████████
Etiqueta           ████████████████
             promessa   encontro   repouso
```

Ao parar na primeira tela, iniciar após 280 ms uma flutuação única de 3,6 s, S. A bolsa sobe 14/10/7 px e volta, com giro adicional de 1°. A camiseta acompanha 4/3/2 px no sentido oposto. A etiqueta acompanha a camiseta. A primeira rolagem absorve o deslocamento residual nos primeiros 12% de B. Em retorno, recuperar a pose inicial pelo progresso de B. A abertura temporal ocorre uma vez.

**Ponteiro e pressão.** Em hover preciso, fotos deslocam até ±12 e ∓18 px em X, ±8 px em Y e inclinam até 2°. Usar amortecimento de 85 ms, retorno ao centro em 220 ms A. Interromper flutuação ao entrar. Em toque, manter o gesto vertical livre. CTA responde com escala 0,97 por 110 ms e retorno em 160 ms R. Menu compacto abre da origem do botão com Y −10 px, escala 0,97 e opacidade 0 → 1 em 190 ms. Fechar em 140 ms. Teclado imediato.

**Alternativa reduzida.** Fotos já sobrepostas, referência legível, ação e acesso na mesma ordem. **Técnica e esforço.** CSS ou WAAPI na abertura, ponteiro local sob demanda. Médio, 1–2 dias de engenharia após aprovação das fotos.

### B · Travessia e encaixe

O trecho começa com a mesma composição de A. A folha sobe enquanto as fotos abrem espaço. O encontro da etiqueta com a mensagem encerra o movimento de leitura e começa o de edição.

| Plano | Faixa de progresso | Inicial → intermediário → final | Relação |
| --- | --- | --- | --- |
| Manchete e apoio | 0–44% | Sobem atrás da barra, escala 1 → 0,91 e opacidade 1 → 0 | Liberam o topo. A ação de salto continua acessível. |
| Coral ao fundo | 0–100% | Borda de Y 100% → 57% → 14% da altura | A velocidade menor no começo separa fundo e peças. |
| Camiseta | 0–72% | Sobe 20/19/27% da altura útil e desloca o centro até a metade esquerda. Rotação −8° → −3°, escala 1 → 0,88/0,82/0,68 | Mantém a origem da etiqueta reconhecível. |
| Bolsa | 0–72% | Sobe com a camiseta, gira +11° → +7° e reduz a 0,78/0,73/0,65 | Recuo maior situa a bolsa atrás da camiseta. |
| Folha | 6–81% | Y +96% da altura útil → +48% → 0, X +60/+32/0 px, giro +7° → 0°, escala 0,91 → 1 | Entra pela base enquanto as fotos diminuem. No celular, opacidade 0 → 1 entre 42 e 67%. |
| Etiqueta | 24–98% | Sai da camiseta, cresce até 1,17 no meio do arco, volta a 1 e gira de −8° por +4° até 0° | A folha chega antes da etiqueta. A passagem final ocorre com o destino estável. |

**Caminho.** Medir o centro esquerdo da etiqueta de origem e o da faixa de destino. Interpolar entre os dois, incluindo o deslocamento atual da foto. Em D, reservar uma aproximação horizontal de até 184 px à esquerda do destino até 76%, depois fechar o vão até 98%. Em T limitar a aproximação a 100 px. Em C desenhar um arco para a direita de até 30vw com elevação de 4% da janela no meio. Aterrissar acima do título, com margem de 16–20 px. O arco se anula nos extremos. A representação móvel nunca ocupa a área dos botões.

```text
Posição         0%           24%           55%           81%          100%
Fotos           juntas ──────╮
                             ╰── recuam ──── assentam ───────────────────
Etiqueta        sobre a foto ─────╮
                                  ╰── atravessa o vão ───────╮
Folha              abaixo ─── sobe ────────── endireita ─────┴── encaixe
Ao subir        origem  ◀──────── mesma trajetória, seleção preservada ──
```

**Rolagem e ação.** Se o visitante rolar durante A, retomar a posição visível, levar os deslocamentos de entrada restantes a zero em até 150 ms e deixar o progresso conduzir o conjunto. A rolagem inversa refaz a trajetória enquanto a camiseta estiver selecionada. Se estiver ausente, manter #P1001 na foto. Com pedido vazio a folha exibe a orientação de recuperação. O retorno não recria itens removidos. O link direto, Tab para um controle ou toque antecipado estabiliza o pedido. O formulário permanece utilizável em qualquer velocidade.

**Edição.** De 0 a 99 por produto na amostra. Ao adicionar a bolsa, renderizar quantidade, mensagem e soma no mesmo evento. A linha entra de X +26/+20/+14 px com opacidade 0 → 1 em 260 ms R. O total parte da posição visual anterior e se acomoda em 240 ms R. Na saída, a linha antiga perde opacidade e recua 12 px em 140 ms enquanto os demais itens fecham o espaço em 200 ms. Reservar o lugar dos seletores fora da lista variável. Repetição rápida muda apenas o número e destaca a linha por 160 ms. O exemplo usa o formatador compartilhado. Se só houver texto completo, animar a região de mensagem e preservar o texto integral. Uma única região de status anuncia a alteração.

**Alternativa reduzida.** Mostra as duas fotos, o código junto à peça e na mensagem, os seletores e a soma sem trecho aderente nem deslocamento. **Técnica e esforço.** Progresso local amortecido por tempo e WAAPI para a mudança de layout. Alto, 3–5 dias, incluindo medir o encaixe em várias larguras.

### C · Da costura ao endereço

A borda baixa de B sai pelo topo. A textura entra em ampliação pela esquerda e um trecho do pedido chega pela direita. O detalhe e a frase se encontram antes de terminar a sequência da lista.

| Elemento | Início | Duração | Movimento e vínculo |
| --- | ---: | ---: | --- |
| Foto, protagonista | 0 | 820 | X −96/−60/0 px, Y +28/+24/+54 px, escala 1,16 → 1, opacidade 0,55 → 1, E. Recorte interno. |
| Manchete, apoio | 80 | 620 | X +64/+42/0 px, Y +24 px, opacidade 0,45 → 1, E. Converge com a foto. |
| Referência e trecho | 190 | 520 | Y +32 px, escala 0,94 → 1, desfoque 3 → 0 px, E. Pousam junto ao detalhe. |
| Três linhas de publicação | 0, 105, 175 após entrada da lista | 510, 470, 440 | Y +42/+32/+22 px por ordem, opacidade 0,4 → 1, E. O endereço chega por último. |

Os grupos disparam por visibilidade e terminam em tempo próprio. A macro interna percorre mais 48/32/18 px verticais entre o topo da figura a 85% e a 25% da janela, em progresso linear reversível. No celular, revelar individualmente as linhas distantes. Ao sair por inteiro, rearmar apenas a foto. Na subida, a foto entra com Y −24 px e escala 1,06 → 1 em 480 ms. Texto e lista conservam o estado. A seleção de texto e o foco não acionam animações. O endereço fica visível na margem que conduz a D.

**Alternativa reduzida.** Detalhe já enquadrado ao lado da mensagem e lista completa. **Técnica e esforço.** IntersectionObserver e WAAPI para a entrada, CSS View Timeline para o detalhe com versão imóvel em navegadores sem suporte. Médio, 1–2 dias.

### D · Montagem e personalização da loja

A placa petróleo sobe do limite inferior enquanto a grade recebe as fotos. O endereço é o ponto fixo que atravessa a montagem e permanece ao mudar um preço. O progresso começa com o topo da composição a 90% da altura útil e termina a 18%. Em C usar a própria figura como referência de medição.

| Elemento | Intervalo | Movimento e relação |
| --- | --- | --- |
| Fundo petróleo | 0–54% | Plano de altura reservada sobe de Y +35% até 0. O texto permanece em superfície opaca. |
| Janela da vitrine | 8–74% | Y +180/+124/+92 px, rotação +3° → 0°, escala 0,9 → 1. O nome da loja acompanha a janela. |
| Camiseta | 16–80% | X −150/−96/−44 px, Y +95/+70/+54 px, giro −9° → 0°, escala 1,22 → 1. |
| Bolsa | 29–92% | X +148/+92/+42 px, Y +142/+98/+72 px, giro +12° → 0°, escala 1,18 → 1. O segundo encaixe conclui a grade. |
| Transição para as células reais | 88–100% | Representação de cada foto perde opacidade em seus últimos 8% locais enquanto a célula aparece na mesma posição. O recorte e a proporção coincidem. |

Ao subir, desmontar a composição pelo mesmo progresso. Se houve interação ou foco dentro da prévia, conservar a vitrine montada até sair por completo. Reentrar com o tema atual. Ao acionar um controle durante a montagem, completar a transição para as células reais no mesmo evento. Controles permanecem fora da transformação.

**Gesto.** Em C/T, permitir deslizar sobre a área das fotos para testar a paleta seguinte. Após 10 px e predominância horizontal de 1,5:1, capturar somente o primeiro ponteiro. Preservar pan vertical e zoom. Mostrar uma amostra de cor acompanhando o dedo até 60 px, com resistência de 25% além disso. Soltar após 18% da largura ou com velocidade acima de 0,45 px/ms confirma uma opção adjacente. Caso contrário, retornar em 180 ms R. Cancelamento e segundo dedo devolvem o controle ao navegador. Manter os botões de opção como alternativa. Em D, hover preciso desloca apenas a moldura traseira em até 12 px, sem deslocar o alvo.

**Tema e layout.** Maré, Cacau, Noite. Alinhamento Esquerda ou Centro. Tamanho 24, 30 ou 42 px. A seleção muda na hora. Fundo e texto do novo tema entram juntos por uma máscara ancorada na amostra em 280 ms T. Comparar com uma troca sem máscara se o custo de pintura for alto. Título e células mudam de posição em 240 ms R medindo o retângulo antes e depois, invertendo o deslocamento e animando até zero. Texto que muda de linha usa troca de opacidade em 140 ms. Restaurar Maré, Centro e 30 px. O preço antigo e o atual ocupam uma linha de leitura fora da prévia.

**Alternativa reduzida.** Vitrine montada com seleção marcada, troca instantânea e mesmos controles. **Técnica e esforço.** Prototipar a correspondência de retângulos e comparar WAAPI com GSAP/ScrollTrigger. Alto, 3–5 dias.

### E · A pausa do preço

Quando a borda clara entra, o contraste muda antes dos valores. A folha ocupa a largura do container. O prazo e as linhas de preço se alinham numa única chegada de 760 ms.

| Elemento | Início | Duração | Movimento |
| --- | ---: | ---: | --- |
| Papel, fundo | 0 | 760 | Y +104/+76/+52 px, giro −2° → 0°, A. |
| Prazo, protagonista | 40 | 660 | X −72/−48/0 px, Y +28 px, escala 0,92 → 1, E. |
| Mensal e anual | 145 e 210 | 510 e 480 | X +64/+36/0 px, Y +20/+20/+32 px, opacidade 0,55 → 1, E. |

O papel é irmão dos textos. O botão permanece imóvel. Entrada única pelo observador, sem progresso após o gatilho. Inverter a rolagem conserva os valores visíveis. O salto pelo menu abre o quadro final. A nota do Free expande com a mesma mecânica de F. O alinhamento das linhas prepara a lista de dúvidas.

**Alternativa reduzida.** Valores simultâneos em coluna ou lado a lado e nota de abertura instantânea. **Técnica e esforço.** CSS e observador, baixo, 0,5–1 dia.

### F · Perguntas e retorno das fotos

A coluna de perguntas entra no fluxo pronta para leitura. Ao abrir uma pergunta, o sinal começa a mudar antes de a resposta se acomodar. O texto continua legível ao interromper a ação.

| Elemento | Início | Duração | Movimento e relação |
| --- | ---: | ---: | --- |
| Sinal de mais | 0 | 150 | Haste vertical reduz até virar menos, R. |
| Resposta | 0 | 180–320 | Altura visível até altura natural, A. Duração em ms = distância em px × 1,4, limitada à faixa. |
| Texto da resposta | 40 | 170 | Y +8 px → 0, opacidade 0,5 → 1, R. |
| Fecho, camiseta | 0 ao entrar no fecho | 740 | X −170/−96/−42 px e Y +60/+48/+68 px, giro −16° → −8°, escala 0,9 → 1, E. |
| Fecho, bolsa | 115 | 660 | X +160/+92/+40 px, Y +72/+52/+64 px, giro +18° → +11°, E. |

A altura do conteúdo é a exceção local que reorganiza o fluxo. Fechar em 160–230 ms a partir da altura corrente. Manter foco no resumo nativo. Interromper a animação anterior sem executar um fechamento obsoleto. Recalcular altura se o texto quebrar. Preservar outras perguntas abertas. Na volta pela rolagem, manter as respostas e as fotos acomodadas. O fecho dispara por visibilidade uma vez. Em celular os cantos fotográficos se encontram abaixo da chamada. Marca e índice do rodapé ficam imóveis.

**Alternativa reduzida.** Expansão nativa imediata e fotos nos cantos finais. **Técnica e esforço.** WAAPI com medição local, CSS no fecho. Médio, 1–2 dias.

## V5 · Integração e critérios comuns

- **Servidor e cliente.** Manter sessão, preço e conteúdo em componentes de servidor. Limitar JavaScript aos controles e aos trechos com movimento. Reusar `Shopfront` em modo estático, o formatador e as opções de aparência. Usar CSS local, valores transitórios fora do estado React e um único responsável por propriedade animada.
- **Preferência reduzida.** Habilitar a coreografia em `no-preference`. Ao mudar em tempo real, cancelar animações, quadros, capturas e observadores decorativos, remover alturas extras e preservar o título ou controle visível na mesma posição de leitura. Ao reativar, sincronizar a cena atual. A versão inicial sem JS oferece leitura, links, exemplo estático, perguntas e preços.
- **Acesso.** WCAG 2.2 AA, H1 único, regiões nomeadas, salto a `#conteudo`, ordem lógica, alvos de 44 × 44 px, contraste textual de 4,5:1 ou 3:1 para texto grande e 3:1 nos contornos essenciais. Botões de opção com texto e marca. Escape devolve o foco ao menu. Âncora foca o título. Teclado atualiza imediatamente. Usar anel duplo de papel e petróleo em alto contraste com o fundo.
- **Carga.** Reservar proporções, escolher recortes específicos, priorizar a mídia LCP medida e adiar as demais. Carregar somente fontes necessárias. Usar como referência inicial 150 KiB para a imagem LCP no celular, 240 KiB no desktop e 110 KiB para fontes. Analisar o peso adicional de cada motor na versão de produção junto dos filmes antes de fixar o orçamento de JavaScript. Medir o custo de máscara, blur, composição e hidratação por cena. Só promover camadas se a gravação indicar necessidade. Ver [comparação de motores](landing-references.md).
- **O que permanece firme.** Marca orienta, ação recebe toque, valor permite comparação, controle mantém foco e endereço prova continuidade. As fotos e a etiqueta são os elementos que dão a sensação de viagem.
- **Revisão.** Conferir a entrada da segunda foto em 200–450 ms, a travessia em 55–80%, o instante de troca entre foto e célula em D e a inversão de uma resposta a meia altura. A percepção de peso, a clareza do destino e o encaixe dependem de vídeos e demonstração ao vivo. As estimativas são de esforço por cena, sujeitas aos ensaios e à integração.
