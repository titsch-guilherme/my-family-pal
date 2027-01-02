---
id: ESP-RF-ALI-ALIMENTO-022-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-ALIMENTO-022
componente: app-android
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [app-android]
base: 8848e1b7292a74f9
atualizado: 2027-01-02
---

# RF-ALI-ALIMENTO-022 · app-android — Escolher o ingrediente do alimento composto pelo código de barras

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-ALIMENTO-022](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-022--escolher-o-ingrediente-do-alimento-composto-pelo-código-de-barras) · capacidade `catalogo-de-alimentos` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro adulto, quero achar o ingrediente pelo código de barras da embalagem, para montar o alimento composto com o produto que tenho em mãos, sem digitar o nome dele.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-26-r31 (2026-12-26) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Alimentos |
| Componentes do design system em `3-aprovado` | ✅ | 21 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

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
| `QRY-GetFood` | consulta (`GET`); respeita a consistência eventual | [GetFood.v1.json](../../../../codigo/contratos/nutrition/queries/GetFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Alimentos](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/README.md) | `lista`, `vazioFamilia`, `detalheBase`, `detalheMarca`, `adicionado`, `detalheFamilia`, `detalheSemAlergenos`, `detalheDependente`, `acoes`, `criar`, `criarErro`, `criarPorcao`, `criarComposto`, `criarCompostoPorcoes`, `criarCompostoErro`, `escolherIngrediente`, `leitorIngrediente`, `digitarCodigoIngrediente`, `naoEncontradoIngrediente`, `ingrediente`, `medidas`, `alergenos`, `refeicoes`, `excluir` | compact, medium, expanded, large | [Alimentos.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/Alimentos.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Alimentos | compact | sem navegação (3 estado(s) diferem) | 1 | 2 colunas | botão de largura total | o próprio |
| Alimentos | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Alimentos | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Alimentos | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Chip | [Chip/app-android.md](../../../00-design-system/Chip/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| Fab | [Fab/app-android.md](../../../00-design-system/Fab/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| FoodItem | [FoodItem/app-android.md](../../../00-design-system/FoodItem/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| MacroSplit | [MacroSplit/app-android.md](../../../00-design-system/MacroSplit/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| NutritionFacts | [NutritionFacts/app-android.md](../../../00-design-system/NutritionFacts/app-android.md) | 3-aprovado |
| ScannerFrame | [ScannerFrame/app-android.md](../../../00-design-system/ScannerFrame/app-android.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-android.md](../../../00-design-system/SegmentedControl/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Alimentos | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Alimentos | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| Alimentos | `mfp-badge` | `success`, `warning` | `MfpBadge` | ✓ |
| Alimentos | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Alimentos | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| Alimentos | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Alimentos | `mfp-chip` | — | `MfpChip` | ✓ |
| Alimentos | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Alimentos | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| Alimentos | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| Alimentos | `mfp-field` | `error`, `leading`, `unit` | `MfpField` | ✓ |
| Alimentos | `mfp-food-item` | — | `MfpFoodItem` | ✓ |
| Alimentos | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Alimentos | `mfp-list-item` | `interactive`, `selected` | `MfpListItem` | ✓ |
| Alimentos | `mfp-macro-split` | — | `MfpMacroSplit` | ✓ |
| Alimentos | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Alimentos | `mfp-nutrition-facts` | — | `MfpNutritionFacts` | ✓ |
| Alimentos | `mfp-scanner` | — | `MfpScanner` | falta |
| Alimentos | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| Alimentos | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| Alimentos | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Alimentos | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Alimentos | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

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

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-115** (2026-12-13): **Avisos de restrição no detalhe do alimento e "Alérgenos não informados".** O detalhe do alimento (base e família) mostra, para cada alérgeno do alimento que o usuário evita, o aviso "Contém leite: atenção à intolerância à lactose de Guilherme" (RF-ALI-RESTRICAO-005 C01), com a restrição do próprio usuário; quando… _(vigente; confirmada pelo responsável em 2026-12-13 21:51 UTC (thread do projeto, "De acordo com as decisões"))_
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
- **DEC-742** (2026-12-18): **Busca do Adicionar alimento: favoritos do membro primeiro.** Em cada grupo da busca (da família e catálogo base), os favoritos do membro do diário vêm antes; o resto segue a ordem do serviço, por nome. Vale onde há um membro (Adicionar alimento); a seção Alimentos, que é da família, continua por nome. A reordenaçã…
- **DEC-747** (2026-12-20): **Detalhe de alimento do catálogo base no web largo: exceção renovada para o protótipo da r19.** A captura `web-alimentos-detalhe-base-large.png` tinha a exceção DEC-071, que caiu porque o protótipo Alimentos mudou na r19 (alimento composto e refeições do cardápio) e o web ainda não tem o código da r19. A nota é 94,…
- **DEC-752** (2026-12-23): **Capturas do iPhone que desenham recursos ainda não implementados entram no PR 402 por exceção de aderência.** O protótipo aprovado da Meta nutricional mostra a linha "Alimentos do dia a dia" (ALI-06) nos estados `ver` e `remover`, e o de Alimentos mostra o painel "No cardápio" no detalhe (RF-ALI-ALIMENTO-019) e a…
- **DEC-1187** (2026-12-24): **Os textos do "No cardápio" no web: o aviso "Refeições do cardápio salvas." fica, e a frase de ajuda perde o artigo antes do nome do alimento** ("O cardápio pode sugerir {name} nas refeições marcadas"), porque o artigo fixo errava com nomes femininos. Confirmado pelo Guilherme em 2026-12-24
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1674** (2026-12-24): **A linha "Alimentos do dia a dia" aparece também na meta de outro adulto e na meta sugerida que ficou antiga.** O protótipo `MetaNutricional` não a tinha nos estados `outroAdulto` e `antiga`; entra nos dois, no protótipo e no web, porque quem vê e altera a meta vê e altera a lista (`RN-ALI-MACRO-017`)
- **DEC-1675** (2026-12-24): **As três opções de "Como informar os valores" quebram o texto em duas linhas quando não cabem no celular.** Os rótulos continuam os mesmos, e só este seletor muda; o `SegmentedControl` do design system segue como é
- **DEC-1710** (2026-12-24): (Faixa DEC-1710 a DEC-1719 dos produtos de marca.) **Produtos de marca do Open Food Facts, com a fonte à mostra.** Entram só os vendidos nos EUA com nome, código válido, calorias e macros. Aparecem na busca depois dos alimentos genéricos, e a marca escrita na busca traz os produtos dela primeiro. O nome fica como na…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-1981** (2026-12-25): **O PR 402 entra com exceção de aderência, com dono, para as 130 capturas do iPhone do 02 que ficaram abaixo de 95% depois de trazer a main.** São dois grupos. (1) 73 capturas de acabamento por tela, entre 90% e 95% (diário: comi o planejado, editar, trocar item, Lia, registrar planejado, removido, futuro, ações do…
- **DEC-1985** (2026-12-25): **Seis capturas da meta com sugestão antiga no iPhone (`ios-meta-nutricional-antiga-*`) ficam abaixo de 95% por coisas fora do PR 752.** A primeira é a linha "Alimentos do dia a dia", que o protótipo mostra entre as ações da meta. Ela é do RF-ALI-MACRO-013, que o iPhone ainda não tem, e a dona é a thread "Levar os R…
- **DEC-1994** (2026-12-25): **A captura `ios-alimentos-acoes-large-nativo.png` entra no PR 751 com aderência de 94,3%, por exceção com dono.** A folha de ações já segue o protótipo: as outras 7 capturas dela estão entre 96% e 99%. O que falta aparece atrás da folha, no painel "No cardápio" (`RF-ALI-ALIMENTO-019`), que o iPhone ainda não tem. É…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2030** (2026-12-25): **O alimento composto rende de 1 a 50 porções (rodada r30 do 02).** O cadastro pelos ingredientes ganha "Rende (porções)", com 1 como padrão; a porção é a soma dos ingredientes dividida por esse número, e a panela inteira deixa de ser a única medida. Mudar o número num alimento que já existe não mexe no diário já fe…
- **DEC-2220** (2026-12-26): **O ingrediente se escolhe também pelo código de barras (rodada r31 do 02).** "Escolha o ingrediente", na receita e no alimento por ingredientes, ganha "Código de barras" ao lado da busca por nome: nos apps abre a câmera, com a opção de digitar o código; no web só se digita (ADR-0048, DEC-741). Código encontrado abr…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-ALIMENTO-024` | **Ingrediente pelo código de barras:** em "Escolha o ingrediente", da receita e do alimento composto, o botão "Código de barras" fica logo abaixo da busca. Nos apps ele abre o leitor da câmera, com lanterna e "Digitar o código"; no web, abre "Digitar o código" (ADR-0048). A busca é a do leitor de "Adicionar alimento": primeiro o catálogo da família, depois o base (`RN-ALI-ALIMENTO-006`). O **produto encontrado** vale como o alimento escolhido na busca pelo nome: abre a quantidade, com as mesmas medidas e as mesmas recusas (ingrediente repetido na receita, composto dentro dele mesmo). O **código não encontrado** oferece "Cadastrar com este código", que abre o cadastro pela porção do rótulo com o código preenchido; ao salvar, a pessoa volta à quantidade do ingrediente com o produto novo escolhido, e se desistir do cadastro volta a "Escolha o ingrediente". Sem acesso à câmera, o app explica o motivo e oferece "Digitar o código" e "Buscar pelo nome", como no `RF-ALI-ALIMENTO-002`. Em todos os caminhos, a receita ou o alimento em edição fica como estava. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado), [ADR-0048](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0048-leitor-de-codigo-de-barras.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Produto encontrado pela câmera | cobre | Screenshot | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento022Test.kt` |
| C02 Código digitado | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento022Test.kt` |
| C03 Código não encontrado | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento022Test.kt` |
| C04 Desistir do código | cobre | Mockado, E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliAlimento022Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-ALIMENTO-022] <título do cenário>`, para `grep -r RF-ALI-ALIMENTO-022 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-022.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-ALIMENTO-022 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-ALIMENTO-022` | `0f05fe0cddca2596` |
| Cenário | `Código digitado` | `98188a8bafa3b748` |
| Cenário | `Código não encontrado` | `18f8ae37c74ab255` |
| Cenário | `Desistir do código` | `baef6af74f3d6f6a` |
| Cenário | `Produto encontrado pela câmera` | `8de263bf89df2eac` |
| RN | `RN-ALI-ALIMENTO-024` | `888cfff0e47d5b55` |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `26b293bf63b451fd` |
| Contrato | `codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json` | `986eab8274f2b607` |
| Tela | `alimentacao/Alimentos` | `1b4e5ba6466b9112` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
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
| 2026-12-26 | criada | gerada a partir do RF aprovado |
| 2027-01-02 | status a fazer → implementada |  |
