# Easy Catálogo | A etiqueta que vira pedido

**Segunda proposta, em análise.** Comece pela [gravação em desktop](evidencias/etiqueta-desktop.webm) e pela [gravação em celular](evidencias/etiqueta-celular.webm). Depois consulte a [coreografia](landing-visual-motion-spec.md), o [estudo técnico](landing-references.md) e o [plano de experimentação e entrega](landing-implementation-plan.md).

## A ideia em doze segundos

Duas fotos entram por lados opostos e se encontram no centro da página. Na frente, uma camiseta com a etiqueta **#P1001**. Quando o visitante rola, as fotos abrem espaço. Uma folha de pedido sobe do fundo coral. A etiqueta se desprende da camiseta, atravessa o vão entre os dois planos e pousa na mensagem. Ao voltar, ela encontra de novo a mesma peça. Se a pessoa acrescentou a bolsa, o pedido continua com a bolsa.

Essa é a prova que queremos que o lojista consiga recontar. Uma foto basta para cadastrar a peça. A referência gerada pela loja permite reconhecê-la até na mensagem que chega pelo WhatsApp.

Os filmes registram um estudo isolado desse percurso em navegador, com as fotos e fontes disponíveis no projeto, rolagem programada, inclusão da bolsa e retorno. A chamada comercial completa, os seletores de quantidade e as demais cenas pertencem à proposta abaixo. Os enquadramentos ainda precisam ser ensaiados com esses elementos em cena.

## Direção de arte e ritmo

A página tem a aparência de uma mesa de trabalho vista de cima. Papel quente, tecido, sombra de contato, tinta petróleo e um plano coral que sobe por baixo das fotos. Fotografias têm peso e espessura. A folha do pedido se endireita à medida que entra. A etiqueta, menor e mais leve, percorre uma curva mais rápida no fim. O espaço vazio entre fotos e pedido tem uma função precisa. É onde o visitante consegue acompanhar a referência.

Manter o logotipo e as cores da plataforma em `src/app/globals.css`. A tipografia de prova usa Instrument Serif e DM Sans locais. A serifa estreita dá espaço para a manchete caber em duas linhas e para as fotos entrarem ainda na primeira tela. Avaliar a leitura do conjunto em movimento antes de fechar a tipografia. As fotografias atuais dão continuidade entre as peças, têm cores coerentes com a marca e estão prontas para os ensaios. Produzir um terceiro detalhe de tecido quando for aprovada a cena de publicação.

O ritmo alterna três momentos de maior amplitude com intervalos de leitura. **O encontro das fotos** apresenta a mercadoria. **A travessia da etiqueta** explica o benefício. **A montagem da vitrine** mostra o controle do lojista. Os preços dão uma pausa para comparar e o fecho recupera a diagonal da abertura. A rolagem é nativa. Todos os pontos de decisão são acessíveis por link direto.

### Storyboard de navegação

| Quadro | Primeiro plano | Plano intermediário e fundo | O que observar na revisão |
| --- | --- | --- | --- |
| A · 0–300 ms | O título sobe e ganha definição. | A camiseta entra da esquerda e a bolsa, da direita. | O olhar chega à promessa antes de as fotos se encontrarem. |
| A · 300–1100 ms | A etiqueta aterrissa sobre a camiseta. | As duas fotos terminam inclinadas em sentidos opostos sobre papel. | A segunda foto continua reconhecível. |
| B · 0–24% da rolagem local | A referência ainda pertence à foto. | O título sai pelo topo e o coral surge pela base. | O corte do topo preserva a marca. |
| B · 24–55% | A etiqueta começa a se separar. | A folha do pedido surge em diagonal e o conjunto fotográfico reduz. | Pausar aqui para verificar se já é possível prever o destino. |
| B · 55–80% | A etiqueta cresce, gira e passa sobre a borda das fotos. | A folha quase vertical se acomoda. | A passagem deixa títulos e valores livres. |
| B · 80–100% | #P1001 se alinha à mensagem. | A folha estabiliza e os controles estão ao alcance. | Inverter no meio do encaixe e voltar a descer. |
| B · ação direta | A segunda linha entra e o total muda. | A folha ganha espaço mantendo a origem do gesto. | O visitante deve conseguir conferir os R$ 138,90. |
| C · passagem | O detalhe da trama ocupa o espaço da foto anterior. | Três frases chegam em uma sequência curta. | O exemplo sem nome explica por que a referência importa. |
| D · montagem | Fotos soltas se acomodam nas células do catálogo. | Uma superfície petróleo reúne a loja e seus controles. | Mudar o tema durante a montagem entrega o controle à pessoa. |
| E → F · decisão | Prazo e preços se alinham, a pergunta se expande e as fotos retornam no fecho. | O fundo volta ao papel. | Manter preços, respostas e ação legíveis durante a volta. |

**Como revisar os filmes.** Primeiro assista à velocidade normal. Na segunda passagem, pare perto de 5 s e acompanhe a posição da etiqueta até ela pousar. Entre 8 e 10 s, observe a volta com duas peças selecionadas. Em celular o destino fica acima do título. Em desktop fica junto ao item. Essa diferença nasceu da primeira rodada de testes.

