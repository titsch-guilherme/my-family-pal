---
id: TELA-IA-MCP
status: aprovado
modulo: assistente-ia
componentes: [Card, ListItem, Field, Button, Banner, EmptyState, Snackbar, ActionDock, TopBar, NavigationRail]
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 05-design/telas/assistente-ia.md, 03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros, 01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-23
aprovado_em: 2026-12-22
---

# Conectar outra IA

Protótipo: [`ConexaoMcp.dc.html`](ConexaoMcp.dc.html) (abrir por um servidor local, ver [como abrir](../../../assistente-ia.md#como-abrir)).

O arquivo é **gerado**: não edite o HTML. Os dados vêm dos [dados de exemplo](../../../../../01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json) (`GetMyMcpAccess`), e os rótulos vêm do catálogo de textos (`assistant.mcp.*`). Para mudar, edite a fonte e rode `python3 -I 05-design/_ferramentas/gerar_prototipos_assistente.py`.

| | |
|---|---|
| Estados (`?state=`) | `aviso`, `avisoNovo`, `conectar`, `copiado`, `conectado`, `pedido`, `pedidoParado`, `permitido`, `recusado`, `desconectar`, `desconectado`, `retirarAceite`, `aceiteRetirado`, `semAcesso` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): uma coluna em todos os tamanhos, na largura de leitura; NavigationRail a partir de `medium` |
| Requisitos | RF-IA-MCP-001, RF-IA-MCP-002, RF-IA-MCP-003, RF-IA-MCP-007, RF-IA-MCP-010 |
| Componentes do design system | [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md) |

Onde o membro liberado aceita o aviso, copia o endereço do servidor e desconecta os apps de IA. Só quem a equipe liberou vê a entrada, em Conversas. A tela diz "app de IA" e "Conectar outra IA"; "MCP" aparece só no rótulo do endereço, porque é o termo que o cliente usa.

## Estados

- `aviso`: primeira visita, com o aviso e "Entendi e quero conectar".
- `avisoNovo`: o texto mudou de versão e precisa de novo aceite.
- `conectar`: aviso aceito, nenhum app conectado, com o endereço e os passos.
- `copiado`: endereço copiado.
- `conectado`: um app conectado, com a data e o último uso.
- `pedido`: um app que a pessoa ainda não permitiu entrou com a conta dela; o cartão mostra o nome, o site e a hora, até quando ele funciona sem permissão, "Permitir" e "Recusar", acima de tudo.
- `pedidoParado`: passaram 15 minutos sem resposta, e o app parou até a pessoa permitir.
- `permitido` e `recusado`: resultado de cada escolha.
- `desconectar` e `desconectado`: confirmação e resultado.
- `retirarAceite` e `aceiteRetirado`: confirmação e resultado; todos os apps são desconectados.
- `semAcesso`: a equipe retirou o acesso, e a pessoa chegou por um caminho antigo (RF-IA-MCP-001 e RF-IA-MCP-007).

Visão do módulo e pontos a confirmar: [`assistente-ia.md`](../../../assistente-ia.md#conectar-outra-ia-pontos-a-confirmar).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- Os pontos a confirmar foram decididos na rodada.
