---
id: ESP-RF-INI-RESUMO-002-app-android
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar o Início no Android
rf: RF-INI-RESUMO-002
componente: app-android
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario, 10-revisoes-de-requisitos/07-inicio]
afeta: [app-android]
base: ab98f1f1f6fadb12
atualizado: 2026-12-26
---

# RF-INI-RESUMO-002 · app-android — Pilha de avisos que pedem ação

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-INI-RESUMO-002](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario/README.md#rf-ini-resumo-002--pilha-de-avisos-que-pedem-ação) · capacidade `resumo-do-dia` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero ver em destaque o que está esperando uma decisão minha, um de cada vez, e poder passar para o próximo, para resolver sem procurar em cada área nem ver uma lista longa.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-10-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Inicio, InicioPainel |
| Componentes do design system em `3-aprovado` | ✅ | 16 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: INI-P-02, INI-P-07 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:home` em `codigo/apps/app-android/feature/home/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/home/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-ListPendingInvites` | consulta (`GET`); respeita a consistência eventual | [ListPendingInvites.v1.json](../../../../codigo/contratos/family/queries/ListPendingInvites.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-GetWeeklyMenu` | consulta (`GET`); respeita a consistência eventual | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-UpdateMyPreferences` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateMyPreferences.v1.json](../../../../codigo/contratos/family/commands/UpdateMyPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-GetMyPreferences` | consulta (`GET`); respeita a consistência eventual | [GetMyPreferences.v1.json](../../../../codigo/contratos/family/queries/GetMyPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Inicio](../../../../05-design/telas/3-aprovado/inicio/Inicio/README.md) | `inicio`, `avisoDispensado`, `nadaPendente`, `familiaNova`, `passoFeito`, `lancheDaNoite`, `comAtalhos`, `erroTreino`, `semConexao`, `acaoSemConexao`, `carregando` | compact, medium, expanded, large | [Inicio.dc.html](../../../../05-design/telas/3-aprovado/inicio/Inicio/Inicio.dc.html) | 3-aprovado |
| [InicioPainel](../../../../05-design/telas/3-aprovado/inicio/InicioPainel/README.md) | `vazio`, `guiaAlimentacao`, `guiaSaude`, `andamento`, `acimaDaMeta`, `treinoEmAndamento`, `feito`, `sequenciaZerada`, `erroSaude`, `semConexao`, `carregando` | compact, medium, expanded, large | [InicioPainel.dc.html](../../../../05-design/telas/3-aprovado/inicio/InicioPainel/InicioPainel.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Inicio | compact | TabBar (inferior) | 1 | 2 colunas | — | o próprio |
| Inicio | medium | NavigationRail | 1 | 2 colunas | — | o próprio |
| Inicio | expanded | NavigationRail | 1 | 2 colunas | — | o próprio |
| Inicio | large | rail expandido (gaveta) | 1 | 2 colunas | — | o próprio |
| InicioPainel | compact | TabBar (inferior) | 1 | 2 colunas | — | o próprio |
| InicioPainel | medium | NavigationRail (2 estado(s) diferem) | 1 | 4 colunas | — | o próprio |
| InicioPainel | expanded | NavigationRail (2 estado(s) diferem) | 1 | 3 colunas | — | o próprio |
| InicioPainel | large | rail expandido (gaveta) | 1 | 3 colunas | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| Composer | [Composer/app-android.md](../../../00-design-system/Composer/app-android.md) | 3-aprovado |
| EnergySummaryCompact | [EnergySummaryCompact/app-android.md](../../../00-design-system/EnergySummaryCompact/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-android.md](../../../00-design-system/SegmentedControl/app-android.md) | 3-aprovado |
| SetupGuide | [SetupGuide/app-android.md](../../../00-design-system/SetupGuide/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |
| Widget | [Widget/app-android.md](../../../00-design-system/Widget/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Inicio | `mfp-avatar` | `sm`, `tone-1` | `MfpAvatar` | ✓ |
| Inicio | `mfp-badge` | `warning` | `MfpBadge` | ✓ |
| Inicio | `mfp-banner` | `danger`, `warning` | `MfpBanner` | ✓ |
| Inicio | `mfp-button` | `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| Inicio | `mfp-card` | `brand` | `MfpCard` | ✓ |
| Inicio | `mfp-composer` | `entry` | `MfpComposer` | falta |
| Inicio | `mfp-icon-button` | `filled` | `MfpIconButton` | ✓ |
| Inicio | `mfp-list-item` | `compact` | `MfpListItem` | ✓ |
| Inicio | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Inicio | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Inicio | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Inicio | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| InicioPainel | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-3` | `MfpAvatar` | ✓ |
| InicioPainel | `mfp-badge` | `warning` | `MfpBadge` | ✓ |
| InicioPainel | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| InicioPainel | `mfp-button` | `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| InicioPainel | `mfp-card` | `brand` | `MfpCard` | ✓ |
| InicioPainel | `mfp-composer` | `entry` | `MfpComposer` | falta |
| InicioPainel | `mfp-energy-summary-compact` | — | `MfpEnergySummaryCompact` | ✓ |
| InicioPainel | `mfp-icon-button` | `filled` | `MfpIconButton` | ✓ |
| InicioPainel | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| InicioPainel | `mfp-progress` | — | `MfpProgressBar` | ✓ |
| InicioPainel | `mfp-progress-label` | — | `MfpProgressLabel` | falta |
| InicioPainel | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| InicioPainel | `mfp-setup-guide` | — | `MfpSetupGuide` | ✓ |
| InicioPainel | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| InicioPainel | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| InicioPainel | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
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

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- Inicio: `.ini-grid`: gap 16px
- Inicio: `.ini-grid .mfp-composer`: padding-inline 0
- Inicio: `.ini-card-head`: gap 12px
- Inicio: `.ini-shortcuts`: gap 12px · margin-top 12px
- Inicio: `.ini-shortcut`: gap 8px · padding 12px
- Inicio: `.ini-skeleton`: border-radius 20px
- Inicio: `.ini-skeleton--stack`: height 168px
- Inicio: `.ini-skeleton--row`: height 76px
- Inicio: `.ini-skeleton--entry`: height 52px
- InicioPainel: `.pnl-composer`: padding-inline 0
- InicioPainel: `.pnl-skel`: border-radius 28px
- InicioPainel: `.pnl-skel--rect`: height 168px
- InicioPainel: `.pnl-skel--energy`: height 72px
- InicioPainel: `.pnl-energy`: border-radius 28px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `painel-andamento` | InicioPainel `andamento` | compact | — |
| `inicio` | Inicio `inicio` | compact | — |
| `inicio-aviso-dispensado` | Inicio `avisoDispensado` | compact | — |
| `inicio-nada-pendente` | Inicio `nadaPendente` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-310** (2026-12-14): Módulo 07: não há tela aprovada do Início do adulto. Desenhar o protótipo `Inicio` em `05-design/telas/1-rascunho/inicio/` a partir do `Main.dc.html` arquivado e do padrão de cartões da InicioDependente (estados família nova, pilha de avisos, nada pendente, cartão com erro, sem conexão, carregando e sem atalhos; qua…
- **DEC-320** (2026-12-23): **Na família nova, o aviso "Ainda não há cardápio para esta semana" espera o guia.** Enquanto o guia por módulo está na tela e a família nunca teve cardápio, o aviso não entra na pilha: o guia já tem o passo do primeiro cardápio. Ele aparece se a pessoa dispensar o guia, ou numa semana sem cardápio depois do primeir…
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

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-INI-RESUMO-002` | Os avisos que pedem ação formam uma **pilha**, na ordem: (1) convite que falhou (só administradores; o mesmo item do selo de Família, `RN-APP-NAV-007`); (2) cardápio da semana atual em **Rascunho** ("Revisar cardápio"); (3) semana atual sem cardápio ("Gerar cardápio"). Enquanto o guia por módulo (`RF-INI-PASSOS-004`) está na tela e a família nunca teve cardápio, o aviso (3) não entra na pilha, porque o guia já traz o passo do primeiro cardápio; ele aparece se a pessoa dispensar o guia (decidido em 2026-12-24, DEC-320). O Início mostra o aviso do topo e quantos há na pilha; **dispensar** ou **resolver** o aviso do topo mostra o próximo. Um aviso some quando o item deixa de se aplicar. |
| `RN-INI-RESUMO-009` | Tocar num cartão abre a tela do módulo dono **no destino dono** (Alimentação, Saúde, Família, Assistente), e a navegação passa a marcar esse destino (`RN-APP-NAV-004`). O Início não tem cópia dos dados: cada cartão consulta o módulo dono. |
| `RN-INI-RESUMO-010` | Um aviso **dispensado** não volta enquanto o mesmo item continuar pendente; um item novo (outro convite que falhou, um novo rascunho de cardápio) entra na pilha. A dispensa é do membro e vale em todos os aparelhos dele. (decidido em 2026-12-10, INI-P-07) |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-011](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado), [ADR-0070](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0070-preferencias-do-membro-no-servidor.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Cardápio da semana em rascunho | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/RfIniResumo002Test.kt` |
| C02 Pilha com mais de um aviso | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/RfIniResumo002Test.kt` |
| C03 Dispensar mostra o próximo | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/RfIniResumo002Test.kt` |
| C04 Resolver mostra o próximo | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/RfIniResumo002Test.kt` |
| C05 Aviso dispensado não volta enquanto o item for o mesmo (decidido em 2026-12-10, INI-P-07) | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/RfIniResumo002Test.kt` |
| C06 Nada pendente | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/RfIniResumo002Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-INI-RESUMO-002] <título do cenário>`, para `grep -r RF-INI-RESUMO-002 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-INI-RESUMO-002.md](../../../../06-qualidade/validacoes/07-inicio/resumo-do-dia/RF-INI-RESUMO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-INI-RESUMO-002 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-INI-RESUMO-002` | `d73145e89fcc6d88` |
| Cenário | `Aviso dispensado não volta enquanto o item for o mesmo (decidido em 2026-12-10, INI-P-07)` | `af972c19959496ba` |
| Cenário | `Cardápio da semana em rascunho` | `b51d5c7d658453c7` |
| Cenário | `Dispensar mostra o próximo` | `875d4f18e484acf3` |
| Cenário | `Nada pendente` | `0a08ff9446cb2a32` |
| Cenário | `Pilha com mais de um aviso` | `ec90975864481432` |
| Cenário | `Resolver mostra o próximo` | `2a923e2b1bc32676` |
| RN | `RN-INI-RESUMO-002` | `dcb63ef6d034c94f` |
| RN | `RN-INI-RESUMO-009` | `6473a19073948800` |
| RN | `RN-INI-RESUMO-010` | `822c7fe43ff2ed99` |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `65b2d559c5fcb304` |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `96b2264f25616812` |
| Contrato | `codigo/contratos/family/queries/ListPendingInvites.v1.json` | `013acaf2c66fa9e1` |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `02a8cf1e7fd041b5` |
| Tela | `inicio/Inicio` | `73ea735fbe5dbe7b` |
| Tela | `inicio/InicioPainel` | `8e4e20738f0c5071` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Composer` | `87b07821f778a31d` |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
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
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Componente `Avatar` (novo); Componente `Badge` (novo); Componente `Banner` (novo); Componente `Button` (novo); Componente `Card` (novo); Componente `Composer` (novo); Componente `IconButton` (novo); Componente `ListItem` (novo); Componente `NavigationRail` (novo); Componente `Snackbar` (novo); Componente `TabBar` (novo); Componente `TopBar` (novo); Tela `inicio/Inicio` (novo) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (novo); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (novo); Contrato `codigo/contratos/family/queries/ListPendingInvites.v1.json` (novo); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (novo) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (56712c7e→90f17324); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (06830e86→8326bd9e) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-22 | base alterada | Componente `Card` (b0220584→45548f54); Componente `EnergySummaryCompact` (novo); Componente `SegmentedControl` (novo); Componente `SetupGuide` (novo); Componente `Widget` (novo); Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (90f17324→0064ea24); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (8326bd9e→63000250); Contrato `codigo/contratos/family/queries/ListPendingInvites.v1.json` (f70e0f03→013acaf2); Tela `inicio/InicioPainel` (novo) |
| 2026-12-22 | base alterada | Tela `inicio/Inicio` (86b205ed→73ea735f) |
| 2026-12-22 | base alterada | Tela `inicio/InicioPainel` (90dcdd98→8e4e2073) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f); Componente `Widget` (322dbe14→37e87a4e); Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (0064ea24→65b2d559); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (63000250→96b2264f); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (f039e7e4→02a8cf1e); RN `RN-INI-RESUMO-002` (c5d26302→dcb63ef6) |
| 2026-12-26 | status a fazer → em implementação | Implementar o Início no Android |
