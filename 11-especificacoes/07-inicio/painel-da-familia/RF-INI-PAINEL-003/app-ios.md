---
id: ESP-RF-INI-PAINEL-003-app-ios
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar o Início no iPhone
rf: RF-INI-PAINEL-003
componente: app-ios
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario, 10-revisoes-de-requisitos/07-inicio]
afeta: [app-ios]
base: 7768512fd0b7e37e
atualizado: 2027-01-02
---

# RF-INI-PAINEL-003 · app-ios — Widget Cardápio de hoje

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-INI-PAINEL-003](../../../../01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario/README.md#rf-ini-painel-003--widget-cardápio-de-hoje) · capacidade `painel-da-familia` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como membro adulto, quero ver as refeições do cardápio de hoje e qual é a próxima, para saber o que a família vai comer.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-02-r16 (2027-01-02) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | InicioPainel |
| Componentes do design system em `3-aprovado` | ✅ | 14 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: INI-P-28 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeaturePainel-da-familia` em `codigo/apps/app-ios/Packages/Features/Painel-da-familia/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `Sources/MFPFeaturePainel-da-familia/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetWeeklyMenu` | consulta (`GET`); respeita a consistência eventual | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `MFPContracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [InicioPainel](../../../../05-design/telas/3-aprovado/inicio/InicioPainel/README.md) | `vazio`, `guiaAlimentacao`, `guiaSaude`, `andamento`, `acimaDaMeta`, `treinoEmAndamento`, `feito`, `sequenciaZerada`, `erroSaude`, `semConexao`, `carregando` | compact, medium, expanded, large | [InicioPainel.dc.html](../../../../05-design/telas/3-aprovado/inicio/InicioPainel/InicioPainel.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| InicioPainel | compact | TabBar (inferior) | 1 | 2 colunas | — | o próprio |
| InicioPainel | medium | NavigationRail (2 estado(s) diferem) | 1 | 4 colunas | — | o próprio |
| InicioPainel | expanded | NavigationRail (2 estado(s) diferem) | 1 | 3 colunas | — | o próprio |
| InicioPainel | large | rail expandido (gaveta) | 1 | 3 colunas | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/app-ios.md](../../../00-design-system/Avatar/app-ios.md) | 3-aprovado |
| Badge | [Badge/app-ios.md](../../../00-design-system/Badge/app-ios.md) | 3-aprovado |
| Banner | [Banner/app-ios.md](../../../00-design-system/Banner/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| Card | [Card/app-ios.md](../../../00-design-system/Card/app-ios.md) | 3-aprovado |
| Composer | [Composer/app-ios.md](../../../00-design-system/Composer/app-ios.md) | 3-aprovado |
| EnergySummaryCompact | [EnergySummaryCompact/app-ios.md](../../../00-design-system/EnergySummaryCompact/app-ios.md) | 3-aprovado |
| IconButton | [IconButton/app-ios.md](../../../00-design-system/IconButton/app-ios.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-ios.md](../../../00-design-system/NavigationRail/app-ios.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-ios.md](../../../00-design-system/SegmentedControl/app-ios.md) | 3-aprovado |
| SetupGuide | [SetupGuide/app-ios.md](../../../00-design-system/SetupGuide/app-ios.md) | 3-aprovado |
| TabBar | [TabBar/app-ios.md](../../../00-design-system/TabBar/app-ios.md) | 3-aprovado |
| TopBar | [TopBar/app-ios.md](../../../00-design-system/TopBar/app-ios.md) | 3-aprovado |
| Widget | [Widget/app-ios.md](../../../00-design-system/Widget/app-ios.md) | 3-aprovado |

**Mapa da tela para SwiftUI** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; pt = px do protótipo):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| InicioPainel | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-3` | `MfpAvatar` | ✓ |
| InicioPainel | `mfp-badge` | `warning` | `MfpBadge` | ✓ |
| InicioPainel | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| InicioPainel | `mfp-button` | `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| InicioPainel | `mfp-card` | `brand` | `MfpCard` | ✓ |
| InicioPainel | `mfp-composer` | `entry` | `MfpComposer` | falta |
| InicioPainel | `mfp-energy-summary-compact` | — | `MfpEnergySummaryCompact` | ✓ |
| InicioPainel | `mfp-icon-button` | `filled` | `MfpIconButton` | ✓ |
| InicioPainel | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| InicioPainel | `mfp-progress` | — | `MfpProgressBar` | ✓ |
| InicioPainel | `mfp-progress-label` | — | `MfpProgressLabel` | falta |
| InicioPainel | `mfp-segmented` | — | `MfpSegmented` | falta |
| InicioPainel | `mfp-session-bar` | — | `MfpSessionBar` | ✓ |
| InicioPainel | `mfp-setup-guide` | — | `MfpSetupGuide` | ✓ |
| InicioPainel | `mfp-snackbar` | — | `MfpSnackbar` | falta |
| InicioPainel | `mfp-tab-bar` | — | `MfpTabBar (DEC-001)` | ✓ |
| InicioPainel | `mfp-top-bar` | `large` | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |
| InicioPainel | `mfp-widget` | `alimentacao`, `circle`, `done`, `empty`, `off`, `rect`, `saude`, `square`, `streak` | `MfpWidget` | ✓ |
| InicioPainel | `mfp-widget-area` | — | `MfpWidgetArea` | falta |
| InicioPainel | `mfp-widget-celebrate` | — | `MfpWidgetCelebrate` | ✓ |
| InicioPainel | `mfp-widget-grid` | — | `MfpWidgetGrid` | ✓ |
| InicioPainel | `mfp-widget-list` | — | `MfpWidgetList` | ✓ |
| InicioPainel | `mfp-widget-meal` | `next`, `past` | `MfpWidgetMeal` | ✓ |
| InicioPainel | `mfp-widget-meals` | — | `MfpWidgetMeals` | ✓ |
| InicioPainel | `mfp-widget-member` | — | `MfpWidgetMember` | ✓ |
| InicioPainel | `mfp-widget-members` | — | `MfpWidgetMembers` | ✓ |
| InicioPainel | `mfp-widget-plan` | — | `MfpWidgetPlan` | ✓ |
| InicioPainel | `mfp-widget-week` | — | `MfpWidgetWeek` | ✓ |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- InicioPainel: `.pnl-composer`: padding-inline 0
- InicioPainel: `.pnl-skel`: border-radius 28px
- InicioPainel: `.pnl-skel--rect`: height 168px
- InicioPainel: `.pnl-skel--energy`: height 72px
- InicioPainel: `.pnl-energy`: border-radius 28px
- InicioPainel: `.wdg-large .mfp-widget`: min-height 0
- InicioPainel: `.wdg-large .mfp-widget--empty .mfp-widget__label, .wdg-large .mfp-widget .mfp-widget__meta`: max-width none
- InicioPainel: `.wdg-large .mfp-widget__title, .wdg-large .mfp-widget--circle .mfp-widget__title`: font-size 22px
- InicioPainel: `.wdg-large .mfp-widget__value, .wdg-large .mfp-widget--circle .mfp-widget__value`: font-size 40px · line-height 1.1
- InicioPainel: `.wdg-large .mfp-widget__label`: font-size 28px
- InicioPainel: `.wdg-large .mfp-widget__meta, .wdg-large .mfp-widget--circle .mfp-widget__meta`: font-size 25px · line-height 1.3
- InicioPainel: `.wdg-large .mfp-widget--circle`: column-gap 16px · row-gap 0 · max-width none · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 28px
- InicioPainel: `.wdg-large .mfp-widget--circle .mfp-widget__head`: gap 8px · margin-bottom 8px
- InicioPainel: `.wdg-large .mfp-widget--circle .mfp-widget__icon`: width 28px · height 28px
- InicioPainel: `.wdg-large .mfp-widget--circle::before, .wdg-large .mfp-widget--circle.mfp-widget--empty::before`: width 72px · height 72px
- InicioPainel: `.wdg-large .mfp-widget-meal`: font-size 24px
- InicioPainel: `.wdg-large .mfp-widget-list li, .wdg-large .mfp-widget-member__meta`: font-size 24px
- InicioPainel: `.wdg-large .mfp-widget-member__name`: font-size 25px
- InicioPainel: `.wdg-large .mfp-widget-week__day, .wdg-large .mfp-widget-plan__day`: font-size 22px
- InicioPainel: `.wdg-large .mfp-widget .mfp-badge, .wdg-large .mfp-widget .mfp-button`: font-size 24px · height auto
- InicioPainel: `.wdg-large .mfp-widget__head:has(.mfp-badge) .mfp-widget__title`: min-width min-content

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `painel-vazio` | InicioPainel `vazio` | compact | — |
| `painel-andamento` | InicioPainel `andamento` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-001** (2026-12-11): No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo transparente, não como `alert`)
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-2047** (2026-12-26): **O PR 812 entra sem o resultado da suíte `app-ios/e2e` e sem a captura iOS `meta-nutricional-dia-a-dia` no portão.** A correção do achado 1 da revisão muda o `UnbalancedSplit` em `MemberSettingsViews.swift`, e por isso o portão passa a contar RF-ALI-MACRO-009 como tocado e a cobrar a capacidade 02/macros-por-membro…
- **DEC-2049** (2026-12-26): **A exceção da DEC-2040 vale também para o PR 805.** O PR entra com 6 pendências do `RF-SAU-TREINO-001` no iOS: registro a revalidar, casos C01 a C03 sem teste mockado, e a aderência abaixo de 95% em `ios-treinos-plano-plano-semanal-expanded-nativo.png` e `ios-treinos-plano-plano-semanal-large-nativo.png`. As três c…
- **DEC-2240** (2026-12-26): **O PR do iPhone que junta e substitui os PRs 805 e 806 pode entrar sem os casos C05 a C08 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Dona: a thread do login por senha nos apps, que os entrega no terceiro PR do iPhone, logo d…
- **DEC-2388** (2026-12-31): **Com letra de acessibilidade nos apps, os widgets do Início mudam de arranjo para nada ser cortado.** Só nessa faixa (iPhone: `accessibility1` em diante; Android: escala de fonte a partir de 1,5): cada widget ocupa a linha inteira; o circular vira cartão, com o anel ao lado do texto; as refeições de "Cardápio de ho…
- **DEC-2433** (2026-12-28): **O PR 916 pode entrar sem os casos C05 a C07 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Motivo: o PR entrega o C08 (Google recusado ou de outra conta), e o login por senha ainda não existe no iPhone. Dona: a thread "Levar o…
- **DEC-2601** (2026-12-31): **O PR 1101 pode entrar com 17 itens do portão em aberto no iPhone:** (1) 8 itens dos cenários novos da rodada r37: `RF-ALI-RESTRICAO-004` C05 e C06 (restrições de alguém que não foram lidas, na página da refeição e ao trocar a receita) e `RF-ALI-DIARIO-006` C08 (prato que saiu do catálogo). Dona: a thread "Levar os…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-INI-PAINEL-004` | **Cardápio de hoje:** as refeições do cardápio do dia na ordem do dia; a próxima, pela janela de `RN-INI-RESUMO-003`, aparece em destaque com o nome do prato; as anteriores aparecem como passadas. O selo "Rascunho" segue `RN-ALI-CARDAPIO-002`. Sem cardápio na semana atual, o widget fica vazio com "Gerar cardápio". Com cardápio, tocar abre a tela "Hoje" do Cardápio (`RF-ALI-CARDAPIO-011`) (decidido em 2027-01-02, INI-P-28, `DEC-2706`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Próxima refeição em destaque | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Painel-da-familia/Tests/MFPFeaturePainel-da-familiaTests/RfIniPainel003Tests.swift` |
| C02 Cardápio em rascunho | cobre | Unitário, Screenshot | `codigo/apps/app-ios/Packages/Features/Painel-da-familia/Tests/MFPFeaturePainel-da-familiaTests/RfIniPainel003Tests.swift` |
| C03 Semana sem cardápio | provável N/A | Unitário, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Painel-da-familia/Tests/MFPFeaturePainel-da-familiaTests/RfIniPainel003Tests.swift` |
| C04 Tocar abre o cardápio de hoje | cobre | Mockado | `codigo/apps/app-ios/Packages/Features/Painel-da-familia/Tests/MFPFeaturePainel-da-familiaTests/RfIniPainel003Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-INI-PAINEL-003] <título do cenário>`, para `grep -r RF-INI-PAINEL-003 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-INI-PAINEL-003.md](../../../../06-qualidade/validacoes/07-inicio/painel-da-familia/RF-INI-PAINEL-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-INI-PAINEL-003 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-INI-PAINEL-003` | `a2afbadd9713c56d` |
| Cenário | `Cardápio em rascunho` | `bad186b1ab79f565` |
| Cenário | `Próxima refeição em destaque` | `6bc19781538f2a6c` |
| Cenário | `Semana sem cardápio` | `9a3b823647c6b678` |
| Cenário | `Tocar abre o cardápio de hoje` | `b6708feca7390563` |
| RN | `RN-INI-PAINEL-004` | `4c1306a32c5d7e5b` |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `a891ebebae4b38fd` |
| Tela | `inicio/InicioPainel` | `99fbdf6f08bd3a49` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Composer` | `87b07821f778a31d` |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Componente | `Widget` | `dd295e73e86eeee8` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do RF aprovado |
| 2026-12-22 | base alterada | Tela `inicio/InicioPainel` (90dcdd98→8e4e2073) |
| 2026-12-24 | base alterada | Componente `Widget` (322dbe14→37e87a4e); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (f039e7e4→02a8cf1e) |
| 2026-12-27 | status a fazer → em implementação | Implementar o Início no iPhone |
| 2027-01-02 | base alterada; status em implementação → a atualizar | Cenário `Tocar abre o cardápio de hoje` (novo); Componente `Widget` (37e87a4e→dd295e73); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (02a8cf1e→a891ebeb); RN `RN-INI-PAINEL-004` (8e2484e5→4c1306a3); Tela `inicio/InicioPainel` (8e4e2073→99fbdf6f) |
