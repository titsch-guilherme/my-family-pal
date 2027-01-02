---
id: ESP-RF-ALI-ALIMENTO-002-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Thread Implementar módulo de alimentação
rf: RF-ALI-ALIMENTO-002
componente: app-android
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [app-android]
base: f7c1ad2a6db1ec78
atualizado: 2027-01-02
---

# RF-ALI-ALIMENTO-002 · app-android — Buscar alimento por código de barras

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-ALIMENTO-002](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-002--buscar-alimento-por-código-de-barras) · capacidade `catalogo-de-alimentos` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro adulto, quero apontar a câmera para o código de barras de uma embalagem, ou digitá-lo, para encontrar o alimento sem digitar nome e valores.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r02 (2026-12-12) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | AdicionarAlimento |
| Componentes do design system em `3-aprovado` | ✅ | 17 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-registrar-no-diario |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:foods` em `codigo/apps/app-android/feature/foods/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/foods/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-LookupFoodByBarcode` | consulta (`GET`); respeita a consistência eventual | [LookupFoodByBarcode.v1.json](../../../../codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [AdicionarAlimento](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/README.md) | `busca`, `resultados`, `favoritos`, `escolhidos`, `descartar`, `registrado`, `cadastrar`, `semResultado`, `detalhe`, `detalheMarca`, `liquido`, `receita`, `aviso`, `leitor`, `digitarCodigo`, `codigoInvalido`, `naoEncontrado`, `caloriasRapidas` | compact, medium, expanded, large | [AdicionarAlimento.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/AdicionarAlimento.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| AdicionarAlimento | compact | sem navegação | 1 | 2 colunas | botão de largura total | o próprio |
| AdicionarAlimento | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| AdicionarAlimento | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| AdicionarAlimento | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Chip | [Chip/app-android.md](../../../00-design-system/Chip/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| EnergySummaryCompact | [EnergySummaryCompact/app-android.md](../../../00-design-system/EnergySummaryCompact/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| FoodItem | [FoodItem/app-android.md](../../../00-design-system/FoodItem/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| MacroSplit | [MacroSplit/app-android.md](../../../00-design-system/MacroSplit/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| NutritionFacts | [NutritionFacts/app-android.md](../../../00-design-system/NutritionFacts/app-android.md) | 3-aprovado |
| ScannerFrame | [ScannerFrame/app-android.md](../../../00-design-system/ScannerFrame/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| AdicionarAlimento | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| AdicionarAlimento | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| AdicionarAlimento | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| AdicionarAlimento | `mfp-button` | `lg`, `outline`, `primary`, `text` | `MfpButton` | ✓ |
| AdicionarAlimento | `mfp-chip` | — | `MfpChip` | ✓ |
| AdicionarAlimento | `mfp-dialog` | — | `MfpDialog` | ✓ |
| AdicionarAlimento | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| AdicionarAlimento | `mfp-energy-summary-compact` | — | `MfpEnergySummaryCompact` | ✓ |
| AdicionarAlimento | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| AdicionarAlimento | `mfp-field` | `error`, `leading`, `unit` | `MfpField` | ✓ |
| AdicionarAlimento | `mfp-food-item` | `selected` | `MfpFoodItem` | ✓ |
| AdicionarAlimento | `mfp-icon-button` | `outline`, `tonal` | `MfpIconButton` | ✓ |
| AdicionarAlimento | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| AdicionarAlimento | `mfp-macro-split` | — | `MfpMacroSplit` | ✓ |
| AdicionarAlimento | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| AdicionarAlimento | `mfp-nutrition-facts` | — | `MfpNutritionFacts` | ✓ |
| AdicionarAlimento | `mfp-scanner` | — | `MfpScanner` | falta |
| AdicionarAlimento | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| AdicionarAlimento | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| AdicionarAlimento | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| AdicionarAlimento | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| AdicionarAlimento | `mfp-tabs` | — | `MfpTabs` | ✓ |
| AdicionarAlimento | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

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

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `adicionar-alimento-leitor` | AdicionarAlimento `leitor` | compact | — |
| `adicionar-alimento-digitar-codigo` | AdicionarAlimento `digitarCodigo` | compact | — |
| `adicionar-alimento-codigo-invalido` | AdicionarAlimento `codigoInvalido` | compact | — |

**Fluxos:** [01-registrar-no-diario](../../../../05-design/fluxos/3-aprovado/alimentacao/01-registrar-no-diario/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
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
- **DEC-740** (2026-12-18): (Faixa DEC-740 a DEC-759 da thread de alimentação.) **Protótipos do 02 ajustados no lugar da exceção do portão (r16).** Palavras dele: "Vamos ajustar os protótipo e os screenshots" e "r16 aprovado". Quatro escolhas: (1) o detalhe do alimento (Alimentos e Adicionar alimento) mostra o aviso de restrição com o texto `n…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-749** (2026-12-20): **No leitor de código de barras, a lanterna aparece só quando o ambiente está escuro, no iPhone e no Android, e o estado `leitor` do iPhone entra no portão por exceção de aderência.** O protótipo AdicionarAlimento mostra o botão "Lanterna" sempre que o leitor abre; o requisito (RF-ALI-DIARIO-004, cenário "Pouca luz"…
- **DEC-1160** (2026-12-23): (Faixa DEC-1160 a DEC-1179 para a thread do passivo de E2E.) **O PR 467 entra na `main` com o visual do Android da Alimentação abaixo de 95%**, como exceção ao portão G0 só para este PR. Os bloqueios do `gate` são todos de aderência ao protótipo; os de teste, caso, captura e pacote continuam valendo. Nenhuma captura…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, di… _(vigente; as escolhas da thread estão a revisar)_
- **DEC-1710** (2026-12-24): (Faixa DEC-1710 a DEC-1719 dos produtos de marca.) **Produtos de marca do Open Food Facts, com a fonte à mostra.** Entram só os vendidos nos EUA com nome, código válido, calorias e macros. Aparecem na busca depois dos alimentos genéricos, e a marca escrita na busca traz os produtos dela primeiro. O nome fica como na…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2012** (2026-12-25): **Exceção do portão de código só para o PR 776 e só para a captura `biblioteca-exercicios-detalhe` do Android** (clara 71,1%, escura 74,5%). Falta nela o cartão "Vídeo da família" (`RF-SAU-EXERCICIO-007`), que o app Android ainda não tem. A nota já era essa na `main` (71,2% e 75,1%), e o PR não mexe nesse desenho. A…
- **DEC-2013** (2026-12-25): **O PR 792 entra sem o resultado das suítes inteiras de aparelho do `03-saude-e-exercicios`**, como exceção ao portão G0 só para este PR, no molde da DEC-1991. Suítes cobertas: `app-android/maestro` e `app-android/e2e` (resultado velho) e `app-ios/maestro` e `app-ios/e2e` (sem resultado). O PR só acrescenta a jornad…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-ALIMENTO-006` | **Código de barras:** de 8 a 14 dígitos (formatos EAN-8, UPC-A, EAN-13 e GTIN-14). O dígito verificador é conferido nos itens carregados das fontes, e o item com o dígito errado fica fora. No código lido ou digitado pela família vale só o tamanho, porque a loja também imprime códigos próprios. Único no catálogo base e único no catálogo de cada família. A busca por código procura primeiro no catálogo da família e depois no base. |
| `RN-ALI-ALIMENTO-008` | A leitura do código pela câmera depende de permissão do sistema; sem ela, o código pode ser digitado. O produto não encontrado leva ao cadastro com o código preenchido. [sugestão ALI-P-12]: o produto cadastrado pode ser sugerido ao catálogo base (fila de revisão do operador). |
| `RN-ALI-ALIMENTO-012` | **Catálogo base inicial dos EUA:** o catálogo base começa com alimentos do mercado americano (fonte candidata: USDA FoodData Central para alimentos genéricos e Open Food Facts para produtos com código de barras; a escolha final e a licença seguem em `ALI-P-12` e na arquitetura). Nomes e textos do catálogo ficam em en-US inicialmente; a internacionalização da interface é tratada em `02-requisitos-nao-funcionais/01-sistema/internacionalizacao`. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-DESEMP-009](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-DISP-005](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado), [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado), [ADR-0048](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0048-leitor-de-codigo-de-barras.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Produto encontrado pela câmera | cobre | Screenshot | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento002Test.kt` |
| C02 Código digitado | provável N/A | E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento002Test.kt` |
| C03 Acesso à câmera negado | cobre | E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento002Test.kt` |
| C04 Código inválido | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento002Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-ALIMENTO-002] <título do cenário>`, para `grep -r RF-ALI-ALIMENTO-002 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-ALIMENTO-002.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-ALIMENTO-002 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-ALIMENTO-002` | `353e8daf0e55e2da` |
| Cenário | `Acesso à câmera negado` | `78826813aea19329` |
| Cenário | `Código digitado` | `06af8b3c8bbe8c03` |
| Cenário | `Código inválido` | `5068e1b24567a326` |
| Cenário | `Produto encontrado pela câmera` | `82494969c1b8851f` |
| RN | `RN-ALI-ALIMENTO-006` | `8d33bf3954ceab8f` |
| RN | `RN-ALI-ALIMENTO-008` | `947745bb1e41f6d5` |
| RN | `RN-ALI-ALIMENTO-012` | `e28eee5fdee080a2` |
| Contrato | `codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json` | `986eab8274f2b607` |
| Tela | `alimentacao/AdicionarAlimento` | `abb8ffcd6f04b711` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `FoodItem` | `5f00a26c7b5ea326` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MacroSplit` | `86205948271f3231` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `alimentacao/01-registrar-no-diario` | `c4a3e8c30653c7fc` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Tela `alimentacao/AdicionarAlimento` (67ff5eca→c690642d) |
| 2026-12-13 | status a fazer → em implementação | Thread Implementar módulo de alimentação |
| 2026-12-13 | base alterada | Componente `NavigationRail` (1ef68b25→4feab192); Componente `Sheet` (893ee580→d93df143) |
| 2026-12-14 | base alterada; status em implementação → a atualizar | Tela `alimentacao/AdicionarAlimento` (c690642d→b75fabfb) |
| 2026-12-16 | base alterada | Componente `ActionDock` (8b6041c4→d67f7589); Componente `Sheet` (d93df143→3bc0c698) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-17 | base alterada | Tela `alimentacao/AdicionarAlimento` (b75fabfb→81eef9a6) |
| 2026-12-18 | base alterada | Tela `alimentacao/AdicionarAlimento` (81eef9a6→20a8dae2) |
| 2026-12-22 | base alterada | Componente `Chip` (e8dd6477→7b4bc821); Fluxo `alimentacao/01-registrar-no-diario` (13ded205→c4a3e8c3); Tela `alimentacao/AdicionarAlimento` (20a8dae2→e9bbd91c) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json` (92e08ab3→986eab82) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f); Contrato `codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json` (92e08ab3→986eab82) |
| 2026-12-25 | base alterada | Tela `alimentacao/AdicionarAlimento` (e9bbd91c→abb8ffcd) |
| 2026-12-26 | base alterada | RN `RN-ALI-ALIMENTO-006` (a1cfa03a→8d33bf39) |
| 2027-01-02 | status a atualizar → implementada |  |
