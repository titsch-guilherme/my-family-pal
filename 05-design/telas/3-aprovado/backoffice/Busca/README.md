---
id: TELA-BKO-BUSCA
status: aprovado
modulo: backoffice
componentes: [Field, Chip, DataTable, Badge, Banner, EmptyState, NavigationRail, Avatar]
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-13
aprovado_em: 2026-12-13
---

# 2. Busca de usuários e famílias

Protótipo: [`Busca.dc.html`](Busca.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Tela inicial do Suporte e do Administrador: um campo de busca e a tabela de resultados, com usuários e famílias juntos. Cada linha leva à ficha.

| | |
|---|---|
| Estados (`?state=`) | `resultados`, `vazio`, `semResultados`, `leitura` (papel Leitura: aviso e navegação reduzida) |
| Tamanhos de tela | `large` (1440): navegação expandida com o nome do operador e duas colunas; `expanded` (1024): rail estreito e uma coluna. `compact` (390) e `medium` (673): o painel não tem layout próprio para celular (é usado só no computador); mostra o aviso "Tela estreita", o rail estreito, uma coluna, e as tabelas rolam na horizontal |
| Requisitos | RF-BKO-VISAO-001, RF-BKO-ACESSO-007 |
| Componentes do design system | [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [DataTable](../../../../design-system/componentes/3-aprovado/DataTable/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`backoffice.md`](../../../backoffice.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
