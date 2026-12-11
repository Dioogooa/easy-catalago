# Easy Catálogo

Plataforma web para lojistas criarem e administrarem seu catálogo digital próprio, permitindo que visitantes montem carrinhos sem login e encaminhem pedidos organizados diretamente pelo WhatsApp.

## Estado atual

As fases funcionais 1 a 5 estão concluídas no escopo do catálogo. A vitrine pública está funcional, e o projeto entrou na fase de lapidação. A validação em um ambiente real de testes faz parte da fase 6 e está pendente.

| Fase | Entrega disponível |
| --- | --- |
| 1. Dados e endereços | Links públicos por loja, estados de publicação e referências estáveis para produtos. |
| 2. Cadastro e acesso | Criação da loja em rascunho, confirmação de e-mail, perfil privado e recuperação de senha. A apresentação inicial já tem uma demonstração. |
| 3. Painel e publicação | Gestão de produtos e categorias, personalização com prévia, configuração de WhatsApp, publicação e pausa. |
| 4. Vitrine e pedido | Busca e filtros, layouts em grade e lista, detalhes da peça, carrinho sem cadastro e revisão antes de abrir o WhatsApp. |
| 5. Métricas e teste comercial | Sessões e cliques no WhatsApp, teste de 30 dias e confirmação manual da assinatura. |

### Próximas entregas

- Subir um ambiente real de testes com HTTPS, banco persistente e SMTP autenticado. Validar backup e restauração antes do piloto.
- Finalizar a interface e os fluxos do painel administrativo e da landing page.
- Analisar, priorizar e corrigir bugs. Validar a jornada completa em celular e desktop com duas lojas, do cadastro ao recebimento da mensagem no WhatsApp.


A migração mantém os links antigos. Como a versão inicial não registrava publicação, lojas ativas passam a rascunho e inativas ficam suspensas. Produtos antigos sem imagem aparecem no painel para correção. A referência vem de uma sequência do PostgreSQL, com unicidade por loja. Preserve as funções e os gatilhos SQL nas próximas migrações. Ao reservar uma nova rota, confira links existentes e atualize a validação do endereço e a proteção no banco.

## Plano de execução

O lojista cria e administra uma loja. O cliente visita o catálogo, monta o pedido sem conta e confirma o envio no WhatsApp. O primeiro lançamento deve permitir demonstrar esse percurso inteiro pelo celular. A logo e a identidade final da plataforma ficam a cargo do responsável pelo projeto.

### 1. Dados e endereços

- Evoluir o schema e as migrações. Adicionar perfil privado, confirmação de e-mail, estado de publicação, data da primeira publicação e escolha de layout. Separar rascunho, publicação e suspensão.
- Manter a rota pública `/{storeSlug}`. Sugerir o nome normalizado, permitir ajuste antes da publicação e oferecer alternativa legível se estiver ocupado. Reservar rotas como `admin`, `login`, `cadastro` e `api`. Preservar os endereços existentes com sufixo.
- Tornar nome e preço de produto opcionais. Gerar referência curta, imutável e única por loja, inclusive para registros existentes. Gerar o slug do produto independentemente do nome. Identificar itens antigos sem imagem para correção antes de exibi-los. Preservar preços zero e nomes existentes.

**Aceite** — Migrar uma cópia do banco e testar cadastros simultâneos com o mesmo nome de loja. Cada endereço deve resolver uma única loja.

### 2. Apresentação, cadastro e acesso

- Criar a landing page em `/` com demonstração do catálogo e da mensagem, condições do teste, preço vigente e ações “Criar minha loja”, “Ver exemplo” e “Entrar”. Explicar que o cadastro é para lojistas e que clientes só precisam do link.
- Em `/cadastro`, pedir nome completo, e-mail, senha e confirmação, CPF, nome da loja e endereço com CEP, logradouro, número ou indicação de sem número, bairro, cidade, UF e complemento opcional. Explicar a finalidade dos dados privados. Validar formato e dígitos do CPF, sem tratar essa validação como prova de identidade.
- Criar conta, perfil, loja em rascunho e configurações iniciais juntos. Enviar link de verificação de uso único com expiração, reenvio limitado e recuperação após falha de entrega. Armazenar apenas o hash do token. Definir serviço de e-mail, proteção e retenção dos dados antes do piloto.
- Completar `/login`, saída, recuperação de senha e proteção das operações do painel. Permitir preparar o rascunho enquanto o e-mail está pendente. No perfil, permitir correção dos dados e confirmar um novo e-mail antes da troca.

