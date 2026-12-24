---
id: ESP-RF-IDF-SOBRE-001-web-app
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-SOBRE-001
componente: web-app
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [web-app]
base: 1df3111ed31beb13
atualizado: 2026-12-23
---

# RF-IDF-SOBRE-001 · web-app — Link "Sobre o app" na tela Família

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SOBRE-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-001--link-sobre-o-app-na-tela-família) · capacidade `sobre-o-app` · visão do RF: [README](README.md) · fila: [_por-componente/web-app.md](../../_por-componente/web-app.md)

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

- **Módulo:** `@mfp/web-app-family` (remote) em `codigo/apps/web-app/modules/family/` (já existe na fundação).
- **Camadas:** `src/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-app](../../../../03-arquitetura/02-por-componente/web-app/README.md) · ficha [04-componentes/web-app](../../../../04-componentes/web-app/README.md).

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
| Accordion | [Accordion/web-app.md](../../../00-design-system/Accordion/web-app.md) | 3-aprovado |
| ActionDock | [ActionDock/web-app.md](../../../00-design-system/ActionDock/web-app.md) | 3-aprovado |
| Avatar | [Avatar/web-app.md](../../../00-design-system/Avatar/web-app.md) | 3-aprovado |
| Badge | [Badge/web-app.md](../../../00-design-system/Badge/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Card | [Card/web-app.md](../../../00-design-system/Card/web-app.md) | 3-aprovado |
| EmptyState | [EmptyState/web-app.md](../../../00-design-system/EmptyState/web-app.md) | 3-aprovado |
| Field | [Field/web-app.md](../../../00-design-system/Field/web-app.md) | 3-aprovado |
| IconButton | [IconButton/web-app.md](../../../00-design-system/IconButton/web-app.md) | 3-aprovado |
| ListItem | [ListItem/web-app.md](../../../00-design-system/ListItem/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| ProgressBar | [ProgressBar/web-app.md](../../../00-design-system/ProgressBar/web-app.md) | 3-aprovado |
| Sheet | [Sheet/web-app.md](../../../00-design-system/Sheet/web-app.md) | 3-aprovado |
| Skeleton | [Skeleton/web-app.md](../../../00-design-system/Skeleton/web-app.md) | 3-aprovado |
| Snackbar | [Snackbar/web-app.md](../../../00-design-system/Snackbar/web-app.md) | 3-aprovado |
| TabBar | [TabBar/web-app.md](../../../00-design-system/TabBar/web-app.md) | 3-aprovado |
| TopBar | [TopBar/web-app.md](../../../00-design-system/TopBar/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Familia | `mfp-action-dock` | `with-tabbar` | `ActionDock` | ✓ |
| Familia | `mfp-avatar` | `tone-` | `Avatar` | ✓ |
| Familia | `mfp-badge` | `info`, `success`, `warning` | `Badge` | ✓ |
| Familia | `mfp-button` | `lg`, `primary`, `text` | `Button` | ✓ |
| Familia | `mfp-dialog` | — | `Dialog` | ✓ |
| Familia | `mfp-field` | — | `Field` | ✓ |
| Familia | `mfp-icon-button` | — | `IconButton` | ✓ |
| Familia | `mfp-list-item` | — | `ListItem` | ✓ |
| Familia | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| Familia | `mfp-progress` | `indeterminate` | `ProgressBar` | ✓ |
| Familia | `mfp-snackbar` | — | `Snackbar` | ✓ |
| Familia | `mfp-tab-bar` | — | `TabBar` | ✓ |
| Familia | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| FamiliaAdaptativa | `mfp-action-dock` | `with-tabbar` | `ActionDock` | ✓ |
| FamiliaAdaptativa | `mfp-avatar` | `sm`, `tone-`, `tone-1` | `Avatar` | ✓ |
| FamiliaAdaptativa | `mfp-badge` | `info`, `success`, `warning` | `Badge` | ✓ |
| FamiliaAdaptativa | `mfp-banner` | `warning` | `Banner` | ✓ |
| FamiliaAdaptativa | `mfp-button` | `block`, `danger`, `lg`, `outline`, `primary`, `secondary`, `text` | `Button` | ✓ |
| FamiliaAdaptativa | `mfp-card` | `danger` | `Card` | ✓ |
| FamiliaAdaptativa | `mfp-dialog` | — | `Dialog` | ✓ |
| FamiliaAdaptativa | `mfp-empty-state` | — | `EmptyState` | ✓ |
| FamiliaAdaptativa | `mfp-field` | — | `Field` | ✓ |
| FamiliaAdaptativa | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| FamiliaAdaptativa | `mfp-list-detail` | — | `Screen (layout lista-detalhe)` | ✓ |
| FamiliaAdaptativa | `mfp-list-item` | `compact` | `ListItem` | ✓ |
| FamiliaAdaptativa | `mfp-nav-rail` | — | `NavigationRail` | ✓ |
| FamiliaAdaptativa | `mfp-segmented` | — | `Segmented` | falta |
| FamiliaAdaptativa | `mfp-tab-bar` | — | `TabBar` | ✓ |
| FamiliaAdaptativa | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| InicioDependente | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-4` | `Avatar` | ✓ |
| InicioDependente | `mfp-badge` | `info` | `Badge` | ✓ |
| InicioDependente | `mfp-button` | `outline`, `sm`, `text` | `Button` | ✓ |
| InicioDependente | `mfp-card` | — | `Card` | ✓ |
| InicioDependente | `mfp-empty-state` | — | `EmptyState` | ✓ |
| InicioDependente | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| InicioDependente | `mfp-list-item` | `compact` | `ListItem` | ✓ |
| InicioDependente | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| InicioDependente | `mfp-skeleton` | — | `Skeleton` | ✓ |
| InicioDependente | `mfp-tab-bar` | — | `TabBar` | ✓ |
| InicioDependente | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| SobreApp | `mfp-accordion` | — | `Accordion` | ✓ |
| SobreApp | `mfp-button` | `secondary`, `sm`, `text` | `Button` | ✓ |
| SobreApp | `mfp-card` | — | `Card` | ✓ |
| SobreApp | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| SobreApp | `mfp-list-item` | — | `ListItem` | ✓ |
| SobreApp | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| SobreApp | `mfp-snackbar` | — | `Snackbar` | ✓ |
| SobreApp | `mfp-top-bar` | — | `TopBar` | ✓ |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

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

