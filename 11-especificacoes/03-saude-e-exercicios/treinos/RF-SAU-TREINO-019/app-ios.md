---
id: ESP-RF-SAU-TREINO-019-app-ios
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-TREINO-019
componente: app-ios
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [app-ios]
base: 1b7bd49fa7181b08
atualizado: 2026-12-30
---

# RF-SAU-TREINO-019 · app-ios — Padrões de série do membro

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-TREINO-019](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-019--padrões-de-série-do-membro) · capacidade `treinos` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como membro adulto, quero definir quantas séries, repetições e quanto descanso um exercício novo recebe, para não ajustar cada exercício que adiciono.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r35 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Dependente, Preferencias |
| Componentes do design system em `3-aprovado` | ✅ | 13 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-30, SAU-P-31 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeatureWorkouts` em `codigo/apps/app-ios/Packages/Features/Workouts/` (já existe na fundação).
- **Camadas:** `Sources/MFPFeatureWorkouts/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SetTrainingDefaults` | envia (`POST`, com `Idempotency-Key` por tentativa) | [SetTrainingDefaults.v1.json](../../../../codigo/contratos/health/commands/SetTrainingDefaults.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetTrainingDefaults` | consulta (`GET`); respeita a consistência eventual | [GetTrainingDefaults.v1.json](../../../../codigo/contratos/health/queries/GetTrainingDefaults.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `MFPContracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Dependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/Dependente/README.md) | `criado`, `semConta`, `vinculoPendente`, `vinculada`, `confirmarCancelarVinculo`, `confirmarDesvincular`, `confirmarConverter`, `confirmarRemover`, `editarNome`, `padroesTreino` | compact, medium, expanded, large | [Dependente.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/Dependente/Dependente.dc.html) | 3-aprovado |
| [Preferencias](../../../../05-design/telas/3-aprovado/identidade-e-familia/Preferencias/README.md) | `adulto`, `iphone`, `dependente`, `idioma`, `unidades`, `unidadesGranular`, `somDescanso`, `treinos`, `treinosErro` | compact, medium, expanded, large | [Preferencias.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/Preferencias/Preferencias.dc.html) | 3-aprovado |

Tela de outro módulo (`01-identidade-e-familia`), onde ela é revisada e aprovada: o que este RF desenha entra no código da tela que já existe lá, e não numa tela nova.

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Dependente | compact | sem navegação | 1 | — | — | o próprio |
| Dependente | medium | NavigationRail | 1 | — | — | o próprio |
| Dependente | expanded | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| Dependente | large | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| Preferencias | compact | sem navegação | 1 | — | — | o próprio |
| Preferencias | medium | NavigationRail | 1 | — | — | o próprio |
| Preferencias | expanded | NavigationRail | 1 | — | — | o próprio |
| Preferencias | large | rail expandido (gaveta) | 1 | — | — | o próprio |

- Dependente: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/app-ios.md](../../../00-design-system/Avatar/app-ios.md) | 3-aprovado |
| Badge | [Badge/app-ios.md](../../../00-design-system/Badge/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| Card | [Card/app-ios.md](../../../00-design-system/Card/app-ios.md) | 3-aprovado |
| Checkbox | [Checkbox/app-ios.md](../../../00-design-system/Checkbox/app-ios.md) | 3-aprovado |
| Field | [Field/app-ios.md](../../../00-design-system/Field/app-ios.md) | 3-aprovado |
| IconButton | [IconButton/app-ios.md](../../../00-design-system/IconButton/app-ios.md) | 3-aprovado |
| ListItem | [ListItem/app-ios.md](../../../00-design-system/ListItem/app-ios.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-ios.md](../../../00-design-system/NavigationRail/app-ios.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-ios.md](../../../00-design-system/SegmentedControl/app-ios.md) | 3-aprovado |
| Sheet | [Sheet/app-ios.md](../../../00-design-system/Sheet/app-ios.md) | 3-aprovado |
| Snackbar | [Snackbar/app-ios.md](../../../00-design-system/Snackbar/app-ios.md) | 3-aprovado |
| TopBar | [TopBar/app-ios.md](../../../00-design-system/TopBar/app-ios.md) | 3-aprovado |

**Mapa da tela para SwiftUI** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; pt = px do protótipo):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Dependente | `mfp-avatar` | `lg`, `tone-4` | `MfpAvatar` | ✓ |
| Dependente | `mfp-badge` | `info`, `success`, `warning` | `MfpBadge` | ✓ |
| Dependente | `mfp-button` | `block`, `danger`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| Dependente | `mfp-card` | — | `MfpCard` | ✓ |
| Dependente | `mfp-dialog` | — | `MfpDialog (fullScreenCover transparente, DEC-001)` | ✓ |
| Dependente | `mfp-field` | `error`, `unit` | `MfpField` | ✓ |
| Dependente | `mfp-field-row` | — | `MfpFieldRow` | falta |
| Dependente | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Dependente | `mfp-list-item` | `compact` | `MfpListItem` | ✓ |
| Dependente | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| Dependente | `mfp-sheet` | `contained` | `MfpSheet` | falta |
| Dependente | `mfp-snackbar` | — | `MfpSnackbar` | falta |
| Dependente | `mfp-top-bar` | — | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |
| Preferencias | `mfp-button` | `block`, `primary` | `MfpButton` | ✓ |
| Preferencias | `mfp-checkbox` | `card` | `MfpCheckbox` | ✓ |
| Preferencias | `mfp-field` | `error`, `unit` | `MfpField` | ✓ |
| Preferencias | `mfp-field-row` | — | `MfpFieldRow` | falta |
| Preferencias | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Preferencias | `mfp-list-item` | — | `MfpListItem` | ✓ |
| Preferencias | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| Preferencias | `mfp-segmented` | — | `MfpSegmented` | falta |
| Preferencias | `mfp-sheet` | `contained` | `MfpSheet` | falta |
| Preferencias | `mfp-top-bar` | — | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json`, `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `dependente-padroes-treino` | Dependente `padroesTreino` | compact | — |
| `preferencias-treinos` | Preferencias `treinos` | compact | — |
| `preferencias-treinos-erro` | Preferencias `treinosErro` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-001** (2026-12-11): No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo transparente, não como `alert`)
- **DEC-002** (2026-12-11): Família e perfis de membro em `expanded` e `large` (tablet e web) seguem o **FamiliaAdaptativa** (lista à esquerda, perfil à direita, gaveta da navegação no `large`), e a auditoria compara esses tamanhos com ele. As telas avulsas (PerfilAdulto, MembroPendente, Dependente) valem para `compact` e `medium`
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-761** (2026-12-18): **As telas do 01 aprovadas na r27 e na r28 valem nos protótipos de outros módulos que as repetem.** São três pontos. "Personalizar navegação" fica dentro de Preferências (protótipo `Preferencias`, IDF-P-25), e não no fim do próprio perfil. O perfil de outro adulto leva as ações destrutivas para a zona de perigo (`Pe…
- **DEC-943** (2026-12-22): **Dependente com conta não pode ser liberado para o MCP; só adultos.** O adulto liberado continua vendo os dados dos dependentes, como no app
- **DEC-1021** (2026-12-24): **A tela Preferências tem cinco itens, nesta ordem: Idioma, Unidades, Som do fim do descanso, Personalizar navegação e Padrões de treino.** A r31 aprovou o som e a r32 os padrões de treino, cada uma sobre uma tela de quatro itens; a ordem de cada rodada fica como estava. O dependente com conta não vê Padrões de treino
- **DEC-1151** (2026-12-23): **O responsável muda os padrões do dependente no perfil dele**, no item "Padrões de treino", logo abaixo de "Treinos", com a mesma folha das Preferências. Não há tela Preferências para dependente sem conta
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-2047** (2026-12-26): **O PR 812 entra sem o resultado da suíte `app-ios/e2e` e sem a captura iOS `meta-nutricional-dia-a-dia` no portão.** A correção do achado 1 da revisão muda o `UnbalancedSplit` em `MemberSettingsViews.swift`, e por isso o portão passa a contar RF-ALI-MACRO-009 como tocado e a cobrar a capacidade 02/macros-por-membro…
- **DEC-2049** (2026-12-26): **A exceção da DEC-2040 vale também para o PR 805.** O PR entra com 6 pendências do `RF-SAU-TREINO-001` no iOS: registro a revalidar, casos C01 a C03 sem teste mockado, e a aderência abaixo de 95% em `ios-treinos-plano-plano-semanal-expanded-nativo.png` e `ios-treinos-plano-plano-semanal-large-nativo.png`. As três c…
- **DEC-2240** (2026-12-26): **O PR do iPhone que junta e substitui os PRs 805 e 806 pode entrar sem os casos C05 a C08 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Dona: a thread do login por senha nos apps, que os entrega no terceiro PR do iPhone, logo d…
- **DEC-2340** (2026-12-27): **O portão lê as capturas que outro módulo guarda; o 03 não fecha com exceção.** A captura de Preferências e de Dependente fica no módulo 01 e prova `RF-SAU-EXECUCAO-014` e `RF-SAU-TREINO-019`, do 03. A exceção proposta para o fechamento do 03 foi recusada: a ferramenta é corrigida antes. A captura continua no módul…
- **DEC-2433** (2026-12-28): **O PR 916 pode entrar sem os casos C05 a C07 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Motivo: o PR entrega o C08 (Google recusado ou de outra conta), e o login por senha ainda não existe no iPhone. Dona: a thread "Levar o…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-TREINO-019` | **Padrões de série por membro** (decidido em 2026-12-15, TRE-13): número de séries (1 a 20), repetições (1 a 200), duração por série nos exercícios por tempo (5 a 7200 s) e descanso (0 a 600 s). Sem preferência, valem 3 séries de 12 repetições, 60 s por tempo e 90 s de descanso (`RN-SAU-TREINO-015`, DEC-645). Exercício com cronômetro não usa os padrões de série nem de tempo, só o de descanso (proposta, 2026-12-24, `SAU-P-34`). Valem para todo exercício novo num treino do membro, inclusive quando outro adulto ou o responsável monta o treino, e não mudam os exercícios que já estão nos treinos. São dado do **membro**, não da conta: ficam no serviço de saúde, junto dos treinos, porque o dependente pode não ter conta e quem monta o treino de outro membro precisa lê-los (as preferências do ADR-0070 e do ADR-0082 são só da própria conta) (decidido em 2026-12-23, SAU-P-30). Lê quem pode ver os treinos do membro (`RN-SAU-TREINO-002`); altera o próprio adulto, ou o responsável no caso de dependente, com ou sem conta. Os quatro valores são salvos juntos; com um valor fora do limite, nada é salvo. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-PRIV-003](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** —.
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Mudar os padrões | provável N/A | Unitário, Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` |
| C02 Exercício por tempo | provável N/A | Unitário, Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` |
| C03 Sem preferência | provável N/A | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` |
| C04 Padrões de quem monta para outro | provável N/A | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` |
| C05 Responsável define os do dependente | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` |
| C06 Valor fora do limite | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` |
| C07 Outro adulto não muda os padrões | cobre | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` |
| C08 Exercício com cronômetro (proposta, 2026-12-24) | provável N/A | Unitário, Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauTreino019Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-TREINO-019] <título do cenário>`, para `grep -r RF-SAU-TREINO-019 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-TREINO-019.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-019.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-TREINO-019 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-TREINO-019` | `5b4debcbe230fda5` |
| Cenário | `Exercício com cronômetro (proposta, 2026-12-24)` | `b0509eb4436a7724` |
| Cenário | `Exercício por tempo` | `d5bc14498049d89e` |
| Cenário | `Mudar os padrões` | `527e2ccea0792c85` |
| Cenário | `Outro adulto não muda os padrões` | `5f8b067e844eabd6` |
| Cenário | `Padrões de quem monta para outro` | `e113ce3dfea13b40` |
| Cenário | `Responsável define os do dependente` | `787e2e2ed853b675` |
| Cenário | `Sem preferência` | `6625d2de679c292f` |
| Cenário | `Valor fora do limite` | `a3fe600784e965cd` |
| RN | `RN-SAU-TREINO-019` | `a402d4f1c2841499` |
| Contrato | `codigo/contratos/health/commands/SetTrainingDefaults.v1.json` | `7ae060c376b28275` |
| Contrato | `codigo/contratos/health/events/TrainingDefaultsSet.v1.json` | `766d4d016b45b1ec` |
| Contrato | `codigo/contratos/health/queries/GetTrainingDefaults.v1.json` | `4ed4834061c53e45` |
| Tela | `identidade-e-familia/Dependente` | `66bb3c7aae84c2a9` |
| Tela | `identidade-e-familia/Preferencias` | `6bdab0738a8efbc5` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
- **Há telas, e elas são do módulo 01.** Os protótipos aprovados (r32 do 01) são [Preferencias](../../../../05-design/telas/3-aprovado/identidade-e-familia/Preferencias/README.md) (`treinos`, `treinosErro`), [Dependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/Dependente/README.md) (`padroesTreino`) e [FamiliaAdaptativa](../../../../05-design/telas/3-aprovado/identidade-e-familia/FamiliaAdaptativa/README.md) (`lia`). Decisões: DEC-1150 e DEC-1151.
- **São dois módulos do app.** O item e a folha ficam no módulo da família, onde estão os textos `preferences.training*`; os treinos leem os padrões ao adicionar um exercício. A seção 2 cita só o módulo de treinos.
- **Descanso em m:ss:** o teclado numérico do iPhone não tem ":". Confira se dá para digitar "1:30" antes de copiar o `inputmode` do protótipo.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Componente `Avatar` (novo); Componente `Badge` (novo); Componente `Button` (novo); Componente `Card` (novo); Componente `Checkbox` (novo); Componente `Field` (novo); Componente `IconButton` (novo); Componente `ListItem` (novo); Componente `NavigationRail` (novo); Componente `SegmentedControl` (novo); Componente `Sheet` (novo); Componente `Snackbar` (novo); Componente `TopBar` (novo); Tela `identidade-e-familia/Dependente` (novo); Tela `identidade-e-familia/Preferencias` (novo) |
| 2026-12-24 | base alterada | Cenário `Exercício com cronômetro (proposta, 2026-12-24)` (novo); RN `RN-SAU-TREINO-019` (267b4966→a402d4f1) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/SetTrainingDefaults.v1.json` (53a7d6e6→7ae060c3); Contrato `codigo/contratos/health/events/TrainingDefaultsSet.v1.json` (802810ad→766d4d01); Contrato `codigo/contratos/health/queries/GetTrainingDefaults.v1.json` (ef2c3dba→4ed48340) |
| 2026-12-30 | base alterada | Tela `identidade-e-familia/Dependente` (5f5d500e→66bb3c7a); Tela `identidade-e-familia/Preferencias` (6c7f89bb→6bdab073) |
| 2026-12-30 | status a fazer → implementada |  |
