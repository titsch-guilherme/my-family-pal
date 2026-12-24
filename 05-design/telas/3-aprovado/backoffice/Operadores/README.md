---
id: TELA-BKO-OPERADORES
status: aprovado
modulo: backoffice
componentes: [Button, Checkbox, DataTable, Field, Badge, Card, Sheet, SegmentedControl, Snackbar, NavigationRail, Avatar]
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-13
---

# 9. Operadores e clientes

Protótipo: [`Operadores.dc.html`](Operadores.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Gestão da equipe do backoffice (convite, papéis, desativação, redefinição dos métodos) e dos clientes MCP e API cadastrados. Só o Administrador da plataforma vê esta tela.

| | |
|---|---|
| Estados (`?state=`) | `lista`, `convidar`, `convidado`, `mudarPapel`, `papelMudado`, `desativar`, `desativado`, `redefinir`, `redefinido`, `clientes`, `semPermissao` (endereço aberto por quem não é Administrador da plataforma) |
| Tamanhos de tela | `large` (1440): navegação expandida com o nome do operador e duas colunas; `expanded` (1024): rail estreito e uma coluna. `compact` (390) e `medium` (673): o painel não tem layout próprio para celular (é usado só no computador); mostra o aviso "Tela estreita", o rail estreito, uma coluna, e as tabelas rolam na horizontal |
| Requisitos | RF-BKO-ACESSO-006, RF-BKO-ACESSO-007, RF-BKO-ACESSO-008, RF-BKO-MCP-007 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [DataTable](../../../../design-system/componentes/3-aprovado/DataTable/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`backoffice.md`](../../../backoffice.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
