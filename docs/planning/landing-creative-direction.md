# Easy Catálogo | A etiqueta que vira pedido

Proposta para aprovação · Página pública `/` · [Especificação](landing-visual-motion-spec.md) · [Pesquisa](landing-references.md) · [Execução](landing-implementation-plan.md)

## A decisão criativa

O lojista reconhece uma peça pela foto. Quando o cliente escreve “quero aquela azul”, ele precisa descobrir qual. O Easy Catálogo dá uma referência a cada produto e leva essa referência, a quantidade e o preço disponível até a conversa. **A referência da etiqueta reaparece na mensagem.** O visitante pode mudar o pedido e conferir a correspondência já na abertura.

A página tem a personalidade de um catálogo de loja de bairro bem fotografado. É próxima, precisa e tátil. Uma foto grande de tecido azul, uma etiqueta de papel claro sobre a imagem e a prévia do texto em tinta escura. A dobra do papel faz eco ao canto da marca. A sensação desejada é a de conseguir conferir um pedido à primeira vista.

O título tem a voz de uma manchete impressa, com a serifa arredondada de Fraunces. Source Sans 3 organiza os controles, valores e texto da conversa. A referência aparece em algarismos de largura constante, sempre com o mesmo desenho. O azul intenso conduz às ações e o amarelo marca a linha que acabou de mudar. A cor da loja de exemplo tem seu próprio espaço.

O movimento acompanha a leitura da esquerda para a direita. A borda da etiqueta se assenta sobre a foto. Um toque modifica a quantidade e sinaliza a linha correspondente. Ao rolar, um traço curto une dois registros da mesma peça. A página repousa enquanto o visitante lê.

A narrativa começa com o resultado de uma escolha, volta à origem da foto, mostra o que o lojista pode mudar e termina com o custo de manter a loja publicada. O ritmo alterna uma abertura ampla, uma demonstração de detalhe, uma pausa para entender a publicação e uma área de decisão compacta. Há um único exemplo de loja ao longo do percurso.

### Alternativa estudada

Uma abertura com uma conversa em letras enormes e as peças reveladas a partir de cada linha favoreceria a leitura da mensagem em telas estreitas. Exigiria que o visitante entendesse primeiro o papel das referências. A direção escolhida parte da foto, dá ao produto a maior área da composição e mostra de imediato a consequência de um gesto. A hipótese a testar é se a pessoa entende o que o cliente fará sem precisar ler instruções.

## O produto que sustenta a proposta

