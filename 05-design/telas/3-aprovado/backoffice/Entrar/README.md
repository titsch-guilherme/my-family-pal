---
id: TELA-BKO-ENTRAR
status: aprovado
modulo: backoffice
componentes: [Button, Field, Card, Banner, Badge, Sheet]
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-13
---

# 1. Entrar no backoffice

Protótipo: [`Entrar.dc.html`](Entrar.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Login do operador no pool do backoffice (ADR-0060): passkey como forma principal, código do autenticador como reserva, recuperação e a página de autorização que o cliente MCP abre no navegador. Não tem a navegação do painel.

| | |
|---|---|
| Estados (`?state=`) | `entrar`, `primeiroAcesso`, `codigoReserva`, `recuperar`, `autorizarCliente` (consentimento do cliente MCP, com o papel do operador), `aprovarAcao` (a página que o link do MCP abre: cliente, alvo, efeito e motivo de uma ação que pede passkey), `acaoAprovada`, `acaoRecusada`, `pedidoInvalido` (vencido, já usado ou de outro operador), `reautenticar` (diálogo de passkey antes de ação irreversível), `sessaoExpirada`, `semAcesso` |
| Tamanhos de tela | `large` (1440): navegação expandida com o nome do operador e duas colunas; `expanded` (1024): rail estreito e uma coluna. `compact` (390) e `medium` (673): o painel não tem layout próprio para celular (é usado só no computador); mostra o aviso "Tela estreita", o rail estreito, uma coluna, e as tabelas rolam na horizontal |
| Requisitos | RF-BKO-ACESSO-001, RF-BKO-ACESSO-002, RF-BKO-ACESSO-003, RF-BKO-ACESSO-004, RF-BKO-ACESSO-005, RF-BKO-ACESSO-008, RF-BKO-MCP-001, RF-BKO-MCP-004 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md) |
| Observação | No produto, a tela de login é o login gerenciado do Cognito com a marca do My Family Pal (passkeys só existem nele, ADR-0060); o protótipo mostra o conteúdo esperado, não a implementação |

Visão do módulo, rastreabilidade e pontos a confirmar: [`backoffice.md`](../../../backoffice.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
