---
name: merge-seguro
description: Atualiza uma branch do My Family Pal com a base (main, branch de integração do módulo ou outra) sem perder aprovações nem deixar marcadores de conflito - faz merge (nunca rebase de branch publicada), regera os arquivos gerados com a ferramenta dona em vez de resolvê-los como texto (estado.json, índices de specs, validações, aderencia-design.json, capturas.json, textos gerados, relatórios) e confere com verificar_merge.py que a base está contida, que não há marcadores e que nenhuma aprovação da base sumiu. Use quando pedirem para trazer a base, resolver conflito de PR, atualizar branch empilhada ou antes de abrir PR de uma branch antiga.
---

# Merge seguro (branch atualizada com a base)

Regra no `AGENTS.md` (seção 7, regra 17). Origem: atrito A6 da [análise de 2026-12-11](../../../08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md): um merge trouxe marcadores de conflito em quatro arquivos gerados da auditoria, e reaprovações ficaram fora da base.

## Entrada

A branch a atualizar (padrão: a atual) e a base (`origin/main`, `origin/claude/project-thread-<integração>`…). Sem base, use a base do PR da branch (`gh pr view --json baseRefName`).

**Quando (`DEC-730`):** num PR aberto a partir de 2026-12-18, a `main` é trazida **uma vez**, quando o coordenador diz que é a vez dele na fila de entrada. Antes disso, só com conflito que impeça a revisão ou com algo da `main` de que o PR precise, dito no PR. Não traga outra branch que ainda não entrou: PR empilhado não é aceito. Trazer a `main` não envelhece captura no portão de código (`DEC-731`): depois do merge, rode os testes e o `gate`, sem recapturar.

## Passos

1. **Estado limpo.** `git status` sem mudanças; trabalhe na worktree da thread (`/iniciar-trabalho`). Nunca use `git stash` sem tag (o stash é compartilhado entre worktrees).
2. **Antes do merge:** `git fetch origin <base>` e anote o que a branch mudou de gerado:
   ```sh
   python3 -I 07-devops/ci-cd/_ferramentas/verificar_merge.py gerados --base origin/<base>
   ```
3. **Merge:** `git merge --no-edit origin/<base>`. Nada de rebase nem force-push em branch publicada.
4. **Conflitos:**
   - **Primeiro**, se a branch é de antes da `DEC-1360`: `python3 -I 07-devops/ci-cd/_ferramentas/resolver_gerados.py`. Ele tira do git os índices gerados e resolve os conflitos da data no topo dos JSON e da coluna "Teste" da matriz, e leva cada decisão, divergência, pergunta e correção mecânica da branch para o arquivo dela. Um `DEC-`, `DIV-` ou `PQ-` listado como `CONFLICT` tem o número já usado na base ou mudou nos dois lados: se for outro registro, dê a ele outro número da faixa da thread. Os demais `CONFLICT` seguem pelas regras abaixo.
   - **Arquivo gerado** (a lista do passo 2 e a tabela `GENERATED` do script): fique com a versão da base (`git checkout --theirs <arquivo>`) e **regere** com o comando indicado. No `estado.json` de `10-revisoes-de-requisitos`, depois de ficar com a base, rode de novo `revisao_requisitos.py registrar <modulo> <decisoes.json>` (sem `--propagar`) para cada rodada que a branch registrou.
   - **Fonte** (requisito, protótipo, código, catálogo): resolva à mão, mantendo as duas intenções. Se as duas mudam o mesmo protótipo aprovado ou o mesmo trecho de requisito, pare e pergunte ao responsável: é decisão dele.
   - Depois de resolver a fonte, regere tudo o que deriva dela (catálogo → `catalogo_de_textos.py gerar` e `verificar`; RF/tela → `especificacao.py gerar <modulo>`; os índices fora do git, com `gerar_indices.py`).
5. **Conferir:**
   ```sh
   python3 -I 07-devops/ci-cd/_ferramentas/verificar_merge.py todos --base origin/<base>
   ```
   Tem de sair sem `ERROR`: base contida, sem marcadores, nenhuma aprovação da base perdida. Se uma aprovação sumiu, o merge errou o `estado.json`: volte ao passo 4.
6. **Testes da área tocada** (comandos em `07-devops/README.md`) e, em branch de implementação, o `gate --base origin/main` da auditoria.
7. **Commit e push** na branch da thread (`AGENTS.md`, regra 15: não pede ok). Mensagem em inglês; diga no PR o que conflitou e o que foi regerado.

## Ferramenta primeiro

Mudança em arquivo compartilhado entre threads (roteiro de captura, `comparar-design.cjs`, protótipos aprovados, catálogo de textos) vai num PR pequeno **direto para a branch de integração**, antes do código que depende dela. As outras threads trazem com esta skill; não circule commits por cherry-pick entre branches de plataforma.

## Hook

`git config core.hooksPath .githooks` (uma vez por clone) liga o `pre-commit`, que recusa commit com marcador de conflito.
