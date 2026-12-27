# 06 · Abertura da landing

## Linha do tempo

| Elemento | Papel | Início | Duração | Movimento | Relação |
| --- | --- | ---: | ---: | --- | --- |
| H1 | Guia | 0 ms | 630 ms | Sobe 40/32/24 px ganhando opacidade | Estabelece a leitura |
| Camiseta | Protagonista | 80 ms | 950 ms | Da esquerda e de baixo, repousa a −8° | Chega à frente |
| Bolsa | Apoio | 200 ms | 900 ms | Da direita e de baixo, repousa a +11° | Cruza atrás da camiseta |
| Referência | Apoio | 290 ms | 780 ms | Sobe 24 px e perde o desfoque de 4 px | Segue a camiseta e termina 30 ms antes da bolsa |
| Fotos | Ambiente | 1380 ms | 3600 ms | Uma oscilação em sentidos opostos | Cede ao primeiro gesto |

A etiqueta mantém a amplitude menor aprovada na [comparação de ritmos](ensaios/README.md). A marca ancora o topo. O apoio e o prazo ficam imóveis para leitura. Os dois links estão disponíveis desde o HTML e só respondem ao acionamento. A demonstração conserva a navegação por #exemplo. O percurso da referência até a mensagem pertence à tarefa 07.

## Como revisar

Abra a raiz de `feature/abertura-landing` com `pnpm dev`. Recarregue no topo, deixe a oscilação terminar e passe o mouse em diagonal. Recarregue de novo e role antes de a bolsa chegar. A rolagem deve continuar livre. Use Ver exemplo, volte pelo navegador e confira que o pedido permanece disponível e a abertura não reinicia.

| Filme em velocidade normal | Primeiro quadro | Segunda foto | Encontro | Repouso |
| --- | --- | --- | --- | --- |
| [390 × 844](evidencias/abertura-celular.webm) | [0 ms](evidencias/abertura-390-0.jpg) | [200 ms](evidencias/abertura-390-200.jpg) | [450 ms](evidencias/abertura-390-450.jpg) | [1100 ms](evidencias/abertura-390-1100.jpg) |
| [1440 × 900](evidencias/abertura-desktop.webm) | [0 ms](evidencias/abertura-1440-0.jpg) | [200 ms](evidencias/abertura-1440-200.jpg) | [450 ms](evidencias/abertura-1440-450.jpg) | [1100 ms](evidencias/abertura-1440-1100.jpg) |

Os quadros são capturas com o tempo das animações controlado no navegador, após carregar as imagens e as fontes. O filme inclui uma recarga para testar a interrupção. A última passagem usa movimento reduzido. Observe entre 200 e 450 ms se a bolsa dá continuidade ao movimento da camiseta e se a etiqueta se mantém associada à peça.

## Ajustes observados

- O título deslocado em Y tocava a primeira linha do apoio no quadro inicial. Agora parte de 82% do tamanho, ancorado no topo, e chega à escala natural. Em janelas largas com altura até 800 px, o deslocamento inicial é 28 px e a foto usa até 41svh respeitando o mínimo de 16rem. Em 1280 × 720 o limite inferior da etiqueta passou de 6 px fora da tela para cerca de 19 px dentro dela.
- A página e as imagens continuam no servidor. O CSS local controla translate, escala, opacidade e o desfoque pequeno da etiqueta. A moldura interna mantém a inclinação. O controlador do navegador usa transform para a oscilação e o ponteiro, sem atualização de estado React por quadro. A primeira rolagem acelera o tempo restante da entrada para até 150 ms. Em uma interrupção aos 180 ms, o primeiro quadro observado sem as quatro animações ocorreu cerca de 153 ms após solicitar a rolagem.
- Em 1440 px a bolsa chegou a −13 px durante a flutuação. Ao mover o mouse, camiseta e bolsa foram a +9,6 e −14,4 px em X. Ao sair, ambas voltaram ao repouso. O tempo de resposta segue uma curva exponencial de 85 ms, com retorno em 220 ms. Retomar a aba emulada via ciclo de vida do Chromium, navegar pelo histórico e alternar movimento reduzido não reproduziram a entrada.
- A varredura de larguras entre 320 e 1920 px manteve o H1 em duas linhas e o documento sem excesso horizontal. Em paisagem baixa a seção cresce no fluxo e a etiqueta aparece ao rolar. A versão sem JS preservou o título, a etiqueta e os links em 320 × 568.

## Medição local

Build Next em Windows, Chrome DevTools MCP em perfil isolado, DPR 1. Recarregamento com cache local e rede sem limitação. A mídia maior passou a ser uma imagem. Não houve animações ativas na abertura após 5,5 s, ao voltar ao topo ou com preferência reduzida. Os seis fragmentos ficaram na largura esperada, com foco no main ou no H2 correspondente.

| Perfil | LCP | Servidor / espera do recurso / carga / renderização | CLS | RunTask acima de 50 ms |
| --- | ---: | --- | ---: | --- |
| 390 × 844 com toque e CPU 4× mais lenta | 225 ms | 19 / 113 / 0,4 / 92 ms | 0,00 | 4, maior de 130 ms |
| 1440 × 900 com CPU normal | 143 ms | 31 / 11 / 0,1 / 101 ms | 0,00 | 1 de 71 ms |

A contagem é da thread CrRendererMain durante recarga e rolagem, incluindo instrumentação. Não isola o custo da abertura. As fotos da abertura usaram variantes de 256 e 640 px, com cerca de 10,7 e 48,9 kB somados. As fontes locais totalizaram 80,1 kB.

No [protocolo da 04](landing-base.md), em cinco cargas frias mais uma quente, a mediana / pior / quente do LCP ficou em 108 / 596 / 56 ms no desktop e 804 / 1148 / 304 ms no celular. O desktop foi repetido com espera extra de até 2,5 s quando faltava a primeira amostra. Recursos frios em torno de 367 e 307 kB, respectivamente. São medições de laboratório, sujeitas à carga da máquina.

## Cobertura e pendências

Lint, typecheck, build, 11 testes unitários, 36 E2E da landing e 6 de loja e métricas aprovados. Os últimos foram repetidos com Mailpit local e PostgreSQL 17 isolado em UTC após falhas de ambiente. O servidor registrou avisos de autenticação nos testes de loja. A auditoria axe-core 4.14 da abertura em repouso não apontou violações. No celular, a verificação automática de contraste da etiqueta foi inconclusiva. As cores sólidas papel e petróleo têm contraste de 8,72:1 conforme V1.

Continuam pendentes o teste em aparelho físico, a leitura com NVDA ou VoiceOver e a confirmação de direitos das duas fotografias já presentes no projeto.
