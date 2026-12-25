---
id: MEM-LOG-2026-12-11-28
iteracao: 28
status: ativo
data: 2026-12-11
executado_por: agente (Claude Code)
pedido: 98-prompt/2026-12-11-002-analise-vai-e-volta.md
atualizado: 2026-12-11
resumo: "Análise do vai e volta na implementação dos módulos 01 e 06: 14 atritos, propostas de skills, requisitos, specs por stack e operação; épico EP-22 (BKL-002 a BKL-017) no backlog"
---

# Iteração 28 — Análise do vai e volta nos módulos 01 e 06

## Pedido

Analisar, a partir das threads de implementação dos módulos 01 e 06, o que estruturar melhor para reduzir o vai e volta: skills no repositório, ajustes nos requisitos, templates de spec por stack e o que mais couber. Trabalhar numa worktree do clone principal e seguir o `AGENTS.md`. Ver o [prompt](../../98-prompt/2026-12-11-002-analise-vai-e-volta.md).

## O que foi feito

| Pasta | Mudança |
|---|---|
| `08-governanca/atas-e-decisoes` | [Análise](../../08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md) com 14 atritos (evidência e causa) e propostas para skills, requisitos e design, specs por stack e operação, mais a ordem sugerida; entrada no índice das atas |
| `08-governanca/backlog` | Épico EP-22 (fluxo de implementação e entrega), com BKL-002 a BKL-017 em `proposto`, prioridade, esforço e dependências |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Os itens de EP-22 entram como `proposto`; o merge do PR aceita a lista, e o responsável pode recusar item a item | Proposta do agente | `08-governanca/backlog/README.md`, EP-22 |

## Perguntas em aberto

- Nenhuma nova. A decisão do ADR-0045 (armazenamento das evidências) continua adiada (ADI-012) e é citada em A9.

## Próximos passos sugeridos

- BKL-015 e BKL-017 num PR pequeno (texto no `AGENTS.md`, allowlist e registro `DEC-NNN` com as decisões já tomadas nas threads).
- Antes da próxima rodada de implementação: BKL-005, BKL-004, BKL-006, BKL-008, BKL-009 e BKL-016.

## Observações para a próxima sessão

- A sessão do app abriu numa worktree do repositório solto em `~` (`/Users/jessicatitschkoski/.git`), fora do clone principal. O trabalho foi refeito na worktree `my-family-pal/.claude/worktrees/vai-e-volta`. Esse é o atrito A8, e a BKL-006 propõe a correção.
- A análise ficou em `atas-e-decisoes` para não criar uma pasta nova sem perguntar (`AGENTS.md`, regra 3 da seção 7).
