---
id: ESP-RF-SAU-OBJETIVO-007-app-ios
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-OBJETIVO-007
componente: app-ios
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [app-ios]
base: 81991d951d0098b0
atualizado: 2026-12-30
---

# RF-SAU-OBJETIVO-007 · app-ios — Gerenciar os objetivos de um dependente

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-OBJETIVO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario/README.md#rf-sau-objetivo-007--gerenciar-os-objetivos-de-um-dependente) · capacidade `objetivos` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como responsável, quero criar, editar e excluir os objetivos do dependente, para gerenciá-lo com total autonomia.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r41 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Objetivos, Progresso |
| Componentes do design system em `3-aprovado` | ✅ | 22 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-11, SAU-P-41 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeatureGoals` em `codigo/apps/app-ios/Packages/Features/Goals/` (já existe na fundação).
- **Camadas:** `Sources/MFPFeatureGoals/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateGoal` | envia (`POST`, com `Idempotency-Key` por tentativa) | [CreateGoal.v1.json](../../../../codigo/contratos/health/commands/CreateGoal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-ListGoals` | consulta (`GET`); respeita a consistência eventual | [ListGoals.v1.json](../../../../codigo/contratos/health/queries/ListGoals.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `MFPContracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Objetivos](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Objetivos/README.md) | `lista`, `vazio`, `criarTipo`, `criarMedida`, `criarValores`, `criado`, `alvoAtingido`, `acoes`, `editar`, `concluidos`, `arquivados`, `excluir`, `excluirSimples`, `dependente`, `avisoDependente`, `outroAdulto`, `dependenteProprio`, `treinoEmAndamento`, `treinoDescanso`, `treinoPausado`, `treinoDoTheo` | compact, medium, expanded, large | [Objetivos.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Objetivos/Objetivos.dc.html) | 3-aprovado |
| [Progresso](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Progresso/README.md) | `medidas`, `objetivo`, `foco`, `tabela`, `umRegistro`, `registrar`, `registrado`, `erro`, `registro`, `partida`, `excluir`, `semObjetivo`, `dependente`, `dependenteConta`, `acoesDependente` | compact, medium, expanded, large | [Progresso.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Progresso/Progresso.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Objetivos | compact | TabBar (inferior) (4 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| Objetivos | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Objetivos | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Objetivos | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Progresso | compact | sem navegação (1 estado(s) diferem) | 1 | 2 colunas | botão de largura total | o próprio |
| Progresso | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Progresso | expanded | NavigationRail (3 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |
| Progresso | large | rail expandido (gaveta) (3 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-ios.md](../../../00-design-system/ActionDock/app-ios.md) | 3-aprovado |
| Avatar | [Avatar/app-ios.md](../../../00-design-system/Avatar/app-ios.md) | 3-aprovado |
| Badge | [Badge/app-ios.md](../../../00-design-system/Badge/app-ios.md) | 3-aprovado |
| Banner | [Banner/app-ios.md](../../../00-design-system/Banner/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| Card | [Card/app-ios.md](../../../00-design-system/Card/app-ios.md) | 3-aprovado |
| Checkbox | [Checkbox/app-ios.md](../../../00-design-system/Checkbox/app-ios.md) | 3-aprovado |
| Chip | [Chip/app-ios.md](../../../00-design-system/Chip/app-ios.md) | 3-aprovado |
| EmptyState | [EmptyState/app-ios.md](../../../00-design-system/EmptyState/app-ios.md) | 3-aprovado |
| Field | [Field/app-ios.md](../../../00-design-system/Field/app-ios.md) | 3-aprovado |
| IconButton | [IconButton/app-ios.md](../../../00-design-system/IconButton/app-ios.md) | 3-aprovado |
| ListItem | [ListItem/app-ios.md](../../../00-design-system/ListItem/app-ios.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-ios.md](../../../00-design-system/NavigationRail/app-ios.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-ios.md](../../../00-design-system/ProgressBar/app-ios.md) | 3-aprovado |
| ProgressChart | [ProgressChart/app-ios.md](../../../00-design-system/ProgressChart/app-ios.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-ios.md](../../../00-design-system/SegmentedControl/app-ios.md) | 3-aprovado |
| SessionBar | [SessionBar/app-ios.md](../../../00-design-system/SessionBar/app-ios.md) | 3-aprovado |
| Sheet | [Sheet/app-ios.md](../../../00-design-system/Sheet/app-ios.md) | 3-aprovado |
| Snackbar | [Snackbar/app-ios.md](../../../00-design-system/Snackbar/app-ios.md) | 3-aprovado |
| StatGroup | [StatGroup/app-ios.md](../../../00-design-system/StatGroup/app-ios.md) | 3-aprovado |
| TabBar | [TabBar/app-ios.md](../../../00-design-system/TabBar/app-ios.md) | 3-aprovado |
| TopBar | [TopBar/app-ios.md](../../../00-design-system/TopBar/app-ios.md) | 3-aprovado |

**Mapa da tela para SwiftUI** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; pt = px do protótipo):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Objetivos | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Objetivos | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-3` | `MfpAvatar` | ✓ |
| Objetivos | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| Objetivos | `mfp-banner` | `info` | `MfpBanner` | ✓ |
| Objetivos | `mfp-button` | `danger`, `lg`, `primary`, `sm`, `text` | `MfpButton` | ✓ |
| Objetivos | `mfp-checkbox` | `card` | `MfpCheckbox` | ✓ |
| Objetivos | `mfp-chip` | — | `MfpChip` | ✓ |
| Objetivos | `mfp-date-field` | — | `MfpDateField` | ✓ |
| Objetivos | `mfp-dialog` | — | `MfpDialog (fullScreenCover transparente, DEC-001)` | ✓ |
| Objetivos | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| Objetivos | `mfp-field` | `leading`, `unit` | `MfpField` | ✓ |
| Objetivos | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Objetivos | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| Objetivos | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| Objetivos | `mfp-progress` | `saude` | `MfpProgressBar` | ✓ |
| Objetivos | `mfp-progress-label` | — | `MfpProgressLabel` | falta |
| Objetivos | `mfp-segmented` | — | `MfpSegmented` | falta |
| Objetivos | `mfp-session-bar` | `paused`, `rest` | `MfpSessionBar` | ✓ |
| Objetivos | `mfp-sheet` | `contained` | `MfpSheet` | falta |
| Objetivos | `mfp-snackbar` | — | `MfpSnackbar` | falta |
| Objetivos | `mfp-tab-bar` | — | `MfpTabBar (DEC-001)` | ✓ |
| Objetivos | `mfp-top-bar` | `large` | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |
| Progresso | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Progresso | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-3` | `MfpAvatar` | ✓ |
| Progresso | `mfp-banner` | `info` | `MfpBanner` | ✓ |
| Progresso | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `sm`, `text` | `MfpButton` | ✓ |
| Progresso | `mfp-card` | — | `MfpCard` | ✓ |
| Progresso | `mfp-chip` | — | `MfpChip` | ✓ |
| Progresso | `mfp-date-field` | — | `MfpDateField` | ✓ |
| Progresso | `mfp-dialog` | — | `MfpDialog (fullScreenCover transparente, DEC-001)` | ✓ |
| Progresso | `mfp-field` | `error`, `unit` | `MfpField` | ✓ |
| Progresso | `mfp-field-row` | — | `MfpFieldRow` | falta |
| Progresso | `mfp-icon-button` | `lg`, `outline` | `MfpIconButton` | ✓ |
| Progresso | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| Progresso | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| Progresso | `mfp-progress` | `lg`, `saude` | `MfpProgressBar` | ✓ |
| Progresso | `mfp-progress-chart` | — | `MfpProgressChart` | ✓ |
| Progresso | `mfp-progress-label` | — | `MfpProgressLabel` | falta |
| Progresso | `mfp-segmented` | — | `MfpSegmented` | falta |
| Progresso | `mfp-sheet` | `contained` | `MfpSheet` | falta |
| Progresso | `mfp-snackbar` | — | `MfpSnackbar` | falta |
| Progresso | `mfp-stat` | — | `MfpStat` | falta |
| Progresso | `mfp-stat-group` | — | `MfpStatGroup` | ✓ |
| Progresso | `mfp-tab-bar` | — | `MfpTabBar (DEC-001)` | ✓ |
| Progresso | `mfp-top-bar` | `large` | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- Objetivos: `.sx-members`: gap 8px · padding 2px 0 4px
- Objetivos: `.sx-section`: width 100%
- Objetivos: `.sx-grid`: gap 12px
- Objetivos: `.sx-goal`: gap 10px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Objetivos: `.sx-goal__top`: gap 8px
- Objetivos: `.sx-goal__top > div`: min-width 0
- Objetivos: `.sx-goal__title`: margin 0 · font 700 16px/1.3 "DM Sans"
- Objetivos: `.sx-goal__meta`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- Objetivos: `.sx-goal__now`: font 600 22px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Objetivos: `.sx-goal__now small`: font 500 13px/1 "DM Sans"
- Objetivos: `.sx-split`: gap 16px
- Objetivos: `.sx-col`: gap 16px · min-width 0
- Objetivos: `.sx-opt`: gap 10px
- Objetivos: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- Objetivos: `.sx-dock`: gap 10px · width 100%
- Objetivos: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- Objetivos: `.sx-howto`: margin 4px 0 0 · font 400 13px/1.4 "DM Sans"
- Objetivos: `.sx-fields`: gap 16px
- Objetivos: `.sx-result`: padding 20px · border-radius 20px
- Objetivos: `.sx-result p`: margin 0
- Objetivos: `.sx-result__value`: font 600 40px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Progresso: `.sx-members`: gap 8px · padding 2px 0 4px
- Progresso: `.sx-section`: width 100%
- Progresso: `.sx-grid`: gap 12px
- Progresso: `.sx-goal`: gap 10px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Progresso: `.sx-goal__top`: gap 8px
- Progresso: `.sx-goal__title`: margin 0 · font 700 16px/1.3 "DM Sans"
- Progresso: `.sx-goal__meta`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- Progresso: `.sx-goal__now`: font 600 22px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Progresso: `.sx-goal__now small`: font 500 13px/1 "DM Sans"
- Progresso: `.sx-split`: gap 16px
- Progresso: `.sx-col`: gap 16px · min-width 0
- Progresso: `.sx-opt`: gap 10px
- Progresso: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- Progresso: `.sx-dock`: gap 10px · width 100%
- Progresso: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- Progresso: `.sx-howto`: margin 4px 0 0 · font 400 13px/1.4 "DM Sans"
- Progresso: `.sx-fields`: gap 16px
- Progresso: `.sx-result`: padding 20px · border-radius 20px
- Progresso: `.sx-result p`: margin 0
- Progresso: `.sx-result__value`: font 600 40px/1.1 "Fraunces", Georgia, "Times New Roman", serif

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `objetivos-dependente` | Objetivos `dependente` | compact | — |
| `objetivos-aviso-dependente` | Objetivos `avisoDependente` | compact | — |
| `objetivos-dependente-proprio` | Objetivos `dependenteProprio` | compact | — |
| `progresso-acoes-dependente` | Progresso `acoesDependente` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-001** (2026-12-11): No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo transparente, não como `alert`)
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-025** (2026-12-12): Módulo 03, textos e estados: (a) o termo é "exercício da família": RF-SAU-EXERCICIO-001 e -004 trocam "personalizado" e a BibliotecaExercicios ganha "Duplicar como exercício da família" no menu do exercício do catálogo (muda RF, com reaprovação e `validacao.py impacto` se houver registro); (b) TreinosPlano ganha o e…
- **DEC-037** (2026-12-12): Módulo 03, textos da r09: (a) o tipo de objetivo de nome e unidade livres chama-se "Desempenho" (RF-SAU-OBJETIVO-002 muda; protótipo Objetivos e `goals.typePerformance` voltam a "Desempenho"); (b) o diálogo de alvo atingido diz "Você chegou a {alvo}!" (RF-SAU-OBJETIVO-005 e RN de mensagens mudam; título `goals.reach…
- **DEC-048** (2026-12-12): NavigationRail ganha linhas de seção (Saúde: Treinos, Objetivos, Medidas) no tamanho large, conforme RF-APP-NAV-007
- **DEC-052** (2026-12-12): Rodada r12 do módulo 03 aprovada (6 telas e catálogo de textos; DIV-066..076): datas no formato do DatePicker ("Hoje · 8 dez 2026"), Objetivos em 2 colunas a partir de medium (inclusive large), espaço da dica de AvaliacaoCorporal corrigido no iOS, e aprovações propagadas.
- **DEC-067** (2026-12-13): (DEC-062 a DEC-066 estão em outras branches.) Fechamento visual do módulo 03. (1) Exceção de aderência para 6 capturas iOS de Goals abaixo de 95% ou com divergência localizada. **avaliacao-corporal-protocolo** (expanded e large claro, 94,3 e 94,9): a DM Sans fica cerca de 1 pt mais baixa no iOS e cada cartão cresce…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-375** (2026-12-14): **Android: o seletor de seção de Saúde fica na tela ao carregar e no erro.** Em Objetivos e Medidas o seletor sumia enquanto os dados carregavam e quando a leitura falhava, e a pessoa ficava sem como trocar de seção (visto contra dev, com as leituras recusadas pela cota do Lambda)
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-531** (2026-12-14): (Faixa DEC-530 a DEC-539 do lote 1 de melhorias.) **Android: o item salvo aparece na volta (RN-APP-DADOS-008, FL-APP-DADOS-03) como no web do PR 228.** (1) Objetivos: o `HealthUseCases` vira um só no app (`@Singleton`) e guarda o objetivo criado (`GoalRules.fromCreation`); cada leitura (`snapshot()`) o acrescenta en…
- **DEC-532** (2026-12-14): **iOS: o item salvo aparece na volta (RN-APP-DADOS-008, FL-APP-DADOS-03) como no Android (DEC-531), guardado por conta.** (1) Objetivos: o `GoalsSession` (um só no app) guarda o objetivo criado (`GoalRules.fromCreation`) com o `memberId` de quem criou; `withSaved` o acrescenta à leitura enquanto ela não o traz, por…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-643** (2026-12-17): **Dois desenhos de Objetivos aprovados.** `Objetivos` ganha `outroAdulto`: a Marina vê os objetivos do Guilherme, com "Saúde · Guilherme" na linha de cima e "Você" no chip dela (RF-SAU-OBJETIVO-001 C03). Ganha também `dependenteProprio`: o Theo, com conta vinculada, vê só o próprio perfil, sem chips de outros membro…
- **DEC-810** (2026-12-19): **Tela de treinos: a rodada r31 do 03 vale para o pacote de implementação.** Os protótipos `TreinosPlano`, `BibliotecaExercicios` e `Objetivos` mudaram depois do carimbo do pacote do 03 para os itens da tela de treinos (novo treino, registrar treino feito, tirar do plano, ações e lista de planos, sem plano, filtros…
- **DEC-1374** (2026-12-24): **Textos do onboarding que a rodada não tinha em en-US:** "Get to know the app" (Conheça o app), "Tour progress" (Progresso da apresentação), "What changed here" (O que mudou por aqui) e "New in {module}" também quando há várias novidades. O nome do módulo é o da navegação, então Alimentação é "Food" em en-US
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-2047** (2026-12-26): **O PR 812 entra sem o resultado da suíte `app-ios/e2e` e sem a captura iOS `meta-nutricional-dia-a-dia` no portão.** A correção do achado 1 da revisão muda o `UnbalancedSplit` em `MemberSettingsViews.swift`, e por isso o portão passa a contar RF-ALI-MACRO-009 como tocado e a cobrar a capacidade 02/macros-por-membro…
- **DEC-2049** (2026-12-26): **A exceção da DEC-2040 vale também para o PR 805.** O PR entra com 6 pendências do `RF-SAU-TREINO-001` no iOS: registro a revalidar, casos C01 a C03 sem teste mockado, e a aderência abaixo de 95% em `ios-treinos-plano-plano-semanal-expanded-nativo.png` e `ios-treinos-plano-plano-semanal-large-nativo.png`. As três c…
- **DEC-2240** (2026-12-26): **O PR do iPhone que junta e substitui os PRs 805 e 806 pode entrar sem os casos C05 a C08 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Dona: a thread do login por senha nos apps, que os entrega no terceiro PR do iPhone, logo d…
- **DEC-2295** (2026-12-27): **A escolha "De quem são os dados" some em Objetivos e Progresso quando só há uma pessoa (rodada r41 do 03),** como em Treinos e no Diário. Descartado: manter a fileira com o próprio dependente
- **DEC-2380** (2026-12-27): (Faixa DEC-2380 a DEC-2389 do tempo das jornadas.) **A evidência de uma jornada em aparelho vence só pela área que ela cobre.** Troca o item 1 e a conferência manual do item 4 da `DEC-2252`; os itens 2 e 3 continuam. (1) Ela vence quando, no PR ou na `main`, depois da rodada, muda o fluxo dela, um subflow ou script…
- **DEC-2433** (2026-12-28): **O PR 916 pode entrar sem os casos C05 a C07 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Motivo: o PR entrega o C08 (Google recusado ou de outra conta), e o login por senha ainda não existe no iPhone. Dona: a thread "Levar o…
- **DEC-2435** (2026-12-28): **As oito jornadas da Saúde no iPhone valem com o app Dev do lote `83621a4a`, embora o Início do iPhone tenha entrado nele sem PR.** É exceção à `DEC-2382`, que pede PRs aprovados na fila. Condições: (1) o commit de lote descreve o que rodou: `git diff` vazio contra `83621a4a` em `codigo/apps/app-ios` e contra o com…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-OBJETIVO-009` | Em objetivos de dependentes, a primeira criação e a edição exibem o aviso de que o app não substitui orientação de profissional de saúde. Sem outras restrições técnicas. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-003](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-AGENTE-SEG-009](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Responsável cria o objetivo | provável N/A | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo007Tests.swift` |
| C02 Aviso de saúde | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo007Tests.swift` |
| C03 Dependente com conta vinculada | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo007Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-OBJETIVO-007] <título do cenário>`, para `grep -r RF-SAU-OBJETIVO-007 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-OBJETIVO-007.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/objetivos/RF-SAU-OBJETIVO-007.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-OBJETIVO-007 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-OBJETIVO-007` | `79de23e507412df6` |
| Cenário | `Aviso de saúde` | `de5037081454e361` |
| Cenário | `Dependente com conta vinculada` | `d7fed07d548e6233` |
| Cenário | `Responsável cria o objetivo` | `4716d9b8ab771637` |
| RN | `RN-SAU-OBJETIVO-009` | `bd7656dcffddc37a` |
| Contrato | `codigo/contratos/health/commands/CreateGoal.v1.json` | `a226d4a321925ed8` |
| Contrato | `codigo/contratos/health/queries/ListGoals.v1.json` | `7c6b4a384870e2a9` |
| Tela | `saude-e-exercicios/Objetivos` | `20b03e47f0d6a97d` |
| Tela | `saude-e-exercicios/Progresso` | `9c383552f704c384` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `ProgressChart` | `ef28c8f9dbbe13b6` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `SessionBar` | `ec1771b240ca363b` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `StatGroup` | `cc5cce7564c42049` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Componente `Card` (novo); Componente `NavigationRail` (1ef68b25→4feab192); Componente `ProgressChart` (novo); Componente `Sheet` (893ee580→d93df143); Componente `StatGroup` (novo); Contrato `codigo/contratos/health/commands/CreateGoal.v1.json` (2baf8785→a226d4a3); Contrato `codigo/contratos/health/queries/ListGoals.v1.json` (1074371f→b97dc54f); Tela `saude-e-exercicios/Objetivos` (60836eb1→6727f760); Tela `saude-e-exercicios/Progresso` (novo) |
| 2026-12-12 | base alterada | Tela `saude-e-exercicios/Objetivos` (6727f760→2e5e69d4); Tela `saude-e-exercicios/Progresso` (ff7c3913→6f0f86d0) |
| 2026-12-13 | status a fazer → implementada |  |
| 2026-12-16 | base alterada; status implementada → a atualizar | Componente `ActionDock` (8b6041c4→d67f7589); Componente `Sheet` (d93df143→3bc0c698) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-19 | base alterada | Componente `Card` (b0220584→45548f54); Tela `saude-e-exercicios/Objetivos` (2e5e69d4→3e59e6f3); Tela `saude-e-exercicios/Progresso` (6f0f86d0→9f43ec4e) |
| 2026-12-19 | base alterada | Componente `Chip` (e8dd6477→7b4bc821); Componente `SessionBar` (novo); Tela `saude-e-exercicios/Objetivos` (3e59e6f3→ef6feba9) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/ListGoals.v1.json` (b97dc54f→7c6b4a38) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f) |
| 2026-12-23 | base alterada | Tela `saude-e-exercicios/Objetivos` (ef6feba9→d41b5bf0) |
| 2026-12-24 | base alterada | Tela `saude-e-exercicios/Objetivos` (ef6feba9→d41b5bf0) |
| 2026-12-30 | base alterada | Cenário `Dependente com conta vinculada` (b56e4384→d7fed07d); RF `RF-SAU-OBJETIVO-007` (8036f161→79de23e5); Tela `saude-e-exercicios/Objetivos` (d41b5bf0→20b03e47); Tela `saude-e-exercicios/Progresso` (9f43ec4e→9c383552) |
| 2026-12-30 | status a atualizar → implementada |  |
