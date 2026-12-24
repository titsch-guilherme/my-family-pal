---
id: TELA-IA-HISTORICO
status: aprovado
modulo: assistente-ia
componentes: [ListItem, IconButton, Button, EmptyState, TopBar, TabBar, NavigationRail, Snackbar]
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 05-design/telas/assistente-ia.md, 05-design/conversa-com-assistente, 01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-23
aprovado_em: 2026-12-13
---

# Conversas

Protótipo: [`HistoricoConversas.dc.html`](HistoricoConversas.dc.html) (abrir por um servidor local, ver [como abrir](../../../assistente-ia.md#como-abrir)). **Rascunho**: aguarda a revisão do responsável (rodada r01 do módulo 04).

O arquivo é **gerado**: não edite o HTML. As conversas vêm dos [dados de exemplo](../../../../../01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json), no formato do contrato, e os rótulos vêm do catálogo de textos. Para mudar, edite a fonte e rode `python3 -I 05-design/_ferramentas/gerar_prototipos_assistente.py`.

| | |
|---|---|
| Estados (`?state=`) | `lista`, `apagar`, `apagada`, `apagar-tudo`, `vazia`, `comMcp`, `vaziaComMcp` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): uma coluna em todos os tamanhos, na largura de leitura; NavigationRail a partir de `medium` |
| Requisitos | RF-IA-CONVERSA-009, RF-IA-MCP-002 |
| Componentes do design system | [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md) |

Lista das conversas guardadas do usuário do chat, da mais recente para a mais antiga. Só a própria pessoa vê. Cada linha abre a conversa; a lixeira apaga uma; "Apagar todas as conversas" limpa a lista. A tela também leva às **Ações do assistente**, que não se apagam com a conversa. É uma tela interna: no celular não há TabBar (`RN-APP-NAV-006`), e o aviso fica a 24 px de baixo, no centro da janela em qualquer largura (`DEC-1050`).

## Estados

- `lista`: conversas guardadas.
- `apagar`: confirmação para apagar uma conversa.
- `apagada`: a conversa saiu da lista.
- `apagar-tudo`: confirmação para apagar todas.
- `vazia`: nenhuma conversa guardada.
- `comMcp`: a pessoa liberada para o MCP vê também "Conectar outra IA", que abre a [ConexaoMcp](../ConexaoMcp/README.md). Os outros estados são de quem não foi liberado.
- `vaziaComMcp`: a mesma entrada, para quem foi liberado e ainda não tem conversas.

Visão do módulo, rastreabilidade e perguntas que a tela desenha: [`assistente-ia.md`](../../../assistente-ia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (o ProposalCard é novo e vai na mesma rodada).
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As perguntas que a tela desenha foram decididas na rodada.
