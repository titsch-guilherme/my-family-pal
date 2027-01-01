---
id: ESP-RF-ALI-DIARIO-006-app-ios
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Thread Implementar módulo de alimentação
rf: RF-ALI-DIARIO-006
componente: app-ios
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [app-ios]
base: c5409413c18c3818
atualizado: 2026-12-31
---

# RF-ALI-DIARIO-006 · app-ios — Registrar a refeição planejada no cardápio ("Comi o planejado")

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-DIARIO-006](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-006--registrar-a-refeição-planejada-no-cardápio-comi-o-planejado) · capacidade `diario-alimentar` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como membro, quero registrar o que estava no cardápio conferindo item por item, para registrar a refeição da família sem procurar cada receita e sem levar o que não comi.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r35 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Diario |
| Componentes do design system em `3-aprovado` | ✅ | 24 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-registrar-no-diario |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeatureFoods` em `codigo/apps/app-ios/Packages/Features/Foods/` (já existe na fundação).
- **Camadas:** `Sources/MFPFeatureFoods/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-LogPlannedMeal` | envia (`POST`, com `Idempotency-Key` por tentativa) | [LogPlannedMeal.v1.json](../../../../codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `MFPContracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Diario](../../../../05-design/telas/3-aprovado/alimentacao/Diario/README.md) | `hoje`, `menuAdd`, `refeicao`, `itemAcoes`, `editar`, `removido`, `registrarPlanejado`, `trocarItem`, `comiPlanejado`, `registrarFlexivel`, `registrarOutros`, `registrarSemIngrediente`, `ingredientes`, `ingredientesSemUm`, `ingredientesAbertos`, `editarFlexivel`, `copiarRefeicao`, `copiado`, `ontem`, `futuro`, `acima`, `nutrientes`, `marina`, `lia`, `liaPropria`, `semConexao`, `maisAcoes`, `vazio` | compact, medium, expanded, large | [Diario.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Diario/Diario.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Diario | compact | TabBar (inferior) (3 estado(s) diferem) | 1 | 2 colunas | botão de largura total | o próprio |
| Diario | medium | NavigationRail | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| Diario | expanded | NavigationRail (2 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |
| Diario | large | rail expandido (gaveta) (2 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |

- Diario: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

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
| EnergySummary | [EnergySummary/app-ios.md](../../../00-design-system/EnergySummary/app-ios.md) | 3-aprovado |
| EnergySummaryCompact | [EnergySummaryCompact/app-ios.md](../../../00-design-system/EnergySummaryCompact/app-ios.md) | 3-aprovado |
| Fab | [Fab/app-ios.md](../../../00-design-system/Fab/app-ios.md) | 3-aprovado |
| Field | [Field/app-ios.md](../../../00-design-system/Field/app-ios.md) | 3-aprovado |
| IconButton | [IconButton/app-ios.md](../../../00-design-system/IconButton/app-ios.md) | 3-aprovado |
| ListItem | [ListItem/app-ios.md](../../../00-design-system/ListItem/app-ios.md) | 3-aprovado |
| MacroSplit | [MacroSplit/app-ios.md](../../../00-design-system/MacroSplit/app-ios.md) | 3-aprovado |
| MealLog | [MealLog/app-ios.md](../../../00-design-system/MealLog/app-ios.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-ios.md](../../../00-design-system/NavigationRail/app-ios.md) | 3-aprovado |
| NutritionFacts | [NutritionFacts/app-ios.md](../../../00-design-system/NutritionFacts/app-ios.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-ios.md](../../../00-design-system/ProgressBar/app-ios.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-ios.md](../../../00-design-system/SegmentedControl/app-ios.md) | 3-aprovado |
| Sheet | [Sheet/app-ios.md](../../../00-design-system/Sheet/app-ios.md) | 3-aprovado |
| Slider | [Slider/app-ios.md](../../../00-design-system/Slider/app-ios.md) | 3-aprovado |
| Snackbar | [Snackbar/app-ios.md](../../../00-design-system/Snackbar/app-ios.md) | 3-aprovado |
| TabBar | [TabBar/app-ios.md](../../../00-design-system/TabBar/app-ios.md) | 3-aprovado |
| TopBar | [TopBar/app-ios.md](../../../00-design-system/TopBar/app-ios.md) | 3-aprovado |

**Mapa da tela para SwiftUI** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; pt = px do protótipo):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Diario | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Diario | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| Diario | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| Diario | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Diario | `mfp-button` | `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| Diario | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Diario | `mfp-chip` | — | `MfpChip` | ✓ |
| Diario | `mfp-energy-summary` | `over` | `MfpEnergySummary` | ✓ |
| Diario | `mfp-energy-summary-compact` | `over` | `MfpEnergySummaryCompact` | ✓ |
| Diario | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| Diario | `mfp-field` | — | `MfpField` | ✓ |
| Diario | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Diario | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| Diario | `mfp-macro-split` | — | `MfpMacroSplit` | ✓ |
| Diario | `mfp-meal-log` | — | `MfpMealLog` | ✓ |
| Diario | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| Diario | `mfp-nutrition-facts` | — | `MfpNutritionFacts` | ✓ |
| Diario | `mfp-progress` | — | `MfpProgressBar` | ✓ |
| Diario | `mfp-segmented` | — | `MfpSegmented` | falta |
| Diario | `mfp-sheet` | `contained` | `MfpSheet` | falta |
| Diario | `mfp-slider` | — | `MfpSlider` | falta |
| Diario | `mfp-snackbar` | — | `MfpSnackbar` | falta |
| Diario | `mfp-tab-bar` | — | `MfpTabBar (DEC-001)` | ✓ |
| Diario | `mfp-top-bar` | `large` | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- Diario: `.sx-members`: gap 8px · padding 2px 0 4px
- Diario: `.sx-section`: width 100%
- Diario: `.sx-stack`: gap 12px · min-width 0
- Diario: `.sx-split`: gap 16px
- Diario: `.sx-grid`: gap 12px
- Diario: `.sx-day`: gap 8px
- Diario: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- Diario: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- Diario: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- Diario: `.sx-dock`: gap 10px · width 100%
- Diario: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- Diario: `.sx-fields`: gap 16px
- Diario: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Diario: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- Diario: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- Diario: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Diario: `.sx-big small`: font 500 14px/1 "DM Sans"
- Diario: `.sx-chips`: gap 8px
- Diario: `.sx-photo`: border-radius 16px
- Diario: `.sx-photo svg`: width 40px · height 40px
- Diario: `.sx-fieldset`: margin 0 · padding 0 · border 0 · gap 8px
- Diario: `.sx-fieldset > legend`: padding 0 · margin-bottom 4px
- Diario: `.sx-qty`: gap 12px
- Diario: `.sx-row`: gap 12px
- Diario: `.sx-fab-space`: height 72px
- Diario: `.sx-logsheet`: gap 12px · padding 0 16px 16px
- Diario: `.sx-logsheet .mfp-energy-summary-compact`: padding 8px 12px
- Diario: `.sx-bars`: gap 16px
- Diario: `.sx-oth`: gap 8px
- Diario: `.sx-oth__head`: gap 12px · min-height 48px · padding 4px 0 · border 0 · font 400 15px/1.35 "DM Sans"
- Diario: `.sx-oth__head > span`: gap 2px
- Diario: `.sx-oth__head svg`: width 20px · height 20px
- Diario: `.sx-oth__head:focus-visible`: border-radius 8px
- Diario: `.sx-oth__list`: margin 0 · padding 0
- Diario: `.sx-oth__list li`: gap 12px · min-height 52px

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `diario-hoje` | Diario `hoje` | compact | — |
| `diario-registrar-planejado` | Diario `registrarPlanejado` | compact | — |
| `diario-trocar-item` | Diario `trocarItem` | compact | — |
| `diario-comi-planejado` | Diario `comiPlanejado` | compact | — |

**Fluxos:** [01-registrar-no-diario](../../../../05-design/fluxos/3-aprovado/alimentacao/01-registrar-no-diario/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-001** (2026-12-11): No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo transparente, não como `alert`)
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-061** (2026-12-13): Com o responsável ausente, a thread segue a decisão que parecer correta e só documenta; ele pode desfazer depois. Aplicado no módulo 02: os ajustes de frase da r07 contam como aprovados; a tela Cardapio ganha a cobertura por macro que o RF pede (DIV-082); MetaNutricional e Diario ganham "Ajustar" e "Planejado"; o PR…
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
- **DEC-2230** (2026-12-26): **O ícone da lista de compras fica nas quatro seções da Alimentação (rodada r32 do 02).** Diário, Cardápio, Receitas e Alimentos mostram o ícone no topo, antes de "Mais ações", em todos os estados e tamanhos de tela. As telas internas não o mostram. "Voltar" na lista leva à seção de origem; por link direto, ao Cardá…
- **DEC-2240** (2026-12-26): **O PR do iPhone que junta e substitui os PRs 805 e 806 pode entrar sem os casos C05 a C08 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Dona: a thread do login por senha nos apps, que os entrega no terceiro PR do iPhone, logo d…
- **DEC-2360** (2026-12-27): **O cardápio se monta passo a passo, e o diário mostra os ingredientes (rodadas r33 e r34 do 02).** A pessoa monta o cardápio dia a dia, com sugestões do app, a cobertura do dia à vista e "Copiar do dia anterior"; "Gerar cardápio" vira o atalho. O ingrediente flexível muda no lugar da porção, de metade ao triplo da…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-DIARIO-007` | **"Comi o planejado":** disponível em uma refeição do diário quando o cardápio da semana (rascunho ou aprovado) tem aquela refeição no dia **e a refeição ainda não tem nenhum registro** (decidido em 2026-12-27, DEC-2363). Com qualquer registro na refeição, do cardápio ou não, a linha "No cardápio" e o botão somem; ao remover o último, voltam. Abre a folha "Registrar <refeição>" com **cada item** da refeição planejada, marcado, com a **porção do membro** e as quantidades dos flexíveis dele calculadas no cardápio (`RN-ALI-CARDAPIO-004`, `-018`), ou 1 porção para quem não tem meta. O membro desmarca o que não comeu, muda a quantidade ou troca um item (`RN-ALI-DIARIO-020`) e toca em **"Registrar tudo"**: o diário ganha **um registro por item** marcado, cada um com a ligação com a refeição do cardápio ("do cardápio"), editável e removível como qualquer registro. Aprovar ou mudar o cardápio depois não altera o diário. (folha e um registro por item decididos em 2026-12-16, DEC-526) |
| `RN-ALI-DIARIO-020` | **Trocar um item:** ao trocar um item da refeição planejada por outro alimento ou receita, o app **sugere a quantidade que mantém as calorias** do item trocado (calorias do item ÷ calorias por unidade da medida padrão do novo item), arredondada ao passo da medida (0,25 porção numa receita; 5 g ou 5 ml, ou 0,25 unidade, num alimento). O membro pode mudar a quantidade antes de registrar. Sem calorias no item trocado, o novo item vem com a medida padrão. (decidido em 2026-12-16, DEC-526) |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Comi o planejado | cobre | E2E | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` |
| C02 Comi diferente | cobre | E2E | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` |
| C03 Sem cardápio para a refeição | cobre | Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` |
| C04 Membro sem meta | cobre | E2E | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` |
| C05 Trocar um item (decidido em 2026-12-16, DEC-526) | cobre | Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` |
| C06 Refeição que já tem registro (decidido em 2026-12-27, DEC-2363) | cobre | Unitário, E2E | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-DIARIO-006] <título do cenário>`, para `grep -r RF-ALI-DIARIO-006 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-DIARIO-006.md](../../../../06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-006.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-DIARIO-006 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-DIARIO-006` | `dcb40a31af65e6aa` |
| Cenário | `Comi diferente` | `839cd5463b7b5ff3` |
| Cenário | `Comi o planejado` | `95cebf0ef33ce05c` |
| Cenário | `Membro sem meta` | `3716532504d8e7ef` |
| Cenário | `Refeição que já tem registro (decidido em 2026-12-27, DEC-2363)` | `1bea44393f68e357` |
| Cenário | `Sem cardápio para a refeição` | `22323fb03c688db0` |
| Cenário | `Trocar um item (decidido em 2026-12-16, DEC-526)` | `662e0289d7234d69` |
| RN | `RN-ALI-DIARIO-007` | `12460e70a1a1e91f` |
| RN | `RN-ALI-DIARIO-020` | `51fafcee1133268c` |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `48ccb430b8c257b7` |
| Contrato | `codigo/contratos/nutrition/events/DiaryEntriesLogged.v1.json` | `8438bf70eb8ab719` |
| Tela | `alimentacao/Diario` | `ee4b1fd8e06a7207` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EnergySummary` | `78a26a322201cfa5` |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` |
| Componente | `Fab` | `721c3d9673ee8979` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MacroSplit` | `86205948271f3231` |
| Componente | `MealLog` | `79c4e265749b3e59` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Slider` | `6680928fe2752492` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `alimentacao/01-registrar-no-diario` | `124c8cb5f13e2c85` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Tela `alimentacao/Diario` (17e9d37d→c656e297) |
| 2026-12-13 | base alterada | Componente `NavigationRail` (1ef68b25→4feab192); Componente `Sheet` (893ee580→d93df143) |
| 2026-12-13 | status a fazer → em implementação | Thread Implementar módulo de alimentação |
| 2026-12-14 | base alterada; status em implementação → a atualizar | Tela `alimentacao/Diario` (c656e297→2a95ceda) |
| 2026-12-16 | base alterada | Componente `ActionDock` (8b6041c4→d67f7589); Componente `Sheet` (d93df143→3bc0c698) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-18 | base alterada | Tela `alimentacao/Diario` (2a95ceda→9ec41da8) |
| 2026-12-18 | base alterada | Tela `alimentacao/Diario` (9ec41da8→09765486) |
| 2026-12-18 | base alterada | Tela `alimentacao/Diario` (09765486→4f03bd4a) |
| 2026-12-22 | base alterada | Cenário `Comi diferente` (c6a0cf0c→839cd546); Cenário `Comi o planejado` (1a2bb64b→95cebf0e); Cenário `Membro sem meta` (24a70cd9→37165325); Cenário `Trocar um item (decidido em 2026-12-16, DEC-526)` (novo); Componente `Chip` (e8dd6477→7b4bc821); Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (1e5d8a30→9112ddfd); Fluxo `alimentacao/01-registrar-no-diario` (13ded205→c4a3e8c3); RF `RF-ALI-DIARIO-006` (5b5e6914→dcb40a31); RN `RN-ALI-DIARIO-007` (222a23a6→1ca0c1e9); RN `RN-ALI-DIARIO-020` (novo); Tela `alimentacao/Diario` (4f03bd4a→430e9b63) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (9112ddfd→48ccb430) |
| 2026-12-27 | base alterada | Cenário `Refeição que já tem registro (decidido em 2026-12-27, DEC-2363)` (novo); Componente `Checkbox` (novo); Componente `EnergySummaryCompact` (novo); Componente `MealLog` (576660c6→79c4e265); Componente `Slider` (novo); Fluxo `alimentacao/01-registrar-no-diario` (c4a3e8c3→124c8cb5); RN `RN-ALI-DIARIO-007` (1ca0c1e9→12460e70); Tela `alimentacao/Diario` (430e9b63→ee4b1fd8) |
| 2026-12-31 | status a atualizar → implementada |  |
