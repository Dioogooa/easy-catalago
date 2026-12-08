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

5. Faça commit de cada correção ou adição concluída. Confira assuntos com `git log origin/develop..HEAD --format=%s`, o diff completo e o estado final. Documente no PR o objetivo, adições, alterações, remoções, migrações, impacto nos dados, configuração, testes executados, pendências e como revisar ou reverter.
6. Confira origem, destino, SHA, revisões e verificações antes de integrar. Use exclusivamente o método correspondente.

| Origem | Destino | Método no GitHub |
| --- | --- | --- |
| feature/* | develop | Rebase and merge |
| develop | main | Create a merge commit |

Nunca use squash. Se o método exigido estiver indisponível, pare e informe. Não faça merge sem autorização nem reescreva histórico compartilhado. Após integrar, confirme o resultado remoto antes de iniciar a próxima tarefa.
