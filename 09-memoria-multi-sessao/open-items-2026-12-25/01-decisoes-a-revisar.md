---
status: ativo
atualizado: 2026-12-26
---

# Decisões a revisar pelo Guilherme (2026-12-25)

Nenhuma. Em 2026-12-26 o Guilherme respondeu às 88 decisões da revisão [`2026-12-26-decisoes-pendentes`](../../08-governanca/atas-e-decisoes/revisoes/2026-12-26-decisoes-pendentes/itens.json), que substitui a lista que estava aqui:

- **Recusadas:** [DEC-1661](../../08-governanca/atas-e-decisoes/decisoes/DEC-1661.md) (os 81 estados do módulo 01 passam a ter captura), [DEC-1521](../../08-governanca/atas-e-decisoes/decisoes/DEC-1521.md) (o dependente também manda foto ao assistente) e [DEC-1551](../../08-governanca/atas-e-decisoes/decisoes/DEC-1551.md) (o assistente também muda a ordem da navegação e os atalhos do Início).
- **Aprovadas:** as outras 85, 16 delas item a item e 69 com "Todas as demais estão aprovadas" (14:34 UTC).
- **Confirmação ainda por registrar:** as que só existem em outra branch, no PR de cada uma: DEC-1446, 2042, 2044, 2045, 2049, 2051, 2094, 2110, 2111, 2112 e 2145.

## Perguntas em aberto, com sugestão

| Pergunta | Sugestão |
|---|---|
| Tirar a coluna gerada de requisitos do hash da CAP-IA-FERRAMENTAS? Hoje, todo RF novo que cita uma ferramenta derruba a aprovação da capacidade, sem mudar ferramenta nenhuma | Tirar. A aprovação continuaria cobrindo as ferramentas, quem pode usar e a confirmação de cada uma |
| Contar os `*.generated.ts` (ex.: `catalog.generated.ts`) como arquivo gerado na DEC-1655 e na DEC-1696? O coordenador já tratou assim nos PRs 439, 595 e 610 | Contar |
| Prazo das conversas do assistente enviadas à equipe: 30 dias na ADR-0053, mas o backup guarda por até 35 | Deixar só a tabela `-agente-shared` sem esse backup. Necessário antes de prod |
| Quem da equipe lê essas conversas, e por onde? Hoje ninguém lê | Decidir antes de prod |
| Selo de dieta marcado pela família num produto de marca: mostrar? | Próxima rodada do módulo 02 |
| Orçamento dos runners próprios em janeiro | Decidir com o gasto real de 25/12 |