A base é `develop` em `29f8215`. A pesquisa abrangeu o [plano do produto](../../README.md#plano-de-execução), os serviços, a vitrine, os componentes públicos e os testes. O [registro de fontes](landing-references.md) identifica os pontos de verificação. O público principal é quem já divulga peças por mensagem ou redes sociais e administra pessoalmente o atendimento. Essa hipótese orienta a linguagem e a fotografia. A demonstração de moda serve também a quem vende outros tipos de produto.

| Dúvida do lojista | Resposta verificável | Prova na página |
| --- | --- | --- |
| Como vou saber o que a pessoa escolheu? | A referência é estável e única na loja. A mensagem traz itens e quantidades. | A mesma referência na foto e na prévia. |
| Preciso preencher uma ficha inteira? | A foto é o único dado obrigatório do produto. Nome, descrição, categoria e preço são opcionais. | Uma segunda peça só com foto e referência. |
| O cliente precisa se cadastrar? | Ele abre o link, escolhe, revisa e confirma o envio no WhatsApp. | Um pedido editável, seguido de uma explicação de quem faz cada ação. |
| Posso mudar a vitrine depois de divulgar? | O painel permite editar, ordenar e ocultar peças. O endereço fica protegido após a primeira publicação. | A referência acompanha a alteração de preço. O endereço permanece o mesmo. |
| A loja combina com minha marca? | Logo, banner, cores, títulos, grade ou lista, categorias e busca estão disponíveis. | Uma prévia com controles reais de aparência. |
| A plataforma fecha a venda? | O lojista combina o pagamento e confirma a venda. O painel mostra sessões com visita, sessões com adição ao carrinho e sessões com clique no WhatsApp. | Uma legenda junto ao pedido e uma explicação da métrica junto ao endereço. |
| Quando começo a pagar? | O teste começa na primeira publicação. A confirmação da assinatura é manual. | Prazo, preços, vencimento e ação de cadastro juntos. |

**Conversão principal** — iniciar a criação da loja em `/cadastro`. A conta e a loja em rascunho nascem na mesma transação. A pessoa prepara a vitrine, confirma o e-mail, configura o WhatsApp e publica quando tiver pelo menos uma peça ativa com imagem válida. A publicação é uma decisão no painel. A conversão comercial posterior depende da confirmação da assinatura. O clique do cliente na vitrine pertence às métricas da loja.

**Conversão de retorno** — “Entrar” leva a `/login`. Com sessão válida, “Minha loja” leva a `/admin` em todos os pontos de acesso. “Ver exemplo” abre o trecho interativo da própria página. A demonstração é local e identificada como exemplo. O contato de suporte é separado do pedido da loja.

## O percurso visual

Os números abaixo são alvos de composição em 1440 × 900 e 390 × 844. A altura acompanha o conteúdo, inclusive com texto ampliado. As referências B, R e P remetem ao [registro de pesquisa](landing-references.md). A complexidade indica o trabalho relativo de implementação.

### A · Abertura e navegação

**Objetivo** — reconhecer o serviço, ver a ação seguinte e localizar o acesso de quem já tem loja.

Uma linha de 76 px contém a marca à esquerda, os cinco destinos no centro e “Entrar” à direita. A navegação apresenta “Exemplo”, “Como funciona”, “Recursos”, “Preço” e “Dúvidas”. Um fio horizontal separa o cabeçalho da manchete. O cabeçalho acompanha a leitura com altura constante. No celular, a linha de 60 px contém marca, acesso e menu. Um link de salto precede a marca.

**H1** — “Seu catálogo no link. Seus pedidos no WhatsApp.”

A manchete ocupa oito colunas e duas linhas em desktop. A última palavra recebe azul. À direita, quatro colunas com o texto “Crie sua loja e compartilhe o link. Seu cliente escolhe as peças sem cadastro e revisa o pedido antes de enviar.” Abaixo, “Criar minha loja” e “Ver exemplo”, seguidos de “30 dias grátis a partir da primeira publicação.”

Em 390 px, usar a largura de 354 px, com manchete de três a quatro linhas, texto e ações em sequência. O preço fica acessível pelo menu. A primeira foto deve começar dentro da primeira tela. Manter a chamada visível mesmo se a fonte ou a foto falhar.

**Transição** — o alinhamento da chamada à direita antecipa a margem da mensagem abaixo. A manchete e as ações ficam disponíveis desde a primeira pintura. Referências R1, R2 e B1. Complexidade média pelo menu, pelos fragmentos e pela sessão.

### B · A prova na primeira tela · `#exemplo`

**Objetivo** — transformar o interesse em compreensão. A pessoa deve ver o texto que chegaria à conversa e experimentar uma mudança.

A foto começa logo após a manchete, em uma faixa de aproximadamente 480 px de altura. Ocupa sete colunas. A camiseta azul de algodão aparece em diagonal sobre uma mesa de cor pêssego, com luz lateral e sombra real. Uma etiqueta clara na borda inferior contém “Camiseta Maré”, “#P1001”, “R$ 59,90” e o seletor de quantidade. A segunda linha contém uma miniatura, “Bolsa Sol”, “#P1002”, “R$ 79,00” e o mesmo tipo de seletor. A etiqueta tem um único canto dobrado. O restante da superfície é plano.

Nas cinco colunas à direita, o título focalizável “Exemplo de pedido” apresenta o Ateliê Aurora como loja fictícia. A mensagem ocupa uma coluna de leitura, com espaço de parágrafo entre saudação, itens, soma e encerramento. Uma linha azul fina à esquerda distingue a prévia. A referência é realçada na foto e no texto. A legenda “Seu cliente confirma o envio no WhatsApp. Você combina o pagamento e confirma a venda.” encerra a área.

**Estado inicial** — uma Camiseta Maré e nenhuma bolsa. A prévia começa com “Olá! Gostaria de pedir”, mostra “1x — Camiseta Maré · #P1001 · R$ 59,90”, “Total estimado: R$ 59,90” e “Pode confirmar a disponibilidade?”. Usar o formatador do produto, inclusive para espaços e quebras.

**Gesto decisivo** — acrescentar a Bolsa Sol, #P1002, de R$ 79,00. A nova linha aparece e o total passa a R$ 138,90. A pessoa pode reduzir a camiseta a zero, aumentar a bolsa ou esvaziar tudo. O estado vazio orienta “Adicione uma peça para montar o pedido.” A ação “Restaurar pedido” retorna a 1 e 0. Os botões ajustam apenas a prévia local.

**Celular** — a imagem tem proporção 5:3. As duas etiquetas ficam abaixo dela, com nome e referência à esquerda e controle à direita. A mensagem vem imediatamente depois. O resumo da quantidade e da soma fica junto aos controles. “Ver exemplo” leva ao título antes da foto e dos controles. A pessoa pode ler a mensagem com uma rolagem curta, sem sair da demonstração.

**Assets** — duas fotografias próprias da mesma coleção. A camiseta tem recorte móvel e a bolsa ganha uma versão em miniatura. O texto permanece selecionável. Referências B2, B3, R3, R5 e P1. Complexidade alta pela atualização imediata, acessibilidade e prioridade de carga.

### C · O que basta para publicar · `#como-funciona`

**Objetivo** — reduzir a dúvida sobre o trabalho de começar e explicar a diferença entre criar e publicar.

A macrofotografia da costura de outra peça de lona ocupa quatro colunas. Uma etiqueta sem nome exibe “Produto #P1003” e “Preço a consultar”. Ao lado, em oito colunas, a manchete “Para cadastrar uma peça, basta uma foto.” Uma linha de texto explica que a loja gera a referência e que o lojista pode acrescentar nome, descrição, categoria e preço. Um fragmento de mensagem abaixo mostra “1x — Produto #P1003 · Preço a consultar” e “Pode confirmar os valores pendentes?”. A ausência de soma é intencional.

Abaixo, uma lista ordenada de três linhas, com verbos em destaque e divisórias finas, explica o percurso.

1. **Crie sua conta e sua loja.** A vitrine começa em rascunho. Confirme seu e-mail.
2. **Prepare a vitrine.** Configure o número do WhatsApp com DDI e DDD e deixe pelo menos um produto com imagem visível.
3. **Publique e compartilhe.** Confira o endereço escolhido e envie o link aos clientes. O teste começa aqui.

A terceira fotografia mostra só a costura e a textura desse produto. A foto tem proporção 4:5 em desktop e 3:2 no celular. O título precede a imagem na leitura móvel. Cada linha admite duas ou mais linhas de texto. Em desktop o traço de ligação entre a foto e a mensagem se desenha ao descer. Em telas estreitas a ligação aparece pronta. A referência aproxima o caso incompleto da demonstração inicial. Referências B2, R4, R6 e P2. Complexidade média.

### D · A loja por dentro · `#recursos`

**Objetivo** — provar que a loja pode ter aparência própria e continuar útil depois de divulgar o endereço.

Uma mudança para fundo azul cria uma pausa. Em cinco colunas, “A vitrine leva o nome da sua loja.” Logo abaixo, controles de cor, alinhamento e tamanho do título, com “Restaurar exemplo”. Em sete colunas, uma única vitrine clara, de até 500 px de largura, mostra o Ateliê Aurora e as duas peças da abertura. A prévia usa o componente público em modo estático. No painel, o lojista também pode escolher logo, banner, grade ou lista e organizar os produtos em categorias.

Em celular, controles e prévia se sucedem no fluxo. O nome e o início da vitrine devem aparecer logo após o último grupo. Os três grupos usam nomes visíveis e seleção marcada. A mudança de tema preserva as fotos e o pedido montado. O fundo da página continua azul. A prévia adapta a altura ao título maior.

Na saída, o fundo volta ao papel. Uma linha de edição mostra “Camiseta Maré · #P1001” com o preço antigo riscado e identificado como anterior, R$ 69,90, e o novo, R$ 59,90. O endereço de exemplo `/atelie-aurora` aparece uma só vez, em destaque, como texto. “Atualize o preço no painel. Quem já tem o link continua chegando à mesma loja.” Em seguida, “Veja quantas sessões chegaram ao clique no WhatsApp. A venda é confirmada por você.” Abaixo de 768 px, a linha se divide entre identificação, valores e endereço.

**Assets** — as mesmas fotografias, dados locais de exemplo e paletas do produto. A transição de cor acompanha a escolha. A mudança de preço é ilustrativa e permanece legível em repouso. Referências B3, R5, P3 e P4. Complexidade alta pela integração visual da vitrine e pelo isolamento.

### E · Quanto custa manter a loja · `#preco`

**Objetivo** — permitir decidir com o preço e as condições à vista.

Uma faixa de papel amarelo reúne o prazo, o valor e o próximo passo em uma composição de três colunas de texto. “30 dias grátis” em seis colunas, “Plano Pro” e dois valores em quatro, ação em duas ou na linha seguinte se o texto pedir. Manter o preço mensal e anual visíveis juntos, com a unidade sempre adjacente.

- **R$ 34,90 por mês por loja**
- **R$ 349,90 por ano por loja**

“Seu teste começa na primeira publicação. Ao vencer, a vitrine fica indisponível até a confirmação da assinatura. Você mantém o painel, os dados e o endereço.” O responsável pelo Easy Catálogo confirma a assinatura manualmente após o pagamento. A ação leva ao cadastro ou ao painel. O texto “Plano Free em preparação” abre uma nota com os limites previstos de 10 produtos e 2 categorias. O Free não tem ação de contratação. Preservar a informação sobre a preparação sem sugerir gratuidade permanente disponível.

O visitante pode comparar os dois períodos de uma vez. Em 390 px, prazo, valores, condições, ação e nota seguem em uma coluna. Os valores ficam próximos, separados por fios. O foco visual fica no prazo e nos valores. Referências B4, P5 e R7. Complexidade baixa, com revisão comercial obrigatória.

### F · Dúvidas, fecho e rodapé · `#duvidas`

**Objetivo** — resolver a última objeção e dar um caminho curto para começar ou voltar ao painel.

Uma coluna de leitura de até 760 px, com perguntas separadas por linhas. “Meu cliente precisa de conta?”, “Posso deixar o preço em branco?”, “Quem confirma a venda?”, “Quando começa o teste?” e “O que acontece quando ele termina?”. As respostas usam os fatos da tabela inicial. A resposta sobre preço distingue consulta de R$ 0,00. A resposta sobre envio explica que a conversa abre preenchida e o cliente confirma no aplicativo. A resposta sobre vencimento explica que republicar mantém a data original. A resposta sobre a conta distingue a criação da loja pelo lojista da visita do cliente.

Cada pergunta é um controle nativo. A pessoa pode comparar respostas abertas. O símbolo muda de mais para menos. Abaixo, o recorte da etiqueta reaparece na borda da chamada “Sua loja começa em rascunho.” O botão repete o destino principal. Uma linha discreta reúne marca, links de seção, suporte por WhatsApp quando configurado e ano corrente. No celular, esses itens quebram em linhas completas. A marca retorna à raiz ou ao painel conforme a sessão.

**Assets** — marca aprovada e recorte em CSS. A composição termina no mesmo papel da abertura. Referências B4, R7 e P6. Complexidade baixa.

## O que aprovar antes de construir

- **Conceito e fotografia.** Uma peça e a sua referência conduzem a página. Aprovar a direção de luz, a paleta e a produção de três fotos próprias com recortes para celular.
- **Experiência.** O exemplo é único e começa na abertura. Os preços aparecem juntos. A demonstração de aparência é separada da composição do pedido.
- **Informação comercial.** Confirmar a redação do Pro e a presença do Free em preparação. O README descreve a oferta anual na seção operacional e o painel resume o preço mensal.
- **Validação da hipótese.** Mostrar a primeira tela por poucos segundos a lojistas e pedir que expliquem o que acontece depois de compartilhar o link. Em seguida, pedir que incluam a bolsa, encontrem o total e identifiquem quem confirma a venda. Registrar dúvidas e gestos espontâneos antes de ajustar o texto.

Aprovar a direção, a oferta e a arquitetura antes de iniciar a construção. O [plano incremental](landing-implementation-plan.md) estabelece pontos de revisão para cada entrega.
