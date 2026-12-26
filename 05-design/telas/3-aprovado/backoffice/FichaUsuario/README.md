---
id: TELA-BKO-FICHAUSUARIO
status: aprovado
modulo: backoffice
componentes: [Button, InlineConfirm, Field, Card, Badge, Banner, Avatar, SegmentedControl, Chip, DataTable, Snackbar, NavigationRail]
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-13
---

# 3. Ficha do usuário

Protótipo: [`FichaUsuario.dc.html`](FichaUsuario.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Conta, família e linha do tempo de um usuário, com as ações de um clique sobre a conta. Cada ação abre a confirmação curta presa ao botão (InlineConfirm), com motivo; as reversíveis mostram "Desfazer" por 10 segundos; excluir a conta pede a passkey. O cartão "Acesso ao MCP" mostra se a pessoa está liberada e, para o Administrador da plataforma, libera ou retira. Os estados do MCP usam Guilherme e Lia; os outros continuam com Marina.

| | |
|---|---|
| Estados (`?state=`) | `ficha`, `motivo` (diálogo que abre a ficha: tipo e texto do motivo), `confirmarBloqueio`, `bloqueado` (faixa e Snackbar com Desfazer), `confirmarDesbloqueio`, `encerrarSessoes`, `sessoesEncerradas`, `exportar`, `excluir` (variante de perigo com passkey), `linhaDoTempo` (com o filtro por tipo e as ações da equipe com motivo), `linhaDoTempoFiltrada` (só conta e acesso), `mcpNaoLiberado`, `liberarMcp` (confirmação com passkey), `mcpLiberado`, `retirarMcp` (confirmação sem passkey), `mcpRetirado`, `mcpDependente` (ação desativada), `mcpSuporte` (sem botões) |
| Tamanhos de tela | `large` (1440): navegação expandida com o nome do operador e duas colunas; `expanded` (1024): rail estreito e uma coluna. `compact` (390) e `medium` (673): o painel não tem layout próprio para celular (é usado só no computador); mostra o aviso "Tela estreita", o rail estreito, uma coluna, e as tabelas rolam na horizontal |
| Requisitos | RF-BKO-VISAO-002, RF-BKO-VISAO-006, RF-BKO-ACAO-001, RF-BKO-ACAO-003, RF-BKO-ACAO-007, RF-BKO-ACAO-008, RF-BKO-ACAO-009, RF-BKO-ACESSO-004, RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-002 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [InlineConfirm](../../../../design-system/componentes/3-aprovado/InlineConfirm/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [DataTable](../../../../design-system/componentes/3-aprovado/DataTable/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md) |
| Abas | `mfp-tabs` (classe do SegmentedControl e Tabs) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`backoffice.md`](../../../backoffice.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
