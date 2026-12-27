---
name: merge-seguro
description: Atualiza uma branch do My Family Pal com a base (main, branch de integração do módulo ou outra) sem perder aprovações nem deixar marcadores de conflito - faz merge (nunca rebase de branch publicada), regera os arquivos gerados com a ferramenta dona em vez de resolvê-los como texto (estado.json, índices de specs, validações, aderencia-design.json, capturas.json, textos gerados, relatórios) e confere com verificar_merge.py que a base está contida, que não há marcadores e que nenhuma aprovação da base sumiu. Use quando pedirem para trazer a base, resolver conflito de PR, atualizar branch empilhada ou antes de abrir PR de uma branch antiga.
---

# Merge seguro (branch atualizada com a base)

Regra no `AGENTS.md` (seção 7, regra 17). Origem: atrito A6 da [análise de 2026-12-11](../../../08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md): um merge trouxe marcadores de conflito em quatro arquivos gerados da auditoria, e reaprovações ficaram fora da base.

## Entrada

A branch a atualizar (padrão: a atual) e a base (`origin/main`, `origin/claude/project-thread-<integração>`…). Sem base, use a base do PR da branch (`gh pr view --json baseRefName`).

**Quando (`DEC-2250`):** num PR, a `main` é trazida **uma vez**, quando o coordenador diz que é a vez dele na fila de entrada da área (web e serviço, Android ou iPhone). PR que entrou em outra área, sem arquivo nem registro em comum, não pede trazer a `main` de novo. Antes disso, só com conflito que impeça a revisão ou com algo da `main` de que o PR precise, dito no PR. Não traga outra branch que ainda não entrou: PR empilhado não é aceito. Trazer a `main` não envelhece captura no portão de código (`DEC-731`): depois do merge, rode os testes e o `gate`, sem recapturar.

## Passos

1. **Estado limpo.** `git status` sem mudanças; trabalhe na worktree da thread (`/iniciar-trabalho`). Nunca use `git stash` sem tag (o stash é compartilhado entre worktrees).
2. **Antes do merge:** `git fetch origin <base>` e anote o que a branch mudou de gerado:
   ```sh
   python3 -I 07-devops/ci-cd/_ferramentas/verificar_merge.py gerados --base origin/<base>
   ```
3. **Merge:** `git merge --no-edit origin/<base>`. Nada de rebase nem force-push em branch publicada.
4. **Conflitos:**
   - **Primeiro, em todo merge** (mesmo sem conflito): `python3 -I 07-devops/ci-cd/_ferramentas/resolver_gerados.py`. Ele junta registro a registro os JSON da auditoria (`capturas.json`, `aderencia-design.json`, `cobertura-e2e.json`, `pacote.json`, `historico.json`) e o `estado.json`. Também leva as decisões, divergências, perguntas e correções mecânicas de uma branch antiga para o arquivo de cada uma, e tira do git os índices gerados (`DEC-1360`). O que ele imprime:
     - `DISPUTED`: os dois lados mudaram o mesmo registro e não há regra que decida. O arquivo ficou com o valor da base; confira, corrija se o da branch for o certo e faça `git add`. No `estado.json`, aparece o item com decisão diferente nos dois lados, em qualquer data: não se escolhe sozinho, pergunte ao responsável. A mesma decisão em duas rodadas do mesmo dia não é mais `DISPUTED`: o histórico soma os dois lados e a da base fica no topo (`DEC-1696`). Confira depois com `revisao_requisitos.py reabrir <modulo>` (só leitura): o item cujo conteúdo juntado não é o aprovado no topo aparece ali, e não mais como `DISPUTED`. Rodada com o mesmo número nos dois lados: renumere a da branch.
     - `from base`: o relatório de auditoria do dia ficou com o da base. Rode de novo o comando indicado.
     - `CONFLICT` num `DEC-`, `DIV-` ou `PQ-`: o número já é usado na base ou o registro mudou nos dois lados. Se for outro registro, dê a ele outro número da faixa da thread.
     - Se mudou protótipo, texto, dados de exemplo ou roteiro dos dois lados, rode `auditoria_dev.py pacote <modulo>`: o que o merge mudou nos inputs aparece sem classe.
   - **Outro arquivo gerado** (a lista do passo 2 e a tabela `GENERATED` do script): fique com a versão da base (`git checkout --theirs <arquivo>`) e **regere** com o comando indicado.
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
