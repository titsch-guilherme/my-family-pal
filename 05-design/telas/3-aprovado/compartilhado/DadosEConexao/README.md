---
id: TELA-APP-DADOS
status: aprovado
modulo: compartilhado
componentes: [TopBar, IconButton, ProgressBar, Banner, ListItem, Avatar, Badge, Button, ActionDock, TabBar, NavigationRail, Snackbar, Skeleton]
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-17
aprovado_em: 2026-12-14
---

# Dados e conexão

Protótipo: [`DadosEConexao.dc.html`](DadosEConexao.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Mostra, sobre a lista de Família (aprovada em [`Familia`](../../identidade-e-familia/Familia/README.md)), os estados que **toda tela com dados** passa a ter: abrir com o que está guardado, atualizar, puxar para atualizar, botão "Atualizar" na janela larga e o comportamento sem conexão. A Família é só o exemplo; o mesmo vale para as telas listadas na [capacidade](../../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/README.md).

| | |
|---|---|
| Estados (`?state=`) | `guardado`, `atualizando`, `primeiraVez`, `voltouDaCriacao`, `puxando`, `meioDaLista`, `atualizado`, `semConexao`, `puxarSemConexao`, `acaoIndisponivel` |
| Tamanhos de tela | `compact` e `medium` (gesto de puxar); `expanded` e `large` (botão "Atualizar" na TopBar do `web-app`, APP-P-09) |
| Requisitos | RF-APP-DADOS-001 a RF-APP-DADOS-004 e RF-APP-DADOS-006 |
| Componentes do design system | [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [Skeleton](../../../../design-system/componentes/3-aprovado/Skeleton/README.md) |

## Estado por requisito

| Estado | O que mostra | Requisitos |
|---|---|---|
| `guardado` | A lista aparece na hora com o que está guardado; com conexão não há aviso de dado antigo | RF-APP-DADOS-001, -003 (APP-P-10) |
| `atualizando` | Só o ProgressBar indeterminado no topo, sem texto e sem empurrar a lista; o botão "Atualizar" fica indisponível enquanto atualiza | RF-APP-DADOS-001, -003 |
| `primeiraVez` | Nada guardado: o esqueleto com brilho da lista de membros (componente Skeleton) até os dados chegarem; parado com "reduzir movimento"; o leitor de tela ouve "Carregando membros" | RF-APP-DADOS-001 (revisto em 2026-12-14, `BL-APP-DADOS-01`) |
| `voltouDaCriacao` | De volta de "Adicionar membro": a Bia já aparece no fim da lista (a lista segue a ordem de criação, com a própria pessoa em primeiro), sem esqueleto nem estado vazio; o ProgressBar no topo mostra a busca em segundo plano e o Snackbar confirma o convite | RF-APP-DADOS-006 (`BL-APP-DADOS-02`) |
| `puxando` | No celular, o indicador circular aparece no topo da lista; na janela larga, o botão "Atualizar" faz o mesmo e o progresso vai para o ProgressBar | RF-APP-DADOS-002 |
| `meioDaLista` | A lista está rolada: arrastar para baixo só rola, sem atualizar | RF-APP-DADOS-002 |
| `atualizado` | Fim da atualização: a tela não muda de lugar; o leitor de tela anuncia "Atualizado" | RF-APP-DADOS-002 |
| `semConexao` | Banner "Sem conexão, mostrando dados de 14:32"; ações da família indisponíveis | RF-APP-DADOS-003, -004 |
| `puxarSemConexao` | O indicador some e o Snackbar diz "Sem conexão. Os dados são de 14:32" | RF-APP-DADOS-002 |
| `acaoIndisponivel` | Tocar em "Adicionar membro" sem conexão mostra "Sem conexão. Tente quando estiver online"; nada é enfileirado | RF-APP-DADOS-004 |

RF-APP-DADOS-005 (preferências e trabalho em andamento sem conexão) não tem estado visual próprio: a ordem da navegação salva sem conexão aparece no estado `salvo` de [NavegacaoPrincipal](../NavegacaoPrincipal/README.md) e o treino em andamento é do módulo Saúde.

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos.

## Atualização de 2026-12-12

Família leva o selo "1" na navegação, porque o convite da Ana expirou (RF-APP-NAV-006, DEC-036), como no app. Aguarda reaprovação.

## Atualização de 2026-12-16 (auditoria do protótipo)

- `atualizando`, `puxando` e `atualizado` passam a ter no protótipo o texto que o leitor de tela ouve ("Atualizando", "Atualizado"), que antes só estava descrito na tabela acima. O desenho não muda. Vai para reaprovação na próxima rodada.

## Atualização de 2026-12-17 (`DEC-577`)

Alinhado ao app e aos protótipos do 01, que são os donos da tela Família:

- "Sobre o app" depois da lista, em todos os estados (RF-IDF-SOBRE-001), como em Familia e FamiliaAdaptativa.
- A partir de 840 px, lista e detalhe lado a lado, como em FamiliaAdaptativa.
- O ProgressBar fica no respiro do topo: a lista não se move quando ele aparece ou some.
- `voltouDaCriacao`: a Bia no fim da lista, não mais em segundo, e o Snackbar do convite.

Vai para reaprovação na r15.
