---
id: CAP-INI-PAINEL
status: aprovado
aprovado_em: 2026-12-20   # revisão r10
deriva_de: [01-requisitos-funcionais/07-inicio, 01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia, 08-governanca/backlog/README]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-22
---

# painel-da-familia

## Resumo

O Início vira um **painel de widgets** que mostra, num olhar, como está o dia de cada membro e da família: no topo o resumo de calorias e macros de quem está usando; depois os widgets de hoje (diário, cardápio e treino), os de gamificação (dia completo e sequência) e os resumos da semana (cardápio da semana, treinos e objetivos). Abrange diário de alimentação, cardápio, treino do dia, treinos feitos na semana e objetivos. Cada widget é funcional: mostra o dado do módulo dono e leva à tela dele. Os widgets têm três formatos (**retangular**, **quadrado** e **circular**), com a arte da landing e o símbolo do app como referência visual. O painel cobre o dia vazio (família nova), o dia em andamento e o dia feito, e incentiva o uso constante com a **sequência de dias completos**. Origem: feedback INI-02 (`BL-INI-LAYOUT-01`) da primeira rodada de feedbacks, detalhado pelo responsável em 2026-12-20.

## Atores

Membro adulto. O dependente com conta vinculada continua com o Início do módulo 01 (`RF-IDF-MEMBRO-005`, `DEC-313`).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-INI-PAINEL-001 | Painel de widgets em três formatos | INI-02; pedido do responsável em 2026-12-20 | aprovado |
| RF-INI-PAINEL-002 | Widget Diário da família | pedido do responsável em 2026-12-20; `RF-ALI-DIARIO-011`, `RF-ALI-DIARIO-014` | aprovado |
| RF-INI-PAINEL-003 | Widget Cardápio de hoje | pedido do responsável em 2026-12-20; `RF-INI-RESUMO-003` | aprovado |
| RF-INI-PAINEL-004 | Widget Treino de hoje | pedido do responsável em 2026-12-20; `RF-SAU-TREINO-006`, `RF-SAU-TREINO-009` | aprovado |
| RF-INI-PAINEL-005 | Widget Semana de treinos | pedido do responsável em 2026-12-20 ("log de execuções de treino"); `RF-SAU-EXECUCAO-007` | aprovado |
| RF-INI-PAINEL-006 | Widget Objetivos | pedido do responsável em 2026-12-20; `RF-SAU-OBJETIVO-003` | aprovado |
| RF-INI-PAINEL-007 | Dia completo de cada membro | pedido do responsável em 2026-12-20 (gamificação); (decidido em 2026-12-20, INI-P-13) | aprovado |
| RF-INI-PAINEL-008 | Sequência de dias completos | pedido do responsável em 2026-12-20 (gamificação); (decidido em 2026-12-20, INI-P-14) | aprovado |
| RF-INI-PAINEL-009 | Estados vazio, em andamento e feito | pedido do responsável em 2026-12-20 | aprovado |
| RF-INI-PAINEL-010 | Dados de todos os membros que o usuário pode ver | pedido do responsável em 2026-12-20; (decidido em 2026-12-20, INI-P-12) | aprovado |
| RF-INI-PAINEL-011 | Resumo do dia de quem está usando | pedido do responsável na revisão r09; `RF-ALI-DIARIO-014` | aprovado |
| RF-INI-PAINEL-012 | Widget Cardápio da semana | pedido do responsável na revisão r09; `RF-ALI-CARDAPIO-011` | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Substitui, no layout, os cartões de próxima refeição e próximo treino do [resumo-do-dia](../resumo-do-dia/README.md): as regras deles (`RN-INI-RESUMO-003`, `-004`) continuam e passam a valer dentro dos widgets `RF-INI-PAINEL-003` e `-004`. A saudação, a pilha de avisos, o atalho do assistente e os estados de carregamento, erro e sem conexão continuam no resumo do dia.
- Primeiros passos: na família nova, os widgets vazios apontam para o guia por módulo (`RF-INI-PASSOS-004`).
- Design: componente [Widget](../../../../05-design/design-system/componentes/3-aprovado/Widget/README.md) e tela [InicioPainel](../../../../05-design/telas/3-aprovado/inicio/InicioPainel/README.md), que substitui a tela `Inicio` em cada plataforma quando o painel entrar nela. Referência visual: `mfp-brand-art` da landing e do login, e o símbolo de quatro blocos (ADR-0080).
- Requisitos ligados: `RF-ALI-DIARIO-011` (diário de outro membro), `RF-ALI-DIARIO-014` (consumido e restante), `RF-ALI-MACRO-007` (visibilidade da meta), `RF-ALI-CARDAPIO-011` (cardápio de hoje), `RF-SAU-TREINO-006` e `-010` (plano), `RF-SAU-TREINO-009` (adulto vê os treinos de outro adulto), `RF-SAU-EXECUCAO-007` (treino concluído), `RF-SAU-EXECUCAO-015` (treino em andamento), `RF-SAU-OBJETIVO-003` (andamento do objetivo).
- RNF: `RNF-DESEMP-001`, `RNF-USAB-007`, `RNF-USAB-010`, `RNF-USAB-011`; dados de saúde e de dependentes → `privacidade-e-conformidade`.
- Validação: `06-qualidade/validacoes/07-inicio/painel-da-familia/`.
