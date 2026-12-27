---
id: ESP-RF-IDF-SOBRE-005-app-android
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Thread "Levar os produtos de marca a prod"
rf: RF-IDF-SOBRE-005
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: fc71c2a3ef40d4a8
atualizado: 2026-12-25
---

# RF-IDF-SOBRE-005 · app-android — Atribuições de dados e conteúdo

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SOBRE-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-005--atribuições-de-dados-e-conteúdo) · capacidade `sobre-o-app` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como usuário, quero saber de onde vêm os dados nutricionais do catálogo, para confiar na informação; como equipe do produto, quero cumprir as atribuições exigidas pelas fontes.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-25-r35 (2026-12-25) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | SobreApp |
| Componentes do design system em `3-aprovado` | ✅ | 8 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-39 |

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
| [SobreApp](../../../../05-design/telas/3-aprovado/identidade-e-familia/SobreApp/README.md) | `inicio`, `faq`, `faqAberta`, `licencas`, `licencaDetalhe`, `semConexao` | compact, medium, expanded, large | [SobreApp.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/SobreApp/SobreApp.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| SobreApp | compact | sem navegação | 1 | — | — | o próprio |
| SobreApp | medium | NavigationRail | 1 | — | — | o próprio |
| SobreApp | expanded | NavigationRail | 1 | — | — | o próprio |
| SobreApp | large | rail expandido (gaveta) | 1 | — | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Accordion | [Accordion/app-android.md](../../../00-design-system/Accordion/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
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

- SobreApp: `.sobre-head`: gap 12px
- SobreApp: `.sobre-head__symbol`: width 48px · height 48px · border-radius 12px
- SobreApp: `.sobre-head__symbol img`: width 100% · height 100%
- SobreApp: `.sobre-links`: gap 8px · margin-top 8px
- SobreApp: `.sobre-license`: font 400 14px/1.6 "DM Sans" · margin 0
- SobreApp: `.sobre-more`: gap 8px · padding-top 8px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `sobre-licencas` | SobreApp `licencas` | compact | — |
| `sobre-sem-conexao` | SobreApp `semConexao` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-213** (2026-12-13): No tablet e no web (a partir de `expanded`), a tela Sobre o app abre no painel de detalhe da lista-detalhe da Família, com a lista visível (`RF-IDF-SOBRE-001` C03 e o README do protótipo SobreApp). O protótipo SobreApp só desenha a tela inteira; por isso as capturas com nota de aderência da SobreApp são `compact` e… _(vigente (confirmada por Guilherme em 2026-12-13: "Confirmo" no chat do projeto, 23:38 UTC; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-215** (2026-12-13): No celular (compact), as telas do "Sobre o app" são telas internas da Família e seguem o `RF-APP-NAV-005` ("Tela interna no celular": a barra do rodapé some e a tela mostra Voltar); o protótipo SobreApp aprovado desenha a TabBar no compact e o snackbar acima dela. O app não contorna o protótipo nem o protótipo é edi… _(vigente (confirmada por Guilherme em 2026-12-13: protótipo SobreApp sincronizado e aprovado na r18; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-217** (2026-12-13): **Accordion nos apps.** O README aprovado do `Accordion` diz "Android / iOS: não previsto" e as specs de app estavam `obsoleta`; o SobreApp (aprovado depois) usa o Accordion nas perguntas frequentes. O componente entra no design system dos dois apps com as medidas do aprovado: `MfpAccordion` em Compose (`AnimatedVis… _(vigente (confirmada por Guilherme em 2026-12-13: "Confirmo" no chat do projeto, 23:38 UTC; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-218** (2026-12-13): **Capturas do Sobre o app no Android e no iOS.** Com a lista de exemplo igual à do protótipo, o símbolo da marca sem o ladrilho e o cartão das fontes de dados sem os 8 dp a mais do mínimo de toque do Material (o botão `Small` já garante 48 dp; a correção fica no cartão do Sobre para não mexer nas telas do 03 que usa… _(vigente (confirmada por Guilherme em 2026-12-13: protótipo SobreApp sincronizado e aprovado na r18; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-219** (2026-12-14): **Captura do FAQ aberto no Android escuro aceita por exceção.** `and-sobre-faq-aberta-compact-escuro-nativo.png` (SobreApp `faqAberta`, compact, tema escuro) fica em 94,9%. Medidas, cores e quebras de linha batem com o protótipo aprovado na r18; a diferença é a rasterização do texto do Android no tema escuro, e a me…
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
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-751** (2026-12-23): **Aviso (snackbar) do Android na posição dos protótipos nas janelas largas.** O aviso fica no centro da janela inteira, contando o trilho e a gaveta, como o `proto-snackbar` dos protótipos aprovados (`left: 16px; right: 16px`, centralizado), e não no centro do painel do conteúdo. A altura é a que cada protótipo pede…
- **DEC-1160** (2026-12-23): (Faixa DEC-1160 a DEC-1179 para a thread do passivo de E2E.) **O PR 467 entra na `main` com o visual do Android da Alimentação abaixo de 95%**, como exceção ao portão G0 só para este PR. Os bloqueios do `gate` são todos de aderência ao protótipo; os de teste, caso, captura e pacote continuam valendo. Nenhuma captura…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, di… _(vigente; as escolhas da thread estão a revisar)_
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. O texto da `RN-ALI-…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-SOBRE-006` | A seção "Dados e conteúdo" lista **cada fonte externa** que tem itens no catálogo base de prod (hoje Open Food Facts, sob ODbL e Database Contents License, e USDA FoodData Central, CC0 1.0), com o texto de atribuição, o link da fonte e o link da licença. Fonte nova ganha atribuição antes de os itens chegarem a prod. A atribuição no detalhe do alimento continua no módulo 02 (ADR-0046). Os textos de atribuição ficam no catálogo de textos; os nomes das fontes não se traduzem. |
| `RN-IDF-SOBRE-008` | Perguntas frequentes e licenças funcionam sem conexão (conteúdo empacotado). Só os links externos (termos, política, fonte e licença de dados, e-mail de suporte) dependem de conexão; sem ela, seguem `RF-APP-DADOS-004`. |
| `RN-IDF-SOBRE-009` | **Cópia aberta do Open Food Facts:** (a) o cartão da fonte tem o link "Baixar os dados", que baixa um arquivo público com os produtos do Open Food Facts como estão no nosso catálogo, inclusive as correções da equipe. (b) O arquivo é um só, com endereço fixo e igual em todos os ambientes, sem conta, cadastro nem custo, e traz dentro o nome da fonte, a licença (ODbL) e o link dela. (c) Ele nunca leva dado de família: nem as cópias que as famílias editaram, nem o que elas registraram. (d) É refeito a cada versão nova da carga, antes de ela chegar a prod, e uma vez por mês quando a equipe corrigiu algum produto (decidido em 2026-12-25, IDF-P-39). (e) O link só entra numa versão do app publicada em prod com o arquivo já no ar. O USDA FoodData Central é de domínio público e não pede cópia aberta. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0074](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0074-cargas-de-dados-como-artefato-aplicado-no-deploy.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Seção de dados acima das bibliotecas | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfSobre005Test.kt` |
| C02 Open Food Facts | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfSobre005Test.kt` |
| C03 USDA FoodData Central | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfSobre005Test.kt` |
| C04 Links externos | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfSobre005Test.kt` |
| C05 Nova fonte de dados | provável N/A | Unitário | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfSobre005Test.kt` |
| C06 Baixar a cópia aberta | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfSobre005Test.kt` |
| C07 A cópia aberta acompanha o catálogo | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfSobre005Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SOBRE-005] <título do cenário>`, para `grep -r RF-IDF-SOBRE-005 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-SOBRE-005.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/sobre-o-app/RF-IDF-SOBRE-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SOBRE-005 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-SOBRE-005` | `b26ed0e657e6c05a` |
| Cenário | `A cópia aberta acompanha o catálogo` | `7c218b37780f3961` |
| Cenário | `Baixar a cópia aberta` | `fb2fcba204cef94a` |
| Cenário | `Links externos` | `de8af591fcbbc539` |
| Cenário | `Nova fonte de dados` | `918a5c98826c1820` |
| Cenário | `Open Food Facts` | `29b5e5ef0fd04ffb` |
| Cenário | `Seção de dados acima das bibliotecas` | `a7c0057b53140229` |
| Cenário | `USDA FoodData Central` | `c8d6cc7b711419e9` |
| RN | `RN-IDF-SOBRE-006` | `2ccc00dc9bb75e4c` |
| RN | `RN-IDF-SOBRE-008` | `6b02687032a6f7a8` |
| RN | `RN-IDF-SOBRE-009` | `e5aea0f0d05f2d89` |
| Tela | `identidade-e-familia/SobreApp` | `1c9df14fa7976ba0` |
| Componente | `Accordion` | `ceea928c8d42482f` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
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
| 2026-12-13 | base alterada | Componente `TabBar` (removido); Tela `identidade-e-familia/SobreApp` (e9acc76e→65fa328c) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-17 | base alterada | Componente `Card` (b0220584→45548f54) |
| 2026-12-25 | base alterada | Cenário `A cópia aberta acompanha o catálogo` (novo); Cenário `Baixar a cópia aberta` (novo); Componente `Snackbar` (40edabe7→4043294f); RF `RF-IDF-SOBRE-005` (e3d2c688→b26ed0e6); RN `RN-IDF-SOBRE-008` (6b026870→8b87cd02); RN `RN-IDF-SOBRE-009` (novo); Tela `identidade-e-familia/SobreApp` (65fa328c→1c9df14f) |
| 2026-12-25 | base alterada | RN `RN-IDF-SOBRE-008` (8b87cd02→6b026870) |
| 2026-12-25 | status a fazer → em implementação | Thread "Levar os produtos de marca a prod" |
