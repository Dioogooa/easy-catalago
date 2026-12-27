# 04 · Base da landing

Base de develop-lp em d83dfca. A árvore coincide com 1c78bd5 da entrega aprovada. Escopo da implementação em /, sem mudanças no roteamento de lojas, banco, autenticação, vitrine ou painel.

## Produção local

Com as dependências instaladas, execute `pnpm db:generate`, `pnpm build` e `pnpm exec next start -H 127.0.0.1 -p 3141`. Em outro terminal, execute `node docs/planning/medir-landing.mjs`. O Next alerta sobre o formato standalone. O servidor local respondeu HTTP 200 nas 12 cargas. A medição usa a árvore do build local, sem CDN. Cada linha mostra largura, índice de carga, status, início da resposta em ms, LCP em ms e elemento, soma dos deslocamentos sem entrada recente e bytes transferidos pelos recursos sem o documento.

Chromium Playwright no Windows, DPR 1, visitante sem sessão. Desktop sem limitação e celular com CPU 4× mais lenta, 1,6 Mbps de download, 750 kbps de upload e 150 ms de latência. Cinco visitas limpando o cache HTTP do navegador e uma sexta com cache preservado. O processo do servidor permanece ativo. Observação até 1,35 s após load. A primeira visita pode incluir aquecimento do servidor.

| Janela | LCP frio em ms | Mediana / pior | Quente | Maior soma de deslocamentos | Recursos frios |
|---|---|---|---|---|---|
| 1440 × 900 | 1696, 112, 132, 164, 128 | 132 / 1696 | 76 | 0 | 327 kB |
| 390 × 844 | 1328, 1012, 996, 1012, 952 | 1012 / 1328 | 272 | 0,00019 | 305 kB |

O H1 foi o LCP nos dois perfis. Comparar as mesmas condições após a integração. A soma de deslocamentos é diagnóstica e não calcula as janelas de CLS de campo.

## Contratos de / e pontos de acoplamento

- O componente de servidor page.tsx consulta isSignedIn de session.ts, que usa auth e cache do React. Visitantes seguem pela marca para /, por Entrar para /login e pela criação para /cadastro. Com sessão, marca e ações de acesso e criação levam a /admin. A proteção do painel continua no servidor.
- SUPPORT_WHATSAPP_NUMBER é lido no servidor. Espaços externos e + inicial são removidos. A ausência ou valor vazio usa o número padrão existente. Valor inválido não produz link. FAQ e rodapé compartilham a URL wa.me validada.
- O salto aponta para #conteudo. HomeLinks alimenta barra, menu e rodapé com #exemplo, #como-funciona, #recursos, #preco e #duvidas. Preservar os títulos focáveis, o histórico nativo, a volta ao topo pela marca e a compensação de altura da barra.
- tests/e2e/landing.spec.ts cobre 13 cenários em dois projetos, 26 execuções aprovadas na base. Revisa salto e foco, suporte, FAQ, preço, navegação, superfície da barra, catálogo, pedido, publicação, recursos, teclado e alto contraste. Há dependência dos títulos literais, de .home-catalog-window, home-catalog-arrive, .home-message-outline, .home-preview, aria-live, data-scrolled e da estrutura .front, .showcase e .intro. Revisar esses contratos ao trocar as cenas nas tarefas 06 e 07.
- Brand, globals.css, Shopfront, shopfront.css, lib/design, lib/catalog e lib/whatsapp atendem outras telas. Manter os estilos novos sob a raiz da landing. A prévia estática e o exemplo usam dados locais. Não tocar em order-actions, métricas ou seleção da loja pública. Os 11 testes unitários passaram, incluindo o formatador. O fluxo de sessão autenticada não foi medido em navegador.

## 05 · Materiais e navegação

A autorização comercial e de recorte de atelie-camiseta.webp e atelie-bolsa.webp está **pendente por decisão do responsável**. O commit 88ba5f2 registra sua inclusão, sem termo de licença. O PR usa as imagens existentes de 720 × 720 e prepara o detalhe de tecido na etapa de configuração com enquadramento CSS a 170%. O Next seleciona variantes pela largura via sizes. Não há arquivo duplicado nem foto externa. Confirmar os direitos antes de publicar.

As licenças SIL OFL 1.1 acompanham as fontes em src/app/fonts. Os metadados WOFF2 identificam [DM Sans](https://github.com/googlefonts/dm-fonts) 4.004 e [Instrument Serif](https://github.com/Instrument/instrument-serif) 1.000, normal e itálica. Os links apontam para os projetos indicados pelos autores nos arquivos de licença.

A grade da barra usa 12, 8 e 4 colunas com vãos de 24, 20 e 12 px. A altura mínima é 76, 68 e 60 px. O deslocamento das âncoras acompanha a altura medida. Até 480 px de altura a barra sai da posição aderente. O índice compacto entra abaixo de 1024 px. Escape devolve o foco ao botão. Os títulos recebem foco na troca de fragmento. A revisão do diff confirmou que os estilos compartilhados, do painel e da loja pública permaneceram iguais. A comparação nessas duas telas foi estática.

[Filme celular](evidencias/navegacao-celular.webm) · [Filme desktop](evidencias/navegacao-desktop.webm) · Menu em [0 ms](evidencias/menu-0.jpg), [95 ms](evidencias/menu-95.jpg) e [190 ms](evidencias/menu-190.jpg).

Chrome DevTools MCP em produção local, DPR 1, rede local, 390 × 844 com CPU 4× mais lenta e 1440 × 900 sem limitação. O índice tinha cinco links. Em #como-funciona, o H2 recebeu foco em Y 162 e 226 px, abaixo da barra de 60 e 76 px. A preferência reduzida eliminou a transição e não deixou animações em curso. Nos traces da navegação, houve uma tarefa acima de 50 ms no celular (71,4 ms) e nenhuma no desktop (maior de 38,1 ms). Uma captura por perfil inclui custos da instrumentação.

Antes do ajuste final de foco, a repetição do protocolo da 04 registrou LCP frio mediano de 152 ms no desktop e 676 ms no celular. Os recursos somaram 360 e 306 kB. A diferença de cerca de 33 kB no desktop merece acompanhamento na integração das fotos. O servidor da segunda rodada tinha configuração local de autenticação e houve atividade concorrente na máquina. Os dados não isolam o efeito do CSS.

Verificações aprovadas em lint, typecheck, build, 11 testes unitários e 30 testes E2E da landing. Os testes incluem as cinco âncoras, salto, Escape, rotação, toque externo, histórico e bloqueio de fotos e fontes. O servidor inicial emitiu avisos de autenticação. A repetição com segredo temporário e host local configurado passou sem esses avisos.
