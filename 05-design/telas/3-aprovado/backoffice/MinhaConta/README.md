---
id: TELA-BKO-MINHA-CONTA
status: aprovado
modulo: backoffice
componentes: [Button, DataTable, Badge, Sheet, Snackbar, NavigationRail, Avatar]
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-25
aprovado_em: 2026-12-24
---

# 10. Minha conta

Protótipo: [`MinhaConta.dc.html`](MinhaConta.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Onde o login do operador está aberto: o painel, a API e os clientes MCP, com a saída de um ou de todos. Qualquer papel abre a tela, pelo próprio nome no rodapé da navegação, que é o link em todas as telas do painel. Cada um vê só as próprias conexões; as da equipe ficam em [Operadores](../Operadores/README.md).

A parte "Passkeys" troca a passkey de quem perdeu o aparelho: a pessoa entra com o código do autenticador, cadastra a passkey nova na página do login gerenciado e remove a antiga aqui (`DEC-1414`). Com uma passkey só, não há como remover.

| | |
|---|---|
| Estados (`?state=`) | `lista`, `soEste` (nenhum outro cliente), `desconectar`, `desconectado`, `sairDeTodos`, `passkeyCadastrada`, `duasPasskeys`, `removerPasskey`, `passkeyRemovida` |
| Tamanhos de tela | `large` (1440): navegação expandida com o nome do operador e duas colunas; `expanded` (1024): rail estreito e uma coluna. `compact` (390) e `medium` (673): o painel não tem layout próprio para celular (é usado só no computador); mostra o aviso "Tela estreita", o rail estreito, uma coluna, e as tabelas rolam na horizontal |
| Requisitos | RF-BKO-MCP-007, RF-BKO-ACESSO-003, RF-BKO-ACESSO-008 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [DataTable](../../../../design-system/componentes/3-aprovado/DataTable/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`backoffice.md`](../../../backoffice.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
