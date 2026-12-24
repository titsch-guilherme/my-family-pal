---
id: TELA-BKO-CATALOGO
status: aprovado
modulo: backoffice
componentes: [Field, Checkbox, Sheet, Chip, DataTable, Card, Badge, Banner, Button, SegmentedControl, Snackbar, NavigationRail, Avatar]
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-13
---

# 5. Catálogo base de alimentos

Protótipo: [`Catalogo.dc.html`](Catalogo.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Consulta do catálogo base, ficha do item com histórico de versões, correção pela tela com motivo e a fila de sugestões das famílias. Alterações em quantidade vão pela tela de Lotes. Operador de exemplo: Caio (curador).

| | |
|---|---|
| Estados (`?state=`) | `lista`, `editar`, `salvo` (nova versão, com Desfazer), `desativar`, `sugestoes`, `recusar`, `leitura` |
| Tamanhos de tela | `large` (1440): navegação expandida com o nome do operador e duas colunas; `expanded` (1024): rail estreito e uma coluna. `compact` (390) e `medium` (673): o painel não tem layout próprio para celular (é usado só no computador); mostra o aviso "Tela estreita", o rail estreito, uma coluna, e as tabelas rolam na horizontal |
| Requisitos | RF-BKO-CATBASE-001, RF-BKO-CATBASE-005, RF-BKO-CATBASE-006, RF-BKO-CATBASE-008 |
| Componentes do design system | [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [DataTable](../../../../design-system/componentes/3-aprovado/DataTable/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`backoffice.md`](../../../backoffice.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