**Capturas esperadas** (capturar-web.cjs (quatro tamanhos); arquivo `web-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `familia-admin` | Familia `admin` | compact, medium, expanded, large | em expanded segue FamiliaAdaptativa, large segue FamiliaAdaptativa |
| `familia-carregando` | Familia `carregando` | compact, medium | — |
| `sobre-inicio` | SobreApp `inicio` | compact, medium | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-002** (2026-12-11): Família e perfis de membro em `expanded` e `large` (tablet e web) seguem o **FamiliaAdaptativa** (lista à esquerda, perfil à direita, gaveta da navegação no `large`), e a auditoria compara esses tamanhos com ele. As telas avulsas (PerfilAdulto, MembroPendente, Dependente) valem para `compact` e `medium`
- **DEC-006** (2026-12-11): (a) A captura da folha nativa de compartilhar é só evidência (`so_evidencia`), sem nota; (b) na lista-detalhe, o app segue o FamiliaAdaptativa e usa "Sem conta", que é o texto do catálogo; (c) as margens de 36/32 pt das telas de entrada contam a partir da borda da tela, sem somar a área segura; (d) o PerfilAdulto ga… _(vigente; (c) substituída por DEC-014)_
- **DEC-012** (2026-12-11): Entre adultos da família, as informações (inclusive medidas) são sempre visíveis e editáveis: o texto de privacidade do FamiliaAdaptativa segue o PerfilAdulto e o catálogo
- **DEC-015** (2026-12-11): Nos protótipos: a seta de "Personalizar navegação" fica na mesma linha (PerfilAdulto e FamiliaAdaptativa), o PerfilAdulto ganha o estado `confirmarSairContaUltimoAdmin` e os e-mails de exemplo usam `example.test`, como no seed dos apps
- **DEC-020** (2026-12-12): A tela InicioDependente fica para o módulo 07-inicio e será construída e capturada na implementação do Início. No módulo 01, o RF-IDF-MEMBRO-005 sai na auditoria como "adiado (DEC-020)": não bloqueia o gate e não conta como completo nem como parcial. Specs, registro e testes do RF continuam valendo. Retomar no iníci…
- **DEC-027** (2026-12-12): Módulo 03 não adia nada por dependência do módulo 01: RF-SAU-EXECUCAO-010, -OBJETIVO-007, -PROGRESSO-006 e -TREINO-008 usam as regras de dependente e permissão que já estão na `main`. Os estados de treino da InicioDependente seguem no módulo 07 (DEC-020) (D4)
- **DEC-036** (2026-12-12): Selo e capturas do `00-compartilhado`. (1) O selo de Família (RF-APP-NAV-006) conta os convites expirados, que o administrador precisa gerar de novo; a tela Família publica o selo quando os dados chegam (guardados ou atualizados), então ele aparece depois da primeira abertura de Família na sessão. (2) Personas dos a…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-170** (2026-12-13): Fechamento visual do módulo 01 depois da rodada r14 (protótipos Familia e FamiliaAdaptativa). (1) **Causa corrigida no código, não exceção:** a faixa de 4 dp do indicador discreto de atualização (DadosEConexao) ocupava espaço acima de toda tela de dados no Android e no iOS e empurrava o conteúdo 4 dp para baixo; ago…
- **DEC-212** (2026-12-13): O item "Sobre o app" na tela InicioDependente (`familia`) fica com a captura adiada como a própria tela (DEC-020, gatilho: início do módulo 07-inicio). O item é o mesmo da tela Família e é provado lá (estado `admin`, compact a large) e por teste de componente com o dependente vinculado _(vigente (confirmada por Guilherme em 2026-12-13: "Confirmo" no chat do projeto, 23:38 UTC; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-213** (2026-12-13): No tablet e no web (a partir de `expanded`), a tela Sobre o app abre no painel de detalhe da lista-detalhe da Família, com a lista visível (`RF-IDF-SOBRE-001` C03 e o README do protótipo SobreApp). O protótipo SobreApp só desenha a tela inteira; por isso as capturas com nota de aderência da SobreApp são `compact` e… _(vigente (confirmada por Guilherme em 2026-12-13: "Confirmo" no chat do projeto, 23:38 UTC; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-215** (2026-12-13): No celular (compact), as telas do "Sobre o app" são telas internas da Família e seguem o `RF-APP-NAV-005` ("Tela interna no celular": a barra do rodapé some e a tela mostra Voltar); o protótipo SobreApp aprovado desenha a TabBar no compact e o snackbar acima dela. O app não contorna o protótipo nem o protótipo é edi… _(vigente (confirmada por Guilherme em 2026-12-13: protótipo SobreApp sincronizado e aprovado na r18; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-217** (2026-12-13): **Accordion nos apps.** O README aprovado do `Accordion` diz "Android / iOS: não previsto" e as specs de app estavam `obsoleta`; o SobreApp (aprovado depois) usa o Accordion nas perguntas frequentes. O componente entra no design system dos dois apps com as medidas do aprovado: `MfpAccordion` em Compose (`AnimatedVis… _(vigente (confirmada por Guilherme em 2026-12-13: "Confirmo" no chat do projeto, 23:38 UTC; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-218** (2026-12-13): **Capturas do Sobre o app no Android e no iOS.** Com a lista de exemplo igual à do protótipo, o símbolo da marca sem o ladrilho e o cartão das fontes de dados sem os 8 dp a mais do mínimo de toque do Material (o botão `Small` já garante 48 dp; a correção fica no cartão do Sobre para não mexer nas telas do 03 que usa… _(vigente (confirmada por Guilherme em 2026-12-13: protótipo SobreApp sincronizado e aprovado na r18; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-219** (2026-12-14): **Captura do FAQ aberto no Android escuro aceita por exceção.** `and-sobre-faq-aberta-compact-escuro-nativo.png` (SobreApp `faqAberta`, compact, tema escuro) fica em 94,9%. Medidas, cores e quebras de linha batem com o protótipo aprovado na r18; a diferença é a rasterização do texto do Android no tema escuro, e a me…
- **DEC-220** (2026-12-13): (DEC-201 a DEC-219 são de outras threads.) **Maestro e Playwright são testes E2E e usam tudo real, sem nenhum mock: 100% caixa preta**, contra a API de dev. Testes automatizados nativos do Android e do iOS (JVM/Roborazzi, swift-snapshot-testing) podem ter dados simulados
- **DEC-224** (2026-12-13): Regra do Playwright e do Maestro: **otimizar os fluxos para cobrir o máximo de cenários possíveis numa única iteração** (jornadas longas e encadeadas, não um fluxo por tela)
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-239** (2026-12-13): `codigo/e2e-web` é um pacote do workspace pnpm (`@mfp/e2e-web`) com `@playwright/test` fixado como dependência de desenvolvimento: a suíte é código do produto e precisa da mesma versão em qualquer máquina, diferente das ferramentas de apoio de `~/projects/.mfp-tools`. As jornadas contra dev só rodam pelo script `e2e…
- **DEC-243** (2026-12-13): No web, o que é só local mora num arquivo `*.local.ts(x)` com um gêmeo `*.release.ts(x)` (que exporta `undefined` ou o vazio). O build de produção troca um pelo outro (`NormalModuleReplacementPlugin` no webpack do web-app; plugin `releaseTwins` em `codigo/apps/scripts/vite-release.ts` na landing e no backoffice), e… _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-244** (2026-12-13): A flag `dev.fakeAdapters` só existe dentro do build local (escolhe entre os perfis memória e completo do `pnpm local:up`): a leitura dela fica no arquivo `*.local` (gancho `useLocalAdapters`), para que o nome nem entre nos bundles. O `@mfp/web-config` recusa `auth.mode "dev"` e qualquer flag `dev.*` em dev e prod. _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-245** (2026-12-13): Módulos web sem serviço recebem em dev e prod um adaptador vazio ou indisponível, nunca o simulado: no web-app, `home`, `foods`, `recipes`, `menu` e `assistant` listam vazio; no backoffice, catálogo e monitoramento do assistente mostram o estado de erro, e o diretório de usuários e famílias fica sem dados até o serv… _(vigente (aprovada pelo responsável em 2026-12-13, cartão de decisão no chat do projeto: "Vazios em dev"))_
- **DEC-295** (2026-12-14): **Família carregando: o protótipo muda, não o app.** As capturas `familia-carregando` (RF-IDF-SOBRE-001 C04) ficaram entre 92% e 94% porque o protótipo `Familia · carregando` desenha a barra de progresso no fluxo, abaixo da TopBar, e os apps usam a faixa de 4 dp sobreposta ao conteúdo (DEC-170). O protótipo é alinha… _(vigente; protótipo a reaprovar na rodada)_
- **DEC-300** (2026-12-14): **Aprovado pelo Guilherme em 2026-12-14 (PQ-062, "Aceito as sugestões" na thread):** o web-app guarda a sessão entre cargas da página com o *token handler* da seção de sessão da arquitetura de segurança: o refresh token fica num cookie `mfp_rt` `HttpOnly; Secure; SameSite=Strict; Path=/api/auth` (30 dias, a validade…
- **DEC-304** (2026-12-14): O token handler é uma Lambda do lado query do `servico-identidade-familia` (`mfp-<env>-identidade-familia-tokenhandler`), sem autorizador JWT e **sem nenhuma permissão AWS** (só chama os endpoints públicos do Cognito para um cliente sem segredo). O `config.json` do web-app ganha `auth.tokenHandlerPath: "/api/auth/v1…
- **DEC-305** (2026-12-14): O login web não depende do token handler: se `/api/auth/v1/token` não existe, falha (5xx) ou não responde, o callback troca o código direto no Cognito e essa sessão renova com o refresh token em memória (como antes do handler, sem sobreviver a uma nova carga da página). Um código recusado pelo Cognito (400) não é te…
- **DEC-310** (2026-12-14): Módulo 07: não há tela aprovada do Início do adulto. Desenhar o protótipo `Inicio` em `05-design/telas/1-rascunho/inicio/` a partir do `Main.dc.html` arquivado e do padrão de cartões da InicioDependente (estados família nova, pilha de avisos, nada pendente, cartão com erro, sem conexão, carregando e sem atalhos; qua…
- **DEC-313** (2026-12-14): A InicioDependente (`RF-IDF-MEMBRO-005`, adiada pela `DEC-020`) é construída e capturada no fim da implementação do 07, depois do Início do adulto, num PR separado porque o RF é do módulo 01
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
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
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-745** (2026-12-18): **Meta sugerida: o caso "Meta manual" do web fica para o PR do web.** Estende a DEC-070 só ao caso `RF-ALI-MACRO-012` C02 no `web-app`: o PR do serviço muda os contratos da meta sugerida, o portão conta o web como afetado e cobraria a captura do caso, que chega no PR do web (branch `claude/meta-sugerida-web-u09xzi`,…
- **DEC-761** (2026-12-18): **As telas do 01 aprovadas na r27 e na r28 valem nos protótipos de outros módulos que as repetem.** São três pontos. "Personalizar navegação" fica dentro de Preferências (protótipo `Preferencias`, IDF-P-25), e não no fim do próprio perfil. O perfil de outro adulto leva as ações destrutivas para a zona de perigo (`Pe…
- **DEC-901** (2026-12-20): **ADR-0078 nos apps: a saúde começa pelo fim do treino, a alimentação pelo diário.** Na saúde, web, Android e iPhone trocam primeiro a janela de 30 s do fim do treino (sessão salva ou descartada, treino em andamento, treino e plano atualizados) pela leitura até a versão; as outras telas da saúde passam depois, uma d…
- **DEC-931** (2026-12-20): **O PR 392 entra com o portão bloqueado só pela suíte E2E do 03 no web.** A jornada 12 do 03, e também a 01 do 00, falham contra dev com "Não foi possível carregar os membros" logo depois de aceitar um convite. A correção desse defeito está no próprio PR, no gateway da família, e o E2E roda contra o que está publica…
- **DEC-932** (2026-12-20): **O PR 396 entra com o portão bloqueado só pela jornada 12 do 03 no web.** O PR corrige o que a jornada acusa depois do aceite do convite (a tela relê o contexto da conta antes de ir ao Início), e o E2E roda contra o que está publicado, então a jornada só passa depois do merge e do deploy-dev. A exceção vale só para…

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
| C01 Link visto por qualquer membro | cobre | Mockado, Screenshot, E2E | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre-001.test.tsx` |
| C02 Abrir a tela Sobre o app | cobre | Screenshot, E2E | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre-001.test.tsx` |
| C03 Telas grandes | cobre | Screenshot | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre-001.test.tsx` |
| C04 Carregando ou sem conexão | cobre | Mockado, Screenshot | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre-001.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SOBRE-001] <título do cenário>`, para `grep -r RF-IDF-SOBRE-001 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-SOBRE-001.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/sobre-o-app/RF-IDF-SOBRE-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SOBRE-001 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `web`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-app.md); marque esta spec como `implementada` com `especificacao.py status`.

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
