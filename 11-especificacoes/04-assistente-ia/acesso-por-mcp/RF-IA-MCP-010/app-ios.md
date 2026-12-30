---
id: ESP-RF-IA-MCP-010-app-ios
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-MCP-010
componente: app-ios
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [app-ios]
base: d4b26532d08db049
atualizado: 2026-12-28
---

# RF-IA-MCP-010 · app-ios — Permitir cada cliente de IA na primeira conexão

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-MCP-010](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-010--permitir-cada-cliente-de-ia-na-primeira-conexão) · capacidade `acesso-por-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como membro liberado, quero confirmar no app cada cliente de IA novo, sem que a primeira conexão trave, para que um cliente que eu não reconheço não continue com o meu acesso.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-28-r27 (2026-12-28) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | ConexaoMcp |
| Componentes do design system em `3-aprovado` | ✅ | 10 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeatureAcesso-por-mcp` em `codigo/apps/app-ios/Packages/Features/Acesso-por-mcp/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `Sources/MFPFeatureAcesso-por-mcp/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetMyMcpAccess` | consulta (`GET`); respeita a consistência eventual | [GetMyMcpAccess.v1.json](../../../../codigo/contratos/family/queries/GetMyMcpAccess.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-AllowMcpClient` | envia (`POST`, com `Idempotency-Key` por tentativa) | [AllowMcpClient.v1.json](../../../../codigo/contratos/family/commands/AllowMcpClient.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-RefuseMcpClient` | envia (`POST`, com `Idempotency-Key` por tentativa) | [RefuseMcpClient.v1.json](../../../../codigo/contratos/family/commands/RefuseMcpClient.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `MFPContracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [ConexaoMcp](../../../../05-design/telas/3-aprovado/assistente-ia/ConexaoMcp/README.md) | `aviso`, `avisoNovo`, `conectar`, `copiado`, `conectado`, `pedido`, `pedidoParado`, `permitido`, `recusado`, `desconectar`, `desconectado`, `retirarAceite`, `aceiteRetirado`, `semAcesso` | compact, medium, expanded, large | [ConexaoMcp.dc.html](../../../../05-design/telas/3-aprovado/assistente-ia/ConexaoMcp/ConexaoMcp.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| ConexaoMcp | compact | sem navegação | 1 | — | botão de largura total | o próprio |
| ConexaoMcp | medium | NavigationRail | 1 | — | botão alinhado ao fim | o próprio |
| ConexaoMcp | expanded | NavigationRail | 1 | — | botão alinhado ao fim | o próprio |
| ConexaoMcp | large | rail expandido (gaveta) | 1 | — | botão alinhado ao fim | o próprio |

- ConexaoMcp: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-ios.md](../../../00-design-system/ActionDock/app-ios.md) | 3-aprovado |
| Banner | [Banner/app-ios.md](../../../00-design-system/Banner/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| Card | [Card/app-ios.md](../../../00-design-system/Card/app-ios.md) | 3-aprovado |
| EmptyState | [EmptyState/app-ios.md](../../../00-design-system/EmptyState/app-ios.md) | 3-aprovado |
| Field | [Field/app-ios.md](../../../00-design-system/Field/app-ios.md) | 3-aprovado |
| ListItem | [ListItem/app-ios.md](../../../00-design-system/ListItem/app-ios.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-ios.md](../../../00-design-system/NavigationRail/app-ios.md) | 3-aprovado |
| Snackbar | [Snackbar/app-ios.md](../../../00-design-system/Snackbar/app-ios.md) | 3-aprovado |
| TopBar | [TopBar/app-ios.md](../../../00-design-system/TopBar/app-ios.md) | 3-aprovado |

**Mapa da tela para SwiftUI** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; pt = px do protótipo):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| ConexaoMcp | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| ConexaoMcp | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| ConexaoMcp | `mfp-button` | `danger`, `lg`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| ConexaoMcp | `mfp-card` | — | `MfpCard` | ✓ |
| ConexaoMcp | `mfp-dialog` | — | `MfpDialog (fullScreenCover transparente, DEC-001)` | ✓ |
| ConexaoMcp | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| ConexaoMcp | `mfp-field` | — | `MfpField` | ✓ |
| ConexaoMcp | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| ConexaoMcp | `mfp-list-item` | — | `MfpListItem` | ✓ |
| ConexaoMcp | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| ConexaoMcp | `mfp-snackbar` | — | `MfpSnackbar` | falta |
| ConexaoMcp | `mfp-tab-bar` | — | `MfpTabBar (DEC-001)` | ✓ |
| ConexaoMcp | `mfp-top-bar` | `large` | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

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

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `conexao-mcp-pedido` | ConexaoMcp `pedido` | compact | — |
| `conexao-mcp-pedidoParado` | ConexaoMcp `pedidoParado` | compact | — |
| `conexao-mcp-permitido` | ConexaoMcp `permitido` | compact | — |
| `conexao-mcp-recusado` | ConexaoMcp `recusado` | compact | — |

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
- **DEC-944** (2026-12-22): **Onde o MCP para membros aparece.** Para o membro liberado, a entrada "Conectar outra IA" fica em Conversas, abaixo de "Ações do assistente". Para a equipe, liberar e retirar ficam num cartão da ficha do usuário, e a lista de liberados é uma aba em "Uso do assistente", que Suporte e Leitura também consultam
- **DEC-1003** (2026-12-23): **Em Conversas, no celular, a barra de navegação some; do tablet em diante ela continua.** É uma tela interna do Assistente, com "Voltar", e segue a `RN-APP-NAV-006`. A mesma rodada aprovou, em Assistente, o campo que cresce com a mensagem até 144 px e a opção sem os botões de foto e de ditado, que é a do web-app po…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-2047** (2026-12-26): **O PR 812 entra sem o resultado da suíte `app-ios/e2e` e sem a captura iOS `meta-nutricional-dia-a-dia` no portão.** A correção do achado 1 da revisão muda o `UnbalancedSplit` em `MemberSettingsViews.swift`, e por isso o portão passa a contar RF-ALI-MACRO-009 como tocado e a cobrar a capacidade 02/macros-por-membro…
- **DEC-2049** (2026-12-26): **A exceção da DEC-2040 vale também para o PR 805.** O PR entra com 6 pendências do `RF-SAU-TREINO-001` no iOS: registro a revalidar, casos C01 a C03 sem teste mockado, e a aderência abaixo de 95% em `ios-treinos-plano-plano-semanal-expanded-nativo.png` e `ios-treinos-plano-plano-semanal-large-nativo.png`. As três c…
- **DEC-2240** (2026-12-26): **O PR do iPhone que junta e substitui os PRs 805 e 806 pode entrar sem os casos C05 a C08 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Dona: a thread do login por senha nos apps, que os entrega no terceiro PR do iPhone, logo d…
- **DEC-2433** (2026-12-28): **O PR 916 pode entrar sem os casos C05 a C07 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Motivo: o PR entrega o C08 (Google recusado ou de outra conta), e o login por senha ainda não existe no iPhone. Dona: a thread "Levar o…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-MCP-013` | **Permissão por cliente:** um cliente que a pessoa ainda não permitiu vira um pedido no app na primeira chamada, com o nome, o site para onde o login volta e a hora. **Período de acesso liberado:** para a primeira conexão não travar, ele funciona por 24 horas a partir do login, com as mesmas permissões e confirmações de qualquer cliente. Depois disso, para até a pessoa tocar em "Permitir". O período é um só por cliente: entrar de novo não o renova, e apps autorizados no mesmo login dividem as mesmas 24 horas. Se a primeira chamada vem depois delas, o cliente já espera a permissão. O pedido é o primeiro aviso da pilha do Início (`RN-INI-RESUMO-002`), com a ação "Ver pedido". O nome é informado pelo próprio cliente, e a tela diz isso. A permissão vale para aquele cliente até a pessoa desconectá-lo, recusá-lo, retirar o aceite ou perder a liberação; um cliente que se cadastra de novo pede de novo. Terminado o período, o pedido ainda espera resposta por 7 dias; depois vence, e a conexão é encerrada, e ficam no máximo 5 em espera por pessoa. Conexão que já existia quando a regra entrou continua valendo. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-MCPMEM-SEG-002](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0084](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md) (aprovado), [ADR-0093](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0093-mcp-de-membros-aberto-a-qualquer-cliente.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Primeira conexão sem atrito | cobre | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Acesso-por-mcp/Tests/MFPFeatureAcesso-por-mcpTests/RfIaMcp010Tests.swift` |
| C02 Aviso no Início | cobre | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Acesso-por-mcp/Tests/MFPFeatureAcesso-por-mcpTests/RfIaMcp010Tests.swift` |
| C03 Período terminado | cobre | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Acesso-por-mcp/Tests/MFPFeatureAcesso-por-mcpTests/RfIaMcp010Tests.swift` |
| C04 Permitir | cobre | Mockado | `codigo/apps/app-ios/Packages/Features/Acesso-por-mcp/Tests/MFPFeatureAcesso-por-mcpTests/RfIaMcp010Tests.swift` |
| C05 Recusar | cobre | Mockado | `codigo/apps/app-ios/Packages/Features/Acesso-por-mcp/Tests/MFPFeatureAcesso-por-mcpTests/RfIaMcp010Tests.swift` |
| C06 Só na primeira vez | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-ios/Packages/Features/Acesso-por-mcp/Tests/MFPFeatureAcesso-por-mcpTests/RfIaMcp010Tests.swift` |
| C07 Pedido vencido | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-ios/Packages/Features/Acesso-por-mcp/Tests/MFPFeatureAcesso-por-mcpTests/RfIaMcp010Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-MCP-010] <título do cenário>`, para `grep -r RF-IA-MCP-010 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-MCP-010.md](../../../../06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-010.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-MCP-010 --componentes id-fam,mcp-mem,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-MCP-010` | `fbfc37ca8bac7e0e` |
| Cenário | `Aviso no Início` | `11f696941771efa4` |
| Cenário | `Pedido vencido` | `4ba895d179207078` |
| Cenário | `Permitir` | `44e1c9ea89ba98f0` |
| Cenário | `Período terminado` | `a12247222021bf09` |
| Cenário | `Primeira conexão sem atrito` | `5da66dccb42e32da` |
| Cenário | `Recusar` | `f8d52e0d42fe4f8a` |
| Cenário | `Só na primeira vez` | `c99b6f931dc707f5` |
| RN | `RN-IA-MCP-013` | `d519608a2ae2671a` |
| Contrato | `codigo/contratos/family/commands/AllowMcpClient.v1.json` | `06a015a5ec8e61d9` |
| Contrato | `codigo/contratos/family/commands/RefuseMcpClient.v1.json` | `e78eb6d5d2b520a2` |
| Contrato | `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` | `206063dced22f3fa` |
| Tela | `assistente-ia/ConexaoMcp` | `a363874904e08d73` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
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
| 2026-12-28 | criada | gerada a partir do RF aprovado |
| 2026-12-28 | base alterada | Cenário `Período terminado` (9ab49f84→a1224722); RN `RN-IA-MCP-013` (8756a7d8→d519608a) |
