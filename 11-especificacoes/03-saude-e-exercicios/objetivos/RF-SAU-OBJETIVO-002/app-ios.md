---
id: ESP-RF-SAU-OBJETIVO-002-app-ios
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-OBJETIVO-002
componente: app-ios
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [app-ios]
base: 9b266ad569d260f3
atualizado: 2026-12-30
---

# RF-SAU-OBJETIVO-002 · app-ios — Criar objetivo

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-OBJETIVO-002](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario/README.md#rf-sau-objetivo-002--criar-objetivo) · capacidade `objetivos` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como membro adulto, quero criar um objetivo com valor atual, alvo e prazo, para acompanhar meu avanço.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r41 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Objetivos |
| Componentes do design system em `3-aprovado` | ✅ | 19 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-06, SAU-P-38 |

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

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `MFPContracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Objetivos](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Objetivos/README.md) | `lista`, `vazio`, `criarTipo`, `criarMedida`, `criarValores`, `criado`, `alvoAtingido`, `acoes`, `editar`, `concluidos`, `arquivados`, `excluir`, `excluirSimples`, `dependente`, `avisoDependente`, `outroAdulto`, `dependenteProprio`, `treinoEmAndamento`, `treinoDescanso`, `treinoPausado`, `treinoDoTheo` | compact, medium, expanded, large | [Objetivos.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Objetivos/Objetivos.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Objetivos | compact | TabBar (inferior) (4 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| Objetivos | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Objetivos | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Objetivos | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-ios.md](../../../00-design-system/ActionDock/app-ios.md) | 3-aprovado |
| Avatar | [Avatar/app-ios.md](../../../00-design-system/Avatar/app-ios.md) | 3-aprovado |
| Badge | [Badge/app-ios.md](../../../00-design-system/Badge/app-ios.md) | 3-aprovado |
| Banner | [Banner/app-ios.md](../../../00-design-system/Banner/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| Checkbox | [Checkbox/app-ios.md](../../../00-design-system/Checkbox/app-ios.md) | 3-aprovado |
| Chip | [Chip/app-ios.md](../../../00-design-system/Chip/app-ios.md) | 3-aprovado |
| EmptyState | [EmptyState/app-ios.md](../../../00-design-system/EmptyState/app-ios.md) | 3-aprovado |
| Field | [Field/app-ios.md](../../../00-design-system/Field/app-ios.md) | 3-aprovado |
| IconButton | [IconButton/app-ios.md](../../../00-design-system/IconButton/app-ios.md) | 3-aprovado |
| ListItem | [ListItem/app-ios.md](../../../00-design-system/ListItem/app-ios.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-ios.md](../../../00-design-system/NavigationRail/app-ios.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-ios.md](../../../00-design-system/ProgressBar/app-ios.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-ios.md](../../../00-design-system/SegmentedControl/app-ios.md) | 3-aprovado |
| SessionBar | [SessionBar/app-ios.md](../../../00-design-system/SessionBar/app-ios.md) | 3-aprovado |
| Sheet | [Sheet/app-ios.md](../../../00-design-system/Sheet/app-ios.md) | 3-aprovado |
| Snackbar | [Snackbar/app-ios.md](../../../00-design-system/Snackbar/app-ios.md) | 3-aprovado |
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

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `objetivos-criar-tipo` | Objetivos `criarTipo` | compact | — |
| `objetivos-criar-medida` | Objetivos `criarMedida` | compact | — |
| `objetivos-criar-valores` | Objetivos `criarValores` | compact | — |
| `objetivos-criado` | Objetivos `criado` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-001** (2026-12-11): No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo transparente, não como `alert`)
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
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
| `RN-SAU-OBJETIVO-001` | Um **objetivo** pertence a **um membro** e tem: tipo, título (1 a 80 caracteres; padrão gerado, ex.: "Chegar a 78 kg", editável), valor inicial, valor-alvo, unidade, prazo (opcional, data futura na criação) e estado. Pode haver vários objetivos ativos ao mesmo tempo. |
| `RN-SAU-OBJETIVO-002` | **Tipos** (decidido em 2026-12-09, SAU-P-06): **peso corporal** (unidade kg); **medida corporal** (uma medida do catálogo [`ART-MEDIDAS`](../../../../_artefatos/catalogo-de-medidas/README.md): gordura corporal em %, circunferências em cm ou dobras cutâneas em mm; revisto em 2026-12-10, revisão r02); **outro/desempenho** (nome e unidade livres, ex.: "Corrida 5 km" em min; "Nadar 1.500 m contínuos" em min, alvo 30; "Nadar contínuo" em m, alvo 2.000). Valores armazenados em unidades internacionais (kg, cm); a exibição e a entrada seguem a unidade configurada no app (PQ-147). Tipo, nome da medida e unidade não mudam depois de criado. Valores positivos, até duas casas decimais. |
| `RN-SAU-OBJETIVO-003` | O **valor inicial** é obrigatório e vira o primeiro registro de progresso (data de criação); quando já há outro objetivo ativo da mesma medida, vale a `RN-SAU-PROGRESSO-008`. O **valor atual** é o registro mais recente (`RN-SAU-PROGRESSO-003`). O alvo deve ser diferente do valor inicial; a **direção** (reduzir ou aumentar) é deduzida da comparação entre alvo e valor inicial. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-CQRS-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0019](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0019-eventos-com-eventbridge-sqs-e-outbox.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Objetivo de peso | provável N/A | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002Tests.swift` |
| C02 Medida corporal | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002Tests.swift` |
| C03 Desempenho | provável N/A | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002Tests.swift` |
| C04 Alvo igual ao valor atual | provável N/A | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002Tests.swift` |
| C05 Dependente com conta vinculada | provável N/A | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002Tests.swift` |
| C06 Outro objetivo da mesma medida | cobre | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauObjetivo002Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-OBJETIVO-002] <título do cenário>`, para `grep -r RF-SAU-OBJETIVO-002 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-OBJETIVO-002.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/objetivos/RF-SAU-OBJETIVO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-OBJETIVO-002 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-OBJETIVO-002` | `b0781063d71f6287` |
| Cenário | `Alvo igual ao valor atual` | `6b6d92577c38002e` |
| Cenário | `Dependente com conta vinculada` | `d8a87080b9434a0c` |
| Cenário | `Desempenho` | `7401d16ba6c2e699` |
| Cenário | `Medida corporal` | `8a6402417fc4f25d` |
| Cenário | `Objetivo de peso` | `330b1f2d18296bcc` |
| Cenário | `Outro objetivo da mesma medida` | `9c1c0d501654bce5` |
| RN | `RN-SAU-OBJETIVO-001` | `12fc1cb159bee827` |
| RN | `RN-SAU-OBJETIVO-002` | `aa107af6e4c94add` |
| RN | `RN-SAU-OBJETIVO-003` | `788cf2efa85fa503` |
| Contrato | `codigo/contratos/health/commands/CreateGoal.v1.json` | `a226d4a321925ed8` |
| Contrato | `codigo/contratos/health/events/GoalCreated.v1.json` | `869ff5bc3aa39b6f` |
| Contrato | `codigo/contratos/health/events/ProgressRecorded.v1.json` | `568a86a898c9f878` |
| Tela | `saude-e-exercicios/Objetivos` | `20b03e47f0d6a97d` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `SessionBar` | `ec1771b240ca363b` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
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
| 2026-12-12 | base alterada | Cenário `Desempenho` (42123303→7401d16b); Componente `NavigationRail` (1ef68b25→4feab192); Componente `Sheet` (893ee580→d93df143); Contrato `codigo/contratos/health/commands/CreateGoal.v1.json` (2baf8785→a226d4a3); Contrato `codigo/contratos/health/events/GoalCreated.v1.json` (a4fc46a8→e2a727f0); Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` (5c9f5321→3d9d807a); Tela `saude-e-exercicios/Objetivos` (60836eb1→6727f760) |
| 2026-12-12 | base alterada | Tela `saude-e-exercicios/Objetivos` (6727f760→2e5e69d4) |
| 2026-12-13 | status a fazer → implementada |  |
| 2026-12-16 | base alterada; status implementada → a atualizar | Componente `ActionDock` (8b6041c4→d67f7589); Componente `Sheet` (d93df143→3bc0c698) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-18 | base alterada | Contrato `codigo/contratos/health/events/GoalCreated.v1.json` (e2a727f0→869ff5bc); Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` (3d9d807a→568a86a8); Tela `saude-e-exercicios/Objetivos` (2e5e69d4→3f3266cf) |
| 2026-12-19 | base alterada | Tela `saude-e-exercicios/Objetivos` (3f3266cf→3e59e6f3) |
| 2026-12-19 | base alterada | Componente `Chip` (e8dd6477→7b4bc821); Componente `SessionBar` (novo); Tela `saude-e-exercicios/Objetivos` (3e59e6f3→ef6feba9) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f) |
| 2026-12-23 | base alterada | Tela `saude-e-exercicios/Objetivos` (ef6feba9→d41b5bf0) |
| 2026-12-24 | base alterada | Tela `saude-e-exercicios/Objetivos` (ef6feba9→d41b5bf0) |
| 2026-12-30 | base alterada | Cenário `Outro objetivo da mesma medida` (novo); RF `RF-SAU-OBJETIVO-002` (f0d541b5→b0781063); RN `RN-SAU-OBJETIVO-003` (554f7e1a→788cf2ef); Tela `saude-e-exercicios/Objetivos` (d41b5bf0→20b03e47) |
| 2026-12-30 | status a atualizar → implementada |  |
