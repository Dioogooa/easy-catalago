# Entrega 0 · Ensaios 01 a 03

A tarefa 00 foi aprovada. A proposta para a 04 é usar **92svh e 105 ms** na travessia da etiqueta, com rolagem nativa e WAAPI na montagem da vitrine. Manter a paleta do Easy Catálogo, Instrument Serif nos títulos e DM Sans nos textos. Os filmes abaixo permitem revisar as três decisões antes de alterar a página inicial.

## Abrir e comparar

Na branch `feature/ensaios-landing`, a partir da raiz do repositório, com Node 22 e pnpm 12, use

```sh
pnpm install --frozen-lockfile
pnpm --dir docs/planning/ensaios install --frozen-lockfile
pnpm --dir docs/planning/ensaios start
```

Abra [a cena](http://127.0.0.1:3137/), [o pedido](http://127.0.0.1:3137/#exemplo), [a vitrine](http://127.0.0.1:3137/#recursos) ou [as dúvidas](http://127.0.0.1:3137/#duvidas). Para repetir as verificações em outro terminal, execute `pnpm exec playwright install chromium` se necessário e depois `node docs/planning/ensaios/verificar.mjs`.

A demonstração roda em loopback e serve apenas o diretório gerado em `out/ensaios`. Usa a loja de exemplo, o formatador de WhatsApp e o componente real de personalização. Os WebP são locais, sem o otimizador do Next. Entrar e Criar minha loja apontam para o aplicativo em localhost na porta 3000 e precisam dele rodando. O ensaio não grava dados, não abre o WhatsApp e não cria métricas. Não inclui o menu definitivo, os controles de 0 a 99, a gestão de sessão ou o restante da landing.

## 01 · Acompanhar a etiqueta

[Filme no celular](../evidencias/ritmo-celular.webm) · [Filme no desktop](../evidencias/ritmo-desktop.webm) · [0%](../evidencias/ritmo-0.jpg) · [55%](../evidencias/ritmo-55.jpg) · [100%](../evidencias/ritmo-100.jpg)

Os filmes percorrem primeiro 76svh e depois 92svh. Em cada distância, compare direto, 105 e 185 ms. Observe a saída da camiseta, a resposta ao inverter aos 55% e 90% e o momento em que a referência encontra a folha. A entrada da etiqueta foi encurtada de 80 para 24 px para ela já aparecer no recorte inicial.

| Distância | Direto | 105 ms | 185 ms |
| --- | --- | --- | --- |
| 76svh | [17 ms](http://127.0.0.1:3137/?curso=76&tau=0) | [283 ms](http://127.0.0.1:3137/?curso=76&tau=105) | [467 ms](http://127.0.0.1:3137/?curso=76&tau=185) |
| 92svh | [17 ms](http://127.0.0.1:3137/?curso=92&tau=0) | [283 ms](http://127.0.0.1:3137/?curso=92&tau=105) | [467 ms](http://127.0.0.1:3137/?curso=92&tau=185) |

Cada número indica o tempo observado até vencer 90% da diferença após mudar a posição de rolagem em um único salto, incluindo a espera por quadros. Em 390 × 844, os sete saltos de cada variante repetiram a medição indicada. Os destinos foram 24%, 55%, 24%, 81%, 98%, 90% e 55%. Não é uma medida de latência de hardware. O vídeo usa deslocamentos graduais. O teste de toque usa eventos de toque do Chrome e confirma rolagem vertical.

| Janela | Início das fotos em Y | Curso curto / longo | Erro de encaixe nos dois cursos |
| --- | ---: | ---: | ---: |
| 320 × 640 | 386 px | 486 / 589 px | 0 px |
| 390 × 844 | 473 px | 641 / 776 px | 0 px |
| 820 × 1024 | 573 px | 778 / 942 px | 0 px |
| 1440 × 900 | 504 px | 684 / 828 px | 0 px |

A varredura a cada 2 pontos percentuais e nas paradas não encontrou colisões com marca, títulos, ações ou mensagem. Medimos a borda esquerda e o centro vertical no encaixe. O link direto sincroniza o pedido mesmo com 185 ms. Em movimento reduzido ou abaixo de 640 px de altura, a cena passa ao fluxo normal, com a referência na foto e na mensagem.

**Leitura proposta.** Os 92svh dão mais curso para interromper o arco antes do pouso. A resposta direta segue os degraus da roda. Com 185 ms, a etiqueta ainda avança por tempo demais na inversão. Os 105 ms conservam a diferença de ritmo entre foto, etiqueta e folha com 184 ms a menos de espera que a variante mais lenta. A percepção de peso precisa de validação humana.

## 02 · Montar a vitrine

[Filme no celular](../evidencias/motores-celular.webm) · [Filme no desktop](../evidencias/motores-desktop.webm) · [55%](../evidencias/vitrine-55.jpg) · [72%](../evidencias/vitrine-72.jpg) · [100%](../evidencias/vitrine-100.jpg)

Os dois filmes mostram [WAAPI](http://127.0.0.1:3137/?motor=waapi#recursos) e depois [GSAP com ScrollTrigger](http://127.0.0.1:3137/?motor=gsap#recursos). O trecho visível das fotos começa perto de 55% no celular. Volte antes do encaixe e toque em Cacau. O foco ou a mudança de opção conclui a montagem e preserva a seleção.

Cada foto viaja na própria célula quadrada do Shopfront estático. A origem é um deslocamento relativo ao retângulo de destino. O cálculo é refeito ao redimensionar. Há uma imagem por peça na grade, sem cópia para descartar. Na revisão do quadro de 72%, a bolsa encobria seu nome. As legendas agora entram a partir do encaixe de cada peça, aos 80% e 92%. A segunda imagem ainda se move quando a primeira já está estável.

| Perfil | WAAPI, tarefas acima de 50 ms / maior duração | GSAP, tarefas acima de 50 ms / maior duração |
| --- | --- | --- |
| 390 × 844, CPU 4× mais lenta | 1 / 54,8 ms | 1 / 142,9 ms |
| 1440 × 900, CPU normal | 0 / 48,3 ms | 1 / 57,6 ms |

Nos quatro tamanhos e após ampliar 36 px e retornar, as duas fotos terminaram a 0 px do destino. A diferença máxima entre motores ao longo das poses amostradas foi 0,088 px. A mudança de tema preservou foco e proporção. Não foi necessário um terceiro motor.

- [WAAPI](waapi.js) usa animações pausadas, com tempo definido pela rolagem. Ao desmontar, remove o ouvinte e cancela as animações.
- [GSAP](gsap.js) controla a linha do tempo pelo ScrollTrigger e reverte estilos ao encerrar o gatilho. É uma dependência exclusiva do ensaio, carregada sob demanda.
- [O componente compartilhado](vitrine.jsx) remove observadores, eventos e raiz React na desmontagem. A redução de movimento elimina as animações de montagem nos dois motores. A medição não inclui perfil de memória de sessões prolongadas.

A transferência local de JavaScript comum foi de 707.805 bytes, incluindo o protótipo React e o caminho nativo. A variante GSAP acrescentou 116.555 bytes, sem compressão HTTP. O tamanho da demonstração não estima o pacote de produção do Next. A precisão equivalente e o custo adicional justificam seguir com a solução nativa.

## 03 · Interromper e recuperar

[Filme no celular](../evidencias/gestos-celular.webm) · [Filme no desktop](../evidencias/gestos-desktop.webm) · [FAQ fechado](../evidencias/faq-0.jpg) · [50% da duração](../evidencias/faq-50.jpg) · [FAQ aberto](../evidencias/faq-100.jpg)

1. Acione a bolsa três vezes. O botão mantém a posição. A região de status anuncia a soma final de R$ 138,90. Volte à abertura e salte ao exemplo. A seleção continua lá.
2. Troque a paleta por toque e use três setas no grupo. Aplique Grande e altere a largura. Restaurar retorna a Maré, Centro e Médio, preservando o pedido. A resposta do título dura 240 ms. O protótipo troca o tema imediatamente e não inclui máscara de cor ou gesto horizontal.
3. Abra, feche e reabra uma resposta antes do fim. Ative movimento reduzido durante a expansão. O resumo mantém o foco, a resposta conclui aberta e Enter ainda a fecha. Os demais resumos seguem independentes.

## Evidências e limites


O [registro do Chrome DevTools MCP](devtools.json) resume seis traces e as árvores de acessibilidade. Chrome 159 headless, Windows, DPR 1, rede local sem limitação, uma execução por combinação. Nos ensaios dos motores, as poses são 0, 35, 55, 30, 81, 100, 48 e 100%. Para cada imagem, os campos são X, Y, largura, altura e diferenças X e Y da célula em pixels CSS. No ensaio de gestos, cada linha registra alvo, X, Y e progresso exibido da etiqueta após 350 ms.

As contagens incluem todos os eventos RunTask acima de 50 ms da thread CrRendererMain durante a captura. O observador de tarefas longas dentro da página não registrou eventos na última comparação dos motores. A execução inclui instrumentação e atividade concorrente na máquina. Não se pode atribuir o tempo integral dos eventos ao motor ou inferir desempenho de produção com essa amostra.

No trace de interrupções, houve uma tarefa longa no celular (52,8 ms) e nenhuma no desktop (máximo de 40,9 ms). O Chrome podia fornecer a altura natural da resposta mesmo fechada. A expansão agora parte de zero quando o details está fechado. O teste pausou a transição a 50 de 99 px e 36 de 73 px. Após ativar a preferência reduzida, o resumo permaneceu em foco, expandido e sem animação pendente. O status acessível mostrou as duas peças e a soma correta. O teste verifica a semântica, sem escuta em leitor de tela.

**Ainda é necessária a revisão humana.** Assistir primeiro sem instruções. Identificar a peça, o significado da referência, como acrescentar a bolsa e quem confirma a venda. Revisar as inversões e a legibilidade em um aparelho físico. O teste com lojista e a checagem em telefone real continuam pendentes. Antes de 04, confirmar enquadramento, fontes, ritmo, arquitetura e oferta de 30 dias desde a primeira publicação, com Pro a R$ 34,90 por mês ou R$ 349,90 por ano por loja. A tarefa 04 mede a base da aplicação em produção local.
