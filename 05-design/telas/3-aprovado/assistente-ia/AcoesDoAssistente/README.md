---
id: TELA-IA-ACOES
status: aprovado
modulo: assistente-ia
componentes: [ListItem, Badge, IconButton, EmptyState, TopBar, NavigationRail]
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 05-design/telas/assistente-ia.md, 05-design/conversa-com-assistente, 01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-22
aprovado_em: 2026-12-13
---

# Ações do assistente

Protótipo: [`AcoesDoAssistente.dc.html`](AcoesDoAssistente.dc.html) (abrir por um servidor local, ver [como abrir](../../../assistente-ia.md#como-abrir)). **Rascunho**: aguarda a revisão do responsável (rodada r01 do módulo 04).

O arquivo é **gerado**: não edite o HTML. As conversas vêm dos [dados de exemplo](../../../../../01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json), no formato do contrato, e os rótulos vêm do catálogo de textos. Para mudar, edite a fonte e rode `python3 -I 05-design/_ferramentas/gerar_prototipos_assistente.py`.

| | |
|---|---|
| Estados (`?state=`) | `lista`, `membro`, `vazia`, `mcp` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): uma coluna em todos os tamanhos, na largura de leitura; NavigationRail a partir de `medium` |
| Requisitos | RF-IA-LIMITES-013 (e o registro de RF-IA-LIMITES-008), RF-IA-MCP-006 |
| Componentes do design system | [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md) |

O que o assistente fez, tentou fazer ou teve recusado em nome da pessoa, nos últimos 90 dias. Cada linha diz a ação, para quem, quando, se a pessoa confirmou e o resultado. **Valores de saúde não aparecem**: a linha diz "Registrou o peso", sem o número. O responsável também vê as ações feitas sobre os dependentes, com o nome de quem pediu.

## Estados

- `lista`: ações em nome do Guilherme e sobre a Lia.
- `membro`: a Marina vê só as dela.
- `vazia`: nenhuma ação ainda.
- `mcp`: ações pedidas por um app de IA conectado, com "pelo Claude" na linha.

Visão do módulo, rastreabilidade e perguntas que a tela desenha: [`assistente-ia.md`](../../../assistente-ia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (o ProposalCard é novo e vai na mesma rodada).
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As perguntas que a tela desenha foram decididas na rodada.
