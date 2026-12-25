---
id: MEM-LOG-2026-12-08-15
iteracao: 15
status: ativo
data: 2026-12-08
executado_por: Claude (Sonnet 5.5)
pedido: "gere um documento de decisão aprovando todos os requisitos" da rodada 2026-12-08-r02; depois "aprovar tudo" e "registrar tudo"
atualizado: 2026-12-08
resumo: "Aprovação da r02 do módulo 01 e correção do hash (`rebasear`)"
---

# Iteração 15 — Rodada r02 do módulo 01 aprovada e registrada

## O que foi feito

| Onde | Mudança |
|---|---|
| `10-revisoes-de-requisitos/01-identidade-e-familia/revisoes/2026-12-08-r02` | `decisoes.json` com os 111 itens aprovados a pedido do responsável; `registrar --propagar` (resumo, `estado.json`) |
| RFs | 24 RFs passaram a `aprovado` nas tabelas das capacidades (os outros 20 já estavam) |
| Design | 15 componentes, 13 telas e 4 fluxos movidos para `3-aprovado` |
| Capacidades e módulo | `status: aprovado` nos READMEs das 4 capacidades e do módulo; ADI-003 atualizado em `decisoes-adiadas.md` |

## Problema encontrado e correção

A propagação da r02 (`git mv` do `design_status.py`) reescreve links relativos (`../Chip` ↔ `../../2-em-revisao/Chip`), e o hash do conteúdo não normalizava a profundidade dos `../`. A auditoria marcou 6 componentes e o MOD-IDF como "alterados depois de aprovados" (prontidão 10/44) e a reabertura em cascata atingiu os vizinhos (4/44).

Correção em `10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py`:

- Normalização 2 do hash: colapsa `../` repetidos e ignora o aviso de andamento da revisão no README do módulo.
- Novo comando `rebasear <modulo> [--rev] [--aplicar]`: migra os hashes registrados (195 entradas) usando a árvore do `HEAD` como referência (só migra se o hash antigo do item naquela árvore é igual ao registrado) e restaura as 7 aprovações invalidadas cujo conteúdo é igual ao aprovado.

A rodada r03, gerada antes da correção, foi removida (pasta e entrada em `estado.json`). Os 6 componentes voltaram a `3-aprovado` e o README do módulo a `aprovado`.

Resultado: `reabrir` sem itens, `design_status.py verificar` OK, auditoria 44/44 RFs prontos (100%).
