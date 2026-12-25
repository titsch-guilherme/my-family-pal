---
id: TELA-BKO-TRILHA
status: aprovado
modulo: backoffice
componentes: [Field, Chip, DataTable, Card, Badge, Sheet, Button, NavigationRail, Avatar]
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-13
---

# 8. Trilha de auditoria

Protótipo: [`Trilha.dc.html`](Trilha.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Consulta da trilha imutável com filtros por operador, alvo, período e canal (web, api, mcp), detalhe do evento com antes e depois e exportação com motivo. O alvo é escolhido entre os que já apareceram na lista ou digitado pelo identificador. Um evento recusado ou não concluído diz isso embaixo do nome, na lista.

| | |
|---|---|
| Estados (`?state=`) | `lista`, `filtrada`, `exportar`, `proprias` (Suporte e Curador: só as próprias ações, sem filtro de operador e sem exportar) |
| Tamanhos de tela | `large` (1440): navegação expandida com o nome do operador e duas colunas; `expanded` (1024): rail estreito e uma coluna. `compact` (390) e `medium` (673): o painel não tem layout próprio para celular (é usado só no computador); mostra o aviso "Tela estreita", o rail estreito, uma coluna, e as tabelas rolam na horizontal |
| Requisitos | RF-BKO-AUDIT-001, RF-BKO-AUDIT-002, RF-BKO-AUDIT-003 |
| Componentes do design system | [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [DataTable](../../../../design-system/componentes/3-aprovado/DataTable/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`backoffice.md`](../../../backoffice.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
