---
id: ESP-RF-IA-CONVERSA-009-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Levar os RFs novos da alimentação ao Android
rf: RF-IA-CONVERSA-009
componente: app-android
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [app-android]
base: 807b32307d7ab498
atualizado: 2027-01-01
---

# RF-IA-CONVERSA-009 · app-android — Histórico de conversas

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-CONVERSA-009](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-009--histórico-de-conversas-decidido-em-2026-12-07-pq-039) · capacidade `conversacao` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero ver minhas conversas anteriores e apagar as que não quero guardar, para retomar um pedido e cuidar da minha privacidade.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Assistente, HistoricoConversas |
| Componentes do design system em `3-aprovado` | ✅ | 22 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-01 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:conversacao` em `codigo/apps/app-android/feature/conversacao/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/conversacao/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-ListConversations` | consulta (`GET`); respeita a consistência eventual | [ListConversations.v1.json](../../../../codigo/contratos/agent/queries/ListConversations.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `QRY-GetConversation` | consulta (`GET`); respeita a consistência eventual | [GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-DeleteConversation` | envia (`POST`, com `Idempotency-Key` por tentativa) | [DeleteConversation.v1.json](../../../../codigo/contratos/agent/commands/DeleteConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-DeleteAllConversations` | envia (`POST`, com `Idempotency-Key` por tentativa) | [DeleteAllConversations.v1.json](../../../../codigo/contratos/agent/commands/DeleteAllConversations.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Assistente](../../../../05-design/telas/3-aprovado/assistente-ia/Assistente/README.md) | `inicio`, `inicio-membro`, `inicio-dependente`, `pensando`, `respondendo`, `interrompida`, `resultado`, `desfeito`, `escolha`, `confirmacao`, `reforcada`, `confirmada`, `cancelada`, `expirada`, `lote`, `so-na-tela`, `sem-permissao`, `convite`, `leitor`, `erro`, `falha-parcial`, `nao-enviada`, `sem-conexao`, `limite`, `pausado`, `pausado-sem-data`, `muitos-pedidos`, `indisponivel`, `longa`, `saude`, `acoes-do-dia`, `plano`, `ajustar`, `plano-ajustado`, `plano-salvo`, `plano-dependente`, `plano-expirado`, `plano-descartado`, `plano-falha`, `plano-recusado`, `refeicao`, `refeicao-marcas`, `refeicao-dependente`, `refeicao-registrada`, `refeicao-falha`, `planejado`, `receita-foto`, `receita`, `receita-pronta`, `receita-salva`, `foto-ilegivel`, `foto-recusada`, `cardapio`, `cardapio-avisos`, `cardapio-recusado`, `retomada`, `cartao-dia`, `cartao-dia-vazio`, `cartao-dia-dependente`, `cartao-cardapio`, `cartao-medida`, `treino-hoje`, `foto-anexada`, `foto-prato`, `foto-embalagem`, `foto-embalagem-web`, `foto-equipamento`, `foto-saude`, `ditando`, `microfone-negado`, `microfone-negado-web`, `avaliada`, `nao-ajudou`, `limite-tentativas`, `proposta-nao-fechou`, `treino-em-andamento`, `treino-sem-plano`, `treino-inicio`, `treino-serie`, `treino-descanso`, `treino-serie-voz`, `treino-serie-desfeita`, `treino-desatualizado`, `treino-fora-do-limite`, `treino-duvida`, `treino-dor`, `treino-quanto-falta`, `treino-troca`, `treino-recolhido`, `treino-ultima`, `treino-confirmar-fim`, `treino-descartar`, `treino-concluido`, `treino-nao-sincronizado`, `treino-sem-conexao`, `treino-parado`, `treino-recolhido-saida`, `treino-dependente` | compact, medium, expanded, large | [Assistente.dc.html](../../../../05-design/telas/3-aprovado/assistente-ia/Assistente/Assistente.dc.html) | 3-aprovado |
| [HistoricoConversas](../../../../05-design/telas/3-aprovado/assistente-ia/HistoricoConversas/README.md) | `lista`, `apagar`, `apagada`, `apagar-tudo`, `vazia`, `comMcp`, `vaziaComMcp` | compact, medium, expanded, large | [HistoricoConversas.dc.html](../../../../05-design/telas/3-aprovado/assistente-ia/HistoricoConversas/HistoricoConversas.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Assistente | compact | TabBar (inferior) (18 estado(s) diferem) | 1 | 2 colunas | — | o próprio |
| Assistente | medium | NavigationRail | 1 | 3 colunas | — | o próprio |
| Assistente | expanded | NavigationRail | 1 | 3 colunas | — | o próprio |
| Assistente | large | rail expandido (gaveta) | 1 | 3 colunas | — | o próprio |
| HistoricoConversas | compact | sem navegação | 1 | — | — | o próprio |
| HistoricoConversas | medium | NavigationRail | 1 | — | — | o próprio |
| HistoricoConversas | expanded | NavigationRail | 1 | — | — | o próprio |
| HistoricoConversas | large | rail expandido (gaveta) | 1 | — | — | o próprio |

- Assistente: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| ChatBubble | [ChatBubble/app-android.md](../../../00-design-system/ChatBubble/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Chip | [Chip/app-android.md](../../../00-design-system/Chip/app-android.md) | 3-aprovado |
| Composer | [Composer/app-android.md](../../../00-design-system/Composer/app-android.md) | 3-aprovado |
| ConfirmCard | [ConfirmCard/app-android.md](../../../00-design-system/ConfirmCard/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| ProposalCard | [ProposalCard/app-android.md](../../../00-design-system/ProposalCard/app-android.md) | 3-aprovado |
| RestTimer | [RestTimer/app-android.md](../../../00-design-system/RestTimer/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| StatGroup | [StatGroup/app-android.md](../../../00-design-system/StatGroup/app-android.md) | 3-aprovado |
| StepProgress | [StepProgress/app-android.md](../../../00-design-system/StepProgress/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |
| ViewCard | [ViewCard/app-android.md](../../../00-design-system/ViewCard/app-android.md) | 3-aprovado |
| WorkoutCoach | [WorkoutCoach/app-android.md](../../../00-design-system/WorkoutCoach/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Assistente | `mfp-avatar` | `tone-1`, `tone-2`, `tone-4` | `MfpAvatar` | ✓ |
| Assistente | `mfp-badge` | `module-saude`, `success`, `warning` | `MfpBadge` | ✓ |
| Assistente | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Assistente | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| Assistente | `mfp-chat` | — | `MfpChat` | falta |
| Assistente | `mfp-chat-bubble` | `assistant`, `error`, `streaming`, `user` | `MfpChatBubble` | falta |
| Assistente | `mfp-chat-feedback` | — | `MfpChatFeedback` | falta |
| Assistente | `mfp-chat-result` | — | `MfpChatResult` | falta |
| Assistente | `mfp-chat-status` | — | `MfpChatStatus` | falta |
| Assistente | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Assistente | `mfp-chip` | `suggestion` | `MfpChip` | ✓ |
| Assistente | `mfp-composer` | — | `MfpComposer` | falta |
| Assistente | `mfp-confirm-card` | `destructive`, `resolved` | `MfpConfirmCard` | falta |
| Assistente | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| Assistente | `mfp-icon-button` | `filled`, `outline`, `tonal` | `MfpIconButton` | ✓ |
| Assistente | `mfp-list-item` | — | `MfpListItem` | ✓ |
| Assistente | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Assistente | `mfp-proposal-card` | `resolved` | `MfpProposalCard` | falta |
| Assistente | `mfp-rest-timer` | — | `MfpRestTimer` | ✓ |
| Assistente | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Assistente | `mfp-stat` | `accent` | `MfpStat` | falta |
| Assistente | `mfp-stat-group` | — | `MfpStatGroup` | ✓ |
| Assistente | `mfp-step-progress` | — | `MfpStepProgress` | ✓ |
| Assistente | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Assistente | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| Assistente | `mfp-typing` | — | `MfpTyping` | falta |
| Assistente | `mfp-view-card` | `day-summary`, `exercise-guide`, `measure-trend`, `todays-workout`, `week-menu`, `workout-summary` | `MfpViewCard` | falta |
| Assistente | `mfp-workout-coach` | `collapsed`, `finish`, `idle`, `rest`, `set`, `strip` | `MfpWorkoutCoach` | falta |
| HistoricoConversas | `mfp-button` | `danger`, `primary`, `text` | `MfpButton` | ✓ |
| HistoricoConversas | `mfp-dialog` | — | `MfpDialog` | ✓ |
| HistoricoConversas | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| HistoricoConversas | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| HistoricoConversas | `mfp-list-item` | — | `MfpListItem` | ✓ |
| HistoricoConversas | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| HistoricoConversas | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| HistoricoConversas | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| HistoricoConversas | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- Assistente: `.sx-card-actions`: gap 8px · margin-top 8px
- Assistente: `.sx-card-actions--end`: margin-top 0
- Assistente: `.sx-choices`: gap 8px · max-width 88%
- Assistente: `.sx-changes`: margin 0 · padding-left 20px · gap 4px · font 400 14px/1.45 "DM Sans"
- Assistente: `.sx-consequence`: margin 0 · font 500 14px/1.45 "DM Sans"
- Assistente: `.sx-resolved`: font 500 13px/1.4 "DM Sans"
- Assistente: `.sx-thumb`: width 112px · height 84px · margin-bottom 8px · border-radius 12px
- Assistente: `.sx-thumb svg`: width 28px · height 28px
- Assistente: `.sx-counter`: margin 0 · padding-inline 8px · font 500 12px/1.3 "DM Sans"
- Assistente: `.sx-note`: margin 0 · font 400 13px/1.45 "DM Sans"
- Assistente: `.sx-stack`: gap 12px · min-width 0
- Assistente: `.sx-list`: margin 0 · padding 0 · border 1px solid var(--mfp-border-default) · border-radius 16px
- Assistente: `.sx-row > .mfp-list-item`: min-width 0
- Assistente: `.mfp-empty-state`: margin-block auto
- Assistente: `.mfp-workout-coach__warning`: min-height 44px
- Assistente: `.sx-thumb--sm`: width 56px · height 44px · margin 0
- Assistente: `.sx-attach`: gap 8px · padding-inline 8px
- Assistente: `.sx-mic`: width 14px · height 14px
- Assistente: `.mfp-composer__input[data-cheio]`: height 144px
- HistoricoConversas: `.sx-card-actions`: gap 8px · margin-top 8px
- HistoricoConversas: `.sx-card-actions--end`: margin-top 0
- HistoricoConversas: `.sx-choices`: gap 8px · max-width 88%
- HistoricoConversas: `.sx-changes`: margin 0 · padding-left 20px · gap 4px · font 400 14px/1.45 "DM Sans"
- HistoricoConversas: `.sx-consequence`: margin 0 · font 500 14px/1.45 "DM Sans"
- HistoricoConversas: `.sx-resolved`: font 500 13px/1.4 "DM Sans"
- HistoricoConversas: `.sx-thumb`: width 112px · height 84px · margin-bottom 8px · border-radius 12px
- HistoricoConversas: `.sx-thumb svg`: width 28px · height 28px
- HistoricoConversas: `.sx-counter`: margin 0 · padding-inline 8px · font 500 12px/1.3 "DM Sans"
- HistoricoConversas: `.sx-note`: margin 0 · font 400 13px/1.45 "DM Sans"
- HistoricoConversas: `.sx-stack`: gap 12px · min-width 0
- HistoricoConversas: `.sx-list`: margin 0 · padding 0 · border 1px solid var(--mfp-border-default) · border-radius 16px
- HistoricoConversas: `.sx-row > .mfp-list-item`: min-width 0
- HistoricoConversas: `.mfp-empty-state`: margin-block auto

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `assistente-retomada` | Assistente `retomada` | compact | — |
| `historico-conversas-lista` | HistoricoConversas `lista` | compact | — |
| `historico-conversas-apagar` | HistoricoConversas `apagar` | compact | — |
| `historico-conversas-apagada` | HistoricoConversas `apagada` | compact | — |
| `historico-conversas-apagar-tudo` | HistoricoConversas `apagar-tudo` | compact | — |
| `historico-conversas-vazia` | HistoricoConversas `vazia` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-578** (2026-12-17): **Dois casos do web ficam adiados até a tela existir:** rascunho do Assistente ao trocar de destino (RF-APP-NAV-003 C02), até a conversa existir no web; destino atual dentro de "Mais" (RF-APP-NAV-010 C05), até o sexto destino
- **DEC-610** (2026-12-17): (Faixa DEC-610 a DEC-629 para a thread do E2E.) **"Pergunte ao assistente" no web sai do E2E até o Assistente existir em dev.** O caso C05 do RF-IDF-SOBRE-006 passa a ser provado no web pelo teste mockado, que toca no botão e confere que o Assistente abre, e pelo screenshot. O web-app de dev esconde o Assistente, en…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-944** (2026-12-22): **Onde o MCP para membros aparece.** Para o membro liberado, a entrada "Conectar outra IA" fica em Conversas, abaixo de "Ações do assistente". Para a equipe, liberar e retirar ficam num cartão da ficha do usuário, e a lista de liberados é uma aba em "Uso do assistente", que Suporte e Leitura também consultam
- **DEC-945** (2026-12-22): **Aviso de assistente pausado.** A tela mostra a faixa "Assistente pausado" no topo, com a data da volta ou, sem data, o contato do suporte; o campo de mensagem fica desativado e o histórico continua aberto. O app lê `paused` e `pausedUntil` em `QRY-GetAssistantStart`
- **DEC-1000** (2026-12-23): (Faixa DEC-1000 a DEC-1009 da implementação do assistente.) **O administrador vê no máximo 4 sugestões iniciais no assistente, como os outros papéis.** Vale a `RN-IA-CONVERSA-007`. O protótipo, que mostrava 5, perde "Registrar meu peso" para o administrador, como correção mecânica (`DEC-054`)
- **DEC-1003** (2026-12-23): **Em Conversas, no celular, a barra de navegação some; do tablet em diante ela continua.** É uma tela interna do Assistente, com "Voltar", e segue a `RN-APP-NAV-006`. A mesma rodada aprovou, em Assistente, o campo que cresce com a mensagem até 144 px e a opção sem os botões de foto e de ditado, que é a do web-app po…
- **DEC-1160** (2026-12-23): (Faixa DEC-1160 a DEC-1179 para a thread do passivo de E2E.) **O PR 467 entra na `main` com o visual do Android da Alimentação abaixo de 95%**, como exceção ao portão G0 só para este PR. Os bloqueios do `gate` são todos de aderência ao protótipo; os de teste, caso, captura e pacote continuam valendo. Nenhuma captura…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1524** (2026-12-24): O protótipo `Assistente` ganha a versão do web-app onde ela difere dos apps, antes de a tela entrar na `main`. Para a foto de embalagem, `foto-embalagem-web`: sem "Abrir leitor", com a sugestão de buscar o alimento pelo nome (`RF-IA-CONVERSA-010` C03, ADR-0048). A thread levou à mesma rodada (r16) o caso igual do di…
- **DEC-1534** (2026-12-24): **Duas telas do treino no web, abaixo de 95% por motivos diferentes.** (1) `treino-sem-conexao`: sem exceção; o protótipo ganha a versão do web, com "Registrar série" desligado e "Sem conexão. Não consigo registrar agora." no lugar de "Como fazer" e "Pular" (`RN-IA-TREINO-014`), e volta para o responsável na rodada…
- **DEC-1536** (2026-12-24): **O aviso de carga máxima do assistente diz 999 kg, na unidade de cada pessoa:** "A carga vai até 999 kg" ou "2.202,4 lb". O texto deixa de escrever a unidade, que vai no parâmetro; contratos, dados de exemplo e protótipo do 04 passam de 1.000 para 999 kg
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-CONVERSA-010` | O histórico de conversa é privado de cada usuário; nenhum outro membro o vê. O usuário pode apagar uma conversa ou todas a qualquer momento; retenção de 90 dias sem mensagens novas (`RNF-PRIV-007`). Excluir a conta apaga o histórico (`RN-IDF-AUTH-010`). Apagar a conversa não desfaz ações nem apaga o registro de auditoria (`RN-IA-LIMITES-010`). |
| `RN-IA-CONVERSA-012` | O título da conversa é o começo do primeiro pedido (até 60 caracteres), definido pelo sistema. Ao reabrir uma conversa, confirmações e propostas pendentes aparecem como encerradas: nada antigo pode ser confirmado. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-PRIV-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-PRIV-007](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0014](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0014-privacidade-retencao-e-amostragem-da-telemetria.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Lista de conversas | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/conversacao/src/test/kotlin/com/myfamilypal/feature/conversacao/RfIaConversa009Test.kt` |
| C02 Histórico privado | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/conversacao/src/test/kotlin/com/myfamilypal/feature/conversacao/RfIaConversa009Test.kt` |
| C03 Retomar uma conversa | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/conversacao/src/test/kotlin/com/myfamilypal/feature/conversacao/RfIaConversa009Test.kt` |
| C04 Nova conversa | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/conversacao/src/test/kotlin/com/myfamilypal/feature/conversacao/RfIaConversa009Test.kt` |
| C05 Apagar uma conversa | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/conversacao/src/test/kotlin/com/myfamilypal/feature/conversacao/RfIaConversa009Test.kt` |
| C06 Apagar todas as conversas | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/conversacao/src/test/kotlin/com/myfamilypal/feature/conversacao/RfIaConversa009Test.kt` |
| C07 Retenção | provável N/A | Mockado | `codigo/apps/app-android/feature/conversacao/src/test/kotlin/com/myfamilypal/feature/conversacao/RfIaConversa009Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-CONVERSA-009] <título do cenário>`, para `grep -r RF-IA-CONVERSA-009 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-CONVERSA-009.md](../../../../06-qualidade/validacoes/04-assistente-ia/conversacao/RF-IA-CONVERSA-009.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-CONVERSA-009 --componentes agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-CONVERSA-009` | `68cabb9ff29d7dbd` |
| Cenário | `Apagar todas as conversas` | `79c92b103d0bc08b` |
| Cenário | `Apagar uma conversa` | `6b54205534c6ee8a` |
| Cenário | `Histórico privado` | `a021747d00ea9881` |
| Cenário | `Lista de conversas` | `58b5e6daf66ce16f` |
| Cenário | `Nova conversa` | `3b1d17ddfaba8a1b` |
| Cenário | `Retenção` | `923a0fb7ebbd626b` |
| Cenário | `Retomar uma conversa` | `d44e0d652121afd7` |
| RN | `RN-IA-CONVERSA-010` | `09c6925c0e6f7070` |
| RN | `RN-IA-CONVERSA-012` | `f378bb0f316ec9cb` |
| Contrato | `codigo/contratos/agent/commands/DeleteAllConversations.v1.json` | `276bb02d600f27a3` |
| Contrato | `codigo/contratos/agent/commands/DeleteConversation.v1.json` | `61b4bff585f360e2` |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `7a7d205e10a6f4ef` |
| Contrato | `codigo/contratos/agent/queries/ListConversations.v1.json` | `824af32d7973bf2e` |
| Tela | `assistente-ia/Assistente` | `532708e7e2673885` |
| Tela | `assistente-ia/HistoricoConversas` | `05bfe4559bffbaff` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `ChatBubble` | `67acb76a2d00f116` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `Composer` | `87b07821f778a31d` |
| Componente | `ConfirmCard` | `ea39d622ca63897c` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProposalCard` | `13e998fd1685dcf7` |
| Componente | `RestTimer` | `863e1849bde4e57a` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `StatGroup` | `cc5cce7564c42049` |
| Componente | `StepProgress` | `31f512198ce7e7a4` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Componente | `ViewCard` | `afaced133da0ed21` |
| Componente | `WorkoutCoach` | `9185ee181e1e1f1e` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.

A entrada "Conectar outra IA" é do `RF-IA-MCP-002` e só aparece para quem foi liberado. O histórico privado (C02) ainda não tem jornada, que pede uma segunda conta.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (3fa8c3a3→6b54d36f); Tela `assistente-ia/Assistente` (0bbfe71b→ca973703) |
| 2026-12-13 | base alterada | Componente `Checkbox` (novo); Componente `RestTimer` (novo); Componente `StatGroup` (novo); Componente `StepProgress` (novo); Componente `ViewCard` (novo); Componente `WorkoutCoach` (novo); Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6b54d36f→70963a04); Tela `assistente-ia/Assistente` (ca973703→2fe5177e) |
| 2026-12-13 | base alterada | Tela `assistente-ia/Assistente` (2fe5177e→4fb9a3bb) |
| 2026-12-13 | base alterada | Componente `WorkoutCoach` (6fdf5e5c→9185ee18); Tela `assistente-ia/Assistente` (4fb9a3bb→0bc9a1af) |
| 2026-12-13 | base alterada | Componente `NavigationRail` (1ef68b25→4feab192) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (70963a04→6081e6d6) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4); Componente `RestTimer` (14d6d037→863e1849); Componente `StepProgress` (84ba4408→31f51219) |
| 2026-12-22 | base alterada | Componente `Chip` (e8dd6477→7b4bc821); Tela `assistente-ia/Assistente` (0bc9a1af→4eeb0ef7); Tela `assistente-ia/HistoricoConversas` (b9b50dc0→bc492838) |
| 2026-12-23 | base alterada | Tela `assistente-ia/Assistente` (4eeb0ef7→4291e92c) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f); Tela `assistente-ia/Assistente` (4291e92c→cb461d76); Tela `assistente-ia/HistoricoConversas` (bc492838→94474f16) |
| 2026-12-24 | base alterada | Tela `assistente-ia/HistoricoConversas` (94474f16→05bfe455) |
| 2026-12-24 | base alterada | Tela `assistente-ia/Assistente` (cb461d76→d9702e49) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6081e6d6→7a7d205e); Tela `assistente-ia/Assistente` (d9702e49→532708e7) |
| 2027-01-01 | status a fazer → implementada | Levar os RFs novos da alimentação ao Android |
