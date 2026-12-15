---
id: TELA-SAU-EXECUCAOTREINO
status: aprovado
modulo: saude-e-exercicios
componentes: [Button, IconButton, Chip, Banner, ListItem, TopBar, NavigationRail, Sheet, EmptyState, StepProgress, SetRow, RestTimer]
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-15
aprovado_em: 2026-12-10
---

# Execução guiada do treino

Protótipo: [`ExecucaoTreino.dc.html`](ExecucaoTreino.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). **Aprovado** (2026-12-10). Ajustado na rodada r07 do módulo 03 (2026-12-12, DEC-024, DEC-025): estados `segundoPlano` e `livre` e o texto "Concluir com o que foi registrado" no `retomar`. Ajustado na rodada r09 do módulo 03 (2026-12-12): Puxar 1 com 21 séries (3 por exercício) e `retomar` com "Puxar 1, hoje às 7:42. Você registrou 9 de 21 séries."; `dependente` com o Theo no Corpo todo A (Remada unilateral com halter, 6 kg); textos do catálogo ("Pulado: Puxada na polia", "depois de Tríceps corda", "1RM estimado da última vez"); botão Fechar nas folhas (componente Sheet); estados novos `trocarNaHora` e `adicionarNaHora` (folhas dentro da sessão, RF-SAU-EXECUCAO-005); aguarda reaprovação nessa rodada. Ajustado na rodada r11 do módulo 03 (2026-12-12, DIV-037 em diante): `trocarNaHora` na ordem da RN-SAU-TREINO-014 (Crucifixo com halteres, Supino inclinado com halteres, Crucifixo no cabo) e corpo da folha numa chave só (`session.swapSheetHelp`); "Buscar outro exercício" abre a busca na própria folha (estado novo `trocarBusca`), sem ir à biblioteca que muda o treino; a meta do exercício mostra até dois músculos, primários primeiro (Rosca direta: "Bíceps, antebraços"); `permissao` com a série 1 feita e a série 2 em edição, como diz o aviso; o treino livre vazio não mostra a lista do Puxar 1 no tablet; ícone por equipamento nas folhas; gaveta (`large`) com as seções Treinos · Objetivos · Medidas abaixo de Saúde (RF-APP-NAV-007); véu das folhas sobre a TopBar (Sheet); aguarda reaprovação nessa rodada. Ajustado na rodada r12 do módulo 03 (2026-12-12, DIV-066 em diante): a lista lateral (`expanded` e maiores) acompanha o estado, com o exercício atual e o progresso de cada um (`serie` Pullover 0 de 3; `descanso` e afins Pullover 1 de 3; `pesoCorporal` Barra fixa 2 de 3; `superset` Rosca direta 1 de 3, Puxada na polia "pulado"), e ganha a margem de 24 px à direita; ícones de `menu` na caixa de 44 px do ListItem; aguarda reaprovação nessa rodada. Ajustado na rodada r20 do módulo 03 (2026-12-15, ADR-0076): `trocarBusca` com "supino" na ordem por relevância da RN-SAU-EXERCICIO-004, "Supino reto com barra" antes de "Supino inclinado com halteres"; aguarda reaprovação nessa rodada.

| | |
|---|---|
| Estados (`?state=`) | `serie`, `permissao`, `descanso`, `descansoFim`, `pesoCorporal`, `superset`, `menu`, `historico`, `dependente`, `retomar`, `segundoPlano` (só Android e iOS, DEC-026), `livre`, `trocarNaHora`, `adicionarNaHora`, `trocarBusca` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): tela cheia de tarefa no celular (sem TabBar, para não sair sem querer); a partir de `expanded`, coluna lateral com a lista de exercícios e as séries feitas; botão principal alinhado à direita a partir do foldable |
| Requisitos | RF-SAU-EXECUCAO-001 a -006, -009, -010; RF-SAU-EXERCICIO-005 (histórico na hora), -006 (selo de recorde); RF-APP-NAV-007 (seções na gaveta) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [StepProgress](../../../../design-system/componentes/3-aprovado/StepProgress/README.md), [SetRow](../../../../design-system/componentes/3-aprovado/SetRow/README.md), [RestTimer](../../../../design-system/componentes/3-aprovado/RestTimer/README.md) |

Um exercício por vez. Em cima, a barra segmentada (StepProgress) e o rótulo "Exercício 4 de 7". O cabeçalho mostra equipamento, músculos e o **1RM estimado** da última vez. Chips para descanso, histórico e nota; a nota da última vez aparece logo acima das séries. A série atual fica em destaque (abeto claro), com os valores sugeridos prontos para "Registrar série" num toque (`RNF-USAB-010`). Depois do registro, o **RestTimer** (sálvia escura: pausa, não urgência) sobe acima da ActionDock com −15 s e +15 s, e o botão principal vira "Pular descanso". A permissão de notificação é explicada numa folha antes do pedido do sistema, só na primeira sessão (`SAU-P-20`). Quando o responsável conduz o treino do dependente, uma faixa `info` fixa diz "Treino do Theo · registrado por você". Fora do app, nos apps mobile, a Live Activity (iOS) e a notificação fixa (Android) mostram o exercício, a série e o descanso, com "Pular descanso" e "+15 s" (`segundoPlano`, ADR-0039); no web o aviso fica dentro da aba. O "Treino livre" começa vazio, com "Adicionar exercício" como ação principal (`livre`).

Visão do módulo, rastreabilidade e decisões aplicadas: [`saude-e-exercicios.md`](../../../saude-e-exercicios.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (os de treinos ainda estão em `1-rascunho`).
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As perguntas que a tela desenha foram decididas na revisão r01 do módulo 03 (2026-12-09); o selo "Decidido" da barra do protótipo cita cada uma.