**Aceite** — Cadastro repetido ou falha no envio do e-mail não duplica a loja. Link vencido pode ser reenviado. Uma conta não consegue ler ou alterar dados privados de outra.

### 3. Painel, produtos e publicação

- Em `/admin`, mostrar pendências para publicar e ações para copiar o link e abrir a vitrine. Organizar o painel em Produtos, Categorias, Aparência, WhatsApp, Perfil e Métricas.
- Permitir criar, editar, ocultar e ordenar produtos. Exigir apenas imagem, com validação de conteúdo e tamanho no servidor. Exibir a referência ao lado da foto no painel e na vitrine. Criar e ordenar categorias, associar produtos e preservar os itens ao remover uma categoria.
- Ao criar ou editar um produto, atualizar a prévia da mensagem a cada alteração, com quantidade inicial de uma unidade. Reservar a referência antes da prévia e reutilizá-la ao salvar. A descrição aparece na vitrine e pode ser incluída na mensagem por opção do lojista.
- Oferecer grade e lista, cores com contraste legível, logo, banner opcional e títulos editáveis. Mostrar prévia móvel antes de aplicar as alterações. Permitir configurar número com DDI, saudação e encerramento e testar o link.

**Aceite** — Publicar após verificar o e-mail, configurar um número válido e salvar ao menos um produto ativo com imagem. Um produto só com foto deve ser identificável na prévia e no pedido pela mesma referência.

### 4. Vitrine e pedido

- Exibir cabeçalho com identidade da loja, banner com título, faixa de filtros com “Todos” e categorias e catálogo. Itens sem categoria aparecem em “Todos”. Tratar loja indisponível, catálogo vazio e filtro sem resultados.
- Ao selecionar produtos, mostrar barra inferior com quantidade, valor quando aplicável e botão “Fechar pedido” com ícone do WhatsApp. Reservar espaço para a barra sem cobrir os produtos.
- Abrir a revisão com fotos, referências, quantidades editáveis, remoção, valores e comentário opcional. Preservar o carrinho por loja ao voltar. “Continuar no WhatsApp” abre a conversa preenchida. Oferecer cópia da mensagem se o link falhar ou o pedido for longo.

| Situação | Regra compartilhada pela prévia e pelo pedido |
| --- | --- |
| Sem nome | Usar “Produto #A12”. Com nome, mostrar “Caneca Areia · #A12”. |
| Sem preço | Mostrar “Preço a consultar”. Preço zero aparece como R$ 0,00. |
| Todos com preço | Somar quantidade × preço e mostrar “Total estimado”. |
| Alguns com preço | Mostrar “Subtotal dos itens com preço” e indicar quais dependem de consulta. |
| Nenhum com preço | Omitir a soma e pedir confirmação dos valores. |

**Aceite** — Testar as combinações acima, caracteres especiais, comentário vazio, alteração de preço e item removido durante a visita. O cliente revisa mudanças antes de continuar. O link leva texto com referências e o cliente confirma o envio no WhatsApp.

### 5. Métricas e teste comercial

- Exibir por período as sessões com visita, adição ao carrinho e clique final para WhatsApp. Calcular a conversão dividindo sessões com visita e clique pelas sessões com visita da mesma loja no período. Contar cada sessão uma vez e mostrar “Sem visitas” quando o denominador for zero. Excluir prévias e testes do painel.
- Iniciar os 30 dias na primeira publicação, sem reiniciar ao republicar. Exibir vencimento e avisar antes do fim. Proposta para o piloto: confirmar a assinatura manualmente e pausar a vitrine ao vencer, preservando o painel e os dados para reativação.
- A mensalidade aprovada do plano Pro é de R$ 34,90 por loja após o teste. Planejar um código de desconto de três meses para novos lojistas prospectados pelo responsável. Percentual, elegibilidade e resgate ainda precisam ser definidos. Não há cupom público nem cobrança automatizada nesta versão.

