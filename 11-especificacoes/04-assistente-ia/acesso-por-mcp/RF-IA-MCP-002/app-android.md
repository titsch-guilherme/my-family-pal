---
id: ESP-RF-IA-MCP-002-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-MCP-002
componente: app-android
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [app-android]
base: f0b0d4401c25a5ec
atualizado: 2027-01-02
---

# RF-IA-MCP-002 · app-android — Conectar um cliente de IA com a conta do app

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-MCP-002](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-002--conectar-um-cliente-de-ia-com-a-conta-do-app) · capacidade `acesso-por-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro liberado, quero conectar o meu cliente de IA com a conta que já uso no app, para não criar outra senha nem copiar chaves.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-28-r26 (2026-12-28) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | ConexaoMcp, HistoricoConversas |
| Componentes do design system em `3-aprovado` | ✅ | 12 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-33 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:acesso-por-mcp` em `codigo/apps/app-android/feature/acesso-por-mcp/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/acesso-por-mcp/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetMyMcpAccess` | consulta (`GET`); respeita a consistência eventual | [GetMyMcpAccess.v1.json](../../../../codigo/contratos/family/queries/GetMyMcpAccess.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [ConexaoMcp](../../../../05-design/telas/3-aprovado/assistente-ia/ConexaoMcp/README.md) | `aviso`, `avisoNovo`, `conectar`, `copiado`, `conectado`, `pedido`, `pedidoParado`, `permitido`, `recusado`, `desconectar`, `desconectado`, `retirarAceite`, `aceiteRetirado`, `semAcesso` | compact, medium, expanded, large | [ConexaoMcp.dc.html](../../../../05-design/telas/3-aprovado/assistente-ia/ConexaoMcp/ConexaoMcp.dc.html) | 3-aprovado |
| [HistoricoConversas](../../../../05-design/telas/3-aprovado/assistente-ia/HistoricoConversas/README.md) | `lista`, `apagar`, `apagada`, `apagar-tudo`, `vazia`, `comMcp`, `vaziaComMcp` | compact, medium, expanded, large | [HistoricoConversas.dc.html](../../../../05-design/telas/3-aprovado/assistente-ia/HistoricoConversas/HistoricoConversas.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| ConexaoMcp | compact | sem navegação | 1 | — | botão de largura total | o próprio |
| ConexaoMcp | medium | NavigationRail | 1 | — | botão alinhado ao fim | o próprio |
| ConexaoMcp | expanded | NavigationRail | 1 | — | botão alinhado ao fim | o próprio |
| ConexaoMcp | large | rail expandido (gaveta) | 1 | — | botão alinhado ao fim | o próprio |
| HistoricoConversas | compact | sem navegação | 1 | — | — | o próprio |
| HistoricoConversas | medium | NavigationRail | 1 | — | — | o próprio |
| HistoricoConversas | expanded | NavigationRail | 1 | — | — | o próprio |
| HistoricoConversas | large | rail expandido (gaveta) | 1 | — | — | o próprio |

- ConexaoMcp: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| ConexaoMcp | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| ConexaoMcp | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| ConexaoMcp | `mfp-button` | `danger`, `lg`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| ConexaoMcp | `mfp-card` | — | `MfpCard` | ✓ |
| ConexaoMcp | `mfp-dialog` | — | `MfpDialog` | ✓ |
| ConexaoMcp | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| ConexaoMcp | `mfp-field` | — | `MfpField` | ✓ |
| ConexaoMcp | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| ConexaoMcp | `mfp-list-item` | — | `MfpListItem` | ✓ |
| ConexaoMcp | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| ConexaoMcp | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| ConexaoMcp | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| ConexaoMcp | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| HistoricoConversas | `mfp-button` | `danger`, `primary`, `text` | `MfpButton` | ✓ |
| HistoricoConversas | `mfp-dialog` | — | `MfpDialog` | ✓ |
| HistoricoConversas | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| HistoricoConversas | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| HistoricoConversas | `mfp-list-item` | — | `MfpListItem` | ✓ |
| HistoricoConversas | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| HistoricoConversas | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| HistoricoConversas | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| HistoricoConversas | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- ConexaoMcp: `.sx-card-actions`: gap 8px · margin-top 8px
- ConexaoMcp: `.sx-card-actions--end`: margin-top 0
- ConexaoMcp: `.sx-choices`: gap 8px · max-width 88%
- ConexaoMcp: `.sx-changes`: margin 0 · padding-left 20px · gap 4px · font 400 14px/1.45 "DM Sans"
- ConexaoMcp: `.sx-consequence`: margin 0 · font 500 14px/1.45 "DM Sans"
- ConexaoMcp: `.sx-resolved`: font 500 13px/1.4 "DM Sans"
- ConexaoMcp: `.sx-thumb`: width 112px · height 84px · margin-bottom 8px · border-radius 12px
- ConexaoMcp: `.sx-thumb svg`: width 28px · height 28px
- ConexaoMcp: `.sx-counter`: margin 0 · padding-inline 8px · font 500 12px/1.3 "DM Sans"
- ConexaoMcp: `.sx-note`: margin 0 · font 400 13px/1.45 "DM Sans"
- ConexaoMcp: `.sx-stack`: gap 12px · min-width 0
- ConexaoMcp: `.sx-list`: margin 0 · padding 0 · border 1px solid var(--mfp-border-default) · border-radius 16px
- ConexaoMcp: `.sx-row > .mfp-list-item`: min-width 0
- ConexaoMcp: `.mfp-empty-state`: margin-block auto
- ConexaoMcp: `.sx-steps`: margin 0 · padding-left 22px · gap 8px · font 400 15px/1.5 "DM Sans"
- ConexaoMcp: `.sx-section`: gap 12px
- ConexaoMcp: `.sx-address`: gap 12px
- ConexaoMcp: `.sx-address .mfp-field`: min-width 0
- HistoricoConversas: `.sx-card-actions`: gap 8px · margin-top 8px
- HistoricoConversas: `.sx-card-actions--end`: margin-top 0
- HistoricoConversas: `.sx-choices`: gap 8px · max-width 88%
- HistoricoConversas: `.sx-changes`: margin 0 · padding-left 20px · gap 4px · font 400 14px/1.45 "DM Sans"
- HistoricoConversas: `.sx-consequence`: margin 0 · font 500 14px/1.45 "DM Sans"
- HistoricoConversas: `.sx-resolved`: font 500 13px/1.4 "DM Sans"
- HistoricoConversas: `.sx-thumb`: width 112px · height 84px · margin-bottom 8px · border-radius 12px
- HistoricoConversas: `.sx-thumb svg`: width 28px · height 28px
- HistoricoConversas: `.sx-counter`: margin 0 · padding-inline 8px · font 500 12px/1.3 "DM Sans"
- HistoricoConversas: `.sx-note`: margin 0 · font 400 13px/1.45 "DM Sans"
- HistoricoConversas: `.sx-stack`: gap 12px · min-width 0
- HistoricoConversas: `.sx-list`: margin 0 · padding 0 · border 1px solid var(--mfp-border-default) · border-radius 16px
- HistoricoConversas: `.sx-row > .mfp-list-item`: min-width 0
- HistoricoConversas: `.mfp-empty-state`: margin-block auto

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `historico-conversas-comMcp` | HistoricoConversas `comMcp` | compact | — |
| `historico-conversas-vaziaComMcp` | HistoricoConversas `vaziaComMcp` | compact | — |
| `conexao-mcp-conectar` | ConexaoMcp `conectar` | compact | — |
| `conexao-mcp-copiado` | ConexaoMcp `copiado` | compact | — |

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
- **DEC-944** (2026-12-22): **Onde o MCP para membros aparece.** Para o membro liberado, a entrada "Conectar outra IA" fica em Conversas, abaixo de "Ações do assistente". Para a equipe, liberar e retirar ficam num cartão da ficha do usuário, e a lista de liberados é uma aba em "Uso do assistente", que Suporte e Leitura também consultam
- **DEC-1003** (2026-12-23): **Em Conversas, no celular, a barra de navegação some; do tablet em diante ela continua.** É uma tela interna do Assistente, com "Voltar", e segue a `RN-APP-NAV-006`. A mesma rodada aprovou, em Assistente, o campo que cresce com a mensagem até 144 px e a opção sem os botões de foto e de ditado, que é a do web-app po…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-1975** (2026-12-28): **Exceção ao portão só para o PR do Ajustar refeição pela barra no Android.** Ele entra com dois itens em aberto: (1) o registro do `RF-ALI-CARDAPIO-014` a revalidar no web e no iPhone, com as threads de cada plataforma como donas; no Android a revalidação está feita. Por isso, o `ci-docs` fica vermelho só no passo…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2042** (2026-12-26): **As jornadas E2E do RF-SAU-EXECUCAO-017 no Android ficam adiadas até a conversa do assistente chegar ao Android.** Valem para C01, C02, C03 e C08. A única entrada da tela é "Abrir resumo", do assistente, e o app Android ainda não tem a conversa do módulo 04. A tela e os testes de tela saem no fechamento da Saúde
- **DEC-2134** (2026-12-28): **Em "Recentes", a receita ou o alimento composto registrado com ingredientes ajustados mostra os valores sem o ajuste, na última quantidade.** Registrar por ali grava o item inteiro, porque a RN-ALI-DIARIO-009 guarda só a última quantidade e a medida; a lista passa a dizer o que será gravado. O serviço faz a conta… _(vigente, a revisar pelo Guilherme)_
- **DEC-2252** (2026-12-26): **A evidência de jornada em aparelho continua valendo para um PR quando o código do app é igual ao do SHA em que a jornada rodou, mesmo que a `main` tenha mudado.** Substitui e generaliza a `DEC-2046`. (1) Código do app é o `src/main` do app e `codigo/e2e-mobile`; o resto do repositório pode ter mudado. (2) Vale par… _(vigente; o item 1 e a conferência manual do item 4 foram trocados pela `DEC-2380`)_
- **DEC-2253** (2026-12-26): **Os 12 PRs da rodada única da Saúde no Android entram na `main` como um PR só**, de `claude/rodada-saude-android`, com merge commit: 809, 810, 811, 680, 816, 817, 819, 540, 829, 836, 848 e 852. É uma exceção à `DEC-732`: são cerca de 4.250 linhas de `src/main`, contra as 1.500 dela. (1) O código de cada um já foi a…
- **DEC-2291** (2026-12-27): **O PR 886 entra com as suítes de aparelho do Android que o portão marca como "resultado velho" só porque os roteiros das jornadas 03/33 e 03/43 mudaram.** As duas falharam por causa do roteiro. Na 33, fechar o teclado com ele ainda subindo virava "voltar" e saía da folha. Na 43, uma checagem gastava os 5 s da prepa…
- **DEC-2309** (2026-12-27): **O PR 908 entra sem repetir 7 jornadas do Android no app que o PR 886 trouxe à `main` (exceção à `DEC-2252`).** São a 02-biblioteca, a 02-objetivos, a 03-objetivos, a 06, a 08, a 09 e a 13 do módulo 03: passaram com os roteiros do PR 908, mas no app Android de antes do PR 886. O PR 908 não muda o app Android. O PR…
- **DEC-2330** (2026-12-27): **A revisar pelo Guilherme: criado um exercício da família a partir da busca, a biblioteca volta com a busca vazia e o exercício marcado.** O Android já faz assim, e o iPhone passa a fazer igual (`DIV-2330`). O texto do requisito não muda _(vigente, a revisar)_
- **DEC-2343** (2026-12-28): **Os três textos novos da r41 do módulo 03 em inglês.** `summary.workoutEdited`: "The workout changed after this session started. Nothing was updated."; `goals.updated`: "Goal updated."; `progress.entryDeleted`: "Entry deleted.". Em português, valem os textos da `DEC-2293` e da `DEC-2296`, sem mudança. A rodada r41…
- **DEC-2344** (2026-12-28): **O histórico do membro diz para quais objetivos cada registro conta.** `GetProgressHistory` sem `goalId` devolve `goalIds` em cada registro, campo opcional do contrato: é o que o serviço decidiu ao gravar (`RN-SAU-PROGRESSO-008`), e fica vazio quando o registro não conta para nenhum. Os clientes usam o campo na lis…
- **DEC-2350** (2026-12-27): **As jornadas E2E do Android para a nota geral salva (RF-SAU-EXECUCAO-006 C02) e para o nome antigo do exercício na sessão salva (RF-SAU-EXERCICIO-004 C01) esperam a conversa do assistente chegar ao Android.** Os dois só aparecem no resumo do treino já salvo, que no Android só abre por "Abrir resumo", do assistente.…
- **DEC-2351** (2026-12-27): **"Sem grupo muscular não aparece no mapa" (RF-SAU-EXERCICIO-003 C03) se prova por teste de tela e captura no Android e no iPhone, sem jornada E2E nos dois apps.** O mapa é um desenho sem texto, e a jornada no aparelho não lê o que está pintado. A jornada 68 segue conferindo que o exercício é salvo sem grupo, e o we…
- **DEC-2353** (2026-12-27): **O PR 873 leva a rodada completa das 43 jornadas Android do módulo 03, no commit dele, em vez de só o que o portão cobra.** Uma rodada feita antes venceria quando ele entrasse. Depois dela, um PR só de documentos marca as specs provadas. Na mesma decisão, a ordem dos PRs de aparelho: no Android, o 897 antes do 914;…
- **DEC-2411** (2026-12-28): **Cada PR de código da rodada r41 do módulo 03 entra só com a própria plataforma completa.** Vale para três PRs: o do iPhone (955), o do serviço e web (957) e o do Android. O portão de código cobra de cada um a validação, os testes e as capturas dos RFs da r41 em todas as plataformas, e nenhum entraria primeiro. Cad…
- **DEC-2436** (2026-12-28): **Exceção ao portão só para o PR 989, que faz a troca de receita no Android sempre avisar da restrição alimentar.** Ele pode entrar com dois itens em aberto: (1) a captura `cardapio-gerar` do Android abaixo de 95%, só pelo botão "Montar passo a passo", que chega no PR do Montar o cardápio (`RF-ALI-CARDAPIO-016`), co…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-MCP-003` | **Login:** o cliente se conecta com o login do app, no navegador, e age como a pessoa que entrou. Qualquer cliente de IA se conecta, com cadastro automático: não há lista de clientes aceitos. O que protege os dados é o login da pessoa e a permissão que ela dá a cada cliente (`RN-IA-MCP-013`). O token serve só para este servidor: não abre `/api`, `/agent` nem o backoffice, e tokens desses lugares não abrem o servidor. **Sem dados pessoais:** o token fica com o cliente de IA, então leva só o identificador da pessoa e o acesso a este servidor; não leva e-mail, nome, foto, famílias nem papel, nem depois de renovado. O servidor busca no serviço o que precisar, a cada chamada. **Conta Google:** a página de login mostra também e-mail e senha, porque o provedor não deixa esconder, mas a conta que só tem senha é recusada. Ela conecta ao entrar com o Google do mesmo e-mail, que fica ligado à conta (`RN-IDF-SENHA-009`); com o Google ligado, a pessoa entra pelos dois. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-MCPMEM-SEG-002](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-SEG-003](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-PRIV-002](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-COMPAT-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0084](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Conectar | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp002Test.kt` |
| C02 Endereço à mão no app | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp002Test.kt` |
| C03 Quem não foi liberado não vê a opção | cobre | Mockado, E2E | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp002Test.kt` |
| C04 Sem login | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp002Test.kt` |
| C05 Qualquer cliente de IA | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp002Test.kt` |
| C06 Token de outro lugar | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp002Test.kt` |
| C07 O token do cliente não abre o resto | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp002Test.kt` |
| C08 O token não leva dados pessoais | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp002Test.kt` |
| C09 Conta de e-mail e senha | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/acesso-por-mcp/src/test/kotlin/com/myfamilypal/feature/acesso-por-mcp/RfIaMcp002Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-MCP-002] <título do cenário>`, para `grep -r RF-IA-MCP-002 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-MCP-002.md](../../../../06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-MCP-002 --componentes id-fam,mcp-mem,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-MCP-002` | `b9adf236502930df` |
| Cenário | `Conectar` | `3357eb2b6673ae14` |
| Cenário | `Conta de e-mail e senha` | `4e9a31d2719876d5` |
| Cenário | `Endereço à mão no app` | `78d622f125c71465` |
| Cenário | `O token do cliente não abre o resto` | `2724e66d5f2276e2` |
| Cenário | `O token não leva dados pessoais` | `c76dd31cfec9e4cf` |
| Cenário | `Qualquer cliente de IA` | `de2a669f32e64ae4` |
| Cenário | `Quem não foi liberado não vê a opção` | `9e1a67778c9a8a8e` |
| Cenário | `Sem login` | `eb03a4b97eef7bcc` |
| Cenário | `Token de outro lugar` | `9202bbd39444e290` |
| RN | `RN-IA-MCP-003` | `057b39699e64a8a6` |
| Contrato | `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` | `206063dced22f3fa` |
| Tela | `assistente-ia/ConexaoMcp` | `a363874904e08d73` |
| Tela | `assistente-ia/HistoricoConversas` | `05bfe4559bffbaff` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Na tela, a entrada "Conectar outra IA" fica em Conversas, abaixo de "Ações do assistente" (`DEC-944`), e só aparece para quem foi liberado. Nem Família nem Configurações levam a ela, como no web. Os dados vêm do serviço de identidade e família (`GetMyMcpAccess`). O catálogo não tem, para o Android, a frase de falha ao copiar: a tela usa a de erro geral do assistente.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do RF aprovado |
| 2026-12-22 | base alterada | Componente `ActionDock` (novo); Componente `Banner` (novo); Componente `Button` (novo); Componente `Card` (novo); Componente `EmptyState` (novo); Componente `Field` (novo); Componente `IconButton` (novo); Componente `ListItem` (novo); Componente `NavigationRail` (novo); Componente `Snackbar` (novo); Componente `TabBar` (novo); Componente `TopBar` (novo); RF `RF-IA-MCP-002` (13ed91cd→b9adf236); Tela `assistente-ia/ConexaoMcp` (novo); Tela `assistente-ia/HistoricoConversas` (novo) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` (novo); Tela `assistente-ia/ConexaoMcp` (ffefb73b→554e6741) |
| 2026-12-22 | base alterada | Cenário `Conta de e-mail e senha` (novo); Cenário `O token não leva dados pessoais` (novo); RN `RN-IA-MCP-003` (8ad844ee→3b9589c6) |
| 2026-12-22 | base alterada | RN `RN-IA-MCP-003` (3b9589c6→2b554bcb) |
| 2026-12-22 | base alterada | RN `RN-IA-MCP-003` (2b554bcb→3b9589c6) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f); Tela `assistente-ia/ConexaoMcp` (554e6741→b9562efc); Tela `assistente-ia/HistoricoConversas` (bc492838→94474f16) |
| 2026-12-24 | base alterada | Tela `assistente-ia/ConexaoMcp` (b9562efc→5252676f); Tela `assistente-ia/HistoricoConversas` (94474f16→05bfe455) |
| 2026-12-28 | base alterada | Cenário `Cliente fora da lista` (removido); Cenário `Qualquer cliente de IA` (novo); Contrato `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` (77420748→206063dc); RN `RN-IA-MCP-003` (3b9589c6→0a8a12c7); Tela `assistente-ia/ConexaoMcp` (5252676f→a3638749) |
| 2026-12-28 | base alterada | RN `RN-IA-MCP-003` (0a8a12c7→057b3969) |
| 2027-01-02 | status a fazer → implementada |  |
