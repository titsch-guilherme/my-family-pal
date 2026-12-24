---
id: ESP-RF-IDF-SOBRE-001-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-SOBRE-001
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: 1df3111ed31beb13
atualizado: 2026-12-23
---

# RF-IDF-SOBRE-001 · app-android — Link "Sobre o app" na tela Família

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SOBRE-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-001--link-sobre-o-app-na-tela-família) · capacidade `sobre-o-app` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro da família, quero um caminho fixo para as informações do app, para achar ajuda, termos e licenças sem procurar em vários lugares.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r13 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Familia, FamiliaAdaptativa, InicioDependente, SobreApp |
| Componentes do design system em `3-aprovado` | ✅ | 18 componentes |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:family` em `codigo/apps/app-android/feature/family/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/family/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Familia](../../../../05-design/telas/3-aprovado/identidade-e-familia/Familia/README.md) | `admin`, `membro`, `carregando`, `aposCompartilhar`, `renomear` | compact, medium, expanded, large | [Familia.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/Familia/Familia.dc.html) | 3-aprovado |
| [FamiliaAdaptativa](../../../../05-design/telas/3-aprovado/identidade-e-familia/FamiliaAdaptativa/README.md) | `nenhum`, `guilherme`, `marina`, `pedro`, `ana`, `lia`, `renomear` | compact, medium, expanded, large | [FamiliaAdaptativa.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/FamiliaAdaptativa/FamiliaAdaptativa.dc.html) | 3-aprovado |
| [InicioDependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/README.md) | `inicio`, `vazio`, `carregando`, `erro`, `familia`, `semPermissao` | compact, medium, expanded, large | [InicioDependente.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/InicioDependente.dc.html) | 3-aprovado |
| [SobreApp](../../../../05-design/telas/3-aprovado/identidade-e-familia/SobreApp/README.md) | `inicio`, `faq`, `faqAberta`, `licencas`, `licencaDetalhe`, `semConexao` | compact, medium, expanded, large | [SobreApp.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/SobreApp/SobreApp.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Familia | compact | TabBar (inferior) | 1 | — | botão de largura total | o próprio |
| Familia | medium | NavigationRail | 1 | — | botão alinhado ao fim | o próprio |
| Familia | expanded | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| Familia | large | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| FamiliaAdaptativa | compact | TabBar (inferior) | 1 | — | botão de largura total | o próprio |
| FamiliaAdaptativa | medium | NavigationRail | 1 | — | botão alinhado ao fim | o próprio |
| FamiliaAdaptativa | expanded | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | o próprio |
| FamiliaAdaptativa | large | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | o próprio |
| InicioDependente | compact | TabBar (inferior) (1 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| InicioDependente | medium | NavigationRail | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| InicioDependente | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| InicioDependente | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| SobreApp | compact | sem navegação | 1 | — | — | o próprio |
| SobreApp | medium | NavigationRail | 1 | — | — | o próprio |
| SobreApp | expanded | NavigationRail | 1 | — | — | o próprio |
| SobreApp | large | rail expandido (gaveta) | 1 | — | — | o próprio |

- FamiliaAdaptativa: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).
- InicioDependente: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Accordion | [Accordion/app-android.md](../../../00-design-system/Accordion/app-android.md) | 3-aprovado |
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Skeleton | [Skeleton/app-android.md](../../../00-design-system/Skeleton/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Familia | `mfp-action-dock` | `with-tabbar` | `MfpActionDock` | ✓ |
| Familia | `mfp-avatar` | `tone-` | `MfpAvatar` | ✓ |
| Familia | `mfp-badge` | `info`, `success`, `warning` | `MfpBadge` | ✓ |
| Familia | `mfp-button` | `lg`, `primary`, `text` | `MfpButton` | ✓ |
| Familia | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Familia | `mfp-field` | — | `MfpField` | ✓ |
| Familia | `mfp-icon-button` | — | `MfpIconButton` | ✓ |
| Familia | `mfp-list-item` | — | `MfpListItem` | ✓ |
| Familia | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Familia | `mfp-progress` | `indeterminate` | `MfpProgressBar` | ✓ |
| Familia | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Familia | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Familia | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| FamiliaAdaptativa | `mfp-action-dock` | `with-tabbar` | `MfpActionDock` | ✓ |
| FamiliaAdaptativa | `mfp-avatar` | `sm`, `tone-`, `tone-1` | `MfpAvatar` | ✓ |
| FamiliaAdaptativa | `mfp-badge` | `info`, `success`, `warning` | `MfpBadge` | ✓ |
| FamiliaAdaptativa | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| FamiliaAdaptativa | `mfp-button` | `block`, `danger`, `lg`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| FamiliaAdaptativa | `mfp-card` | `danger` | `MfpCard` | ✓ |
| FamiliaAdaptativa | `mfp-dialog` | — | `MfpDialog` | ✓ |
| FamiliaAdaptativa | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| FamiliaAdaptativa | `mfp-field` | — | `MfpField` | ✓ |
| FamiliaAdaptativa | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| FamiliaAdaptativa | `mfp-list-detail` | — | `ListDetailPaneScaffold (Material 3 adaptive)` | falta |
| FamiliaAdaptativa | `mfp-list-item` | `compact` | `MfpListItem` | ✓ |
| FamiliaAdaptativa | `mfp-nav-rail` | — | `MfpNavigationSuite` | ✓ |
| FamiliaAdaptativa | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| FamiliaAdaptativa | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| FamiliaAdaptativa | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| InicioDependente | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-4` | `MfpAvatar` | ✓ |
| InicioDependente | `mfp-badge` | `info` | `MfpBadge` | ✓ |
| InicioDependente | `mfp-button` | `outline`, `sm`, `text` | `MfpButton` | ✓ |
| InicioDependente | `mfp-card` | — | `MfpCard` | ✓ |
| InicioDependente | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| InicioDependente | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| InicioDependente | `mfp-list-item` | `compact` | `MfpListItem` | ✓ |
| InicioDependente | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| InicioDependente | `mfp-skeleton` | — | `MfpSkeleton` | ✓ |
| InicioDependente | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| InicioDependente | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| SobreApp | `mfp-accordion` | — | `MfpAccordion` | ✓ |
| SobreApp | `mfp-button` | `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| SobreApp | `mfp-card` | — | `MfpCard` | ✓ |
| SobreApp | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| SobreApp | `mfp-list-item` | — | `MfpListItem` | ✓ |
| SobreApp | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| SobreApp | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| SobreApp | `mfp-top-bar` | — | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- FamiliaAdaptativa: `.ad-root`: width 100% · height 100vh
- FamiliaAdaptativa: `.ad-shell`: height 100vh
- FamiliaAdaptativa: `.ad-root .proto-dock--floating`: width min(360px, calc(100% - 32px))
- FamiliaAdaptativa: `.ad-main`: min-width 0 · min-height 0
- FamiliaAdaptativa: `.ad-panes`: min-height 0 · padding 8px 16px 24px
- FamiliaAdaptativa: `.ad-detail`: gap 16px · max-width 1040px
- FamiliaAdaptativa: `.ad-panes` (min-width: 600px): padding-inline 24px
- InicioDependente: `.ini-grid`: gap 16px
- InicioDependente: `.ini-macros`: gap 8px · margin-top 12px
- InicioDependente: `.ini-macro`: border 1px solid var(--mfp-border-default) · border-radius 12px · padding 10px
- InicioDependente: `.ini-macro strong`: font 600 18px/1.2 "DM Sans"
- InicioDependente: `.ini-macro span`: font 400 12px/1.3 "DM Sans"
- SobreApp: `.sobre-head`: gap 12px
- SobreApp: `.sobre-head__symbol`: width 48px · height 48px · border-radius 12px
- SobreApp: `.sobre-head__symbol img`: width 100% · height 100%
- SobreApp: `.sobre-links`: gap 8px · margin-top 8px
- SobreApp: `.sobre-license`: font 400 14px/1.6 "DM Sans" · margin 0
- SobreApp: `.sobre-more`: gap 8px · padding-top 8px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `familia-admin` | Familia `admin` | compact | em expanded segue FamiliaAdaptativa, large segue FamiliaAdaptativa |
| `familia-carregando` | Familia `carregando` | compact | — |
| `sobre-inicio` | SobreApp `inicio` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-002** (2026-12-11): Família e perfis de membro em `expanded` e `large` (tablet e web) seguem o **FamiliaAdaptativa** (lista à esquerda, perfil à direita, gaveta da navegação no `large`), e a auditoria compara esses tamanhos com ele. As telas avulsas (PerfilAdulto, MembroPendente, Dependente) valem para `compact` e `medium`
- **DEC-006** (2026-12-11): (a) A captura da folha nativa de compartilhar é só evidência (`so_evidencia`), sem nota; (b) na lista-detalhe, o app segue o FamiliaAdaptativa e usa "Sem conta", que é o texto do catálogo; (c) as margens de 36/32 pt das telas de entrada contam a partir da borda da tela, sem somar a área segura; (d) o PerfilAdulto ga… _(vigente; (c) substituída por DEC-014)_
- **DEC-007** (2026-12-11): Renomear a família também no tablet: um lápis na TopBar do FamiliaAdaptativa abre o diálogo "Nome da família" (reaprovação pendente). iOS e Android seguem corrigindo até 95%
- **DEC-012** (2026-12-11): Entre adultos da família, as informações (inclusive medidas) são sempre visíveis e editáveis: o texto de privacidade do FamiliaAdaptativa segue o PerfilAdulto e o catálogo
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-015** (2026-12-11): Nos protótipos: a seta de "Personalizar navegação" fica na mesma linha (PerfilAdulto e FamiliaAdaptativa), o PerfilAdulto ganha o estado `confirmarSairContaUltimoAdmin` e os e-mails de exemplo usam `example.test`, como no seed dos apps
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-020** (2026-12-12): A tela InicioDependente fica para o módulo 07-inicio e será construída e capturada na implementação do Início. No módulo 01, o RF-IDF-MEMBRO-005 sai na auditoria como "adiado (DEC-020)": não bloqueia o gate e não conta como completo nem como parcial. Specs, registro e testes do RF continuam valendo. Retomar no iníci…
- **DEC-027** (2026-12-12): Módulo 03 não adia nada por dependência do módulo 01: RF-SAU-EXECUCAO-010, -OBJETIVO-007, -PROGRESSO-006 e -TREINO-008 usam as regras de dependente e permissão que já estão na `main`. Os estados de treino da InicioDependente seguem no módulo 07 (DEC-020) (D4)
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-170** (2026-12-13): Fechamento visual do módulo 01 depois da rodada r14 (protótipos Familia e FamiliaAdaptativa). (1) **Causa corrigida no código, não exceção:** a faixa de 4 dp do indicador discreto de atualização (DadosEConexao) ocupava espaço acima de toda tela de dados no Android e no iOS e empurrava o conteúdo 4 dp para baixo; ago…
- **DEC-212** (2026-12-13): O item "Sobre o app" na tela InicioDependente (`familia`) fica com a captura adiada como a própria tela (DEC-020, gatilho: início do módulo 07-inicio). O item é o mesmo da tela Família e é provado lá (estado `admin`, compact a large) e por teste de componente com o dependente vinculado _(vigente (confirmada por Guilherme em 2026-12-13: "Confirmo" no chat do projeto, 23:38 UTC; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-213** (2026-12-13): No tablet e no web (a partir de `expanded`), a tela Sobre o app abre no painel de detalhe da lista-detalhe da Família, com a lista visível (`RF-IDF-SOBRE-001` C03 e o README do protótipo SobreApp). O protótipo SobreApp só desenha a tela inteira; por isso as capturas com nota de aderência da SobreApp são `compact` e… _(vigente (confirmada por Guilherme em 2026-12-13: "Confirmo" no chat do projeto, 23:38 UTC; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-215** (2026-12-13): No celular (compact), as telas do "Sobre o app" são telas internas da Família e seguem o `RF-APP-NAV-005` ("Tela interna no celular": a barra do rodapé some e a tela mostra Voltar); o protótipo SobreApp aprovado desenha a TabBar no compact e o snackbar acima dela. O app não contorna o protótipo nem o protótipo é edi… _(vigente (confirmada por Guilherme em 2026-12-13: protótipo SobreApp sincronizado e aprovado na r18; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-217** (2026-12-13): **Accordion nos apps.** O README aprovado do `Accordion` diz "Android / iOS: não previsto" e as specs de app estavam `obsoleta`; o SobreApp (aprovado depois) usa o Accordion nas perguntas frequentes. O componente entra no design system dos dois apps com as medidas do aprovado: `MfpAccordion` em Compose (`AnimatedVis… _(vigente (confirmada por Guilherme em 2026-12-13: "Confirmo" no chat do projeto, 23:38 UTC; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-218** (2026-12-13): **Capturas do Sobre o app no Android e no iOS.** Com a lista de exemplo igual à do protótipo, o símbolo da marca sem o ladrilho e o cartão das fontes de dados sem os 8 dp a mais do mínimo de toque do Material (o botão `Small` já garante 48 dp; a correção fica no cartão do Sobre para não mexer nas telas do 03 que usa… _(vigente (confirmada por Guilherme em 2026-12-13: protótipo SobreApp sincronizado e aprovado na r18; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-219** (2026-12-14): **Captura do FAQ aberto no Android escuro aceita por exceção.** `and-sobre-faq-aberta-compact-escuro-nativo.png` (SobreApp `faqAberta`, compact, tema escuro) fica em 94,9%. Medidas, cores e quebras de linha batem com o protótipo aprovado na r18; a diferença é a rasterização do texto do Android no tema escuro, e a me…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-295** (2026-12-14): **Família carregando: o protótipo muda, não o app.** As capturas `familia-carregando` (RF-IDF-SOBRE-001 C04) ficaram entre 92% e 94% porque o protótipo `Familia · carregando` desenha a barra de progresso no fluxo, abaixo da TopBar, e os apps usam a faixa de 4 dp sobreposta ao conteúdo (DEC-170). O protótipo é alinha… _(vigente; protótipo a reaprovar na rodada)_
- **DEC-310** (2026-12-14): Módulo 07: não há tela aprovada do Início do adulto. Desenhar o protótipo `Inicio` em `05-design/telas/1-rascunho/inicio/` a partir do `Main.dc.html` arquivado e do padrão de cartões da InicioDependente (estados família nova, pilha de avisos, nada pendente, cartão com erro, sem conexão, carregando e sem atalhos; qua…
- **DEC-313** (2026-12-14): A InicioDependente (`RF-IDF-MEMBRO-005`, adiada pela `DEC-020`) é construída e capturada no fim da implementação do 07, depois do Início do adulto, num PR separado porque o RF é do módulo 01
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-751** (2026-12-23): **Aviso (snackbar) do Android na posição dos protótipos nas janelas largas.** O aviso fica no centro da janela inteira, contando o trilho e a gaveta, como o `proto-snackbar` dos protótipos aprovados (`left: 16px; right: 16px`, centralizado), e não no centro do painel do conteúdo. A altura é a que cada protótipo pede…
- **DEC-761** (2026-12-18): **As telas do 01 aprovadas na r27 e na r28 valem nos protótipos de outros módulos que as repetem.** São três pontos. "Personalizar navegação" fica dentro de Preferências (protótipo `Preferencias`, IDF-P-25), e não no fim do próprio perfil. O perfil de outro adulto leva as ações destrutivas para a zona de perigo (`Pe…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-SOBRE-001` | O item "Sobre o app" fica no fim da tela Família, depois da lista de membros, para **todos** que veem a tela (administrador, membro adulto, dependente com conta vinculada). A tela Sobre o app não mostra dado da família nem de membros: nada nela depende do papel. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-I18N-001](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** —.

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Link visto por qualquer membro | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfSobre001Test.kt` |
| C02 Abrir a tela Sobre o app | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfSobre001Test.kt` |
| C03 Telas grandes | cobre | Screenshot | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfSobre001Test.kt` |
| C04 Carregando ou sem conexão | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfSobre001Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SOBRE-001] <título do cenário>`, para `grep -r RF-IDF-SOBRE-001 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-SOBRE-001.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/sobre-o-app/RF-IDF-SOBRE-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SOBRE-001 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-SOBRE-001` | `1a32cf56034dc60b` |
| Cenário | `Abrir a tela Sobre o app` | `3cce27dad0d7c9a5` |
| Cenário | `Carregando ou sem conexão` | `d4bc001a16dfeef0` |
| Cenário | `Link visto por qualquer membro` | `909cd4c230c66678` |
| Cenário | `Telas grandes` | `cf2993229e2fb649` |
| RN | `RN-IDF-SOBRE-001` | `e46a8a568b8c1cd8` |
| Tela | `identidade-e-familia/Familia` | `c992c05b7a94ade2` |
| Tela | `identidade-e-familia/FamiliaAdaptativa` | `0ebde563f3e3291b` |
| Tela | `identidade-e-familia/InicioDependente` | `fcd3d32468175919` |
| Tela | `identidade-e-familia/SobreApp` | `65fa328c165cfe67` |
| Componente | `Accordion` | `ceea928c8d42482f` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Skeleton` | `8c231d77db883013` |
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
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Tela `identidade-e-familia/SobreApp` (e9acc76e→65fa328c) |
| 2026-12-13 | base alterada | Tela `identidade-e-familia/Familia` (461fe61e→c992c05b) |
| 2026-12-16 | base alterada | Componente `ActionDock` (8b6041c4→d67f7589); Componente `Sheet` (d93df143→3bc0c698) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-17 | base alterada | Componente `Card` (b0220584→45548f54); Tela `identidade-e-familia/FamiliaAdaptativa` (f29d7d81→0ebde563); Tela `identidade-e-familia/InicioDependente` (775ed4c2→6a352520) |
| 2026-12-23 | base alterada | Componente `Skeleton` (novo); Componente `Snackbar` (40edabe7→4043294f); Tela `identidade-e-familia/InicioDependente` (6a352520→fcd3d324) |
