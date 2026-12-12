---
id: TELA-SAU-TREINOSPLANO
status: aprovado
modulo: saude-e-exercicios
componentes: [Button, IconButton, Chip, Avatar, Badge, Banner, ListItem, EmptyState, TopBar, TabBar, NavigationRail, ActionDock, SegmentedControl, Sheet, Field, Checkbox, Snackbar, SetRow]
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-10
---

# Treinos: plano e dias

Protótipo: [`TreinosPlano.dc.html`](TreinosPlano.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). **Aprovado** (2026-12-10). Ajustado na rodada r07 do módulo 03 (2026-12-12, DEC-025): estado vazio "Nenhum treino ainda" com "Novo treino" e "Treino livre", resumo "Ciclo de 8 dias · 6 treinos, 2 folgas", "Folga sugerida", "Aplicar às séries seguintes", "Desfazer superset" e o estado `sessaoAberta`; reaprovado em 2026-12-12 (r07 e r08). Ajustado na rodada r09 do módulo 03 (2026-12-12): o próximo treino é o Dia 2, Puxar 1 (RF-SAU-EXECUCAO-001), com as datas da última vez de cada dia até ontem; o Theo tem os próprios dias ("Corpo todo A", "Corpo todo B", folga) e o próprio detalhe; folha de séries com as cargas do alvo (3 × 12 · 150 kg); trocas com exercícios do catálogo ("Agachamento goblet", "Avanço com halteres"); "Abdominal supra"; textos do catálogo "Mesa flexora saiu do Dia 3." e "Adulto · substitui o plano ativo, que fica guardado"; botão Fechar nas folhas; `sessaoAberta` sobre o detalhe do Pernas 1; estados novos `acoesTreino`, `editarTreino`, `excluirTreino` (RF-SAU-TREINO-002 a -005), `planoSemanal` (Marina, por dia da semana com horário, RF-SAU-TREINO-006), `criarPlano` e `copiarDe` (a partir do estado vazio); aguarda reaprovação nessa rodada.

| | |
|---|---|
| Estados (`?state=`) | `visaoGeral`, `dia`, `acoes`, `series`, `trocar`, `removido`, `copiar`, `copiado`, `emAndamento`, `sessaoAberta`, `dependente`, `vazio`, `acoesTreino`, `editarTreino`, `excluirTreino`, `planoSemanal`, `criarPlano`, `copiarDe` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): `compact` com Segmented Control entre Visão geral e Dia; a partir de `expanded` (840), lista de dias e detalhe do dia lado a lado; NavigationRail a partir do foldable |
| Requisitos | RF-SAU-TREINO-001 a -006, -008, -010 a -016; RF-SAU-EXECUCAO-001 (iniciar, treino livre, sessão já aberta), -009 (faixa de treino em andamento) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [SetRow](../../../../design-system/componentes/3-aprovado/SetRow/README.md) |

No topo, o seletor de seção "Treinos · Objetivos · Medidas" (SegmentedControl), o mesmo das telas [Objetivos](../Objetivos/README.md) e [Progresso](../Progresso/README.md); com o Theo selecionado, as outras seções abrem já no Theo. Abaixo dele, o seletor de membro (Chips com avatar: Você, Marina, Theo), porque adultos veem e montam os treinos uns dos outros e o responsável monta os do dependente (PQ-028, `RN-SAU-TREINO-002`). O plano fica num cartão em `module-saude-bg`; o **próximo treino** tem contorno de ação e o Badge "Próximo" (sálvia). Supersets aparecem ligados por uma régua lateral em `module-saude-fg` com o rótulo "Superset · descanso no fim", que mostra a soma dos descansos do grupo (revisão r01). O plano mostrado é **por estrutura**: ciclo de 8 dias com duas folgas, em cartões tracejados ("Folga · descanso sugerido"); "Adicionar treino" e "Adicionar folga" ficam no fim da lista. Arrastar tem alternativa por menu ("Mover para cima/baixo", `RN-SAU-TREINO-012`). Remover exercício não pede confirmação: Snackbar com "Desfazer". Copiar plano é um diálogo que diz que a cópia é independente e que, para dependente, as cargas vão em branco.

Visão do módulo, rastreabilidade e decisões aplicadas: [`saude-e-exercicios.md`](../../../saude-e-exercicios.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` .
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As perguntas que a tela desenha foram decididas na revisão r01 do módulo 03 (2026-12-09); o selo "Decidido" da barra do protótipo cita cada uma.
