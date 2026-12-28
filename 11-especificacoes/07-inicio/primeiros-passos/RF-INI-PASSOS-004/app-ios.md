---
id: ESP-RF-INI-PASSOS-004-app-ios
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar o Início no iPhone
rf: RF-INI-PASSOS-004
componente: app-ios
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/historias-de-usuario, 10-revisoes-de-requisitos/07-inicio]
afeta: [app-ios]
base: 2b2812f24d0d121d
atualizado: 2026-12-27
---

# RF-INI-PASSOS-004 · app-ios — Guia por módulo no Início

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-INI-PASSOS-004](../../../../01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/historias-de-usuario/README.md#rf-ini-passos-004--guia-por-módulo-no-início) · capacidade `primeiros-passos` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como administrador de uma família nova, quero ver, para cada módulo, os passos que deixam a área pronta e quanto falta em cada um, para sair do Início vazio e começar a usar a família inteira do app.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-22-r11 (2026-12-23) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | InicioPainel |
| Componentes do design system em `3-aprovado` | ✅ | 14 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: INI-P-16, INI-P-26 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeatureHome` em `codigo/apps/app-ios/Packages/Features/Home/` (já existe na fundação).
- **Camadas:** `Sources/MFPFeatureHome/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-ListFamilyMembers` | consulta (`GET`); respeita a consistência eventual | [ListFamilyMembers.v1.json](../../../../codigo/contratos/family/queries/ListFamilyMembers.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-ListConversations` | consulta (`GET`); respeita a consistência eventual | [ListConversations.v1.json](../../../../codigo/contratos/agent/queries/ListConversations.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `QRY-GetHomeNutritionSummary` | consulta (`GET`); respeita a consistência eventual | [GetHomeNutritionSummary.v1.json](../../../../codigo/contratos/nutrition/queries/GetHomeNutritionSummary.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetHomeHealthSummary` | consulta (`GET`); respeita a consistência eventual | [GetHomeHealthSummary.v1.json](../../../../codigo/contratos/health/queries/GetHomeHealthSummary.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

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
| InicioPainel | `mfp-setup-guide` | — | `MfpSetupGuide` | ✓ |
| InicioPainel | `mfp-snackbar` | — | `MfpSnackbar` | falta |
| InicioPainel | `mfp-tab-bar` | — | `MfpTabBar (DEC-001)` | ✓ |
| InicioPainel | `mfp-top-bar` | `large` | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |
| InicioPainel | `mfp-widget` | `alimentacao`, `circle`, `done`, `empty`, `off`, `rect`, `saude`, `square`, `streak` | `MfpWidget` | falta |
| InicioPainel | `mfp-widget-area` | — | `MfpWidgetArea` | falta |
| InicioPainel | `mfp-widget-celebrate` | — | `MfpWidgetCelebrate` | falta |
| InicioPainel | `mfp-widget-grid` | — | `MfpWidgetGrid` | falta |
| InicioPainel | `mfp-widget-list` | — | `MfpWidgetList` | falta |
| InicioPainel | `mfp-widget-meal` | `next`, `past` | `MfpWidgetMeal` | falta |
| InicioPainel | `mfp-widget-meals` | — | `MfpWidgetMeals` | falta |
| InicioPainel | `mfp-widget-member` | — | `MfpWidgetMember` | falta |
| InicioPainel | `mfp-widget-members` | — | `MfpWidgetMembers` | falta |
| InicioPainel | `mfp-widget-plan` | — | `MfpWidgetPlan` | falta |
| InicioPainel | `mfp-widget-week` | — | `MfpWidgetWeek` | falta |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- InicioPainel: `.pnl-composer`: padding-inline 0
- InicioPainel: `.pnl-skel`: border-radius 28px
- InicioPainel: `.pnl-skel--rect`: height 168px
- InicioPainel: `.pnl-skel--energy`: height 72px
- InicioPainel: `.pnl-energy`: border-radius 28px

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `painel-vazio` | InicioPainel `vazio` | compact | — |
| `painel-guia-alimentacao` | InicioPainel `guiaAlimentacao` | compact | — |
| `painel-guia-saude` | InicioPainel `guiaSaude` | compact | — |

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

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-INI-PASSOS-004` | **Guia por módulo:** o Início mostra o componente `SetupGuide` com uma aba por módulo, nesta ordem: **Família** ("Adicionar membros", só para administradores, e "Falar com o assistente"), **Alimentação** ("Meta de cada adulto", "Receitas por refeição", "Gerar o primeiro cardápio", "Registrar a primeira refeição no diário") e **Saúde** ("Cadastrar o primeiro treino", "Montar o plano de treino", "Criar um objetivo", "Registrar o primeiro progresso"). Cada passo tem a contagem e uma ação que abre a tela que o resolve. Os passos de Alimentação usam as mesmas contagens do guia do cardápio (`RN-ALI-CARDAPIO-014`). Abre na primeira aba com passos por fazer. Uma aba some quando todos os passos dela estão feitos; o guia some quando não sobra aba. Substitui a lista de `RN-INI-PASSOS-001`. (decidido em 2026-12-20, INI-P-16) |
| `RN-INI-PASSOS-005` | **Passo feito** no guia por módulo: "Adicionar membros" com outro membro na família; "Falar com o assistente" como em `RN-INI-PASSOS-002`; "Meta de cada adulto" como no guia do cardápio; "Receitas por refeição" quando os três passos de receita daquele guia estão feitos, com a contagem somada, cada passo até o mínimo dele (café da manhã 2, almoço e jantar 3, lanche 2: "4 de 7 receitas") (decidido em 2026-12-23, INI-P-26); "Gerar o primeiro cardápio" com algum cardápio na família, atual ou removido, mesmo que o guia do cardápio tenha sido dispensado; "Registrar a primeira refeição no diário" com um registro de quem está usando; "Cadastrar o primeiro treino" com um treino de quem está usando; "Montar o plano de treino" com um plano de quem está usando; "Criar um objetivo" com um objetivo de quem está usando; "Registrar o primeiro progresso" com um registro de progresso ou medida de quem está usando. Dispensar segue `RN-INI-PASSOS-003` e esconde o guia inteiro. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Um guia por módulo na família nova | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/RfIniPassos004Tests.swift` |
| C02 Guia de Alimentação | cobre | Unitário, Screenshot | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/RfIniPassos004Tests.swift` |
| C03 Guia de Saúde | cobre | Unitário, Screenshot | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/RfIniPassos004Tests.swift` |
| C04 Cada passo leva à tela certa | cobre | E2E | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/RfIniPassos004Tests.swift` |
| C05 Módulo pronto sai do guia | cobre | Unitário, Screenshot | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/RfIniPassos004Tests.swift` |
| C06 Mesmo guia do cardápio | cobre | Unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/RfIniPassos004Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-INI-PASSOS-004] <título do cenário>`, para `grep -r RF-INI-PASSOS-004 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-INI-PASSOS-004.md](../../../../06-qualidade/validacoes/07-inicio/primeiros-passos/RF-INI-PASSOS-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-INI-PASSOS-004 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-INI-PASSOS-004` | `9d73418ad5a67b66` |
| Cenário | `Cada passo leva à tela certa` | `bd2de81235769102` |
| Cenário | `Guia de Alimentação` | `fadbc5760a439a1f` |
| Cenário | `Guia de Saúde` | `1cc0e487af213fbf` |
| Cenário | `Mesmo guia do cardápio` | `020d7244b97202ca` |
| Cenário | `Módulo pronto sai do guia` | `8a4398ff830f6e1f` |
| Cenário | `Um guia por módulo na família nova` | `6cc89f2cd569a5eb` |
| RN | `RN-INI-PASSOS-004` | `f4a2b78315ef8344` |
| RN | `RN-INI-PASSOS-005` | `0e4870ce486c0b04` |
| Contrato | `codigo/contratos/agent/queries/ListConversations.v1.json` | `824af32d7973bf2e` |
| Contrato | `codigo/contratos/family/queries/ListFamilyMembers.v1.json` | `e84e018c307ba105` |
| Contrato | `codigo/contratos/health/queries/GetHomeHealthSummary.v1.json` | `7f9e5d1e5f68fbc9` |
| Contrato | `codigo/contratos/nutrition/queries/GetHomeNutritionSummary.v1.json` | `3a5de4e8274fc274` |
| Tela | `inicio/InicioPainel` | `8e4e20738f0c5071` |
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
| Componente | `Widget` | `37e87a4e34bfb7b9` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do RF aprovado |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/health/queries/GetHomeHealthSummary.v1.json` (dc24e1cc→fc0dc250); Contrato `codigo/contratos/nutrition/queries/GetHomeNutritionSummary.v1.json` (3af8c74d→3b421888) |
| 2026-12-22 | base alterada | Tela `inicio/InicioPainel` (90dcdd98→8e4e2073) |
| 2026-12-24 | base alterada | Componente `Widget` (322dbe14→37e87a4e); Contrato `codigo/contratos/health/queries/GetHomeHealthSummary.v1.json` (fc0dc250→7f9e5d1e); Contrato `codigo/contratos/nutrition/queries/GetHomeNutritionSummary.v1.json` (3b421888→3a5de4e8) |
| 2026-12-27 | status a fazer → em implementação | Implementar o Início no iPhone |
