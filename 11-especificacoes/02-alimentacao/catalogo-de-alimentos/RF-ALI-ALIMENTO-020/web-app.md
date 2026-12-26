---
id: ESP-RF-ALI-ALIMENTO-020-web-app
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread "Carregar produtos de marca do Open Food Facts"
rf: RF-ALI-ALIMENTO-020
componente: web-app
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [web-app]
base: 0b9024d9e420ac9c
atualizado: 2026-12-26
---

# RF-ALI-ALIMENTO-020 · web-app — Usar um produto de marca do Open Food Facts

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-ALIMENTO-020](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-020--usar-um-produto-de-marca-do-open-food-facts) · capacidade `catalogo-de-alimentos` · visão do RF: [README](README.md) · fila: [_por-componente/web-app.md](../../_por-componente/web-app.md)

> Como membro adulto, quero achar pelo código de barras ou pelo nome um produto de marca que o USDA não traz, sabendo de onde vêm os dados, para registrar o que está na embalagem sem digitar o rótulo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-25-r27 (2026-12-25) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | AdicionarAlimento, Alimentos |
| Componentes do design system em `3-aprovado` | ✅ | 22 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-52, ALI-P-53, ALI-P-54, ALI-P-56 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `@mfp/web-app-foods` (remote) em `codigo/apps/web-app/modules/foods/` (já existe na fundação).
- **Camadas:** `src/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-app](../../../../03-arquitetura/02-por-componente/web-app/README.md) · ficha [04-componentes/web-app](../../../../04-componentes/web-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-LookupFoodByBarcode` | consulta (`GET`); respeita a consistência eventual | [LookupFoodByBarcode.v1.json](../../../../codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetFood` | consulta (`GET`); respeita a consistência eventual | [GetFood.v1.json](../../../../codigo/contratos/nutrition/queries/GetFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-SearchFoods` | consulta (`GET`); respeita a consistência eventual | [SearchFoods.v1.json](../../../../codigo/contratos/nutrition/queries/SearchFoods.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-AddFoodToFamilyCatalog` | envia (`POST`, com `Idempotency-Key` por tentativa) | [AddFoodToFamilyCatalog.v1.json](../../../../codigo/contratos/nutrition/commands/AddFoodToFamilyCatalog.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [AdicionarAlimento](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/README.md) | `busca`, `resultados`, `favoritos`, `escolhidos`, `descartar`, `registrado`, `cadastrar`, `semResultado`, `detalhe`, `detalheMarca`, `liquido`, `receita`, `aviso`, `leitor`, `digitarCodigo`, `codigoInvalido`, `naoEncontrado`, `caloriasRapidas` | compact, medium, expanded, large | [AdicionarAlimento.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/AdicionarAlimento.dc.html) | 3-aprovado |
| [Alimentos](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/README.md) | `lista`, `vazioFamilia`, `detalheBase`, `detalheMarca`, `adicionado`, `detalheFamilia`, `detalheSemAlergenos`, `detalheDependente`, `acoes`, `criar`, `criarErro`, `criarPorcao`, `criarComposto`, `criarCompostoPorcoes`, `criarCompostoErro`, `medidas`, `alergenos`, `refeicoes`, `excluir` | compact, medium, expanded, large | [Alimentos.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/Alimentos.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| AdicionarAlimento | compact | sem navegação | 1 | 2 colunas | botão de largura total | o próprio |
| AdicionarAlimento | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| AdicionarAlimento | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| AdicionarAlimento | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Alimentos | compact | sem navegação (3 estado(s) diferem) | 1 | 2 colunas | botão de largura total | o próprio |
| Alimentos | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Alimentos | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Alimentos | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/web-app.md](../../../00-design-system/ActionDock/web-app.md) | 3-aprovado |
| Badge | [Badge/web-app.md](../../../00-design-system/Badge/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| Chip | [Chip/web-app.md](../../../00-design-system/Chip/web-app.md) | 3-aprovado |
| EmptyState | [EmptyState/web-app.md](../../../00-design-system/EmptyState/web-app.md) | 3-aprovado |
| EnergySummaryCompact | [EnergySummaryCompact/web-app.md](../../../00-design-system/EnergySummaryCompact/web-app.md) | 3-aprovado |
| Fab | [Fab/web-app.md](../../../00-design-system/Fab/web-app.md) | 3-aprovado |
| Field | [Field/web-app.md](../../../00-design-system/Field/web-app.md) | 3-aprovado |
| FoodItem | [FoodItem/web-app.md](../../../00-design-system/FoodItem/web-app.md) | 3-aprovado |
| IconButton | [IconButton/web-app.md](../../../00-design-system/IconButton/web-app.md) | 3-aprovado |
| ListItem | [ListItem/web-app.md](../../../00-design-system/ListItem/web-app.md) | 3-aprovado |
| MacroSplit | [MacroSplit/web-app.md](../../../00-design-system/MacroSplit/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| NutritionFacts | [NutritionFacts/web-app.md](../../../00-design-system/NutritionFacts/web-app.md) | 3-aprovado |
| ScannerFrame | [ScannerFrame/web-app.md](../../../00-design-system/ScannerFrame/web-app.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/web-app.md](../../../00-design-system/SegmentedControl/web-app.md) | 3-aprovado |
| Sheet | [Sheet/web-app.md](../../../00-design-system/Sheet/web-app.md) | 3-aprovado |
| Snackbar | [Snackbar/web-app.md](../../../00-design-system/Snackbar/web-app.md) | 3-aprovado |
| TabBar | [TabBar/web-app.md](../../../00-design-system/TabBar/web-app.md) | 3-aprovado |
| TopBar | [TopBar/web-app.md](../../../00-design-system/TopBar/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| AdicionarAlimento | `mfp-action-dock` | — | `ActionDock` | ✓ |
| AdicionarAlimento | `mfp-avatar` | `sm` | `Avatar` | ✓ |
| AdicionarAlimento | `mfp-banner` | `warning` | `Banner` | ✓ |
| AdicionarAlimento | `mfp-button` | `lg`, `outline`, `primary`, `text` | `Button` | ✓ |
| AdicionarAlimento | `mfp-chip` | — | `Chip` | ✓ |
| AdicionarAlimento | `mfp-dialog` | — | `Dialog` | ✓ |
| AdicionarAlimento | `mfp-empty-state` | — | `EmptyState` | ✓ |
| AdicionarAlimento | `mfp-energy-summary-compact` | — | `EnergySummaryCompact` | ✓ |
| AdicionarAlimento | `mfp-fab` | `floating` | `Fab` | ✓ |
| AdicionarAlimento | `mfp-field` | `error`, `leading`, `unit` | `Field` | ✓ |
| AdicionarAlimento | `mfp-food-item` | `selected` | `FoodItem` | ✓ |
| AdicionarAlimento | `mfp-icon-button` | `outline`, `tonal` | `IconButton` | ✓ |
| AdicionarAlimento | `mfp-list-item` | `interactive` | `ListItem` | ✓ |
| AdicionarAlimento | `mfp-macro-split` | — | `MacroSplit` | ✓ |
| AdicionarAlimento | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| AdicionarAlimento | `mfp-nutrition-facts` | — | `NutritionFacts` | ✓ |
| AdicionarAlimento | `mfp-scanner` | — | `Scanner` | falta |
| AdicionarAlimento | `mfp-segmented` | — | `Segmented` | falta |
| AdicionarAlimento | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| AdicionarAlimento | `mfp-snackbar` | — | `Snackbar` | ✓ |
| AdicionarAlimento | `mfp-tab-bar` | — | `TabBar` | ✓ |
| AdicionarAlimento | `mfp-tabs` | — | `Tabs` | falta |
| AdicionarAlimento | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| Alimentos | `mfp-action-dock` | — | `ActionDock` | ✓ |
| Alimentos | `mfp-avatar` | `sm` | `Avatar` | ✓ |
| Alimentos | `mfp-badge` | `success`, `warning` | `Badge` | ✓ |
| Alimentos | `mfp-banner` | `info`, `warning` | `Banner` | ✓ |
| Alimentos | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `text` | `Button` | ✓ |
| Alimentos | `mfp-checkbox` | — | `Checkbox` | ✓ |
| Alimentos | `mfp-chip` | — | `Chip` | ✓ |
| Alimentos | `mfp-dialog` | — | `Dialog` | ✓ |
| Alimentos | `mfp-empty-state` | — | `EmptyState` | ✓ |
| Alimentos | `mfp-fab` | `floating` | `Fab` | ✓ |
| Alimentos | `mfp-field` | `error`, `leading`, `unit` | `Field` | ✓ |
| Alimentos | `mfp-food-item` | — | `FoodItem` | ✓ |
| Alimentos | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| Alimentos | `mfp-list-item` | `interactive`, `selected` | `ListItem` | ✓ |
| Alimentos | `mfp-macro-split` | — | `MacroSplit` | ✓ |
| Alimentos | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| Alimentos | `mfp-nutrition-facts` | — | `NutritionFacts` | ✓ |
| Alimentos | `mfp-segmented` | — | `Segmented` | falta |
| Alimentos | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| Alimentos | `mfp-snackbar` | — | `Snackbar` | ✓ |
| Alimentos | `mfp-tab-bar` | — | `TabBar` | ✓ |
| Alimentos | `mfp-top-bar` | `large` | `TopBar` | ✓ |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- AdicionarAlimento: `.sx-members`: gap 8px · padding 2px 0 4px
- AdicionarAlimento: `.sx-section`: width 100%
- AdicionarAlimento: `.sx-stack`: gap 12px · min-width 0
- AdicionarAlimento: `.sx-split`: gap 16px
- AdicionarAlimento: `.sx-grid`: gap 12px
- AdicionarAlimento: `.sx-day`: gap 8px
- AdicionarAlimento: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- AdicionarAlimento: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- AdicionarAlimento: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- AdicionarAlimento: `.sx-dock`: gap 10px · width 100%
- AdicionarAlimento: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- AdicionarAlimento: `.sx-fields`: gap 16px
- AdicionarAlimento: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- AdicionarAlimento: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- AdicionarAlimento: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- AdicionarAlimento: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- AdicionarAlimento: `.sx-big small`: font 500 14px/1 "DM Sans"
- AdicionarAlimento: `.sx-chips`: gap 8px
- AdicionarAlimento: `.sx-photo`: border-radius 16px
- AdicionarAlimento: `.sx-photo svg`: width 40px · height 40px
- AdicionarAlimento: `.sx-fieldset`: margin 0 · padding 0 · border 0 · gap 8px
- AdicionarAlimento: `.sx-fieldset > legend`: padding 0 · margin-bottom 4px
- AdicionarAlimento: `.sx-qty`: gap 12px
- AdicionarAlimento: `.sx-row`: gap 12px
- AdicionarAlimento: `.sx-fab-space`: height 72px
- Alimentos: `.sx-members`: gap 8px · padding 2px 0 4px
- Alimentos: `.sx-section`: width 100%
- Alimentos: `.sx-stack`: gap 12px · min-width 0
- Alimentos: `.sx-split`: gap 16px
- Alimentos: `.sx-grid`: gap 12px
- Alimentos: `.sx-day`: gap 8px
- Alimentos: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- Alimentos: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- Alimentos: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- Alimentos: `.sx-dock`: gap 10px · width 100%
- Alimentos: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- Alimentos: `.sx-fields`: gap 16px
- Alimentos: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Alimentos: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- Alimentos: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- Alimentos: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Alimentos: `.sx-big small`: font 500 14px/1 "DM Sans"
- Alimentos: `.sx-chips`: gap 8px
- Alimentos: `.sx-photo`: border-radius 16px
- Alimentos: `.sx-photo svg`: width 40px · height 40px
- Alimentos: `.sx-fieldset`: margin 0 · padding 0 · border 0 · gap 8px
- Alimentos: `.sx-fieldset > legend`: padding 0 · margin-bottom 4px
- Alimentos: `.sx-qty`: gap 12px
- Alimentos: `.sx-row`: gap 12px
- Alimentos: `.sx-fab-space`: height 72px

**Capturas esperadas** (capturar-web.cjs (quatro tamanhos); arquivo `web-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `adicionar-alimento-detalhe-marca` | AdicionarAlimento `detalheMarca` | compact, medium, expanded, large | — |
| `alimentos-detalhe-marca` | Alimentos `detalheMarca` | compact, medium, expanded, large | — |
| `alimentos-detalhe-marca-familia` | Alimentos `detalheMarca` | compact, medium, expanded, large | só evidência, sem nota |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-036** (2026-12-12): Selo e capturas do `00-compartilhado`. (1) O selo de Família (RF-APP-NAV-006) conta os convites expirados, que o administrador precisa gerar de novo; a tela Família publica o selo quando os dados chegam (guardados ou atualizados), então ele aparece depois da primeira abertura de Família na sessão. (2) Personas dos a…
- **DEC-071** (2026-12-13): **Implementação do catálogo de alimentos (módulo 02).** (1) A seção Alimentos abre com a lista do catálogo sem texto de busca (tela `Alimentos: lista`), mas o `QRY-SearchFoods` exigia texto: o parâmetro `text` passa a ser opcional; sem ele a consulta lista o catálogo (família primeiro, depois o base, com o filtro de… _(vigente; voltou do arquivo em 2026-12-16, sem os adiamentos (DEC-475))_
- **DEC-115** (2026-12-13): **Avisos de restrição no detalhe do alimento e "Alérgenos não informados".** O detalhe do alimento (base e família) mostra, para cada alérgeno do alimento que o usuário evita, o aviso "Contém leite: atenção à intolerância à lactose de Guilherme" (RF-ALI-RESTRICAO-005 C01), com a restrição do próprio usuário; quando… _(vigente; confirmada pelo responsável em 2026-12-13 21:51 UTC (thread do projeto, "De acordo com as decisões"))_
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
- **DEC-347** (2026-12-18): **O que se grava de um item do catálogo base leva o nome no idioma do app** (segue a DEC-346). O registro no diário (`CMD-LogFood`), o ingrediente de receita (`CMD-CreateRecipe` e `CMD-UpdateRecipe`) e a cópia no catálogo da família (`CMD-AddFoodToFamilyCatalog`) recebem `locale` (pt-BR ou en-US) e congelam o nome d… _(vigente; tomada por Claude na ausência do responsável e aprovada pelo Guilherme em 2026-12-19 13:05 UTC ("Dec347 aprovada", mensagem cmsg_01BhvHafZXCXoX3zaoHyXggy2Q1ki522TUY93Em7pxoFJJ do projeto))_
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
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-644** (2026-12-17): **Aviso ao sair do treino no web com algo ainda sendo salvo.** Cada mudança da sessão aparece na tela na hora e vai ao serviço depois, em fila, e nada da sessão fica no navegador (cr01 SAU-007). Fechar ou recarregar a aba nesse intervalo perdia o que ainda estava na fila. Enquanto houver mudança a caminho, o navegad…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-740** (2026-12-18): (Faixa DEC-740 a DEC-759 da thread de alimentação.) **Protótipos do 02 ajustados no lugar da exceção do portão (r16).** Palavras dele: "Vamos ajustar os protótipo e os screenshots" e "r16 aprovado". Quatro escolhas: (1) o detalhe do alimento (Alimentos e Adicionar alimento) mostra o aviso de restrição com o texto `n…
- **DEC-741** (2026-12-18): **Leitor de código de barras no web: digitar o código.** O web entra nos casos "Código digitado" e "Código inválido" do `RF-ALI-ALIMENTO-002`, "Código desconhecido" do `RF-ALI-ALIMENTO-008` e "Digitar o código" e "Produto não encontrado" do `RF-ALI-DIARIO-004` (camadas Mockado, Screenshot e E2E). Sem câmera no naveg…
- **DEC-742** (2026-12-18): **Busca do Adicionar alimento: favoritos do membro primeiro.** Em cada grupo da busca (da família e catálogo base), os favoritos do membro do diário vêm antes; o resto segue a ordem do serviço, por nome. Vale onde há um membro (Adicionar alimento); a seção Alimentos, que é da família, continua por nome. A reordenaçã…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-745** (2026-12-18): **Meta sugerida: o caso "Meta manual" do web fica para o PR do web.** Estende a DEC-070 só ao caso `RF-ALI-MACRO-012` C02 no `web-app`: o PR do serviço muda os contratos da meta sugerida, o portão conta o web como afetado e cobraria a captura do caso, que chega no PR do web (branch `claude/meta-sugerida-web-u09xzi`,…
- **DEC-747** (2026-12-20): **Detalhe de alimento do catálogo base no web largo: exceção renovada para o protótipo da r19.** A captura `web-alimentos-detalhe-base-large.png` tinha a exceção DEC-071, que caiu porque o protótipo Alimentos mudou na r19 (alimento composto e refeições do cardápio) e o web ainda não tem o código da r19. A nota é 94,…
- **DEC-749** (2026-12-20): **No leitor de código de barras, a lanterna aparece só quando o ambiente está escuro, no iPhone e no Android, e o estado `leitor` do iPhone entra no portão por exceção de aderência.** O protótipo AdicionarAlimento mostra o botão "Lanterna" sempre que o leitor abre; o requisito (RF-ALI-DIARIO-004, cenário "Pouca luz"…
- **DEC-752** (2026-12-23): **Capturas do iPhone que desenham recursos ainda não implementados entram no PR 402 por exceção de aderência.** O protótipo aprovado da Meta nutricional mostra a linha "Alimentos do dia a dia" (ALI-06) nos estados `ver` e `remover`, e o de Alimentos mostra o painel "No cardápio" no detalhe (RF-ALI-ALIMENTO-019) e a…
- **DEC-901** (2026-12-20): **ADR-0078 nos apps: a saúde começa pelo fim do treino, a alimentação pelo diário.** Na saúde, web, Android e iPhone trocam primeiro a janela de 30 s do fim do treino (sessão salva ou descartada, treino em andamento, treino e plano atualizados) pela leitura até a versão; as outras telas da saúde passam depois, uma d…
- **DEC-931** (2026-12-20): **O PR 392 entra com o portão bloqueado só pela suíte E2E do 03 no web.** A jornada 12 do 03, e também a 01 do 00, falham contra dev com "Não foi possível carregar os membros" logo depois de aceitar um convite. A correção desse defeito está no próprio PR, no gateway da família, e o E2E roda contra o que está publica…
- **DEC-932** (2026-12-20): **O PR 396 entra com o portão bloqueado só pela jornada 12 do 03 no web.** O PR corrige o que a jornada acusa depois do aceite do convite (a tela relê o contexto da conta antes de ir ao Início), e o E2E roda contra o que está publicado, então a jornada só passa depois do merge e do deploy-dev. A exceção vale só para…
- **DEC-1187** (2026-12-24): **Os textos do "No cardápio" no web: o aviso "Refeições do cardápio salvas." fica, e a frase de ajuda perde o artigo antes do nome do alimento** ("O cardápio pode sugerir {name} nas refeições marcadas"), porque o artigo fixo errava com nomes femininos. Confirmado pelo Guilherme em 2026-12-24
- **DEC-1200** (2026-12-24): (Faixa DEC-1200 a DEC-1219 da implementação do backoffice.) **O painel do backoffice em dev fica em `admin.dev.my-family-pal.com`, num app próprio do Amplify Hosting, até o CloudFront ser liberado.** É a mesma ponte da landing e do `web-app`, com a API de gestão na mesma origem (`/api`), CSP que só fala com o pool d…
- **DEC-1258** (2026-12-24): **A suíte `web-app/calendar` fica N/A no portão das cinco PRs do web de tarefas (`DEC-1257`).** A pasta do calendário só tem o arquivo de textos gerado, sem pacote nem teste. A suíte volta a ser cobrada na primeira PR do calendário no web, que traz o pacote e os testes. Todas as outras suítes continuam valendo. Dona…
- **DEC-1375** (2026-12-24): **O registro guarda só os módulos vistos, também quando a primeira apresentação é interrompida.** A `RN-ONB-REGISTRO-001` e a `RN-ONB-NOVIDADE-002` valem como aprovadas. O registro não distingue quem parou no meio de quem recebeu um módulo novo, então, ao reabrir, os módulos que faltaram aparecem com a etiqueta "Nov…
- **DEC-1410** (2026-12-24): **Cada módulo decide sozinho se o dado sensível está revelado.** Alimentação e saúde guardam uma cópia da revelação, por membro e operador, que expira junto com os 30 minutos; sem ela, a consulta nem lê o dado. A tela só consulta a saúde depois da revelação e tenta de novo por até 15 segundos enquanto a cópia chega.… _(vigente, a revisar pelo responsável)_
- **DEC-1464** (2026-12-24): **A aprovação de uma ação do MCP fica na própria confirmação da API de gestão, e exige passkey usada depois do pedido.** A prévia de uma ação que pede passkey guarda, por 5 minutos, o cliente, o alvo, o efeito e o motivo; `AdminApproveActionRequest` marca essa confirmação, e só ela, como aprovada. Um login anterior…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1522** (2026-12-24): **No web, a escolha entre "Tirar foto" e "Escolher da galeria" aparece no celular e no tablet; no computador, o botão abre direto a escolha de arquivo.** O navegador do computador não abre a câmera por essa via: os dois itens fariam a mesma coisa. O teste é o tipo de ponteiro (`pointer: coarse`)
- **DEC-1542** (2026-12-24): **O PR 572 entra com a suíte E2E do assistente no web sem execução.** A jornada `04-assistente-ia/02-cartoes-de-visualizacao` cobre C05, C06 e C07 do RF-IA-CONVERSA-016 e precisa do modelo real, que a AWS ainda bloqueia na conta de dev. A exceção vale só para essa jornada e só para este PR: qualquer outro bloqueio d…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, di… _(vigente; as escolhas da thread estão a revisar)_
- **DEC-1565** (2026-12-24): **O alimento do catálogo base que o gerador põe no cardápio entra com o nome no idioma do app.** Estende a DEC-347 ao `CMD-GenerateWeeklyMenu`, que passa a receber `locale` (opcional): sem ele, fica o nome do USDA. A lista de compras copia o nome do cardápio, então segue junto; trocar ou duplicar uma refeição mantém… _(vigente; a revisar pelo Guilherme)_
- **DEC-1673** (2026-12-24): **Escolhas de desenho dos alimentos do dia a dia, no serviço e no web.** (a) A lista fica num registro por membro, com até 20 alimentos, cada um uma vez: marcar de novo troca a quantidade. (b) Os valores são os do alimento de hoje: corrigir o alimento muda a soma e o próximo cardápio; o alimento que a família exclui…
- **DEC-1674** (2026-12-24): **A linha "Alimentos do dia a dia" aparece também na meta de outro adulto e na meta sugerida que ficou antiga.** O protótipo `MetaNutricional` não a tinha nos estados `outroAdulto` e `antiga`; entra nos dois, no protótipo e no web, porque quem vê e altera a meta vê e altera a lista (`RN-ALI-MACRO-017`)
- **DEC-1675** (2026-12-24): **As três opções de "Como informar os valores" quebram o texto em duas linhas quando não cabem no celular.** Os rótulos continuam os mesmos, e só este seletor muda; o `SegmentedControl` do design system segue como é
- **DEC-1676** (2026-12-24): **Escolhas de desenho das receitas do app, no serviço e no web.** (a) "Do app" é um filtro que liga e desliga ao lado das refeições: as refeições filtram as receitas do app; "Todas" e "Favoritas" voltam às da família. (b) Depois de "Adicionar à família", a pessoa continua na receita do app, e o botão vira "Ver na fa…
- **DEC-1691** (2026-12-24): **`ci-web-app` e `ci-servicos` rodam num job só cada**, no lugar de um job por pacote mais `changes`, `matrix complete` e `resultado`. Rodam os mesmos pacotes e as mesmas checagens, e o job se chama `resultado`. O motivo é a fila do GitHub: 522 jobs à espera em 2026-12-24, 207 deles do `ci-web-app`. A revisar pelo r…
- **DEC-1710** (2026-12-24): (Faixa DEC-1710 a DEC-1719 dos produtos de marca.) **Produtos de marca do Open Food Facts, com a fonte à mostra.** Entram só os vendidos nos EUA com nome, código válido, calorias e macros. Aparecem na busca depois dos alimentos genéricos, e a marca escrita na busca traz os produtos dela primeiro. O nome fica como na…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1951** (2026-12-25): **A meta sugerida aceita o gasto em repouso na mesma faixa do perfil de saúde: 500 a 10.000 kcal por dia.** O contrato `CalculateSuggestedMacroTargets.v1` aceitava 800 a 4.000, sem regra que pedisse isso, e a tela aceita e traz preenchido qualquer valor do perfil. Quem tinha 600 ou 5.000 kcal recebia erro com um val…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-1985** (2026-12-25): **Seis capturas da meta com sugestão antiga no iPhone (`ios-meta-nutricional-antiga-*`) ficam abaixo de 95% por coisas fora do PR 752.** A primeira é a linha "Alimentos do dia a dia", que o protótipo mostra entre as ações da meta. Ela é do RF-ALI-MACRO-013, que o iPhone ainda não tem, e a dona é a thread "Levar os R… _(vigente, a revisar pelo Guilherme)_
- **DEC-1994** (2026-12-25): **A captura `ios-alimentos-acoes-large-nativo.png` entra no PR 751 com aderência de 94,3%, por exceção com dono.** A folha de ações já segue o protótipo: as outras 7 capturas dela estão entre 96% e 99%. O que falta aparece atrás da folha, no painel "No cardápio" (`RF-ALI-ALIMENTO-019`), que o iPhone ainda não tem. É…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2030** (2026-12-25): **O alimento composto rende de 1 a 50 porções (rodada r30 do 02).** O cadastro pelos ingredientes ganha "Rende (porções)", com 1 como padrão; a porção é a soma dos ingredientes dividida por esse número, e a panela inteira deixa de ser a única medida. Mudar o número num alimento que já existe não mexe no diário já fe…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-ALIMENTO-022` | **Produtos de marca do Open Food Facts:** (a) **o que entra:** produtos vendidos nos EUA com nome, código de barras válido (`RN-ALI-ALIMENTO-006`), calorias, proteína, carboidrato e gordura; ficam fora os de valores impossíveis (mais de 900 kcal ou macros somando mais de 100 g, por 100 g) e, de cada código repetido na fonte, fica o mais recente. (b) **Código nas duas fontes:** o código é único dentro de cada fonte; quando existe no USDA e no Open Food Facts ficam os dois itens, sem misturar campos, e o leitor abre o do USDA. (c) **Nome:** o da fonte, com a marca à parte, sem tradução automática; em pt-BR vale o nome em português da própria fonte, se houver (decidido em 2026-12-24, ALI-P-53). É a exceção à tradução da `RN-ALI-ALIMENTO-019`. (d) **Alérgenos:** os que a fonte declara, incluindo os de "pode conter" (decidido em 2026-12-24, ALI-P-54); sem declaração, o item fica "Alérgenos não informados" (`RN-ALI-RESTRICAO-003`). (e) **Busca por nome:** entram na busca, depois dos genéricos de mesma relevância; com a marca escrita na busca, os produtos dela vêm primeiro (decidido em 2026-12-24, ALI-P-52). (f) **Fonte à mostra:** o detalhe diz "Fonte: Open Food Facts (ODbL).", com ", conferido pela equipe" quando o item tem o selo Verificado; a cópia da família guarda e mostra a mesma fonte, mesmo depois de editada. O **selo de dieta** ("Vegano", "Vegetariano") não aparece num produto de marca nem na cópia da família, porque a fonte muitas vezes não diz se o produto serve à dieta e o app não separa esse silêncio do que a família marcou; o que a família marcar continua valendo para os avisos e para o cardápio (decidido em 2026-12-25, ALI-P-56). (g) **Cópia aberta:** a partição adaptada é oferecida sob a ODbL antes de os itens chegarem a `prod` (decidido em 2026-12-24, ALI-P-55). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-DESEMP-009](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado), [ADR-0074](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0074-cargas-de-dados-como-artefato-aplicado-no-deploy.md) (aprovado), [ADR-0075](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0075-relevancia-na-busca-do-catalogo-base-de-alimentos.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Fonte do produto no detalhe | cobre | Screenshot, E2E | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-020.test.tsx` |
| C02 A cópia da família mantém a fonte | cobre | Screenshot, E2E | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-020.test.tsx` |
| C03 Alérgenos que a fonte não informa | cobre | Screenshot, E2E | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-020.test.tsx` |
| C04 Alimento genérico antes do produto de marca | provável N/A | E2E | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-020.test.tsx` |
| C05 Mesmo código nas duas fontes | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-020.test.tsx` |
| C06 Nome do produto em português | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-020.test.tsx` |
| C07 Produto com dados ruins fica fora | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/foods/tests/rf-ali-alimento-020.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-ALIMENTO-020] <título do cenário>`, para `grep -r RF-ALI-ALIMENTO-020 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-ALIMENTO-020.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-020.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-ALIMENTO-020 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `web`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-ALIMENTO-020` | `ec4c882b4c26ee21` |
| Cenário | `A cópia da família mantém a fonte` | `25b81b1e17946595` |
| Cenário | `Alimento genérico antes do produto de marca` | `2c0c4ba5d71e3fc1` |
| Cenário | `Alérgenos que a fonte não informa` | `159dc5ec05c78470` |
| Cenário | `Fonte do produto no detalhe` | `52a334718cc87cd2` |
| Cenário | `Mesmo código nas duas fontes` | `c21a826d415e156f` |
| Cenário | `Nome do produto em português` | `9ba1418ccc23d37f` |
| Cenário | `Produto com dados ruins fica fora` | `6881726b4a30b351` |
| RN | `RN-ALI-ALIMENTO-022` | `5995b58bb4b777bd` |
| Contrato | `codigo/contratos/nutrition/commands/AddFoodToFamilyCatalog.v1.json` | `c0a34c6246897d96` |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `26b293bf63b451fd` |
| Contrato | `codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json` | `986eab8274f2b607` |
| Contrato | `codigo/contratos/nutrition/queries/SearchFoods.v1.json` | `a656e74fefed95c9` |
| Tela | `alimentacao/AdicionarAlimento` | `abb8ffcd6f04b711` |
| Tela | `alimentacao/Alimentos` | `fa94ae5e082c454e` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` |
| Componente | `Fab` | `721c3d9673ee8979` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `FoodItem` | `5f00a26c7b5ea326` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MacroSplit` | `86205948271f3231` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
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
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | RN `RN-ALI-ALIMENTO-022` (novo) |
| 2026-12-25 | base alterada | Tela `alimentacao/Alimentos` (b02ff1df→93d74113) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (73d0541b→486cb941) |
| 2026-12-25 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (486cb941→c549be9b) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-26 | base alterada; status implementada → a atualizar | Cenário `Fonte do produto no detalhe` (f3ec0f08→52a33471); Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (c549be9b→26b293bf); RN `RN-ALI-ALIMENTO-022` (9a1fa3c2→5995b58b); Tela `alimentacao/Alimentos` (93d74113→fa94ae5e) |
| 2026-12-26 | status a atualizar → implementada |  |
