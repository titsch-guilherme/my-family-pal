---
status: ativo
atualizado: 2026-12-25
---

# Itens em aberto: índice do congelamento de 2026-12-25

O Guilherme mandou parar as threads em 2026-12-25, 04:07 UTC, porque os tokens estavam acabando. Seguem só a de E2E, as revisões que já estavam em andamento e a que integra os PRs aprovados. Este é o ponto de retomada, no modelo do congelamento de 2026-12-20 (branch `claude/open-items-2026-12-20`).

Fontes: GitHub, logs em `08-governanca/atas-e-decisoes/revisoes-de-pr/`, notas que cada thread deixou ao parar e memória do projeto. O estado é o de 04:15 UTC; confira o PR antes de confiar no detalhe. A situação requisito a requisito está em [2026-12-24-cobertura-por-requisito.html](../../08-governanca/relatorios/2026-12-24-cobertura-por-requisito.html).

## O que espera o Guilherme

| O quê | Onde |
|---|---|
| Deploy em prod com o PR 693: hoje, em prod, o resumo do treino pode demorar até 15 segundos | [04-treino.md](04-treino.md) |
| Revisar as decisões tomadas por delegação | [01-decisoes-a-revisar.md](01-decisoes-a-revisar.md) |
| Responder se a coluna gerada de requisitos sai do hash da CAP-IA-FERRAMENTAS | [01-decisoes-a-revisar.md](01-decisoes-a-revisar.md) |
| Indicar uma conta Google para provar o bloqueio em dev | [06-demais-frentes.md](06-demais-frentes.md) |

## Frentes

| Arquivo | Frente | PRs abertos |
|---|---|---|
| [02-backoffice.md](02-backoffice.md) | Módulo 05 | 683, 648, 678 |
| [03-alimentacao.md](03-alimentacao.md) | Módulo 02 | 698, 699, 672, 501, 402, 528, 601 |
| [04-treino.md](04-treino.md) | Módulo 03 | 693, 690, 695, 645, 545, 680, 688, 618, 540 |
| [05-assistente.md](05-assistente.md) | Módulo 04 | nenhum |
| [06-demais-frentes.md](06-demais-frentes.md) | Módulos 00, 01, 07, 08, 09 e CI | nenhum |

## Ordem sugerida para retomar

1. **Fila da `main`:** 683, 648 e 678, nesta ordem, porque mexem nos mesmos arquivos; 693, 690, 698, 699 e 672 quando aprovados e verdes.
2. **Web e serviço, na nuvem:** 695 (tira a falha intermitente da CI), o PR da branch `claude/project-thread-05knav`, os botões do backoffice e a jornada 17 das receitas.
3. **MacBook Air, um build por vez:** 645, 545, 680 e 688, que estão mais perto do fim; depois 601, 540, 618 e 402.
4. **Depois do deploy em dev:** as provas e as jornadas E2E listadas em cada frente.
