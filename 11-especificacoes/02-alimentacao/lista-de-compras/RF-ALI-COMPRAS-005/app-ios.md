---
id: ESP-RF-ALI-COMPRAS-005-app-ios
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Levar os RFs novos da alimentação ao iPhone
rf: RF-ALI-COMPRAS-005
componente: app-ios
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [app-ios]
base: 7cc77332ffd7ce85
atualizado: 2026-12-24
---

# RF-ALI-COMPRAS-005 · app-ios — Marcar como comprado e desmarcar

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-COMPRAS-005](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-005--marcar-como-comprado-e-desmarcar) · capacidade `lista-de-compras` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como membro da família no mercado, quero marcar com um toque o que já peguei, para ver só o que falta.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r22 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | ListaDeCompras |
| Componentes do design system em `3-aprovado` | ✅ | 13 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeatureLista-de-compras` em `codigo/apps/app-ios/Packages/Features/Lista-de-compras/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `Sources/MFPFeatureLista-de-compras/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SetShoppingItemsChecked` | envia (`POST`, com `Idempotency-Key` por tentativa) | [SetShoppingItemsChecked.v1.json](../../../../codigo/contratos/nutrition/commands/SetShoppingItemsChecked.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `MFPContracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [ListaDeCompras](../../../../05-design/telas/3-aprovado/alimentacao/ListaDeCompras/README.md) | `lista`, `adicionar`, `editar`, `removido`, `comprados`, `limpo`, `arrastar`, `mover`, `vazia`, `carregando`, `semConexao` | compact, medium, expanded, large | [ListaDeCompras.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/ListaDeCompras/ListaDeCompras.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| ListaDeCompras | compact | sem navegação | 1 | — | — | o próprio |
| ListaDeCompras | medium | NavigationRail | 1 | — | — | o próprio |
| ListaDeCompras | expanded | NavigationRail | 1 | — | — | o próprio |
| ListaDeCompras | large | rail expandido (gaveta) | 1 | — | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Accordion | [Accordion/app-ios.md](../../../00-design-system/Accordion/app-ios.md) | 3-aprovado |
| Banner | [Banner/app-ios.md](../../../00-design-system/Banner/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| Checkbox | [Checkbox/app-ios.md](../../../00-design-system/Checkbox/app-ios.md) | 3-aprovado |
| EmptyState | [EmptyState/app-ios.md](../../../00-design-system/EmptyState/app-ios.md) | 3-aprovado |
| Field | [Field/app-ios.md](../../../00-design-system/Field/app-ios.md) | 3-aprovado |
| IconButton | [IconButton/app-ios.md](../../../00-design-system/IconButton/app-ios.md) | 3-aprovado |
| ListItem | [ListItem/app-ios.md](../../../00-design-system/ListItem/app-ios.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-ios.md](../../../00-design-system/NavigationRail/app-ios.md) | 3-aprovado |
| Sheet | [Sheet/app-ios.md](../../../00-design-system/Sheet/app-ios.md) | 3-aprovado |
| Skeleton | [Skeleton/app-ios.md](../../../00-design-system/Skeleton/app-ios.md) | 3-aprovado |
| Snackbar | [Snackbar/app-ios.md](../../../00-design-system/Snackbar/app-ios.md) | 3-aprovado |
| TopBar | [TopBar/app-ios.md](../../../00-design-system/TopBar/app-ios.md) | 3-aprovado |

**Mapa da tela para SwiftUI** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; pt = px do protótipo):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| ListaDeCompras | `mfp-accordion` | — | `MfpAccordion` | ✓ |
| ListaDeCompras | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| ListaDeCompras | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| ListaDeCompras | `mfp-button` | `outline`, `primary`, `text` | `MfpButton` | ✓ |
| ListaDeCompras | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| ListaDeCompras | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| ListaDeCompras | `mfp-field` | — | `MfpField` | ✓ |
| ListaDeCompras | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| ListaDeCompras | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| ListaDeCompras | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| ListaDeCompras | `mfp-sheet` | `contained` | `MfpSheet` | falta |
| ListaDeCompras | `mfp-skeleton` | — | `MfpSkeleton` | ✓ |
| ListaDeCompras | `mfp-snackbar` | — | `MfpSnackbar` | falta |
| ListaDeCompras | `mfp-tab-bar` | — | `MfpTabBar (DEC-001)` | ✓ |
| ListaDeCompras | `mfp-top-bar` | `large` | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- ListaDeCompras: `.sx-list`: margin 0 · padding 0
- ListaDeCompras: `.sx-row-item`: min-height 52px · border-radius 12px
- ListaDeCompras: `.sx-grip-space`: width 44px
- ListaDeCompras: `.sx-check`: width 36px
- ListaDeCompras: `.sx-text`: min-width 0 · gap 12px · min-height 44px · padding 11px 0 11px 6px · border 0 · font 400 16px/1.4 "DM Sans"
- ListaDeCompras: `.sx-name`: min-width 0
- ListaDeCompras: `.sx-qty`: font-size 15px
- ListaDeCompras: `.sx-input`: min-width 0
- ListaDeCompras: `.sx-add`: gap 12px · width 100% · min-height 52px · padding 0 0 0 38px · border 0 · font 500 16px/1.4 "DM Sans"
- ListaDeCompras: `.sx-add svg`: width 22px · height 22px
- ListaDeCompras: `.sx-done`: margin-top 12px
- ListaDeCompras: `.sx-skel__row`: gap 14px · min-height 52px · padding-left 38px
- ListaDeCompras: `.sx-skel__box`: width 24px · height 24px · border-radius 7px

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `compras-lista` | ListaDeCompras `lista` | compact | — |
| `compras-comprados` | ListaDeCompras `comprados` | compact | — |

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
- **DEC-1220** (2026-12-23): (Faixa DEC-1220 a DEC-1239 da lista de compras.) **Lista de compras automática, simples como uma nota de lista.** Os ingredientes entram sozinhos quando o cardápio da semana é aprovado. Todo membro com conta, inclusive o dependente, edita a lista. Marcar exige conexão, como no resto do app. Os alimentos do dia a dia…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-COMPRAS-010` | **Marcar** leva o item para o topo de comprados, riscado. **Desmarcar** o devolve ao fim de "a comprar"; se já houver uma linha do mesmo alimento, as duas viram uma. Comprados fica recolhido, com a contagem ("4 comprados"), e abre ao tocar. A tela abre sempre com ele recolhido. |
| `RN-ALI-COMPRAS-014` | **Várias pessoas ao mesmo tempo:** cada mudança vale por item, então duas pessoas marcando itens diferentes não se atrapalham. No mesmo item, vale a última mudança. A tela atualiza ao abrir, ao voltar para o app e ao puxar (`RN-APP-DADOS-001`, `-003`); não há aviso em tempo real. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Marcar um item | cobre | E2E | `codigo/apps/app-ios/Packages/Features/Lista-de-compras/Tests/MFPFeatureLista-de-comprasTests/RfAliCompras005Tests.swift` |
| C02 Ver os comprados | cobre | Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Lista-de-compras/Tests/MFPFeatureLista-de-comprasTests/RfAliCompras005Tests.swift` |
| C03 Desmarcar | cobre | E2E | `codigo/apps/app-ios/Packages/Features/Lista-de-compras/Tests/MFPFeatureLista-de-comprasTests/RfAliCompras005Tests.swift` |
| C04 Duas pessoas marcando ao mesmo tempo | cobre | E2E | `codigo/apps/app-ios/Packages/Features/Lista-de-compras/Tests/MFPFeatureLista-de-comprasTests/RfAliCompras005Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-COMPRAS-005] <título do cenário>`, para `grep -r RF-ALI-COMPRAS-005 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-COMPRAS-005.md](../../../../06-qualidade/validacoes/02-alimentacao/lista-de-compras/RF-ALI-COMPRAS-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-COMPRAS-005 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-COMPRAS-005` | `470d8952992a92a8` |
| Cenário | `Desmarcar` | `7631fc11030ac026` |
| Cenário | `Duas pessoas marcando ao mesmo tempo` | `e1688c1b55095ebf` |
| Cenário | `Marcar um item` | `61d5d1fb2eb3ac8d` |
| Cenário | `Ver os comprados` | `166bf3e67556fed9` |
| RN | `RN-ALI-COMPRAS-010` | `8d9abbb067560e74` |
| RN | `RN-ALI-COMPRAS-014` | `b8f61a504fa7d917` |
| Contrato | `codigo/contratos/nutrition/commands/SetShoppingItemsChecked.v1.json` | `e2d2904802e9e2bf` |
| Contrato | `codigo/contratos/nutrition/events/ShoppingListUpdated.v1.json` | `f18338984d67ae87` |
| Tela | `alimentacao/ListaDeCompras` | `4c24bbb93344952c` |
| Componente | `Accordion` | `ceea928c8d42482f` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Skeleton` | `8c231d77db883013` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
- O código fica em `Packages/Features/Menu`, e não num pacote próprio: a lista abre pelo Cardápio e um pacote de feature só depende do Core. A porta é a `ShoppingGateway`, separada da `MenuGateway`, atendida pelo mesmo `HTTPMenuGateway`.
- Cada mudança aparece na hora e vai ao serviço em fila, uma por vez; a lista é relida quando a última é respondida, como no Android.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Tela `alimentacao/ListaDeCompras` (97830bac→4c24bbb9) |
| 2026-12-24 | status a fazer → em implementação | Levar os RFs novos da alimentação ao iPhone |
