---
id: ESP-RF-INI-PAINEL-001-app-ios
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-INI-PAINEL-001
componente: app-ios
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario, 10-revisoes-de-requisitos/07-inicio]
afeta: [app-ios]
base: 24a314c09c320ffe
atualizado: 2026-12-22
---

# RF-INI-PAINEL-001 · app-ios — Painel de widgets em três formatos

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-INI-PAINEL-001](../../../../01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario/README.md#rf-ini-painel-001--painel-de-widgets-em-três-formatos) · capacidade `painel-da-familia` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como membro adulto, quero ver o dia da família num painel de widgets, para saber num olhar o que já foi feito e o que falta, sem abrir cada módulo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-20-r10 (2026-12-20) |
| Auditoria de prontidão do RF | ⛔ | Telas aprovadas: InicioPainel (alterada depois da aprovação) |
| Telas em `3-aprovado` | ✅ | InicioPainel |
| Componentes do design system em `3-aprovado` | ✅ | 14 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: INI-P-17 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `MFPFeaturePainel-da-familia` em `codigo/apps/app-ios/Packages/Features/Painel-da-familia/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `Sources/MFPFeaturePainel-da-familia/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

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

- InicioPainel: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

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

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-INI-PAINEL-001` | **Formatos do widget:** **retangular** (2 colunas por 1 linha), **quadrado** (1 por 1) e **circular** (1 por 1, com o conteúdo num anel). A grade segue a largura da área do painel: 2 colunas abaixo de 600 dp (celular e foldable), 4 de 600 a 899 dp (tablet e a coluna central da web) e 6 de 900 dp em diante. O circular tem no máximo 220 dp de diâmetro e fica centrado na célula. Nas grades maiores os widgets mantêm o formato e só ganham vizinhos: a ordem de leitura não muda. A saudação, o resumo do dia (`RN-INI-PAINEL-013`), a pilha de avisos, o guia por módulo, a comemoração do dia completo, os atalhos e o atalho do assistente ocupam a linha inteira. |
| `RN-INI-PAINEL-002` | **Ordem fixa** (revisão r09): saudação, Resumo do dia de quem está usando (EnergySummaryCompact), guia por módulo (família nova), pilha de avisos; **hoje**: Diário da família, Cardápio de hoje e Treino de hoje (retangulares); **gamificação**: comemoração do dia completo (quando houver), Dia completo e Sequência (circulares); **semana**: Cardápio da semana (retangular), Semana de treinos (quadrado) e Objetivos (circular); atalhos e atalho do assistente. Hoje em primeiro, gamificação em segundo e resumos da semana em terceiro, sem títulos de grupo: a ordem e a grade densa formam os grupos. Um widget de módulo escondido no ambiente (`RN-INI-RESUMO-006`) não aparece. O membro não escolhe nem reordena os widgets nesta fase (decidido em 2026-12-20, INI-P-15). Esta regra substitui a ordem de `RN-INI-RESUMO-008`. |
| `RN-INI-PAINEL-012` | **Visual:** os widgets usam as cores e as formas dos blocos da marca (sálvia, rosé, abeto e nogueira; retângulo de cantos grandes e círculo, ADR-0080): o fundo do estado vazio é um recorte da `mfp-brand-art`, e o anel usa a cor do módulo (Alimentação, Saúde) ou do avatar do membro. A cor nunca é a única pista: cada estado tem texto. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ordem do painel | cobre | Unitário, Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Painel-da-familia/Tests/MFPFeaturePainel-da-familiaTests/RfIniPainel001Tests.swift` |
| C02 Três formatos no celular e no foldable | provável N/A | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Painel-da-familia/Tests/MFPFeaturePainel-da-familiaTests/RfIniPainel001Tests.swift` |
| C03 Mais colunas em telas maiores | cobre | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Painel-da-familia/Tests/MFPFeaturePainel-da-familiaTests/RfIniPainel001Tests.swift` |
| C04 Widget leva ao módulo dono | cobre | E2E | `codigo/apps/app-ios/Packages/Features/Painel-da-familia/Tests/MFPFeaturePainel-da-familiaTests/RfIniPainel001Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-INI-PAINEL-001] <título do cenário>`, para `grep -r RF-INI-PAINEL-001 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/07-inicio/painel-da-familia/RF-INI-PAINEL-001.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-INI-PAINEL-001 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` e `indice 07-inicio --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-INI-PAINEL-001` | `be2c0a5404a5f33b` |
| Cenário | `Mais colunas em telas maiores` | `70cf6f46e1a8f7db` |
| Cenário | `Ordem do painel` | `0f458627b01ccc0c` |
| Cenário | `Três formatos no celular e no foldable` | `7e22d8ba2801cdfd` |
| Cenário | `Widget leva ao módulo dono` | `416e9fa64910d945` |
| RN | `RN-INI-PAINEL-001` | `d5390487cf4b4ad4` |
| RN | `RN-INI-PAINEL-002` | `611d34c596c3dde2` |
| RN | `RN-INI-PAINEL-012` | `904833f14a77dabc` |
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
| Componente | `Widget` | `322dbe14ab5ce256` |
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
