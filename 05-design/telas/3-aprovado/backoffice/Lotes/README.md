---
id: TELA-BKO-LOTES
status: aprovado
modulo: backoffice
componentes: [Button, InlineConfirm, DataTable, Field, Card, Badge, Banner, Chip, StatGroup, ProgressBar, Snackbar, NavigationRail, Avatar]
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-13
---

# 6. Lotes do catálogo base

Protótipo: [`Lotes.dc.html`](Lotes.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Envio de arquivo (CSV ou JSON Lines, até 10.000 linhas), prévia obrigatória com o antes e depois de cada linha e os erros, aplicação só da prévia válida (24 horas), acompanhamento e desfazer por lote inverso até 30 dias.

| | |
|---|---|
| Estados (`?state=`) | `lista`, `enviar`, `validando`, `recusado`, `previa`, `vencida`, `aplicando`, `parado`, `aplicado`, `desfazer` |
| Tamanhos de tela | `large` (1440): navegação expandida com o nome do operador e duas colunas; `expanded` (1024): rail estreito e uma coluna. `compact` (390) e `medium` (673): o painel não tem layout próprio para celular (é usado só no computador); mostra o aviso "Tela estreita", o rail estreito, uma coluna, e as tabelas rolam na horizontal |
| Requisitos | RF-BKO-CATBASE-002, RF-BKO-CATBASE-003, RF-BKO-CATBASE-004, RF-BKO-CATBASE-007, RF-BKO-CATBASE-008 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [InlineConfirm](../../../../design-system/componentes/3-aprovado/InlineConfirm/README.md), [DataTable](../../../../design-system/componentes/3-aprovado/DataTable/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [StatGroup](../../../../design-system/componentes/3-aprovado/StatGroup/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`backoffice.md`](../../../backoffice.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