**Aceite** — Abrir a revisão não aumenta os cliques. Repetir um clique na mesma sessão não aumenta a taxa. Testar vencimento e reativação com o mesmo link.

### 6. Produção e piloto

- Preparar uma VPS de baixo custo com Docker, Next.js, PostgreSQL, armazenamento persistente de imagens e Caddy para HTTPS. Separar configuração de produção e desenvolvimento, proteger segredos e automatizar backups externos do banco e das imagens.
- Validar primeiro o link da plataforma. Para domínio próprio, vincular um hostname exclusivo à loja após comprovação por DNS. Configurar HTTPS apenas para endereços verificados e manter o painel no domínio da plataforma. Começar com configuração assistida.
- Antes de convidar lojistas, testar restauração, retorno à versão anterior, entrega de e-mails e o percurso completo em celular e desktop com duas lojas. Acompanhar publicação, compartilhamento, cliques e adesão paga após o teste.

**Aceite** — Um lojista publica, um cliente monta o pedido sem login e o lojista recebe a mensagem de teste. Os dois endereços exibem a mesma loja, e o painel registra apenas o clique observado.

---

## 🛠️ Stack Tecnológica

- **Framework:** [Next.js 16](https://nextjs.org) (App Router, Turbopack, Server Actions)
- **Linguagem:** TypeScript (Strict mode com `noUncheckedIndexedAccess`)
- **Estilização:** [Tailwind CSS v4](https://tailwindcss.com)
- **Banco de Dados:** PostgreSQL 16
- **ORM:** [Prisma ORM 6](https://www.prisma.io)
- **Validação:** [Zod](https://zod.dev)
- **Testes Unitários e Integração:** [Vitest](https://vitest.dev)
- **Testes E2E:** [Playwright](https://playwright.dev)
- **Containerização:** Docker & Docker Compose (PostgreSQL + MinIO)
- **Gerenciador de Pacotes:** `pnpm`

---

## 📁 Estrutura de Pastas

```text
EasyCatalago/
├── docker/                 # Configurações adicionais de infraestrutura
├── prisma/
│   ├── schema.prisma       # Modelagem oficial do banco de dados
│   ├── seed.ts             # Script de seed para desenvolvimento
│   └── migrations/         # Histórico versionado de migrações
├── public/                 # Ativos estáticos
├── src/
│   ├── app/
│   │   ├── (auth)/         # Rotas de autenticação (login, cadastro)
│   │   ├── (public)/       # Catálogo público acessível por slug ([storeSlug])
│   │   ├── admin/          # Painel administrativo protegido
│   │   ├── api/            # Route Handlers
│   │   ├── layout.tsx      # Root Layout
│   │   └── page.tsx        # Landing page inicial
│   ├── components/
│   │   ├── admin/          # Componentes do painel do lojista
│   │   ├── catalog/        # Componentes da vitrine pública
│   │   └── ui/             # Componentes base de interface
│   ├── lib/
│   │   ├── auth/           # Configurações de autenticação
│   │   ├── db/             # Prisma client singleton
│   │   ├── storage/        # Validação de fotos e contrato para armazenamento externo
│   │   ├── validations/    # Schemas Zod compartilhados
│   │   └── whatsapp/       # Gerador de links e mensagens do WhatsApp
│   ├── modules/            # Módulos de domínio de negócio isolados
│   ├── types/              # Tipos TypeScript compartilhados
│   └── auth.ts             # Sessão verificada nas páginas e ações privadas
├── tests/
│   ├── unit/               # Testes unitários (Vitest)
│   ├── integration/        # Testes de integração (Vitest)
│   ├── e2e/                # Testes ponta a ponta (Playwright)
│   └── setup.ts            # Configuração do ambiente de testes
├── docker-compose.yml      # Serviços: PostgreSQL 16 + MinIO Storage
├── Dockerfile              # Imagem de produção multi-stage
├── vitest.config.ts        # Configuração do Vitest
└── playwright.config.ts    # Configuração do Playwright
```

---

## 🚀 Como Iniciar o Projeto

### Pré-requisitos
- [Node.js 22+](https://nodejs.org/)
- [pnpm 10+](https://pnpm.io/)
- [Docker & Docker Compose](https://www.docker.com/)

### 1. Clonar e instalar dependências
```bash
git clone <url-do-repositorio>
cd EasyCatalago
pnpm install
```

### 2. Configurar variáveis de ambiente
Copie o arquivo de exemplo e ajuste se necessário:
```bash
cp .env.example .env
```

Configure `AUTH_URL` com a origem do app. Gere dois valores independentes para `AUTH_SECRET` e `PROFILE_KEY` com 32 bytes aleatórios cada, codificados em hexadecimal. Use um gerenciador de segredos em produção. Não substitua a chave de perfil em uso sem recifrar os registros.

### 3. Subir os serviços com Docker
```bash
docker compose up -d
```
O ambiente local inclui

- **Mailpit** em [localhost:8026](http://localhost:8026), com SMTP local na porta 1026. Use apenas dados fictícios.
- **PostgreSQL 16**: `localhost:5436` (banco: `easycatalago_dev`)
- **MinIO Object Storage**: `localhost:9000` (Console web: `localhost:9001`)

### 4. Executar Migrações e Seed do Prisma
```bash
pnpm db:generate
pnpm db:migrate:deploy
pnpm db:seed
```

### 5. Iniciar o servidor de desenvolvimento
```bash
pnpm dev
```
Acesse [http://localhost:3000](http://localhost:3000) no navegador.

---

## Fase 2 · Operação e revisão

### Cadastro e privacidade

O cadastro valida nome, acesso, CPF e endereço no servidor. Os dígitos verificadores detectam erros de digitação. A validação não comprova identidade. A criação de usuário, perfil, loja e configurações usa uma transação. O e-mail sai após o commit. Falha no envio mantém a loja e permite reenvio no painel.

CPF e endereço novos são cifrados juntos com AES-256-GCM, nonce aleatório e ID do titular autenticado como dado associado. Nome e e-mail ficam na tabela de usuários. O perfil legado continua legível e os campos antigos são limpos quando o titular salva os dados. Verifique se há valores legados em texto claro antes de habilitar o piloto. Nunca copie dados reais para testes.

### Links, sessões e retenção

| Ação | Prazo | Efeito |
| --- | --- | --- |
| Confirmar cadastro | 24 horas | Libera o requisito de e-mail da publicação |
| Alterar e-mail | 24 horas | Exige a senha atual e confirmação no destino antes de trocar o acesso |
| Redefinir senha | 30 minutos | Exige confirmação da nova senha e segue as regras do cadastro |

Um novo envio por conta e finalidade é permitido após 60 segundos. O novo link substitui o anterior. O segredo viaja no fragmento do link, é entregue ao servidor ao confirmar e fica no banco apenas como hash SHA-256. O consumo é transacional. Trocar e-mail ou senha invalida links e sessões anteriores. A recuperação responde de forma genérica mesmo sem conta correspondente.

O consumo remove o link. Envios também limpam os registros expirados há mais de um minuto. Sem tráfego, esses registros podem permanecer no banco. Antes do piloto, agende limpeza diária de links expirados, aprove a política de retenção e exclusão de contas e backups e configure limites de requisições na infraestrutura. O perfil acompanha a conta e é excluído em cascata. Não há exclusão automática por inatividade. Restrinja o acesso a backups, proteja a chave separadamente e teste a restauração.

### Entrega e reversão

Use Mailpit somente no desenvolvimento. Para entrega real, configure SMTP autenticado com `SMTP_HOST`, `SMTP_PORT` (465 com TLS ou 587 com STARTTLS), `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` e `AUTH_URL` em HTTPS. Valide o domínio remetente e a entrega em caixas externas antes do piloto. Desative rastreamento de cliques, logs de corpos e captura de dados privados em ferramentas de observabilidade.

Faça backup do banco e teste a migração incremental em cópia. Gere o cliente Prisma e aplique as migrações antes de iniciar o app. Para reverter, preserve as gravações posteriores e restaure banco, versão e chave correspondentes em conjunto. O código da fase 1 não interpreta perfis cifrados nem revoga sessões por versão.

### Revisão manual

1. Na entrada, altere quantidades e confira a mensagem. O exemplo não envia pedidos.
2. Crie uma loja com dados fictícios. Corrija um CPF inválido, marque Sem número e conclua o cadastro.
3. Altere o endereço da vitrine ainda em rascunho. Abra o e-mail no Mailpit e confirme. Tente reutilizar o link.
4. Corrija o perfil, peça troca de e-mail e confirme na nova caixa. Entre novamente e teste a recuperação de senha.
5. Repita com outra conta. Cada sessão deve ver apenas seu perfil e sua loja. O endereço público do rascunho deve permanecer indisponível.

## Fase 3 · Painel e publicação

### Roteiro do lojista

1. Entre em `/admin` e confira o endereço e os três requisitos. Confirme o e-mail pela mensagem recebida.
2. Em Produtos, abra Novo produto. Confira a referência reservada e selecione uma foto. Nome, preço, descrição e categoria são opcionais. O preço aceita ponto ou vírgula decimal sem separador de milhar. Zero é exibido como R$ 0,00. O campo vazio indica consulta.
3. Confira a mensagem com uma unidade. Marque a opção de incluir a descrição se desejar enviá-la. Salve e use as setas para ordenar. Ocultar retira a peça da vitrine. Remover uma categoria mantém as peças sem categoria.
4. Configure o WhatsApp com DDI e DDD. A validação verifica a estrutura internacional do número. O botão de teste confere o número salvo e abre uma mensagem de teste sem enviá-la ou registrar métricas. Verifique pessoalmente que a conta pertence à loja.
5. Em Aparência, escolha grade ou lista, uma paleta ou cores próprias, título, apresentação, logo e banner. O contraste mínimo do destaque e do texto com o fundo é 4,5 para 1. A prévia móvel usa a mesma vitrine pública e as alterações só entram em vigor ao aplicar.
6. Publique após confirmar o e-mail, salvar o número e ter uma peça ativa com imagem. Copie o link e abra em outra sessão. Pause para retirar a vitrine do ar ou ocultar a última peça. A primeira publicação fixa a data e o endereço mesmo após a pausa. Uma suspensão administrativa impede republicar.

### Dados e imagens

A migração adiciona `assets`, `reservations` e a opção de descrição na mensagem, desativada inicialmente. Mantém preços, referências e links existentes. Uma reserva pertence à loja, vence em 24 horas e é consumida na transação do cadastro. Abrir outro produto limpa reservas vencidas da mesma loja. Cancelamentos podem deixar lacunas na sequência.

As ações derivam a loja da sessão, bloqueiam o registro durante alterações concorrentes e verificam referências e categorias. O banco mantém as proteções da primeira publicação. O formatador compartilhado soma centavos, identifica peças sem nome pela referência e omite a soma quando todos os preços estão pendentes.

Novas imagens ficam em PostgreSQL como WebP. O servidor confere assinatura, MIME, decodificação, tamanho de até 5 MB e limite de 24 megapixels. Sharp corrige orientação, reduz para até 1600 pixels por lado e remove metadados. O limite de 11 MB por ação permite enviar logo e banner juntos. A rota `/api/imagens/[key]` verifica visibilidade e titularidade e impede cache compartilhado. A substituição remove o arquivo anterior na mesma transação. As chaves antigas da própria loja continuam usando o provedor externo quando configurado.

Não é necessário configurar MinIO para os novos uploads. Dimensione banco, tráfego, memória e backups antes do piloto. Verifique limites de corpo do proxy e do provedor, cotas por loja e eventual migração para armazenamento privado de objetos. O controle de acesso de objetos legados depende do provedor externo.

### Implantação e reversão

Faça backup, instale com `pnpm install --frozen-lockfile`, gere o cliente Prisma e aplique `pnpm db:migrate:deploy`. Valide o binário do Sharp na plataforma de destino. Para voltar, preserve alterações posteriores, inclusive imagens, e restaure versão, banco e chave do perfil correspondentes. A fase anterior não serve os novos arquivos.

## Fases 4 e 5 · Pedidos, métricas e assinatura

O carrinho e o identificador aleatório da sessão ficam por loja e aba no sessionStorage. A observação fica em memória. Antes de copiar ou abrir o WhatsApp, o servidor compara peças, preços, contato e disponibilidade. Mudanças exigem nova revisão. Para links longos, copie a mensagem e cole na conversa.

O painel agrupa sessões por ação em dias de Brasília, incluindo hoje. A conversão divide o número de sessões com visita e clique no período pelas sessões com visita. Sem denominador, mostra “Sem visitas”. A coleta usa identificadores derivados por hash e deduplica por loja, dia e ação. Exclui o titular autenticado, prévias e testes. O clique mede intenção. A venda depende do lojista.

O teste termina 30 dias após a primeira publicação. O painel avisa nos últimos sete dias. A migração adiciona paidUntil e aplica a regra também às lojas existentes. Confira vencimentos antes da implantação. O bloqueio é verificado a cada acesso, preservando endereço e dados.

Após confirmar o pagamento do plano Pro (R$ 34,90 por mês ou R$ 349,90 por ano, por loja), o operador com acesso ao banco executa o comando abaixo com o slug real e o instante exclusivo de vencimento correspondente ao período pago. Confira o banco de destino. A renovação preserva pausas e suspensões.

```sh
pnpm exec tsx prisma/confirm-subscription.ts minha-loja 2027-02-01T00:00:00-03:00
```

Faça backup, gere o cliente Prisma e aplique as migrações. Para reverter, preserve gravações posteriores e restaure versão, banco e chave correspondentes. A versão anterior deixa de verificar vencimentos. Cobrança automática e cupom continuam pendentes.

## 🧪 Testes e Qualidade de Código

Prepare um PostgreSQL isolado com nome terminado em `_test`. Configure `TEST_DATABASE_URL` no terminal e aponte temporariamente `DATABASE_URL` para o mesmo banco ao executar `pnpm db:migrate:deploy` e `pnpm db:seed`. Restaure `DATABASE_URL` antes de iniciar o app. O Playwright usa a porta 3101 e exige Chromium instalado com `pnpm exec playwright install chromium`.

- **Typecheck:**
  ```bash
  pnpm typecheck
  ```
- **Linter:**
  ```bash
  pnpm lint
  ```
- **Testes Unitários / Integração:**
  ```bash
  pnpm test
  ```
- **Testes com Cobertura:**
  ```bash
  pnpm test:coverage
  ```
- **Testes End-to-End (E2E):**
  ```bash
  pnpm test:e2e
  ```
- **Build de Produção:**
  ```bash
  pnpm build
  ```

---

## 🛡️ Banco de Dados e Modelagem (Prisma)

Modelos principais da aplicação:
- `User`: Conta do lojista (1:1 com Store no MVP)
- `Store`: Identidade da loja e slug público único
- `Category`: Categorias ordenáveis pertencentes à loja
- `Product`: Produtos com preço decimal e imagem
- `StoreSettings`: Personalização visual, banner hero e dados de WhatsApp
- `CatalogEvent`: Rastreamento de métricas (views, cliques no WhatsApp, envios de carrinho)

Comandos úteis do banco:
```bash
pnpm db:generate    # Gera o Prisma Client
pnpm db:migrate     # Aplica migrações em desenvolvimento
pnpm db:seed        # Popula o banco com dados de teste
pnpm db:studio      # Abre o Prisma Studio na web
pnpm db:reset       # Reseta o banco e reaplica migrações/seed
```
