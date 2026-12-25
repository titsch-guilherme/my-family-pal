---
id: ESP-RF-IA-MCP-006-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-MCP-006
componente: app-android
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [app-android]
base: f69161d71a2e9483
atualizado: 2026-12-22
---

# RF-IA-MCP-006 · app-android — O que foi feito por MCP aparece em "Ações do assistente"

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-MCP-006](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-006--o-que-foi-feito-por-mcp-aparece-em-ações-do-assistente) · capacidade `acesso-por-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro liberado, quero ver no app o que o meu cliente de IA fez em meu nome, para conferir e perceber algo que eu não pedi.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-22-r09 (2026-12-22) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | AcoesDoAssistente |
| Componentes do design system em `3-aprovado` | ✅ | 6 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:acesso-por-mcp` em `codigo/apps/app-android/feature/acesso-por-mcp/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/acesso-por-mcp/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-ListMyAssistantActions` | consulta (`GET`); respeita a consistência eventual | [ListMyAssistantActions.v1.json](../../../../codigo/contratos/agent/queries/ListMyAssistantActions.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [AcoesDoAssistente](../../../../05-design/telas/3-aprovado/assistente-ia/AcoesDoAssistente/README.md) | `lista`, `membro`, `vazia`, `mcp` | compact, medium, expanded, large | [AcoesDoAssistente.dc.html](../../../../05-design/telas/3-aprovado/assistente-ia/AcoesDoAssistente/AcoesDoAssistente.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| AcoesDoAssistente | compact | sem navegação | 1 | — | — | o próprio |
| AcoesDoAssistente | medium | NavigationRail | 1 | — | — | o próprio |
| AcoesDoAssistente | expanded | NavigationRail | 1 | — | — | o próprio |
| AcoesDoAssistente | large | rail expandido (gaveta) | 1 | — | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| AcoesDoAssistente | `mfp-badge` | `danger`, `success`, `warning` | `MfpBadge` | ✓ |
| AcoesDoAssistente | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| AcoesDoAssistente | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| AcoesDoAssistente | `mfp-list-item` | — | `MfpListItem` | ✓ |
| AcoesDoAssistente | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| AcoesDoAssistente | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| AcoesDoAssistente | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| AcoesDoAssistente | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- AcoesDoAssistente: `.sx-card-actions`: gap 8px · margin-top 8px
- AcoesDoAssistente: `.sx-card-actions--end`: margin-top 0
- AcoesDoAssistente: `.sx-choices`: gap 8px · max-width 88%
- AcoesDoAssistente: `.sx-changes`: margin 0 · padding-left 20px · gap 4px · font 400 14px/1.45 "DM Sans"
- AcoesDoAssistente: `.sx-consequence`: margin 0 · font 500 14px/1.45 "DM Sans"
- AcoesDoAssistente: `.sx-resolved`: font 500 13px/1.4 "DM Sans"
- AcoesDoAssistente: `.sx-thumb`: width 112px · height 84px · margin-bottom 8px · border-radius 12px
- AcoesDoAssistente: `.sx-thumb svg`: width 28px · height 28px
- AcoesDoAssistente: `.sx-counter`: margin 0 · padding-inline 8px · font 500 12px/1.3 "DM Sans"
- AcoesDoAssistente: `.sx-note`: margin 0 · font 400 13px/1.45 "DM Sans"
- AcoesDoAssistente: `.sx-stack`: gap 12px · min-width 0
- AcoesDoAssistente: `.sx-list`: margin 0 · padding 0 · border 1px solid var(--mfp-border-default) · border-radius 16px
- AcoesDoAssistente: `.sx-row > .mfp-list-item`: min-width 0
- AcoesDoAssistente: `.mfp-empty-state`: margin-block auto

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `acoes-do-assistente-mcp` | AcoesDoAssistente `mcp` | compact | — |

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
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-1160** (2026-12-23): (Faixa DEC-1160 a DEC-1179 para a thread do passivo de E2E.) **O PR 467 entra na `main` com o visual do Android da Alimentação abaixo de 95%**, como exceção ao portão G0 só para este PR. Os bloqueios do `gate` são todos de aderência ao protótipo; os de teste, caso, captura e pacote continuam valendo. Nenhuma captura…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-MCP-008` | **Registro:** toda alteração executada, tentada ou recusada, e toda consulta a dado de saúde ou de dependente, é registrada como no assistente (`RN-IA-LIMITES-010`), com o canal MCP e o nome do cliente. As ações aparecem em "Ações do assistente" para as mesmas pessoas de `RN-IA-LIMITES-015`, sem valores de saúde. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-MCPMEM-OBS-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0084](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ação com o nome do cliente | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp006Test.kt` |
| C02 Ação sobre um dependente | cobre | Mockado | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp006Test.kt` |
| C03 Sem valores de saúde | cobre | Mockado | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp006Test.kt` |
| C04 Tentativa recusada | cobre | Mockado | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp006Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-MCP-006] <título do cenário>`, para `grep -r RF-IA-MCP-006 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-006.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-MCP-006 --componentes agente,mcp-mem,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-MCP-006` | `86b93b03db98cced` |
| Cenário | `Ação com o nome do cliente` | `2e63becc5980cde1` |
| Cenário | `Ação sobre um dependente` | `8a30caeac81f3156` |
| Cenário | `Sem valores de saúde` | `ecb79d25c307dcb1` |
| Cenário | `Tentativa recusada` | `2d49f37a084f82fd` |
| RN | `RN-IA-MCP-008` | `902af151497f0ce2` |
| Contrato | `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` | `465dea118f2ecddd` |
| Tela | `assistente-ia/AcoesDoAssistente` | `78ea27b0aeeaa4f2` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do RF aprovado |
| 2026-12-22 | base alterada | Componente `Badge` (novo); Componente `EmptyState` (novo); Componente `IconButton` (novo); Componente `ListItem` (novo); Componente `NavigationRail` (novo); Componente `TopBar` (novo); Contrato `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` (b9f489c8→465dea11); RF `RF-IA-MCP-006` (0f628870→86b93b03); Tela `assistente-ia/AcoesDoAssistente` (novo) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` (465dea11→012e076c) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` (012e076c→465dea11) |
