---
name: git-easy-catalogo
description: Use em toda tarefa do Easy Catálogo para iniciar uma feature em develop atualizada e preparar, validar e revisar commits pequenos.
---

1. Confira `git status -sb`, o remoto e a tarefa atual. Preserve trabalho alheio. Se a árvore estiver ocupada, isole a tarefa em worktree ou resolva a sobreposição antes de trocar de branch. Ao retomar a mesma tarefa, continue na feature existente.
2. Para cada nova tarefa, execute em ordem, parando em qualquer falha. Substitua o nome por palavras curtas em minúsculas separadas por hífen.

```sh
git switch develop
git pull --rebase
git switch -c feature/nome-da-tarefa
```

3. Separe cada mudança lógica em um commit pequeno. Use caminhos explícitos ou `git add -p`. Revise `git diff --cached` e `git diff --cached --check`. Exclua segredos e mudanças fora da tarefa. Execute as verificações do AGENTS.md.
4. Escreva o assunto em português no formato `tipo(escopo): descrição`, com até 72 caracteres incluindo o prefixo. Escolha feat, fix, test, docs, refactor, style, perf, build, ci, chore ou revert. Valide antes de gravar.

```powershell
$assunto = "feat(loja): permitir ajuste do endereço"
if ($assunto.Length -gt 72 -or $assunto -cnotmatch '^(feat|fix|test|docs|refactor|style|perf|build|ci|chore|revert)\([a-z0-9-]+\): \S[^\r\n]*\z') {
  throw "Revise o assunto"
}
git commit -m $assunto
```

5. Confira `git log develop..HEAD --format=%s` e o estado final. Direcione PRs para develop. Não faça merge, force push ou reescreva histórico compartilhado sem autorização.
