<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Easy Catálogo

Consulte o [plano de execução](README.md#plano-de-execução) ao implementar funcionalidades. O plano descreve o resultado esperado. Confira o código e os testes para identificar o que já funciona.

### Produto e linguagem

- Usuário é o **lojista**. Visitante é o **cliente**. Na interface, use português brasileiro e deixe explícito que criar conta cria uma loja. O cliente monta o pedido sem cadastro.
- Cada lojista tem uma loja. Crie conta e loja em rascunho na mesma transação. Publique após confirmação do e-mail, configuração do WhatsApp e inclusão de um produto válido.
- O endereço padrão é `/{storeSlug}`. Preserve links publicados, reserve os caminhos da aplicação e trate colisões no banco. Domínio próprio é uma opção adicional vinculada à mesma loja após verificação.
- O cliente revisa o pedido e confirma o envio no WhatsApp. Pagamento e confirmação da venda ficam com o lojista. Identifique a métrica como cliques ou sessões com clique no WhatsApp.
- A identidade definitiva da plataforma será fornecida pelo responsável pelo projeto. Mantenha os estilos da plataforma separados das configurações de cada vitrine. Priorize celular e acessibilidade.

### Invariantes de implementação

- Em cada leitura ou escrita privada, valide a sessão no servidor e derive a loja do lojista autenticado. Confira também a loja das categorias, imagens e demais relações. Separe cache e carrinho por loja. A vitrine só expõe dados públicos de lojas publicadas.
- CPF e endereço pertencem ao perfil privado. Exclua dados pessoais, senhas, tokens e comentários de logs, URLs públicas do catálogo e métricas. Encaminhe a observação do cliente apenas na mensagem que ele revisar.
- A imagem é o único campo obrigatório informado pelo lojista ao cadastrar um produto. Gere referência estável e única por loja. Nome, descrição, categoria e preço são opcionais. Preço ausente é diferente de zero.
- Compartilhe o formatador entre prévia ao vivo e pedido. Use a referência para identificar a peça, mesmo sem nome. Calcule em centavos ou Decimal. Com preços pendentes, exiba apenas o subtotal conhecido ou omita a soma se nenhum preço estiver disponível.
- Antes de abrir o WhatsApp, confira produtos, preços e número da loja no servidor. Se houver mudança, preserve a seleção e peça revisão. Abrir a revisão não conta como clique no WhatsApp.

### Trabalho no repositório

- Use pnpm, TypeScript, Next.js App Router, Prisma/PostgreSQL e Zod. Reaproveite os serviços existentes. Valide entradas no servidor, inclusive uploads e alterações de tema.
- Faça migrações incrementais. Preserve registros e links existentes e trate dados legados antes de impor novas restrições. Execute testes de integração em banco isolado.
- Para mudanças de código, execute `pnpm lint`, `pnpm typecheck` e os testes afetados. Verifique fluxos de interface pelo navegador em celular e desktop. Antes de publicar, execute também `pnpm build` e os testes de ponta a ponta pertinentes. Informe verificações pendentes.

- Use a [skill Git](.agents/skills/git-easy-catalogo/SKILL.md) em toda tarefa. Parta de develop atualizada e faça commits pequenos com assunto tipo(escopo): descrição de até 72 caracteres.
- Documente mudanças e verificações em cada PR. Use Rebase and merge para develop e Create a merge commit para entregas de develop a main.
