---
id: MEM-LOG-2026-12-13-37
iteracao: 37
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree inspiring-elbakyan-97d731)
pedido: thread "Projeto para criar app de gestão familiar" ([prompt](../../98-prompt/2026-12-13-002-code-review-retroativo.md))
atualizado: 2026-12-13
resumo: "Code review retroativo dos 53 PRs mergeados: 10 achados corrigidos num PR (segredo de pseudonimização que faltava e derrubaria o serviço em prod, DLQ do outbox, config da landing em prod, papel de DNS de prod, deploy fora da main, injeção no input `stacks`) e 7 registrados (código em português, logs faltando)"
---

# Iteração 37 — Code review retroativo dos PRs mergeados

## Pedido

Revisar todos os PRs que entraram na `main`, corrigir os achados numa branch única, abrir o PR e avisar as threads em andamento dos fixes que tocam as áreas delas.

## O que foi feito

| Área | Entrega |
|---|---|
| Revisão | 53 PRs (1 a 57); leitura de workflows, IaC, `service-kit`, serviço de identidade, autenticação web/Android/iOS, `web-config`; suíte JS/TS, `ci-docs` e `pyflakes` rodados na `main` (verdes) |
| Relatório | [`2026-12-13-code-review-retroativo.md`](../../08-governanca/atas-e-decisoes/2026-12-13-code-review-retroativo.md): 10 achados corrigidos, 7 registrados sem correção, com PR de origem |
| IaC | Segredo de pseudonimização por ambiente (`mfp-<env>-data`) nas Lambdas HTTP do serviço; DLQ do Pipe do outbox; `config.json` da landing válido em prod; papel `mfp-dns-prod-writer` restrito aos nomes de prod; grant da `AuditKey` restrito ao tópico de alertas |
| CI/CD | `deploy-dev` só na `main`; `deploy-prod` só promove execução da `main` com SHA completo; input `stacks` validado e fora do `${{ }}` em shell |
| Apps | `safeReturnTo` recusa barra invertida e caracteres de controle (web-app, web-admin-app) |
| Repositório | `.pyc` fora do git e no `.gitignore` |

## Pendências deixadas

- Tradução para inglês do código em português (≈450 arquivos, `RNF-MANUT-015`): proposta de PR próprio por plataforma depois que o módulo 03 entrar na `main`.
- Exclusão de família com muitos convites passa do limite de 100 itens da transação (servico-identidade-familia).
- Limite de taxa por IP do `GetInvitePreview` depende da borda CloudFront com WAF.
