---
id: ESP-RF-ALI-COMPRAS-002-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Levar a lista de compras ao Android e iPhone
rf: RF-ALI-COMPRAS-002
componente: app-android
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [app-android]
base: c7fda83d9226d992
atualizado: 2027-01-02
---

# RF-ALI-COMPRAS-002 · app-android — Receber na lista os ingredientes do cardápio aprovado

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-COMPRAS-002](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-002--receber-na-lista-os-ingredientes-do-cardápio-aprovado) · capacidade `lista-de-compras` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro adulto, quero que os ingredientes do cardápio entrem na lista quando eu o aprovo, para não montar a lista de cabeça nem somar receita por receita.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r22 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Cardapio, ListaDeCompras |
| Componentes do design system em `3-aprovado` | ✅ | 24 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-42, ALI-P-45 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:lista-de-compras` em `codigo/apps/app-android/feature/lista-de-compras/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/lista-de-compras/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-ApproveWeeklyMenu` | envia (`POST`, com `Idempotency-Key` por tentativa) | [ApproveWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/ApproveWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-PrepareShoppingList` | envia (`POST`, com `Idempotency-Key` por tentativa) | [PrepareShoppingList.v1.json](../../../../codigo/contratos/nutrition/commands/PrepareShoppingList.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetShoppingList` | consulta (`GET`); respeita a consistência eventual | [GetShoppingList.v1.json](../../../../codigo/contratos/nutrition/queries/GetShoppingList.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Cardapio](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/README.md) | `semana`, `semanaAtendida`, `semanaFlexivel`, `guia`, `vazio`, `gerar`, `gerando`, `rascunho`, `avisos`, `doisAvisos`, `aprovar`, `aprovado`, `refeicao`, `refeicaoFlexivel`, `trocarReceita`, `duplicarRefeicao`, `duplicarSemana`, `semanaPassada`, `hoje`, `hojeFlexivel` | compact, medium, expanded, large | [Cardapio.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/Cardapio.dc.html) | 3-aprovado |
| [ListaDeCompras](../../../../05-design/telas/3-aprovado/alimentacao/ListaDeCompras/README.md) | `lista`, `adicionar`, `editar`, `removido`, `comprados`, `limpo`, `arrastar`, `mover`, `vazia`, `carregando`, `semConexao` | compact, medium, expanded, large | [ListaDeCompras.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/ListaDeCompras/ListaDeCompras.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Cardapio | compact | TabBar (inferior) (6 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| Cardapio | medium | NavigationRail | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| Cardapio | expanded | NavigationRail (9 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| Cardapio | large | rail expandido (gaveta) (9 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| ListaDeCompras | compact | sem navegação | 1 | — | — | o próprio |
| ListaDeCompras | medium | NavigationRail | 1 | — | — | o próprio |
| ListaDeCompras | expanded | NavigationRail | 1 | — | — | o próprio |
| ListaDeCompras | large | rail expandido (gaveta) | 1 | — | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Accordion | [Accordion/app-android.md](../../../00-design-system/Accordion/app-android.md) | 3-aprovado |
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| BannerStack | [BannerStack/app-android.md](../../../00-design-system/BannerStack/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Chip | [Chip/app-android.md](../../../00-design-system/Chip/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| MealCard | [MealCard/app-android.md](../../../00-design-system/MealCard/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-android.md](../../../00-design-system/SegmentedControl/app-android.md) | 3-aprovado |
| SetupGuide | [SetupGuide/app-android.md](../../../00-design-system/SetupGuide/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Skeleton | [Skeleton/app-android.md](../../../00-design-system/Skeleton/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Cardapio | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Cardapio | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-4` | `MfpAvatar` | ✓ |
| Cardapio | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| Cardapio | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Cardapio | `mfp-banner-stack` | `collapsed`, `expanded` | `MfpBannerStack` | ✓ |
| Cardapio | `mfp-button` | `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| Cardapio | `mfp-card` | — | `MfpCard` | ✓ |
| Cardapio | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Cardapio | `mfp-chip` | — | `MfpChip` | ✓ |
| Cardapio | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Cardapio | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| Cardapio | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| Cardapio | `mfp-field` | — | `MfpField` | ✓ |
| Cardapio | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Cardapio | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| Cardapio | `mfp-macro-bar` | — | `MfpMacroBar` | ✓ |
| Cardapio | `mfp-meal-card` | — | `MfpMealCard` | ✓ |
| Cardapio | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Cardapio | `mfp-progress` | `indeterminate` | `MfpProgressBar` | ✓ |
| Cardapio | `mfp-progress-label` | — | `MfpProgressLabel` | falta |
| Cardapio | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| Cardapio | `mfp-setup-guide` | — | `MfpSetupGuide` | ✓ |
| Cardapio | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| Cardapio | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Cardapio | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Cardapio | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| ListaDeCompras | `mfp-accordion` | — | `MfpAccordion` | ✓ |
| ListaDeCompras | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| ListaDeCompras | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| ListaDeCompras | `mfp-button` | `outline`, `primary`, `text` | `MfpButton` | ✓ |
| ListaDeCompras | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| ListaDeCompras | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| ListaDeCompras | `mfp-field` | — | `MfpField` | ✓ |
| ListaDeCompras | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| ListaDeCompras | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| ListaDeCompras | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| ListaDeCompras | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| ListaDeCompras | `mfp-skeleton` | — | `MfpSkeleton` | ✓ |
| ListaDeCompras | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| ListaDeCompras | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| ListaDeCompras | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- Cardapio: `.sx-members`: gap 8px · padding 2px 0 4px
- Cardapio: `.sx-section`: width 100%
- Cardapio: `.sx-stack`: gap 12px · min-width 0
- Cardapio: `.sx-split`: gap 16px
- Cardapio: `.sx-grid`: gap 12px
- Cardapio: `.sx-day`: gap 8px
- Cardapio: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- Cardapio: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- Cardapio: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- Cardapio: `.sx-dock`: gap 10px · width 100%
- Cardapio: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- Cardapio: `.sx-fields`: gap 16px
- Cardapio: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Cardapio: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- Cardapio: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- Cardapio: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Cardapio: `.sx-big small`: font 500 14px/1 "DM Sans"
- Cardapio: `.sx-chips`: gap 8px
- Cardapio: `.sx-photo`: border-radius 16px
- Cardapio: `.sx-photo svg`: width 40px · height 40px
- Cardapio: `.sx-fieldset`: margin 0 · padding 0 · border 0 · gap 8px
- Cardapio: `.sx-fieldset > legend`: padding 0 · margin-bottom 4px
- Cardapio: `.sx-qty`: gap 12px
- Cardapio: `.sx-row`: gap 12px
- Cardapio: `.sx-seal`: gap 4px 8px · margin-bottom 4px
- Cardapio: `.sx-met svg`: width 14px · height 14px
- Cardapio: `.sx-flex`: gap 12px
- Cardapio: `.sx-own`: margin-top 8px
- Cardapio: `.sx-flex .mfp-field__input`: width 100%
- Cardapio: `.sx-fab-space`: height 72px
- ListaDeCompras: `.sx-list`: margin 0 · padding 0
- ListaDeCompras: `.sx-row-item`: min-height 52px · border-radius 12px
- ListaDeCompras: `.sx-grip-space`: width 44px
- ListaDeCompras: `.sx-check`: width 36px
- ListaDeCompras: `.sx-text`: min-width 0 · gap 12px · min-height 44px · padding 11px 0 11px 6px · border 0 · font 400 16px/1.4 "DM Sans"
- ListaDeCompras: `.sx-name`: min-width 0
- ListaDeCompras: `.sx-qty`: font-size 15px
- ListaDeCompras: `.sx-input`: min-width 0
- ListaDeCompras: `.sx-add`: gap 12px · width 100% · min-height 52px · padding 0 0 0 38px · border 0 · font 500 16px/1.4 "DM Sans"
- ListaDeCompras: `.sx-add svg`: width 22px · height 22px
- ListaDeCompras: `.sx-done`: margin-top 12px
- ListaDeCompras: `.sx-skel__row`: gap 14px · min-height 52px · padding-left 38px
- ListaDeCompras: `.sx-skel__box`: width 24px · height 24px · border-radius 7px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `cardapio-aprovado` | Cardapio `aprovado` | compact | — |
| `compras-lista` | ListaDeCompras `lista` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-061** (2026-12-13): Com o responsável ausente, a thread segue a decisão que parecer correta e só documenta; ele pode desfazer depois. Aplicado no módulo 02: os ajustes de frase da r07 contam como aprovados; a tela Cardapio ganha a cobertura por macro que o RF pede (DIV-082); MetaNutricional e Diario ganham "Ajustar" e "Planejado"; o PR…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-1160** (2026-12-23): (Faixa DEC-1160 a DEC-1179 para a thread do passivo de E2E.) **O PR 467 entra na `main` com o visual do Android da Alimentação abaixo de 95%**, como exceção ao portão G0 só para este PR. Os bloqueios do `gate` são todos de aderência ao protótipo; os de teste, caso, captura e pacote continuam valendo. Nenhuma captura…
- **DEC-1220** (2026-12-23): (Faixa DEC-1220 a DEC-1239 da lista de compras.) **Lista de compras automática, simples como uma nota de lista.** Os ingredientes entram sozinhos quando o cardápio da semana é aprovado. Todo membro com conta, inclusive o dependente, edita a lista. Marcar exige conexão, como no resto do app. Os alimentos do dia a dia…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, di… _(vigente; as escolhas da thread estão a revisar)_
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1953** (2026-12-25): **Rodada r27 do 02 aprovada, com as sugestões das duas perguntas.** Onde o cenário era mais antigo que a tela aprovada, vale a tela: porção do item base, cadastro numa página, alérgenos depois de salvar, explicação sem meta, gramas e % por macro, sem "Restaurar" nas calorias, ingrediente sem fibras, "Criar receita"…
- **DEC-1954** (2026-12-25): **Quando o cardápio diz "Meta atendida" (rodada r28 do 02).** Cada macro entre 90% e 110% da meta ganha ✓; o selo "Meta atendida" só aparece quando as calorias e todos os macros da meta da pessoa estão nessa faixa. Alternativa recusada: o selo olhar só as calorias, porque diria "atendida" com gordura em 127%
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2012** (2026-12-25): **Exceção do portão de código só para o PR 776 e só para a captura `biblioteca-exercicios-detalhe` do Android** (clara 71,1%, escura 74,5%). Falta nela o cartão "Vídeo da família" (`RF-SAU-EXERCICIO-007`), que o app Android ainda não tem. A nota já era essa na `main` (71,2% e 75,1%), e o PR não mexe nesse desenho. A…
- **DEC-2013** (2026-12-25): **O PR 792 entra sem o resultado das suítes inteiras de aparelho do `03-saude-e-exercicios`**, como exceção ao portão G0 só para este PR, no molde da DEC-1991. Suítes cobertas: `app-android/maestro` e `app-android/e2e` (resultado velho) e `app-ios/maestro` e `app-ios/e2e` (sem resultado). O PR só acrescenta a jornad…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-COMPRAS-002` | **Dois tipos de item, com a mesma aparência.** O **item do cardápio** é um alimento com a quantidade ao lado, calculada pelo app. O **item escrito** é um texto livre de 1 a 120 caracteres; se a pessoa quer uma quantidade, escreve no texto ("Leite 2 L"). Confirmar no teclado ou sair do campo salva. O app não tenta ligar um item escrito a um alimento, então "Frango" escrito e "Peito de frango" do cardápio são duas linhas. |
| `RN-ALI-COMPRAS-003` | **Quando os ingredientes entram:** ao **aprovar** o cardápio de uma semana, sem outro toque (decidido em 2026-12-23, ALI-P-42). Rascunho não mexe na lista. Contam os dias **a partir do dia da primeira aprovação** daquela semana: aprovar na quarta não traz a segunda e a terça. No primeiro uso, a lista já abre com o que falta dos cardápios aprovados da semana atual e das próximas. |
| `RN-ALI-COMPRAS-004` | **Quanto entra:** para cada ingrediente de cada refeição, a quantidade por porção da receita × as porções de cada membro (`RN-ALI-CARDAPIO-004`), com os ingredientes flexíveis na quantidade ajustada (`RN-ALI-CARDAPIO-017`, `-018`). O alimento que está direto no cardápio (`RN-ALI-ALIMENTO-021`) e o alimento composto (`RN-ALI-ALIMENTO-020`) entram também; o composto entra pelos ingredientes dele. Os alimentos do dia a dia (`RN-ALI-MACRO-017`) não entram (decidido em 2026-12-23, ALI-P-45). |
| `RN-ALI-COMPRAS-005` | **Um alimento, uma linha:** o mesmo alimento em várias refeições, ou em duas semanas aprovadas, vira uma linha com a soma. |
| `RN-ALI-COMPRAS-006` | **Quantidade fácil de comprar:** em g ou mL, na unidade configurada no app (`RN-ALI-ALIMENTO-011`), arredondada **para cima** ao múltiplo de 5; a partir de 1.000, em kg ou L com até duas casas, também para cima. Se todas as receitas usam o alimento na **mesma medida própria** dele (unidade, grande, caixinha, fatia), mostra essa medida, arredondada para cima ao inteiro. Xícara e colher são medidas de cozinha: aparecem em g ou mL. O arredondamento é só na exibição. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Aprovar o cardápio preenche a lista | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/lista-de-compras/src/test/kotlin/com/myfamilypal/feature/lista-de-compras/RfAliCompras002Test.kt` |
| C02 Rascunho não mexe na lista | cobre | E2E | `codigo/apps/app-android/feature/lista-de-compras/src/test/kotlin/com/myfamilypal/feature/lista-de-compras/RfAliCompras002Test.kt` |
| C03 O mesmo alimento em duas receitas | cobre | E2E | `codigo/apps/app-android/feature/lista-de-compras/src/test/kotlin/com/myfamilypal/feature/lista-de-compras/RfAliCompras002Test.kt` |
| C04 Aprovar no meio da semana | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/lista-de-compras/src/test/kotlin/com/myfamilypal/feature/lista-de-compras/RfAliCompras002Test.kt` |
| C05 Ingrediente flexível ajustado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/lista-de-compras/src/test/kotlin/com/myfamilypal/feature/lista-de-compras/RfAliCompras002Test.kt` |
| C06 Unidade configurada no app | cobre | Mockado, E2E | `codigo/apps/app-android/feature/lista-de-compras/src/test/kotlin/com/myfamilypal/feature/lista-de-compras/RfAliCompras002Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-COMPRAS-002] <título do cenário>`, para `grep -r RF-ALI-COMPRAS-002 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-COMPRAS-002.md](../../../../06-qualidade/validacoes/02-alimentacao/lista-de-compras/RF-ALI-COMPRAS-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-COMPRAS-002 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-COMPRAS-002` | `cbf719a50987af13` |
| Cenário | `Aprovar no meio da semana` | `ac79a8f51e27151a` |
| Cenário | `Aprovar o cardápio preenche a lista` | `2c773ba1f2f2139d` |
| Cenário | `Ingrediente flexível ajustado` | `2253919a6ad33536` |
| Cenário | `O mesmo alimento em duas receitas` | `5335286ae7897f5f` |
| Cenário | `Rascunho não mexe na lista` | `6c3cb85e0847f74f` |
| Cenário | `Unidade configurada no app` | `cb97859f9d23405e` |
| RN | `RN-ALI-COMPRAS-002` | `a6960a7de0e4ac08` |
| RN | `RN-ALI-COMPRAS-003` | `af042c941d552439` |
| RN | `RN-ALI-COMPRAS-004` | `c06aa2b396c0fac1` |
| RN | `RN-ALI-COMPRAS-005` | `d25ede89926fad18` |
| RN | `RN-ALI-COMPRAS-006` | `656b26995f3adb53` |
| Contrato | `codigo/contratos/nutrition/commands/ApproveWeeklyMenu.v1.json` | `5dd29ca38f080cbc` |
| Contrato | `codigo/contratos/nutrition/commands/PrepareShoppingList.v1.json` | `736ee1280774420a` |
| Contrato | `codigo/contratos/nutrition/events/WeeklyMenuApproved.v1.json` | `7d87be2ae0a1240e` |
| Contrato | `codigo/contratos/nutrition/queries/GetShoppingList.v1.json` | `319a093f23fa5c47` |
| Tela | `alimentacao/Cardapio` | `e7483a7e2f2c5d33` |
| Tela | `alimentacao/ListaDeCompras` | `4c24bbb93344952c` |
| Componente | `Accordion` | `ceea928c8d42482f` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `BannerStack` | `9d22d682b2284825` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MealCard` | `9641d3c1801d0c47` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Skeleton` | `8c231d77db883013` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
- O código fica em `:feature:menu`, e não num `:feature:lista-de-compras`: a lista abre pelo Cardápio e usa a mesma porta `MenuGateway`, e um módulo de feature não pode depender de outro.
- Cada mudança aparece na hora e vai ao serviço em fila, uma por vez; a lista é relida quando a última é respondida.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Tela `alimentacao/ListaDeCompras` (97830bac→4c24bbb9) |
| 2026-12-24 | base alterada | Tela `alimentacao/Cardapio` (0b7b890f→c3860d37) |
| 2026-12-24 | status a fazer → em implementação | Levar a lista de compras ao Android e iPhone |
| 2026-12-26 | base alterada; status em implementação → a atualizar | Tela `alimentacao/Cardapio` (c3860d37→e7483a7e) |
| 2027-01-02 | status a atualizar → implementada |  |
