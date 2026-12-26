---
id: TELA-ALI-LISTADECOMPRAS
status: aprovado
modulo: alimentacao
componentes: [IconButton, Button, Checkbox, Field, Accordion, ListItem, Sheet, Snackbar, EmptyState, Banner, Skeleton, TopBar, NavigationRail]
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-26
aprovado_em: 2026-12-24
---

# Lista de compras

Protótipo: [`ListaDeCompras.dc.html`](ListaDeCompras.dc.html) (abrir por um servidor local, ver [como abrir](../../../alimentacao.md#como-abrir)). Aprovado pelo responsável em 2026-12-23 (rodada r22 do módulo 02).

| | |
|---|---|
| Estados (`?state=`) | `lista`, `adicionar`, `editar`, `removido`, `comprados`, `limpo`, `arrastar`, `mover`, `vazia`, `carregando`, `semConexao` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): sempre uma coluna, com no máximo 720 px a partir de `expanded`; NavigationRail a partir de `medium` |
| Requisitos | RF-ALI-COMPRAS-001 a -008; decidido na r22: ALI-P-42 a ALI-P-47 |
| Componentes do design system | [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Accordion](../../../../design-system/componentes/3-aprovado/Accordion/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Skeleton](../../../../design-system/componentes/3-aprovado/Skeleton/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md) |

A referência é a nota de lista do Google Keep que o responsável mandou: uma coluna, caixa e texto, "Adicionar item" no fim e os comprados recolhidos embaixo. Não há título de categoria, cartão nem botão flutuante. A quantidade do cardápio fica à direita, em texto secundário.

- **A caixa marca, o texto edita.** No protótipo, marcar, desmarcar, abrir os comprados, editar, remover e mover para cima ou para baixo funcionam ao toque; escrever um item é só o estado `adicionar`.
- `arrastar` mostra a linha levantada pela alça; `mover` é a alternativa sem arrastar, ao tocar na alça.
- `semConexao` tira as alças e "Adicionar item" e desabilita as caixas (`RN-ALI-COMPRAS-015`).
- `carregando` segue `RN-APP-DADOS-007`: cabeçalho pronto e linhas do Skeleton no lugar dos itens.
- A tela é interna, aberta pelo ícone no topo do Diário, do Cardápio, das Receitas ou dos Alimentos, com "Voltar" para a seção de origem (`RN-ALI-COMPRAS-017`; no protótipo, `?from=`); no `compact` não mostra a barra de abas (RN-APP-NAV-006).

| Região (carregando) | Forma do Skeleton |
|---|---|
| Itens a comprar | 6 linhas: quadrado de 24 px e uma linha de texto |

Exemplo: "Parmesão" e "Papel-toalha" foram escritos; o resto é o que o cardápio de 14 a 20 de dezembro pede para "Frango ao curry com arroz" (7 porções na semana).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- `ALI-P-42` a `ALI-P-47` decididas.
