---
id: ESP-RF-SAU-EXECUCAO-009-web-app
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-009
componente: web-app
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [web-app]
base: e9349f16a7173ca8
atualizado: 2026-12-31
---

# RF-SAU-EXECUCAO-009 · web-app — Retomar sessão interrompida

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-009](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-009--retomar-sessão-interrompida) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/web-app.md](../../_por-componente/web-app.md)

> Como membro, quero que a sessão continue de onde parei se o app fechar ou a rede cair, para não perder séries registradas.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-09-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | ExecucaoTreino, ResumoTreino |
| Componentes do design system em `3-aprovado` | ✅ | 20 componentes |
| Fluxos em `3-aprovado` | ✅ | 02-fazer-treino-guiado |
| Schemas dos contratos em `codigo/contratos` | ✅ | 5 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-24 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `@mfp/web-app-workouts` (remote) em `codigo/apps/web-app/modules/workouts/` (já existe na fundação).
- **Camadas:** `src/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-app](../../../../03-arquitetura/02-por-componente/web-app/README.md) · ficha [04-componentes/web-app](../../../../04-componentes/web-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-DiscardWorkoutSession` | envia (`POST`, com `Idempotency-Key` por tentativa) | [DiscardWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/DiscardWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-FinishWorkoutSession` | envia (`POST`, com `Idempotency-Key` por tentativa) | [FinishWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/FinishWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-UpdateWorkoutSessionDraft` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateWorkoutSessionDraft.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetActiveWorkoutSession` | consulta (`GET`); respeita a consistência eventual | [GetActiveWorkoutSession.v1.json](../../../../codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetExerciseHistory` | consulta (`GET`); respeita a consistência eventual | [GetExerciseHistory.v1.json](../../../../codigo/contratos/health/queries/GetExerciseHistory.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [ExecucaoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/README.md) | `serie`, `permissao`, `descanso`, `primeiraVez`, `descansoFim`, `pesoCorporal`, `superset`, `menu`, `historico`, `dependente`, `retomar`, `segundoPlano`, `livre`, `trocarNaHora`, `adicionarNaHora`, `trocarBusca`, `naoIniciado`, `pausado`, `descansoPausado`, `descansoAjustado`, `sugestaoCarga`, `ultimo`, `contagem`, `contagemPreparo`, `contagemCorrendo`, `contagemPausada`, `contagemFim`, `contagemLado`, `cronometro`, `cronometroCorrendo`, `cronometroAlvo`, `tempoSegundoPlano` | compact, medium, expanded, large | [ExecucaoTreino.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/ExecucaoTreino.dc.html) | 3-aprovado |
| [ResumoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ResumoTreino/README.md) | `resumo`, `incompleto`, `descartar`, `salvo`, `semRede`, `semRecorde`, `livre`, `porFazer`, `corrigir`, `jaSalvo`, `jaSalvoMarcado`, `jaSalvoAtualizado`, `jaSalvoLivre` | compact, medium, expanded, large | [ResumoTreino.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ResumoTreino/ResumoTreino.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| ExecucaoTreino | compact | sem navegação | 1 | 2 colunas | — | o próprio |
| ExecucaoTreino | medium | NavigationRail | 1 | 2 colunas | — | o próprio |
| ExecucaoTreino | expanded | NavigationRail (6 estado(s) diferem) | 2 (lado a lado) | 2 colunas | — | o próprio |
| ExecucaoTreino | large | rail expandido (gaveta) | 1 | 2 colunas | — | o próprio |
| ResumoTreino | compact | sem navegação | 1 | 2 colunas | botão de largura total | o próprio |
| ResumoTreino | medium | NavigationRail | 1 | 4 colunas | botão alinhado ao fim | o próprio |
| ResumoTreino | expanded | NavigationRail (2 estado(s) diferem) | 2 (lado a lado) | 4 colunas | botão alinhado ao fim | o próprio |
| ResumoTreino | large | rail expandido (gaveta) (2 estado(s) diferem) | 2 (lado a lado) | 4 colunas | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/web-app.md](../../../00-design-system/ActionDock/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Card | [Card/web-app.md](../../../00-design-system/Card/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| Chip | [Chip/web-app.md](../../../00-design-system/Chip/web-app.md) | 3-aprovado |
| EmptyState | [EmptyState/web-app.md](../../../00-design-system/EmptyState/web-app.md) | 3-aprovado |
| Field | [Field/web-app.md](../../../00-design-system/Field/web-app.md) | 3-aprovado |
| IconButton | [IconButton/web-app.md](../../../00-design-system/IconButton/web-app.md) | 3-aprovado |
| ListItem | [ListItem/web-app.md](../../../00-design-system/ListItem/web-app.md) | 3-aprovado |
| MuscleMap | [MuscleMap/web-app.md](../../../00-design-system/MuscleMap/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| RestTimer | [RestTimer/web-app.md](../../../00-design-system/RestTimer/web-app.md) | 3-aprovado |
| SetRow | [SetRow/web-app.md](../../../00-design-system/SetRow/web-app.md) | 3-aprovado |
| SetTimer | [SetTimer/web-app.md](../../../00-design-system/SetTimer/web-app.md) | 3-aprovado |
| Sheet | [Sheet/web-app.md](../../../00-design-system/Sheet/web-app.md) | 3-aprovado |
| Snackbar | [Snackbar/web-app.md](../../../00-design-system/Snackbar/web-app.md) | 3-aprovado |
| StatGroup | [StatGroup/web-app.md](../../../00-design-system/StatGroup/web-app.md) | 3-aprovado |
| StepProgress | [StepProgress/web-app.md](../../../00-design-system/StepProgress/web-app.md) | 3-aprovado |
| TopBar | [TopBar/web-app.md](../../../00-design-system/TopBar/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| ExecucaoTreino | `mfp-badge` | — | `Badge` | ✓ |
| ExecucaoTreino | `mfp-button` | `block`, `lg`, `outline`, `primary`, `secondary`, `text` | `Button` | ✓ |
| ExecucaoTreino | `mfp-chip` | — | `Chip` | ✓ |
| ExecucaoTreino | `mfp-dialog` | — | `Dialog` | ✓ |
| ExecucaoTreino | `mfp-empty-state` | — | `EmptyState` | ✓ |
| ExecucaoTreino | `mfp-field` | `leading` | `Field` | ✓ |
| ExecucaoTreino | `mfp-icon-button` | `lg`, `outline` | `IconButton` | ✓ |
| ExecucaoTreino | `mfp-list-item` | — | `ListItem` | ✓ |
| ExecucaoTreino | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| ExecucaoTreino | `mfp-rest-timer` | `done`, `paused` | `RestTimer` | ✓ |
| ExecucaoTreino | `mfp-set-row` | `current`, `done` | `SetRow` | ✓ |
| ExecucaoTreino | `mfp-set-table` | `reps` | `SetTable` | ✓ |
| ExecucaoTreino | `mfp-set-timer` | `paused`, `prep`, `target` | `SetTimer` | ✓ |
| ExecucaoTreino | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| ExecucaoTreino | `mfp-step-progress` | — | `StepProgress` | ✓ |
| ResumoTreino | `mfp-action-dock` | — | `ActionDock` | ✓ |
| ResumoTreino | `mfp-banner` | `warning` | `Banner` | ✓ |
| ResumoTreino | `mfp-button` | `danger`, `lg`, `primary`, `text` | `Button` | ✓ |
| ResumoTreino | `mfp-card` | — | `Card` | ✓ |
| ResumoTreino | `mfp-checkbox` | — | `Checkbox` | ✓ |
| ResumoTreino | `mfp-dialog` | — | `Dialog` | ✓ |
| ResumoTreino | `mfp-field` | — | `Field` | ✓ |
| ResumoTreino | `mfp-icon-button` | `lg`, `outline` | `IconButton` | ✓ |
| ResumoTreino | `mfp-muscle-legend` | — | `MuscleLegend` | ✓ |
| ResumoTreino | `mfp-muscle-map` | — | `MuscleMap` | ✓ |
| ResumoTreino | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| ResumoTreino | `mfp-set-row` | — | `SetRow` | ✓ |
| ResumoTreino | `mfp-snackbar` | — | `Snackbar` | ✓ |
| ResumoTreino | `mfp-stat` | `accent` | `Stat` | falta |
| ResumoTreino | `mfp-stat-group` | — | `StatGroup` | ✓ |
| ResumoTreino | `mfp-step-progress` | — | `StepProgress` | ✓ |
| ResumoTreino | `mfp-top-bar` | — | `TopBar` | ✓ |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- ExecucaoTreino: `.ex-top`: gap 8px · padding 8px 16px 0
- ExecucaoTreino: `.ex-top__title`: min-width 0 · margin 0 · font 600 14px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-top__title strong`: font-size 15px
- ExecucaoTreino: `.ex-clock`: gap 6px · min-height 44px · padding 0 12px · border-radius 999px · font 600 14px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-clock svg`: width 16px · height 16px
- ExecucaoTreino: `.ex-nav`: gap 4px
- ExecucaoTreino: `.ex-nav .mfp-step-progress__label`: margin 0
- ExecucaoTreino: `.ex-tip`: gap 10px · margin 8px 16px · padding 10px 12px · border-radius 12px · font 400 13px/1.4 "DM Sans"
- ExecucaoTreino: `.ex-tip strong`: font-size 14px
- ExecucaoTreino: `.ex-tip svg`: width 20px · height 20px
- ExecucaoTreino: `.ex-tip a`: min-height 44px · padding 0 8px
- ExecucaoTreino: `.ex-progress`: padding 4px 16px 0
- ExecucaoTreino: `.ex-head`: gap 14px · padding 8px 16px 0
- ExecucaoTreino: `.ex-art`: width 72px · height 72px · border-radius 16px
- ExecucaoTreino: `.ex-art svg`: width 40px · height 40px
- ExecucaoTreino: `.ex-name`: margin 0 · font 600 24px/1.15 "Fraunces", Georgia, "Times New Roman", serif
- ExecucaoTreino: `.ex-meta`: margin 4px 0 0 · font 400 13px/1.35 "DM Sans"
- ExecucaoTreino: `.ex-chips`: gap 8px · padding 12px 16px 4px
- ExecucaoTreino: `.ex-note`: margin 4px 16px 8px · padding 10px 12px · border-radius 12px · font 400 13px/1.4 "DM Sans"
- ExecucaoTreino: `.ex-ss`: margin 8px 16px 4px · padding 10px 12px · border-radius 0 12px 12px 0 · font 500 13px/1.4 "DM Sans"
- ExecucaoTreino: `.ex-for`: gap 8px · padding 8px 16px · font 700 13px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-dock`: gap 10px · padding 12px 16px 16px
- ExecucaoTreino: `.ex-chart`: gap 10px · height 120px · padding 8px 0
- ExecucaoTreino: `.ex-chart span`: border-radius 6px 6px 0 0
- ExecucaoTreino: `.ex-chart-x`: gap 10px · font 400 11px/1.2 "DM Sans"
- ExecucaoTreino: `.ex-dock .mfp-button` (min-width: 600px): min-width 280px
- ExecucaoTreino: `.ex-wrap` (min-width: 840px): gap 24px
- ExecucaoTreino: `.ex-side` (min-width: 840px): margin-top 16px
- ExecucaoTreino: `.ex-side`: padding 16px · border 1px solid var(--mfp-border-default) · border-radius 20px
- ExecucaoTreino: `.ex-side ol`: margin 8px 0 0 · padding 0 · gap 2px
- ExecucaoTreino: `.ex-side li`: gap 8px · padding 8px 10px · border-radius 12px · font 500 14px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-os`: gap 14px · padding 48px 16px 24px
- ExecucaoTreino: `.ex-os__clock`: margin 0 0 8px · font 600 56px/1 "DM Sans"
- ExecucaoTreino: `.ex-os__tag`: margin 4px 0 0 · font 700 11px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-os__card`: padding 14px · border-radius 22px
- ExecucaoTreino: `.ex-os__card--android`: border-radius 16px
- ExecucaoTreino: `.ex-os__row`: gap 10px
- ExecucaoTreino: `.ex-os__app`: width 28px · height 28px · border-radius 8px
- ExecucaoTreino: `.ex-os__app svg`: width 16px · height 16px
- ExecucaoTreino: `.ex-os__title`: min-width 0 · margin 0 · font 700 15px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-os__sub`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- ExecucaoTreino: `.ex-os__time`: margin 0 · font 600 30px/1 "DM Sans"
- ExecucaoTreino: `.ex-os__bar`: height 6px · margin 12px 0 · border-radius 99px
- ExecucaoTreino: `.ex-os__bar span`: width 70% · height 100%
- ExecucaoTreino: `.ex-os__actions`: gap 8px
- ExecucaoTreino: `.ex-os__actions a`: padding 9px 10px · border-radius 99px · font 700 14px/1.2 "DM Sans"
- ExecucaoTreino: `.ex-os__card--android .ex-os__actions a`: border-radius 8px · padding-inline 0
- ExecucaoTreino: `.ex-os__note`: margin 4px 0 0 · font 400 13px/1.4 "DM Sans"
- ResumoTreino: `.rs-left`: margin 4px 0 0 · font 700 14px/1.4 "DM Sans"
- ResumoTreino: `.rs-sets td a`: gap 2px 8px · min-height 44px
- ResumoTreino: `.rs-set`: gap 2px 8px
- ResumoTreino: `.rs-list--kept .rs-sets td a`: min-height 0
- ResumoTreino: `.rs-edit`: gap 8px · padding 8px 0
- ResumoTreino: `.rs-hero`: gap 12px
- ResumoTreino: `.rs-hero__text`: min-width 0
- ResumoTreino: `.rs-title`: margin 0 · font 600 30px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- ResumoTreino: `.rs-sub`: margin 6px 0 0 · font 400 14px/1.4 "DM Sans"
- ResumoTreino: `.rs-grid`: gap 16px
- ResumoTreino: `.rs-ex`: padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- ResumoTreino: `.rs-ex h3`: margin 0 · font 700 15px/1.3 "DM Sans" · gap 8px
- ResumoTreino: `.rs-ex h3 span`: font-size 13px
- ResumoTreino: `.rs-sets`: width 100% · margin-top 8px · font 400 14px/1.3 "DM Sans"
- ResumoTreino: `.rs-sets th`: font 500 12px/1.3 "DM Sans" · padding 4px 0
- ResumoTreino: `.rs-sets td`: padding 6px 0
- ResumoTreino: `.rs-sets th:first-child`: width 44px
- ResumoTreino: `.rs-sets th:last-child`: width 112px
- ResumoTreino: `.rs-list`: gap 10px
- ResumoTreino: `.rs-swapped`: font 500 12px/1.3 "DM Sans"
- ResumoTreino: `.rs-dock`: gap 10px
- ResumoTreino: `.rs-dock .mfp-button--primary` (min-width: 600px): min-width 280px

**Capturas esperadas** (capturar-web.cjs (quatro tamanhos); arquivo `web-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `execucao-treino-retomar` | ExecucaoTreino `retomar` | compact | — |
| `resumo-treino-sem-rede` | ResumoTreino `semRede` | compact | — |

**Fluxos:** [02-fazer-treino-guiado](../../../../05-design/fluxos/3-aprovado/saude-e-exercicios/02-fazer-treino-guiado/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-024** (2026-12-12): Módulo 03, segundo plano: ExecucaoTreino e o fluxo `02-fazer-treino-guiado` ganham o estado `segundoPlano` (Live Activity no iOS, notificação fixa no Android, aviso só com a aba aberta no web), conforme o RF-SAU-EXECUCAO-004 e a ADR-0039. Muda o protótipo, não o RF (DEC-003); reaprovação na mini rodada r07 do módulo…
- **DEC-025** (2026-12-12): Módulo 03, textos e estados: (a) o termo é "exercício da família": RF-SAU-EXERCICIO-001 e -004 trocam "personalizado" e a BibliotecaExercicios ganha "Duplicar como exercício da família" no menu do exercício do catálogo (muda RF, com reaprovação e `validacao.py impacto` se houver registro); (b) TreinosPlano ganha o e…
- **DEC-026** (2026-12-12): Módulo 03, plataformas: as 7 telas valem em Android, iOS e web; o estado `segundoPlano` da ExecucaoTreino só em Android e iOS (ADR-0039). Registrado em `telas_por_plataforma` na configuração da auditoria do 03 (D3)
- **DEC-036** (2026-12-12): Selo e capturas do `00-compartilhado`. (1) O selo de Família (RF-APP-NAV-006) conta os convites expirados, que o administrador precisa gerar de novo; a tela Família publica o selo quando os dados chegam (guardados ou atualizados), então ele aparece depois da primeira abertura de Família na sessão. (2) Personas dos a…
- **DEC-039** (2026-12-12): O estado `segundoPlano` da ExecucaoTreino (Live Activity no iOS, notificação fixa no Android) é só evidência (`so_evidencia`): prova o fluxo, sem nota de aderência e sem bloquear o gate
- **DEC-044** (2026-12-12): Sugestões de troca seguem a RN-SAU-TREINO-014 literalmente: mais músculos primários em comum, depois mesmo equipamento, depois nome; excluem o próprio exercício e os que já estão no treino
- **DEC-045** (2026-12-12): O cabeçalho do resumo do treino usa a data longa da plataforma ("terça-feira, 8 de dezembro"), sem texto do catálogo
- **DEC-046** (2026-12-12): Salvar treino livre como novo pede o nome, preenchido com "Treino livre"; o checkbox começa desmarcado
- **DEC-089** (2026-12-13): **Modo treino: o painel é do app, não do modelo** (ADR-0065, proposto). O painel `WorkoutCoach` lê e grava a mesma sessão da tela `ExecucaoTreino`, no aparelho, e funciona sem conexão; tocar em "Registrar série" não chama o modelo nem conta no teto de uso. Só fala e texto passam pelo modelo, que devolve uma ação de…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-220** (2026-12-13): (DEC-201 a DEC-219 são de outras threads.) **Maestro e Playwright são testes E2E e usam tudo real, sem nenhum mock: 100% caixa preta**, contra a API de dev. Testes automatizados nativos do Android e do iOS (JVM/Roborazzi, swift-snapshot-testing) podem ter dados simulados
- **DEC-224** (2026-12-13): Regra do Playwright e do Maestro: **otimizar os fluxos para cobrir o máximo de cenários possíveis numa única iteração** (jornadas longas e encadeadas, não um fluxo por tela)
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-239** (2026-12-13): `codigo/e2e-web` é um pacote do workspace pnpm (`@mfp/e2e-web`) com `@playwright/test` fixado como dependência de desenvolvimento: a suíte é código do produto e precisa da mesma versão em qualquer máquina, diferente das ferramentas de apoio de `~/projects/.mfp-tools`. As jornadas contra dev só rodam pelo script `e2e…
- **DEC-243** (2026-12-13): No web, o que é só local mora num arquivo `*.local.ts(x)` com um gêmeo `*.release.ts(x)` (que exporta `undefined` ou o vazio). O build de produção troca um pelo outro (`NormalModuleReplacementPlugin` no webpack do web-app; plugin `releaseTwins` em `codigo/apps/scripts/vite-release.ts` na landing e no backoffice), e… _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-244** (2026-12-13): A flag `dev.fakeAdapters` só existe dentro do build local (escolhe entre os perfis memória e completo do `pnpm local:up`): a leitura dela fica no arquivo `*.local` (gancho `useLocalAdapters`), para que o nome nem entre nos bundles. O `@mfp/web-config` recusa `auth.mode "dev"` e qualquer flag `dev.*` em dev e prod. _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-245** (2026-12-13): Módulos web sem serviço recebem em dev e prod um adaptador vazio ou indisponível, nunca o simulado: no web-app, `home`, `foods`, `recipes`, `menu` e `assistant` listam vazio; no backoffice, catálogo e monitoramento do assistente mostram o estado de erro, e o diretório de usuários e famílias fica sem dados até o serv… _(vigente (aprovada pelo responsável em 2026-12-13, cartão de decisão no chat do projeto: "Vazios em dev"))_
- **DEC-300** (2026-12-14): **Aprovado pelo Guilherme em 2026-12-14 (PQ-062, "Aceito as sugestões" na thread):** o web-app guarda a sessão entre cargas da página com o *token handler* da seção de sessão da arquitetura de segurança: o refresh token fica num cookie `mfp_rt` `HttpOnly; Secure; SameSite=Strict; Path=/api/auth` (30 dias, a validade…
- **DEC-304** (2026-12-14): O token handler é uma Lambda do lado query do `servico-identidade-familia` (`mfp-<env>-identidade-familia-tokenhandler`), sem autorizador JWT e **sem nenhuma permissão AWS** (só chama os endpoints públicos do Cognito para um cliente sem segredo). O `config.json` do web-app ganha `auth.tokenHandlerPath: "/api/auth/v1…
- **DEC-305** (2026-12-14): O login web não depende do token handler: se `/api/auth/v1/token` não existe, falha (5xx) ou não responde, o callback troca o código direto no Cognito e essa sessão renova com o refresh token em memória (como antes do handler, sem sobreviver a uma nova carga da página). Um código recusado pelo Cognito (400) não é te…
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-370** (2026-12-14): (Faixa DEC-370 a DEC-389 para o E2E caixa preta; a DEC-220 a DEC-239 está cheia.) **Jornada 03 do iOS com o aceite pelo web.** O app do iOS de dev não recebe o link do convite: ele só chega ao app como link universal, que pede o `apple-app-site-association` publicado e o Team ID de uma conta paga da Apple (PQ-182, P…
- **DEC-374** (2026-12-14): **Web: voltar a um destino retoma a rolagem (RF-APP-NAV-003 C01).** O shell guarda a posição de rolagem por destino e endereço e a devolve quando o destino é retomado, tentando por até 2 s enquanto o conteúdo carrega. Antes a tela voltava ao topo
- **DEC-376** (2026-12-14): **Jornada do módulo 00 (navegação e dados): o que ela não promete.** (1) Os apps de dev não têm os cinco destinos; a jornada confere a ordem dos que existem e a matriz marca `modulo-escondido` nos casos de Alimentação. (2) No celular a barra some nas telas internas: retomar destino e tocar no destino atual (RF-APP-N…
- **DEC-377** (2026-12-14): **Web: retomar um destino guarda a rolagem do elemento que rolou, seja qual for.** A lista de classes que rolam (`.mfp-screen__body`, `.mfp-pane`) deixava de fora o painel de Família em tela larga (`.mfp-family-wide__panes`): depois do deploy do PR 140, a jornada do módulo 00 contra dev voltou ao destino no topo. A…
- **DEC-378** (2026-12-14): **Web: exercício adicionado ao treino entra com alvo em cada série.** O web criava as 3 séries sem repetições nem duração, e o serviço recusa série sem alvo (`set-target-required`, `RN-SAU-TREINO-003`): contra dev, um treino recém-montado não salvava e a tela não dizia nada. As séries passam a entrar com 12 repetiçõ…
- **DEC-379** (2026-12-14): **Web, Treinos: a tela espera a leitura alcançar o comando.** A leitura de Saúde é eventual. Contra dev: (1) a lista dizia "Nenhum treino ainda" logo depois de salvar o treino; (2) o exercício recém-criado abria com "Não foi possível carregar" (404). Agora todo comando do módulo relê os dados na hora e de novo em 0,…
- **DEC-380** (2026-12-14): **Web, Treinos: a tela confia no que acabou de salvar até a leitura mostrar o mesmo.** No detalhe do treino, a leitura logo depois de um comando ainda trazia os exercícios antigos; a tela voltava a eles e a alteração seguinte era montada em cima, desfazendo a anterior (contra dev: a carga recém-posta sumia ao fazer…
- **DEC-381** (2026-12-14): **Web, Treinos: o que o serviço recusava ou a tela escondia.** (1) Adicionar folga ao plano era recusado com 400: a tela mandava o plano como leu, com `planId` e outros campos que o contrato não tem; o adaptador HTTP passa a mandar só nome, modelo e dias ou ciclo. (2) Dois filtros da biblioteca escolhidos em seguida…
- **DEC-382** (2026-12-14): **Jornada 05 (exercícios e treinos) no web: o que ela não promete.** (1) Os cenários do plano (`RF-SAU-TREINO-006` e `-010`) não são dados como cobertos: a jornada monta um plano por estrutura com um treino e uma folga, e os cenários são escritos para arranjos que ela ainda não monta. (2) Treinos de outro adulto, de…
- **DEC-383** (2026-12-14): **Web-app, Treinos: o rascunho do treino novo é de um membro só.** O rascunho que guarda as séries ajustadas durante a ida à biblioteca (DEC-380) era um só para o módulo: ao trocar de membro ou de conta na mesma aba, as séries montadas para um apareciam no treino novo do outro. O rascunho passa a levar o membro e só…
- **DEC-384** (2026-12-14): **Recuo com confirmação no web e no Android (DEC-372 levada aos outros apps).** Saem as esperas fixas da DEC-379 (0,8 s e 3 s), a espera única de 3 s do Android e os 6 s do rascunho do treino. (1) Depois de um comando aceito, a tela lê de novo com esperas de 1, 2, 4 e 8 s e para na primeira leitura diferente do que…
- **DEC-385** (2026-12-14): **Duas alterações seguidas no mesmo treino: o serviço respondia 500 e a tela mostrava a alteração como salva.** Depois do deploy do PR 146, a jornada 05 inteira passou contra dev em 4 de 5 rodadas; na que falhou, a troca de exercício não tinha sido salva, e numa das que passaram o superset também não (log do serviço…
- **DEC-386** (2026-12-14): **Regressão do recuo do PR 147 no web: a lista aberta logo depois de criar a família ficava em "Você não tem acesso a esta família".** Com o PR 147 em dev, a jornada 03 falhou 2 de 2: "Criar família" escreve a família no contexto da tela na hora, o recuo entendia essa escrita como a leitura que confirma e parava, e…
- **DEC-387** (2026-12-14): **Depois de salvar ou descartar a sessão, a lista de treinos ainda dizia "Treino em andamento".** Achado pela jornada 06 no web contra dev: o comando responde antes de o modelo de leitura sair da sessão, e a lista aberta em seguida lia a sessão como ativa, com "Continuar" para um treino já salvo. Correção, com teste…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-466** (2026-12-14): **Web: o perfil do membro segue a regra do app para leitura que falha.** A leitura do perfil (`QRY-GetMemberProfile`) era a única do app com `retry: false`, sem motivo registrado, desde a primeira versão do módulo. Em dev com a cota de Lambda em 5, uma resposta 5xx do serviço ocupado deixava "Não foi possível carreg…
- **DEC-467** (2026-12-14): **Web, tela do treino: a leitura que confirma uma alteração tem de ser mais nova que a do começo.** Achado da jornada 05 contra dev depois do PR 173 (1 falha em 3 execuções): superset feito e desfeito em seguida, e a troca de exercício seguinte foi salva com o superset de volta. A tela guarda o que salvou até a leit…
- **DEC-560** (2026-12-16): (Faixa DEC-560 a DEC-569 do módulo 03 na primeira rodada de feedbacks.) **O resumo do treino passa a ser a última página da execução**, depois do último exercício, para que salvar não dependa de achar "Concluir treino" e de mais um botão noutra tela. Motivo: o treino que ficou aberto em 2026-12-15 sem nenhum pedido…
- **DEC-565** (2026-12-17): **Escolhas da etapa B no web que o protótipo não mostra.** (a) Fechar o teclado registra a série só quando algo foi digitado nela: abrir e fechar o teclado sem mexer não registra. (b) A linha do superset some quando todas as séries do grupo estão feitas, e no segundo exercício ela continua dizendo "primeiro → segund…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-642** (2026-12-17): **Três desenhos de treino aprovados.** `TreinosPlano` ganha o estado `arrastar`: o exercício solto da lista, com borda verde e sombra, sobre o tracejado do lugar onde vai ficar. `BibliotecaExercicios` ganha `historicoMembro`: o histórico de outro membro, com o nome dele na linha de cima. `ExecucaoTreino` ganha `prim…
- **DEC-644** (2026-12-17): **Aviso ao sair do treino no web com algo ainda sendo salvo.** Cada mudança da sessão aparece na tela na hora e vai ao serviço depois, em fila, e nada da sessão fica no navegador (cr01 SAU-007). Fechar ou recarregar a aba nesse intervalo perdia o que ainda estava na fila. Enquanto houver mudança a caminho, o navegad…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-901** (2026-12-20): **ADR-0078 nos apps: a saúde começa pelo fim do treino, a alimentação pelo diário.** Na saúde, web, Android e iPhone trocam primeiro a janela de 30 s do fim do treino (sessão salva ou descartada, treino em andamento, treino e plano atualizados) pela leitura até a versão; as outras telas da saúde passam depois, uma d…
- **DEC-931** (2026-12-20): **O PR 392 entra com o portão bloqueado só pela suíte E2E do 03 no web.** A jornada 12 do 03, e também a 01 do 00, falham contra dev com "Não foi possível carregar os membros" logo depois de aceitar um convite. A correção desse defeito está no próprio PR, no gateway da família, e o E2E roda contra o que está publica…
- **DEC-1020** (2026-12-23): **O protótipo do resumo do treino e o do treino não iniciado seguem o que os apps já fazem, sem exceção de aderência.** (a) `ResumoTreino` em `semRecorde`: a barra de passos mostra os exercícios pendentes, porque nada foi feito. (b) `ResumoTreino` em `semRede`: as séries são texto, sem sublinhado e sem altura de toq…
- **DEC-1200** (2026-12-24): (Faixa DEC-1200 a DEC-1219 da implementação do backoffice.) **O painel do backoffice em dev fica em `admin.dev.my-family-pal.com`, num app próprio do Amplify Hosting, até o CloudFront ser liberado.** É a mesma ponte da landing e do `web-app`, com a API de gestão na mesma origem (`/api`), CSP que só fala com o pool d…
- **DEC-1257** (2026-12-24): **O web do módulo 08 entra em 5 PRs, e as capturas das telas de Tarefas ficam para o último:** (1) quadro, semana, filtro e busca; (2) formulários, editar e excluir; (3) caixa; (4) estrelas; (5) hábitos e cronômetro. Até o último, o módulo fica escondido em dev e prod (`hiddenModules`), e o portão de código dos PRs…
- **DEC-1258** (2026-12-24): **A suíte `web-app/calendar` fica N/A no portão das cinco PRs do web de tarefas (`DEC-1257`).** A pasta do calendário só tem o arquivo de textos gerado, sem pacote nem teste. A suíte volta a ser cobrada na primeira PR do calendário no web, que traz o pacote e os testes. Todas as outras suítes continuam valendo. Dona…
- **DEC-1375** (2026-12-24): **O registro guarda só os módulos vistos, também quando a primeira apresentação é interrompida.** A `RN-ONB-REGISTRO-001` e a `RN-ONB-NOVIDADE-002` valem como aprovadas. O registro não distingue quem parou no meio de quem recebeu um módulo novo, então, ao reabrir, os módulos que faltaram aparecem com a etiqueta "Nov…
- **DEC-1410** (2026-12-24): **Cada módulo decide sozinho se o dado sensível está revelado.** Alimentação e saúde guardam uma cópia da revelação, por membro e operador, que expira junto com os 30 minutos; sem ela, a consulta nem lê o dado. A tela só consulta a saúde depois da revelação e tenta de novo por até 15 segundos enquanto a cópia chega.…
- **DEC-1464** (2026-12-24): **A aprovação de uma ação do MCP fica na própria confirmação da API de gestão, e exige passkey usada depois do pedido.** A prévia de uma ação que pede passkey guarda, por 5 minutos, o cliente, o alvo, o efeito e o motivo; `AdminApproveActionRequest` marca essa confirmação, e só ela, como aprovada. Um login anterior…
- **DEC-1471** (2026-12-28): **O cartão do acesso ao MCP pede só o texto do motivo, e a lista de acessos também busca pela conta.** (1) O painel de liberar e de retirar tem um só campo "Motivo", como no protótipo, mas de texto livre: o protótipo mostra uma lista de motivos prontos. O campo começa com o texto dado para abrir a ficha. O tipo do m…
- **DEC-1473** (2026-12-28): **Três casos de teste do login do MCP do backoffice mudam de camada, sem mudar o comportamento.** A sessão vencida em todos os canais (`RF-BKO-ACESSO-003` C03) vale por testes, sem jornada, porque uma jornada não espera as 8 horas da sessão: o `servico-backoffice` prova o limite com o relógio simulado, e o painel e…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1522** (2026-12-24): **No web, a escolha entre "Tirar foto" e "Escolher da galeria" aparece no celular e no tablet; no computador, o botão abre direto a escolha de arquivo.** O navegador do computador não abre a câmera por essa via: os dois itens fariam a mesma coisa. O teste é o tipo de ponteiro (`pointer: coarse`)
- **DEC-1542** (2026-12-24): **O PR 572 entra com a suíte E2E do assistente no web sem execução.** A jornada `04-assistente-ia/02-cartoes-de-visualizacao` cobre C05, C06 e C07 do RF-IA-CONVERSA-016 e precisa do modelo real, que a AWS ainda bloqueia na conta de dev. A exceção vale só para essa jornada e só para este PR: qualquer outro bloqueio d…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1565** (2026-12-24): **O alimento do catálogo base que o gerador põe no cardápio entra com o nome no idioma do app.** Estende a DEC-347 ao `CMD-GenerateWeeklyMenu`, que passa a receber `locale` (opcional): sem ele, fica o nome do USDA. A lista de compras copia o nome do cardápio, então segue junto; trocar ou duplicar uma refeição mantém…
- **DEC-1676** (2026-12-24): **Escolhas de desenho das receitas do app, no serviço e no web.** (a) "Do app" é um filtro que liga e desliga ao lado das refeições: as refeições filtram as receitas do app; "Todas" e "Favoritas" voltam às da família. (b) Depois de "Adicionar à família", a pessoa continua na receita do app, e o botão vira "Ver na fa…
- **DEC-1691** (2026-12-24): **`ci-web-app` e `ci-servicos` rodam num job só cada**, no lugar de um job por pacote mais `changes`, `matrix complete` e `resultado`. Rodam os mesmos pacotes e as mesmas checagens, e o job se chama `resultado`. O motivo é a fila do GitHub: 522 jobs à espera em 2026-12-24, 207 deles do `ci-web-app`.
- **DEC-1698** (2026-12-24): **O `RF-INI-ATALHO-001` C03 (Início sem atalhos) fica sem captura no web só nas PRs 1 a 5 do web de tarefas (`DEC-1257`).** É dívida anterior do Início: a PR 1 só dá nome e ícone ao destino Tarefas nos atalhos. O caso já passa em teste de tela e na jornada E2E contra dev. Todos os outros itens do portão continuam va…
- **DEC-1699** (2026-12-24): **O PR 624 entra sem esperar outra CI, com dois conflitos juntados à mão.** A CI ficou toda verde em `d465bfcae`. Depois disso, os PRs 625 e 520 entraram e conflitaram em dois arquivos: `ci-web-app.yml`, que ficou igual ao da `main`, e a lista de exports do `ui-web`, que ficou com as duas linhas. Na junção passaram…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1951** (2026-12-25): **A meta sugerida aceita o gasto em repouso na mesma faixa do perfil de saúde: 500 a 10.000 kcal por dia.** O contrato `CalculateSuggestedMacroTargets.v1` aceitava 800 a 4.000, sem regra que pedisse isso, e a tela aceita e traz preenchido qualquer valor do perfil. Quem tinha 600 ou 5.000 kcal recebia erro com um val…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2071** (2026-12-26): **O protótipo do exercício por tempo segue os apps (rodada r38 do 03).** O ícone vem do equipamento, e a linha mostra os músculos e o equipamento do catálogo, como nos outros exercícios
- **DEC-2134** (2026-12-28): **Em "Recentes", a receita ou o alimento composto registrado com ingredientes ajustados mostra os valores sem o ajuste, na última quantidade.** Registrar por ali grava o item inteiro, porque a RN-ALI-DIARIO-009 guarda só a última quantidade e a medida; a lista passa a dizer o que será gravado. O serviço faz a conta…
- **DEC-2221** (2026-12-27): **A medida de uma porção sem nome se chama "porção" ("serving") em todas as telas da alimentação.** O app não mostra mais "porção padrão": nem no campo "Medida", nem na linha do ingrediente, no detalhe do alimento, no cardápio ou na lista de compras. É o nome que os protótipos aprovados já usam. O catálogo de medida…
- **DEC-2343** (2026-12-28): **Os três textos novos da r41 do módulo 03 em inglês.** `summary.workoutEdited`: "The workout changed after this session started. Nothing was updated."; `goals.updated`: "Goal updated."; `progress.entryDeleted`: "Entry deleted.". Em português, valem os textos da `DEC-2293` e da `DEC-2296`, sem mudança. A rodada r41…
- **DEC-2344** (2026-12-28): **O histórico do membro diz para quais objetivos cada registro conta.** `GetProgressHistory` sem `goalId` devolve `goalIds` em cada registro, campo opcional do contrato: é o que o serviço decidiu ao gravar (`RN-SAU-PROGRESSO-008`), e fica vazio quando o registro não conta para nenhum. Os clientes usam o campo na lis…
- **DEC-2366** (2026-12-28): **Exceção à DEC-933 só para dois PRs do cardápio: o do serviço e o do cardápio no web.** Os dois entram na `main` com um registro a revalidar, o do `RF-ALI-CARDAPIO-014`, no Android e no iPhone; o do serviço, também no web, que o PR do cardápio no web revalida. O mínimo e o triplo do ingrediente flexível mudam o ger…
- **DEC-2367** (2026-12-28): **O cardápio no web e a montagem passo a passo entram num PR só, com cerca de 2.500 linhas de produto (entrou com 3.103), acima da referência de 1.500 da DEC-732.** As telas Gerar, guia, semana vazia e cardápio descartado têm no protótipo aprovado o botão "Montar passo a passo", e o portão cobra o `RF-ALI-CARDAPIO-0…
- **DEC-2401** (2026-12-28): **O texto dos campos vai para o centro em todas as plataformas que têm o desvio.** O web corrige junto com os protótipos, no componente que os dois dividem. O iPhone foi medido e já está no centro, então não muda; o Android também não
- **DEC-2465** (2026-12-28): **Web, "Conectar outra IA": o que a tela mostra quando falta um texto aprovado.** (1) O app conectado que ainda não fez nenhuma chamada não tem último uso (`lastUsedAt` ausente): a linha mostra só "Conectado em 05/12/2026", a primeira metade de `assistant.mcp.clientMeta`, sem texto novo. (2) Se o navegador recusa a…
- **DEC-2466** (2026-12-28): **Web: a entrada "Conectar outra IA" só aparece com a resposta `granted` do serviço.** Se a leitura de `GetMyMcpAccess` falha, ou o serviço ainda não a tem no ambiente, Conversas fica sem a entrada e sem aviso de erro, porque quem não foi liberado não pode saber que ela existe. Aberta por um endereço antigo, a tela…
- **DEC-2543** (2026-12-28): **O serviço passa a entregar cada gravação às projeções por dois caminhos: o evento publicado direto depois de gravar, e o canal atual (stream e pipe) como garantia.** Opção B da proposta sobre a espera depois de criar a família, para acabar com os atrasos de 13 a 34 s. A ADR-0019 muda antes do código. Começa pela f…
- **DEC-2544** (2026-12-28): **Registrar vários itens de uma vez, ou trocar um item em "Comi o planejado", mostra um aviso só de restrição alimentar, com a lista dos itens, antes de gravar.** O aviso não impede o registro. Texto, desenho e caso de teste vão para o responsável na próxima rodada do 02; até lá, nada muda nos apps. Alternativa recu…
- **DEC-2547** (2026-12-28): **O registro de progresso feito no mesmo dia da criação do objetivo, antes dele, fica fora do histórico do objetivo.** Continua no histórico da medida. É o que o serviço e os três apps já fazem; nada muda. Alternativa recusada: incluí-lo, com dois valores no dia da partida

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-010` | **Interrupção:** a sessão em andamento é salva no aparelho a cada série e reaberta no mesmo ponto (inclusive o descanso restante). Sem rede, a sessão concluída fica "Não sincronizada" e é enviada quando a rede voltar, sem duplicar (chave de idempotência por sessão). Sem atividade por 6 horas, ao abrir o app a pessoa escolhe "Concluir com o que foi registrado" ou "Descartar"; nada é descartado sem escolha. Nesta fase, a sessão em andamento vive no aparelho em que começou; no web-app, que não guarda dados de saúde no navegador, cada série é enviada ao serviço assim que registrada, e a retomada lê esse rascunho (ADR-0038). Como cada app guarda e avisa em segundo plano: ADR-0038 e ADR-0039. |
| `RN-SAU-EXECUCAO-014` | **Pausa:** a pessoa pausa e retoma o treino a qualquer momento, pelo relógio no topo. Pausar o treino para os dois relógios (treino e descanso); pausar só o descanso, no contador, não para o do treino. Em pausa não há som, vibração nem aviso de fim; a Live Activity e a notificação fixa mostram "Em pausa". Registrar uma série retoma o treino. O tempo em pausa não entra na duração. Uma pausa de 6 horas segue a regra da sessão esquecida (`RN-SAU-EXECUCAO-010`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-DISP-007](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md), [RNF-ANDROID-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/app-android/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 App fechado | provável N/A | Mockado, E2E | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-009.test.tsx` |
| C02 Sem rede | provável N/A | Mockado | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-009.test.tsx` |
| C03 Sessão esquecida | cobre | Mockado | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-009.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-009] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-009 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-009.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-009.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-009 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `web`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-009` | `c6660d760f6fb5c2` |
| Cenário | `App fechado` | `fba0e7818bebb815` |
| Cenário | `Sem rede` | `288c3a3422316df4` |
| Cenário | `Sessão esquecida` | `b234b8c5984ec928` |
| RN | `RN-SAU-EXECUCAO-010` | `e8a78aa0d13523b6` |
| RN | `RN-SAU-EXECUCAO-014` | `85164c36ce624b8d` |
| Contrato | `codigo/contratos/health/commands/DiscardWorkoutSession.v1.json` | `89f247d70bff0eef` |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `4c074622ef306f61` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `7c1d716116f52b02` |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `5b6e9f6198de7523` |
| Contrato | `codigo/contratos/health/queries/GetExerciseHistory.v1.json` | `e44dd000b30822d7` |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `25a2722492bbdc34` |
| Tela | `saude-e-exercicios/ResumoTreino` | `3cdc9d509be9fcc2` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MuscleMap` | `e811b723aa42df93` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `RestTimer` | `863e1849bde4e57a` |
| Componente | `SetRow` | `7ca14cadeb36cf5c` |
| Componente | `SetTimer` | `d827be00628b4d1f` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `StatGroup` | `cc5cce7564c42049` |
| Componente | `StepProgress` | `31f512198ce7e7a4` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Componente `NavigationRail` (1ef68b25→4feab192); Componente `Sheet` (893ee580→d93df143); Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (bfbb90bc→28681171); Tela `saude-e-exercicios/ExecucaoTreino` (d9a164d5→4af4ba6a); Tela `saude-e-exercicios/ResumoTreino` (80f30200→25922a81) |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (28681171→55a1f095) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-12 | base alterada; status implementada → a atualizar | Tela `saude-e-exercicios/ExecucaoTreino` (4af4ba6a→d6f14731); Tela `saude-e-exercicios/ResumoTreino` (25922a81→2d363f83) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-14 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (94003f96→969fd7a4) |
| 2026-12-16 | base alterada | Tela `saude-e-exercicios/ExecucaoTreino` (d6f14731→c76bdd42) |
| 2026-12-16 | status a atualizar → implementada |  |
| 2026-12-17 | base alterada; status implementada → a atualizar | Componente `RestTimer` (14d6d037→863e1849); Componente `SetRow` (9b27b89f→7ca14cad); Componente `StepProgress` (84ba4408→31f51219); Fluxo `saude-e-exercicios/02-fazer-treino-guiado` (b75e6d90→7c5fc2e9); RN `RN-SAU-EXECUCAO-014` (novo); Tela `saude-e-exercicios/ExecucaoTreino` (c76bdd42→a8eae146); Tela `saude-e-exercicios/ResumoTreino` (2d363f83→2da0fd57) |
| 2026-12-17 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (55a1f095→66b64dc0); Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (9cb2d868→fb45a089); Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (969fd7a4→e189f1fb); Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` (892e6632→d3b3e902) |
| 2026-12-17 | base alterada | Componente `ActionDock` (8b6041c4→d67f7589); Componente `NavigationRail` (4feab192→6018bfc4); Componente `Sheet` (d93df143→3bc0c698) |
| 2026-12-17 | base alterada | Tela `saude-e-exercicios/ExecucaoTreino` (a8eae146→312d0c84) |
| 2026-12-18 | base alterada | Componente `Card` (b0220584→45548f54) |
| 2026-12-19 | base alterada | Tela `saude-e-exercicios/ExecucaoTreino` (312d0c84→a5a528c3); Tela `saude-e-exercicios/ResumoTreino` (2da0fd57→caf2074f) |
| 2026-12-19 | base alterada | Tela `saude-e-exercicios/ExecucaoTreino` (a5a528c3→287139c1) |
| 2026-12-19 | base alterada | Componente `Chip` (e8dd6477→7b4bc821) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (e189f1fb→6f96ab9e); Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` (d3b3e902→adb9cccc) |
| 2026-12-24 | base alterada | Componente `SetTimer` (novo); Componente `Snackbar` (40edabe7→4043294f); Tela `saude-e-exercicios/ExecucaoTreino` (287139c1→ab4aadcd) |
| 2026-12-24 | base alterada | Tela `saude-e-exercicios/ResumoTreino` (caf2074f→17ff394d) |
| 2026-12-24 | base alterada | Tela `saude-e-exercicios/ExecucaoTreino` (ab4aadcd→ba7ab227); Tela `saude-e-exercicios/ResumoTreino` (caf2074f→e75713c9) |
| 2026-12-24 | base alterada | Tela `saude-e-exercicios/ResumoTreino` (e75713c9→3cdc9d50) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (66b64dc0→79375315); Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (fb45a089→dd2b310f); Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (6f96ab9e→b83463a6); Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` (adb9cccc→71e2c4c8) |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (79375315→82987065); Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (dd2b310f→7c1d7161); Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (b83463a6→6d984d27); Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` (71e2c4c8→e44dd000); Tela `saude-e-exercicios/ExecucaoTreino` (ba7ab227→25a27224) |
| 2026-12-28 | status a atualizar → implementada |  |
| 2026-12-31 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (82987065→4c074622); Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (6d984d27→5b6e9f61) |
| 2026-12-31 | status a atualizar → implementada |  |
