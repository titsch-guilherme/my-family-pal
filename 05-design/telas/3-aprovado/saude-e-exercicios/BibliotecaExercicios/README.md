---
id: TELA-SAU-BIBLIOTECAEXERCICIOS
status: aprovado
modulo: saude-e-exercicios
componentes: [Button, IconButton, Field, Chip, Badge, Banner, Card, ListItem, EmptyState, TopBar, NavigationRail, ActionDock, SegmentedControl, MuscleMap, Checkbox]
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-19
aprovado_em: 2026-12-10
---

# Biblioteca de exercícios

Protótipo: [`BibliotecaExercicios.dc.html`](BibliotecaExercicios.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). **Aprovado** (2026-12-10). Ajustado na rodada r07 do módulo 03 (2026-12-12, DEC-025): termo "exercício da família" na busca vazia e "Duplicar como exercício da família" no detalhe de um exercício base; reaprovado em 2026-12-12 (r07 e r08). Ajustado na rodada r09 do módulo 03 (2026-12-12): as listas batem com a busca "remada" (`lista`), com os filtros Costas + Halteres (`filtro`) e com os mesmos músculos da Remada curvada com barra (`trocar`, agora com escolha única e o botão "Trocar"); "Remada baixa no cabo" e "Posteriores de coxa" como no catálogo de exercícios; Pullover com halter com peito e costas em destaque e tríceps auxiliar (ART-EXERCICIOS); "Ver histórico" (RF-SAU-EXERCICIO-002); histórico com as 6 sessões até 2 de dezembro (nada depois de hoje, 8 de dezembro) e recordes que fecham com elas; aguarda reaprovação nessa rodada. Ajustado na rodada r11 do módulo 03 (2026-12-12, DIV-037 em diante): `trocar` (Remada curvada com barra, Puxar 1) na ordem da RN-SAU-TREINO-014: Levantamento terra (mesmo músculo e mesmo equipamento), Remada baixa no cabo, Remada invertida na mesa, sem os exercícios que o treino já tem; `historico` com as 6 sessões do gráfico (4, 11, 18 e 25 nov, 28 nov treino livre, 2 dez); `criar` com Glúteos e Quadríceps marcados, chips que rolam no `compact` e quebram linha a partir do `medium` (Chip), e "Como registrar" como campo de escolha com os quatro tipos do ART-EXERCICIOS; ícone por equipamento em todas as linhas (barra, halteres, máquina ou cabo, peso corporal ou outro); gaveta (`large`) com as seções Treinos · Objetivos · Medidas abaixo de Saúde (RF-APP-NAV-007); véu das folhas sobre a TopBar (Sheet); aguarda reaprovação nessa rodada. Ajustado na rodada r22 do módulo 03 (2026-12-15, ADR-0076): `lista`, `filtro` e `trocar` com as linhas que o catálogo de 887 exercícios devolve (antes, do catálogo de 45): `lista` com "remada" por relevância (RN-SAU-EXERCICIO-004), os escolhidos no topo; `filtro` com Costas + Halteres; `trocar` com as cinco primeiras sugestões na ordem proposta da RN-SAU-TREINO-014; aguarda reaprovação nessa rodada. Proposto na rodada da etapa B (2026-12-16), a reaprovar: a escolha múltipla usa o Checkbox do design system e a troca usa o mesmo desenho, redondo, no lugar dos controles nativos do navegador. Proposto em 2026-12-17, a reaprovar: estado novo `ingles`, a mesma lista com o aparelho em inglês e a busca "row" (RF-SAU-EXERCICIO-001 C03), com os textos do catálogo em en-US e as linhas na ordem da RN-SAU-EXERCICIO-004; nenhum outro estado muda. Aprovado em 2026-12-17 (DEC-642): estado novo `historicoMembro` (RF-SAU-EXERCICIO-005 C03), o histórico de Agachamento livre da Marina, com "Histórico · Marina" na linha de cima; nenhum outro estado muda.

| | |
|---|---|
| Estados (`?state=`) | `lista`, `ingles`, `filtro`, `trocar`, `vazio`, `criar`, `detalhe`, `historico`, `historicoMembro` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): lista de uma coluna; no detalhe, a partir de `expanded`, ficha e músculos lado a lado |
| Requisitos | RF-SAU-EXERCICIO-001 a -006; RF-SAU-TREINO-003, -014; RF-SAU-EXECUCAO-013 (histórico e recordes na unidade do usuário); RF-APP-NAV-007 (seções na gaveta) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [MuscleMap](../../../../design-system/componentes/3-aprovado/MuscleMap/README.md) |

Busca, Chips de grupo muscular e de equipamento (roláveis), e a lista com nome, grupo principal e equipamento. Exercícios da família têm o Badge "Da família". No modo "Adicionar ao treino", cada item tem um checkbox e a ActionDock diz "Adicionar 2 ao Dia 3"; no modo "Trocar", a lista começa por "Mesmos músculos". O detalhe usa uma ilustração própria (marcador até a curadoria definir as ilustrações, PQ-242), o MuscleMap, os passos e o aviso de que o app não substitui profissional. O histórico mostra o gráfico do 1RM estimado (Segmented Control para maior carga e volume), os **recordes** em cartões rosé e as sessões com as séries.

Exercício unilateral (`perSide` no catálogo, `RN-SAU-EXERCICIO-002`) termina a linha com "por lado" (em inglês, "per side"), como "Costas · bíceps · halter único · por lado" (FB-EXR-03, 2026-12-19).

Visão do módulo, rastreabilidade e decisões aplicadas: [`saude-e-exercicios.md`](../../../saude-e-exercicios.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (os de treinos ainda estão em `1-rascunho`).
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As perguntas que a tela desenha foram decididas na revisão r01 do módulo 03 (2026-12-09); o selo "Decidido" da barra do protótipo cita cada uma.
