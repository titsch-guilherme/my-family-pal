---
id: TELA-SAU-RESUMOTREINO
status: aprovado
modulo: saude-e-exercicios
componentes: [Button, IconButton, StepProgress, Banner, Card, Field, Checkbox, TopBar, NavigationRail, ActionDock, Sheet, Snackbar, StatGroup, MuscleMap]
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-10
---

# Resumo do treino concluído

Protótipo: [`ResumoTreino.dc.html`](ResumoTreino.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). **Aprovado** (2026-12-10). Ajustado na rodada r09 do módulo 03 (2026-12-12): data "terça, 8 de dezembro"; números que fecham com Puxar 1 (21 séries, 6.748 kg; `incompleto` "Concluir com 18 de 21 séries?" com 18 séries e 5.938 kg); troca do dia por "Remada baixa no cabo" com "Troca só de hoje: no treino é “Remada curvada com barra”"; mapa muscular pelos exercícios feitos (com tríceps; vazio sem séries); `semRede` depois de salvar, com "Não sincronizada" (DIV-013) e "Pronto"; estado novo `livre` com "Salvar como treino novo" (RN-SAU-EXECUCAO-006); aguarda reaprovação nessa rodada. Ajustado na rodada r11 do módulo 03 (2026-12-12, DIV-037 em diante): data do cabeçalho com o dia da semana por extenso do formatador do idioma ("terça-feira, 8 de dezembro"); `semRecorde` sem a lista de exercícios (não há séries feitas); `incompleto` lista só os exercícios com série feita (6, sem o Tríceps corda), como o mapa muscular (RN-SAU-EXECUCAO-008); `livre` com "Salvar como treino novo" marcado e o campo "Nome do treino" ("Treino livre"); caixas com o ícone de check; gaveta (`large`) com as seções Treinos · Objetivos · Medidas abaixo de Saúde (RF-APP-NAV-007); véu das folhas sobre a TopBar (Sheet); aguarda reaprovação nessa rodada. Ajustado na rodada r12 do módulo 03 (2026-12-12, DIV-066 em diante): a lista segue a ordem do treino (Barra fixa, Remada baixa no cabo, Remada unilateral com halter, Pullover com halter, "Ver os outros 3 exercícios"; em `incompleto`, "6 exercícios" e "Ver os outros 2"); as tabelas de séries têm colunas fixas (Série 44 px, como o SetRow; 1RM 112 px); aguarda reaprovação nessa rodada. **Proposto na rodada da etapa B (2026-12-16, DEC-560), a reaprovar:** o resumo é a última página da execução, com a mesma barra de passos; com séries por fazer, o título é "Resumo do treino" e a confirmação aparece ao salvar; tocar numa série corrige os valores ali mesmo; o selo de recorde fica abaixo do valor, sem sobrepor o 1RM. Corrigido em 2026-12-23 a pedido do responsável (DIV-521, DIV-522): em `semRecorde`, a barra de passos fica com os sete exercícios pendentes; em `semRede`, as séries são texto, sem sublinhado e sem altura de toque, porque o treino já foi salvo. **Proposto em 2026-12-24 (PQ-1532), a reaprovar:** os quatro estados `jaSalvo…`, o resumo que "Abrir resumo" mostra depois de concluir pelo assistente.

| | |
|---|---|
| Estados (`?state=`) | `resumo`, `incompleto`, `descartar`, `salvo`, `semRede`, `semRecorde`, `livre`, `porFazer`, `corrigir`, `jaSalvo`, `jaSalvoMarcado`, `jaSalvoAtualizado`, `jaSalvoLivre` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): uma coluna no celular; a partir de `expanded`, mapa muscular e lista de exercícios lado a lado; quatro números em linha a partir do foldable |
| Requisitos | RF-SAU-EXECUCAO-007, -008, -009, -017; RF-SAU-EXERCICIO-006; RF-SAU-TREINO-007; RF-SAU-EXECUCAO-013 (volume na unidade do usuário); RF-APP-NAV-007 (seções na gaveta) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [StatGroup](../../../../design-system/componentes/3-aprovado/StatGroup/README.md), [MuscleMap](../../../../design-system/componentes/3-aprovado/MuscleMap/README.md) |

Título em Fraunces ("Treino concluído") e uma frase curta e calorosa. Quatro números (StatGroup): duração, volume, séries e **recordes** em rosé (acento de conquista, nunca botão). O MuscleMap é desenho próprio, em formas simples, com principal em porcelana forte e auxiliar em tom claro, e legenda em texto. Cada exercício lista as séries com o 1RM estimado ("—" quando a série passa de 12 repetições, `RN-SAU-EXERCICIO-006`) e o selo "Recorde"; exercícios trocados na hora dizem o que estava no treino. Antes de salvar: nota opcional e as duas opções desmarcadas "Atualizar o treino com essas mudanças" e "Usar as cargas de hoje como alvo" (`RN-SAU-EXECUCAO-006`). Aberto pelo assistente, com o treino já salvo, o resumo é só para leitura: sem barra de passos, nota, "Salvar treino" nem "Descartar"; as opções ficam no cartão "Levar para o treino", com "Atualizar treino" no rodapé, ligado só com uma opção marcada (`RN-SAU-EXECUCAO-018`). Descartar é um IconButton com confirmação; sem nenhuma série, "Salvar treino" fica desativado.

Visão do módulo, rastreabilidade e decisões aplicadas: [`saude-e-exercicios.md`](../../../saude-e-exercicios.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (os de treinos ainda estão em `1-rascunho`).
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As perguntas que a tela desenha foram decididas na revisão r01 do módulo 03 (2026-12-09); o selo "Decidido" da barra do protótipo cita cada uma.