## O produto que sustenta a proposta

A base é `develop` em `29f8215`. A pesquisa abrangeu o [plano do produto](../../README.md#plano-de-execução), os serviços, a vitrine, os componentes públicos e os testes. O [registro de fontes](landing-references.md) identifica os pontos de verificação. O público principal é quem já divulga peças por mensagem ou redes sociais e administra pessoalmente o atendimento. Essa hipótese orienta a linguagem e a fotografia. A demonstração de moda serve também a quem vende outros tipos de produto.

| Dúvida do lojista | Resposta verificável | Prova na página |
| --- | --- | --- |
| Como vou saber o que a pessoa escolheu? | A referência é estável e única na loja. A mensagem traz itens e quantidades. | A mesma referência na foto e na prévia. |
| Preciso preencher uma ficha inteira? | A foto é o único dado obrigatório do produto. Nome, descrição, categoria e preço são opcionais. | Uma terceira peça só com foto e referência. |
| O cliente precisa se cadastrar? | Ele abre o link, escolhe, revisa e confirma o envio no WhatsApp. | Um pedido editável, seguido de uma explicação de quem faz cada ação. |
| Posso mudar a vitrine depois de divulgar? | O painel permite editar, ordenar e ocultar peças. O endereço fica protegido após a primeira publicação. | A referência acompanha a alteração de preço. O endereço permanece o mesmo. |
| A loja combina com minha marca? | Logo, banner, cores, títulos, grade ou lista, categorias e busca estão disponíveis. | Uma prévia com controles reais de aparência. |
| A plataforma fecha a venda? | O lojista combina o pagamento e confirma a venda. O painel mostra sessões com visita, sessões com adição ao carrinho e sessões com clique no WhatsApp. | Uma legenda junto ao pedido e uma explicação da métrica junto ao endereço. |
| Quando começo a pagar? | O teste começa na primeira publicação. A confirmação da assinatura é manual. | Prazo, preços, vencimento e ação de cadastro juntos. |

**Conversão principal** — iniciar a criação da loja em `/cadastro`. A conta e a loja em rascunho nascem na mesma transação. A pessoa prepara a vitrine, confirma o e-mail, configura o WhatsApp e publica quando tiver pelo menos uma peça ativa com imagem válida. A publicação é uma decisão no painel. A conversão comercial posterior depende da confirmação da assinatura. O clique do cliente na vitrine pertence às métricas da loja.

**Conversão de retorno** — “Entrar” leva a `/login`. Com sessão válida, “Minha loja” leva a `/admin` em todos os pontos de acesso. “Ver exemplo” abre o trecho interativo da própria página. A demonstração é local e identificada como exemplo. O contato de suporte é separado do pedido da loja.


## As seis cenas

As proporções orientam o primeiro ensaio integrado. A especificação V2 define a grade, V3 define a física e V4 detalha os estados de cada cena. Os códigos B, R, M e P remetem à pesquisa.

### A · Abertura, o encontro

**“Seu catálogo no link. Seus pedidos no WhatsApp.”** Ao centro, a manchete abre o percurso. O apoio diz “Crie sua loja e compartilhe o link. Seu cliente escolhe as peças sem cadastro e revisa o pedido antes de enviar.” Abaixo ficam “Criar minha loja”, “Ver exemplo” e “30 dias grátis a partir da primeira publicação.” Antecipar a ação ajuda quem já veio decidido.

A marca, o índice e o acesso ficam acima do movimento. O índice reúne Exemplo, Como funciona, Recursos, Preço e Dúvidas. O cabeçalho compacto mantém acesso e menu. Na composição integrada, testar o conjunto de texto em até 10 de 12 colunas, fotos de 30–34% da largura da janela no desktop e de até 66% no celular. A base pode recortar parte da moldura. A etiqueta precisa estar inteira. Em telas baixas, a abertura cresce no fluxo.

O encontro assimétrico apresenta camiseta e bolsa da mesma coleção. Preservar a legibilidade da frase durante o deslocamento. O próximo gesto aproveita a composição montada. Referências B1, M1, R1 e R2. Complexidade alta pela coordenação com a primeira rolagem.

### B · A peça entra na mensagem · `#exemplo`

A primeira tela e a demonstração compartilham o mesmo conjunto de fotografias. Na chegada, as fotos ocupam seis colunas à esquerda. A folha de até 520 px aparece à direita e recebe a referência. Em tablet a folha ocupa até 44% da janela. No celular, as fotos recuam para o terço superior, a folha sobe de baixo e a etiqueta pousa na primeira faixa livre, acima de “Prévia do pedido”. A alternativa reduzida apresenta foto, referência e texto em sequência direta.

O exemplo do Ateliê Aurora começa com uma Camiseta Maré, #P1001, a R$ 59,90. A Bolsa Sol, #P1002, custa R$ 79,00. Os controles ficam em uma área estável, fora da trajetória. Uma adição cria a segunda linha e desloca o total até a nova posição. O lojista vê o texto real do formatador. A legenda explica “Seu cliente confirma o envio no WhatsApp. Você combina o pagamento e confirma a venda.”

Ao esvaziar a seleção, mostrar “Adicione uma peça para montar o pedido.” Se a camiseta sair, a etiqueta volta à foto. Ao restaurar, usar uma camiseta e nenhuma bolsa. O estado é local, sem envio, gravação ou métrica. Um salto pelo índice abre diretamente o exemplo pronto. Referências B2, M2, M3 e P1. Complexidade alta por geometria, seleção e interrupção.

### C · Uma peça ainda sem nome · `#como-funciona`

**“Para cadastrar uma peça, basta uma foto.”** O plano coral termina na diagonal da moldura. Surge uma macrofotografia vertical da costura de outro produto, com uma etiqueta “Produto #P1003”. À direita, um fragmento de mensagem mostra “1x — Produto #P1003 · Preço a consultar” e “Pode confirmar os valores pendentes?”. A leitura deixa evidente que o nome e o preço podem ser completados depois.

A macro ocupa cinco colunas, a explicação e a lista, sete. O detalhe se aproxima enquanto as frases se acomodam em sequência. No celular, o recorte passa de 4:5 a 3:2 e cada linha chega quando pode ser lida. A última termina no endereço que abre a cena seguinte.

1. **Crie sua conta e sua loja.** A vitrine começa em rascunho. Confirme o e-mail.
2. **Prepare a vitrine.** Configure o WhatsApp com DDI e DDD e deixe pelo menos um produto ativo com foto.
3. **Publique e compartilhe.** Confira o endereço e envie o link aos clientes. O teste começa aqui.

Referências B2, M1, M4 e P2. Complexidade média.

### D · A vitrine se monta · `#recursos`

**“A vitrine leva o nome da sua loja.”** O endereço de exemplo `/atelie-aurora` permanece como ponto de referência. Um fundo petróleo se abre atrás das imagens. Camiseta e bolsa, em escalas diferentes, convergem para as células exatas da prévia. O nome da loja encontra a faixa de título. A última imagem encaixa quando a pessoa já consegue comparar o resultado.

A prévia real, em modo estático, ocupa sete colunas, com limite inicial de 520 px. Os controles ocupam cinco. No tablet em retrato e no celular, usar uma coluna com controles próximos ao nome. A pessoa escolhe Maré, Cacau ou Noite, alinhamento e tamanho. A troca reorganiza o título enquanto as fotos mantêm sua identidade. O gesto horizontal opcional troca uma paleta de cada vez. Os botões de opção permitem o mesmo resultado. Restaurar a aparência preserva o pedido.

Na saída, uma única linha de edição demonstra a mudança de R$ 69,90 para R$ 59,90 na camiseta #P1001. O endereço permanece. Explicar “Acompanhe as sessões com clique no WhatsApp. Você confirma a venda com o cliente.” O texto complementar pode mencionar logo, banner, categorias, busca e organização em grade ou lista. Referências B3, M3, R5, P3 e P4. Complexidade alta. Esta é a segunda cena a prototipar.

### E · Prazo e preço se alinham · `#preco`

**“30 dias grátis a partir da primeira publicação.”** Uma folha clara sobe sobre o petróleo. O prazo entra pela margem esquerda e as duas linhas do Pro chegam pela direita. O conjunto se alinha como uma tabela de preços impressa. Deixar seis colunas para o prazo e seis para os valores e a ação. No celular a leitura é vertical.

**R$ 34,90 por mês por loja** e **R$ 349,90 por ano por loja** ficam visíveis juntos. “Ao vencer o teste, a vitrine fica indisponível até a confirmação da assinatura. Você mantém o painel, os dados e o endereço.” A confirmação após o pagamento é manual. “Plano Free em preparação” expande uma nota sobre os limites previstos de 10 produtos e 2 categorias. Só o Pro tem ação de criação de loja. Referências B4, M4 e P5. Complexidade média.

### F · Dúvidas e fechamento · `#duvidas`

Uma coluna de até 760 px permite abrir e comparar respostas. Perguntas sobre conta do cliente, produto sem preço, confirmação da venda, início do teste e vencimento retomam os fatos da tabela. A resposta sobre preço distingue consulta e R$ 0,00. Republicar preserva a data de início do teste. A expansão desloca as perguntas seguintes de modo contínuo.

**“Sua loja começa em rascunho.”** No fecho, duas bordas fotográficas passam por trás da chamada, retomam as inclinações da abertura e se acomodam nas laterais. O botão permanece no centro. No celular as fotos chegam pelos cantos inferiores, abaixo do texto. Rodapé com marca, índice, suporte válido e ano corrente. Referências B4, M4, R7 e P6. Complexidade média.

## Decisão de revisão

Aprovar primeiro a travessia da etiqueta e o ritmo das entradas, avaliando os vídeos em velocidade normal. Em seguida, autorizar os ensaios da montagem da vitrine e das interações interrompíveis. A escolha definitiva do motor, a composição integrada com os CTAs e o início da implementação passam pelo [plano de validação](landing-implementation-plan.md). A oferta simultânea e a indicação do Free seguem como decisões comerciais para revisão.
