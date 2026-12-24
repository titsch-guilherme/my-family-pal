---
id: MEM-LOG-2026-12-13-41
iteracao: 41
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree keen-meninsky-62e70f)
pedido: thread "Revisar status de RFs, RNFs e ADRs" ([prompt](../../98-prompt/2026-12-13-006-revisao-geral-rf-rnf-adr.md))
atualizado: 2026-12-13
resumo: "Revisão geral de RFs, RNFs e ADRs: 103 de 286 RFs implementados (47 no PR 68), 60 de 219 RNFs, 26 de 50 ADRs; backlog com a situação por módulo e por épico e os épicos EP-23 a EP-26"
---

# Iteração 41 — Revisão geral de RFs, RNFs e ADRs

## Pedido

Classificar todos os RFs, RNFs e ADRs em implementado, em progresso ou a fazer e atualizar o backlog.

## O que foi feito

| Área | Entrega |
|---|---|
| Revisão | [`08-governanca/backlog/revisoes/2026-12-13-situacao-dos-requisitos.md`](../../08-governanca/backlog/revisoes/2026-12-13-situacao-dos-requisitos.md) e a versão HTML para o celular: 286 RFs, 219 RNFs e 50 ADRs, item a item, com a evidência |
| Backlog | Seção "Situação da implementação" com o resumo por módulo e por épico; atualizações nos EP-02, 03, 10, 12, 18 e 21; épicos novos EP-23 (módulo 02), EP-24 (módulo 03), EP-25 (módulo 07) e EP-26 (revalidação dos módulos entregues), no lugar da seção "Fases 1 e 2 (ainda sem backlog)" |
| Revisões | README de `revisoes/` ganhou o tipo "situação dos requisitos" |

## Resultado

| | Total | Implementado | Em progresso | A fazer |
|---|---:|---:|---:|---:|
| RF | 286 | 103 (47 no PR 68) | 63 | 120 |
| RNF | 219 | 60 | 89 | 70 |
| ADR | 50 | 26 | 16 | 7 (+1 rejeitado) |

## Como foi feito

- RF: veredito da última auditoria de desenvolvimento de cada módulo (00 de 2026-12-12, 01 e 06 de 2026-12-11 na `main`; 03 de 2026-12-13 no PR 68; 02 de 2026-12-13 no PR 67) e `validacao.py verificar` na `main`. Módulos sem auditoria (04, 05, 07) pelo código.
- RNF e ADR: leitura do código e da IaC da `main` e dos PRs abertos (não há registro de validação de RNF).

## Pontos de atenção

- Landing (06) nunca passou no gate: 40 registros a revalidar e `servico-lista-de-espera` inexistente.
- Módulo 00 voltou a ter 10 registros a revalidar.
- ADRs 0031, 0033 e 0034 seguem `proposto` mas são a base do código; 0035 e 0036 também.
- Sem WAF, sem varredura de segredos e dependências, sem CI por componente, sem feature toggles, sem exportação de dados do titular.
