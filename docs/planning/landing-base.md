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
