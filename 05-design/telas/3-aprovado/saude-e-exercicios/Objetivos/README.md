---
id: TELA-SAU-OBJETIVOS
status: aprovado
modulo: saude-e-exercicios
componentes: [Button, IconButton, Banner, Badge, Avatar, Chip, Field, Checkbox, ListItem, EmptyState, ProgressBar, SegmentedControl, TopBar, TabBar, NavigationRail, ActionDock, Sheet, Snackbar]
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-18
aprovado_em: 2026-12-10
---

# Objetivos

Protótipo: [`Objetivos.dc.html`](Objetivos.dc.html) (abrir por um servidor local, ver [como abrir](../../../saude-e-exercicios.md#como-abrir)). **Aprovado** (2026-12-10). Ajustado na rodada r09 do módulo 03 (2026-12-12): tipo "Outro" no lugar de "Desempenho" (RF-SAU-OBJETIVO-002); objetivo de cintura "Reduzir a cintura para 86 cm", recém-criado (partida 90,5 cm, 0% concluído, faltam 4,5 cm, "Os 2 registros anteriores"); diálogo de alvo atingido "Você atingiu o objetivo" (RF-SAU-OBJETIVO-005); datas até 8 dez; botão Fechar na folha de ações; aguarda reaprovação nessa rodada. Ajustado na rodada r11 do módulo 03 (2026-12-12, DIV-037 em diante): as metas de natação e "Supino com 80 kg" dizem "Desempenho" (DEC-037); no cartão, título e meta ocupam o espaço que sobra e podem quebrar linha, e o selo ("Alvo atingido", "Arquivado") nunca encolhe; caixas marcadas com o ícone de check; gaveta (`large`) com as seções Treinos · Objetivos · Medidas abaixo de Saúde (RF-APP-NAV-007); véu das folhas sobre a TopBar (Sheet); aguarda reaprovação nessa rodada. Ajustado na rodada r12 do módulo 03 (2026-12-12, DIV-066 em diante): prazos com o campo do DatePicker ("28 fev 2027", "31 mar 2027"); a grade de cartões fica em duas colunas também no `large` (a coluna de conteúdo é de 720 px; com três, os cartões tinham 232 px e quebravam título e meta); ícones de `acoes` na caixa de 44 px do ListItem; aguarda reaprovação nessa rodada. Aprovado em 2026-12-17 (DEC-643): estados novos `outroAdulto` (a Marina vê os objetivos do Guilherme, com o nome dele na linha de cima e "Você" no chip dela, RF-SAU-OBJETIVO-001 C03) e `dependenteProprio` (o Theo, com conta vinculada, vê só o próprio perfil, sem chips de outros membros nem a faixa do responsável, e "Novo objetivo" vai direto à escolha do tipo, RF-SAU-OBJETIVO-007 C03); nenhum outro estado muda.

| | |
|---|---|
| Estados (`?state=`) | `lista`, `vazio`, `criarTipo`, `criarMedida`, `criarValores`, `criado`, `alvoAtingido`, `acoes`, `editar`, `concluidos`, `arquivados`, `excluir`, `excluirSimples`, `dependente`, `avisoDependente`, `outroAdulto`, `dependenteProprio` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): cartões de objetivo em uma coluna no celular, duas a partir do foldable e três no web; NavigationRail a partir de `medium`; a criação em passos mantém a largura de leitura |
| Requisitos | RF-SAU-OBJETIVO-001, -002, -004, -005, -006, -007; RF-SAU-PROGRESSO-009 (peso na unidade do usuário); RF-APP-NAV-007 (seções na gaveta) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md) |

A área de saúde ganha um seletor de seção (SegmentedControl "Treinos · Objetivos · Medidas") abaixo dos chips de membro. Cada objetivo mostra a medida, o valor de partida, o atual e o alvo, com a ProgressBar na cor do módulo saúde e o prazo opcional. Criar é um fluxo em três passos (tipo: corpo ou desempenho; medida do [catálogo de medidas](../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-medidas/README.md) ou desempenho livre, como "nadar 1500 m em 30 min"; valores e prazo). Ao atingir o alvo, a faixa de sucesso oferece concluir ou manter (`SAU-P-10`); concluídos e arquivados ficam em listas próprias. Excluir apaga os registros do objetivo: a confirmação diz quantos são e oferece "Arquivar" como alternativa; é reforçada (caixa de confirmação) quando há registros além do de partida, e simples quando só há o de partida (`SAU-P-12`). No dependente, antes do primeiro objetivo, um aviso diz que o app não substitui a orientação de um profissional de saúde; não há restrição de tipo de objetivo, o responsável decide (`SAU-P-11`).

Visão do módulo, rastreabilidade e decisões aplicadas: [`saude-e-exercicios.md`](../../../saude-e-exercicios.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As perguntas que a tela desenha já foram decididas (`SAU-P-06`, `SAU-P-10`, `SAU-P-11`, `SAU-P-12`); o selo "Decidido" da barra do protótipo cita cada uma.
