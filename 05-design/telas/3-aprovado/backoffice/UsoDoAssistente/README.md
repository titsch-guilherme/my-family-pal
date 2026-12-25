---
id: TELA-BKO-USODOASSISTENTE
status: aprovado
modulo: backoffice
componentes: [Field, Card, StatGroup, ProgressBar, DataTable, Banner, Badge, Button, SegmentedControl, NavigationRail, Avatar]
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-13
---

# 7. Uso do assistente

Protótipo: [`UsoDoAssistente.dc.html`](UsoDoAssistente.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Visão do custo do assistente no mês, teto mensal padrão por família e limites de cada pedido (ADR-0063, parâmetros do api-agente expostos pelas rotas de administração), com aviso de impacto antes de baixar o teto e a lista de exceções por família. Só o Administrador da plataforma altera (`RN-BKO-USOIA-002`). Suporte e Leitura consultam todas as abas, sem os botões de ação: em "Teto e limites" veem os valores como texto (`configLeitura`). "Salvar" pede a prévia, e "Confirmar" executa. Numa ferramenta de nível condicional, o diálogo só oferece "Reforçada"; numa que já está em "reforçada", não há botão.

| | |
|---|---|
| Estados (`?state=`) | `painel`, `config`, `impacto` (aviso de quantas famílias perdem o assistente), `impactoSobe` (quantas voltam), `impactoLimite` (pedidos cortados nesse limite em 7 dias), `foraDaFaixa`, `salvo`, `configLeitura` (Suporte e Leitura), `familias`, `mcp` (membros liberados), `mcpHistorico` (liberações e retiradas de um membro), `mcpVazio`, `pausas` (alertas, pausas sem data e com data), `alerta` (contagens de uma pessoa, com o atalho para pausar), `confirmacoes` (por ferramenta, em 30 dias), `exigirConfirmacao` (diálogo com passkey), `confirmacaoExigida`, `retirarExigencia` |
| Tamanhos de tela | `large` (1440): navegação expandida com o nome do operador e duas colunas; `expanded` (1024): rail estreito e uma coluna. `compact` (390) e `medium` (673): o painel não tem layout próprio para celular (é usado só no computador); mostra o aviso "Tela estreita", o rail estreito, uma coluna, e as tabelas rolam na horizontal |
| Requisitos | RF-BKO-USOIA-001, RF-BKO-USOIA-002, RF-BKO-USOIA-004, RF-BKO-USOIA-005, RF-BKO-USOIA-006, RF-BKO-USOIA-007, RF-BKO-USOIA-008, RF-BKO-MCPMEM-003 |
| Componentes do design system | [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [StatGroup](../../../../design-system/componentes/3-aprovado/StatGroup/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [DataTable](../../../../design-system/componentes/3-aprovado/DataTable/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`backoffice.md`](../../../backoffice.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
