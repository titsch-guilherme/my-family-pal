---
status: ativo
resumo: Rodadas r22 do 04 e r13 do 07 (foto do dependente e atalhos pelo assistente) esperam a aprovação do Guilherme; nada foi implementado
---
# 2026-12-26: rodada das duas decisões recusadas

- **DEC-2200 (substitui a DEC-1521):** o dependente com conta também manda foto ao assistente. Em `prod`, só depois da PQ-050 (`RN-IA-CONVERSA-024`).
- **DEC-2201 (substitui a DEC-1551):** o assistente muda também a ordem da navegação, já aprovada na r18 do 00, e os atalhos do Início.
- **Uma página para as duas rodadas:** `10-revisoes-de-requisitos/04-assistente-ia/revisoes/2026-12-26-r22/revisao-standalone.html`. Ela copia um JSON com `rodadas`: cada entrada é o `decisoes.json` de um módulo (04 na r22, 07 na r13) e é registrada em separado.
- **Até a aprovação:** `especificacao.py verificar` e `validacao.py verificar` acusam erro no 04, porque a tela e os dados de exemplo mudaram e esperam a decisão. Não levar esta branch à `main` antes.
- **Depois da aprovação:** registrar as duas rodadas e implementar no `api-agente` (foto do dependente por ambiente; `navigationOrder` e `homeShortcuts` em `update_my_preferences`) e no web. Os contratos já têm os campos.
- **Faixa 2200–2209:** usadas DEC-2200 e DEC-2201.
