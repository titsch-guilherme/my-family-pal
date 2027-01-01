---
status: ativo
data: 2027-01-01
resumo: "Detalhe da receita no web: a linha sob Gordura diz Saturada, como no protótipo (DIV-2771)"
pedido: 98-prompt/2026-12-31-refeicao-com-varios-alimentos.md
atualizado: 2027-01-01
---
# 2027-01-01 — "Saturada" no detalhe da receita do web

- **Agente:** Claude Code (nuvem)
- **Objetivo:** corrigir a `DIV-2771` no web, pedida pelo coordenador do projeto.

## O que foi feito

- O protótipo aprovado `Receitas` (`detalhe`) diz "Saturada"; o web dizia "Gordura saturada", o nome do catálogo de nutrientes. Agora usa `nutrition.saturated` e `nutrition.unsaturated`, que já estavam no catálogo de textos, como no detalhe do alimento (`RF-ALI-RECEITA-009` C02).
- Teste que falhava antes em `rf-ali-receita-009.test.tsx`. Capturas `receitas-detalhe`, `receitas-detalhe-flexivel` e `receitas-detalhe-dependente` refeitas.

## Limites

- Android: PR do `RF-ALI-DIARIO-021`. iPhone: a conferir na thread dele.
