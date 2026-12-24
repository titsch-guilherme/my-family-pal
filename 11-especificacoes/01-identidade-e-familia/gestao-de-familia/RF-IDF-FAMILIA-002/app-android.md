---
id: ESP-RF-IDF-FAMILIA-002-app-android
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-FAMILIA-002
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: 9a948bfbfd7a9c6d
atualizado: 2026-12-23
---

# RF-IDF-FAMILIA-002 · app-android — Tela Família (gerenciar membros)

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-FAMILIA-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario/README.md#rf-idf-familia-002--tela-família-gerenciar-membros) · capacidade `gestao-de-familia` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero ver todos os membros da família e o estado de cada um, para saber quem já está no app e quem eu gerencio.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r11 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Familia, FamiliaAdaptativa |
| Componentes do design system em `3-aprovado` | ✅ | 16 componentes |
| Fluxos em `3-aprovado` | ✅ | 02-adicionar-membro-e-convidar |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:family` em `codigo/apps/app-android/feature/family/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/family/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetFamily` | consulta (`GET`); respeita a consistência eventual | [GetFamily.v1.json](../../../../codigo/contratos/family/queries/GetFamily.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-ListFamilyMembers` | consulta (`GET`); respeita a consistência eventual | [ListFamilyMembers.v1.json](../../../../codigo/contratos/family/queries/ListFamilyMembers.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-ListPendingInvites` | consulta (`GET`); respeita a consistência eventual | [ListPendingInvites.v1.json](../../../../codigo/contratos/family/queries/ListPendingInvites.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Familia](../../../../05-design/telas/3-aprovado/identidade-e-familia/Familia/README.md) | `admin`, `membro`, `carregando`, `aposCompartilhar`, `renomear` | compact, medium, expanded, large | [Familia.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/Familia/Familia.dc.html) | 3-aprovado |
| [FamiliaAdaptativa](../../../../05-design/telas/3-aprovado/identidade-e-familia/FamiliaAdaptativa/README.md) | `nenhum`, `guilherme`, `marina`, `pedro`, `ana`, `lia`, `renomear` | compact, medium, expanded, large | [FamiliaAdaptativa.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/FamiliaAdaptativa/FamiliaAdaptativa.dc.html) | 3-aprovado |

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

- FamiliaAdaptativa: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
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

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- FamiliaAdaptativa: `.ad-root`: width 100% · height 100vh
- FamiliaAdaptativa: `.ad-shell`: height 100vh
- FamiliaAdaptativa: `.ad-root .proto-dock--floating`: width min(360px, calc(100% - 32px))
- FamiliaAdaptativa: `.ad-main`: min-width 0 · min-height 0
- FamiliaAdaptativa: `.ad-panes`: min-height 0 · padding 8px 16px 24px
- FamiliaAdaptativa: `.ad-detail`: gap 16px · max-width 1040px
- FamiliaAdaptativa: `.ad-panes` (min-width: 600px): padding-inline 24px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `familia-admin` | Familia `admin` | compact | em expanded segue FamiliaAdaptativa, large segue FamiliaAdaptativa |
| `membro-adulto` | PerfilAdulto `adminVeMembro` | compact | em expanded segue FamiliaAdaptativa, large segue FamiliaAdaptativa |

**Fluxos:** [02-adicionar-membro-e-convidar](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/02-adicionar-membro-e-convidar/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-002** (2026-12-11): Família e perfis de membro em `expanded` e `large` (tablet e web) seguem o **FamiliaAdaptativa** (lista à esquerda, perfil à direita, gaveta da navegação no `large`), e a auditoria compara esses tamanhos com ele. As telas avulsas (PerfilAdulto, MembroPendente, Dependente) valem para `compact` e `medium`
- **DEC-006** (2026-12-11): (a) A captura da folha nativa de compartilhar é só evidência (`so_evidencia`), sem nota; (b) na lista-detalhe, o app segue o FamiliaAdaptativa e usa "Sem conta", que é o texto do catálogo; (c) as margens de 36/32 pt das telas de entrada contam a partir da borda da tela, sem somar a área segura; (d) o PerfilAdulto ga… _(vigente; (c) substituída por DEC-014)_
- **DEC-007** (2026-12-11): Renomear a família também no tablet: um lápis na TopBar do FamiliaAdaptativa abre o diálogo "Nome da família" (reaprovação pendente). iOS e Android seguem corrigindo até 95%
- **DEC-012** (2026-12-11): Entre adultos da família, as informações (inclusive medidas) são sempre visíveis e editáveis: o texto de privacidade do FamiliaAdaptativa segue o PerfilAdulto e o catálogo
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-015** (2026-12-11): Nos protótipos: a seta de "Personalizar navegação" fica na mesma linha (PerfilAdulto e FamiliaAdaptativa), o PerfilAdulto ganha o estado `confirmarSairContaUltimoAdmin` e os e-mails de exemplo usam `example.test`, como no seed dos apps
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-170** (2026-12-13): Fechamento visual do módulo 01 depois da rodada r14 (protótipos Familia e FamiliaAdaptativa). (1) **Causa corrigida no código, não exceção:** a faixa de 4 dp do indicador discreto de atualização (DadosEConexao) ocupava espaço acima de toda tela de dados no Android e no iOS e empurrava o conteúdo 4 dp para baixo; ago…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-295** (2026-12-14): **Família carregando: o protótipo muda, não o app.** As capturas `familia-carregando` (RF-IDF-SOBRE-001 C04) ficaram entre 92% e 94% porque o protótipo `Familia · carregando` desenha a barra de progresso no fluxo, abaixo da TopBar, e os apps usam a faixa de 4 dp sobreposta ao conteúdo (DEC-170). O protótipo é alinha… _(vigente; protótipo a reaprovar na rodada)_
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

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-FAMILIA-010` | Na tela Família, o próprio usuário aparece primeiro, marcado "(você)". Administradores veem todos os membros (ativos, pendentes, dependentes) e o botão "Adicionar". Membros sem papel de administrador veem ativos e dependentes, o botão "Adicionar dependente" e os perfis dos dependentes, sem ações de gestão sobre adultos (revisto em 2026-12-13, DIV-015). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-DESEMP-001](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-CQRS-CONS-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Lista vista por um administrador | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfFamilia002Test.kt` |
| C02 Lista vista por um membro sem papel de administrador | cobre | E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfFamilia002Test.kt` |
| C03 Abrir um membro | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfFamilia002Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-FAMILIA-002] <título do cenário>`, para `grep -r RF-IDF-FAMILIA-002 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-FAMILIA-002.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/gestao-de-familia/RF-IDF-FAMILIA-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-FAMILIA-002 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-FAMILIA-002` | `dbcd7165af8f4e18` |
| Cenário | `Abrir um membro` | `605043a7c40148b5` |
| Cenário | `Lista vista por um administrador` | `b382db48e88d0ef1` |
| Cenário | `Lista vista por um membro sem papel de administrador` | `a78092a8e8231b94` |
| RN | `RN-IDF-FAMILIA-010` | `7b97a7ee482d8d00` |
| Contrato | `codigo/contratos/family/queries/GetFamily.v1.json` | `c078b11a577883e9` |
| Contrato | `codigo/contratos/family/queries/ListFamilyMembers.v1.json` | `e84e018c307ba105` |
| Contrato | `codigo/contratos/family/queries/ListPendingInvites.v1.json` | `013acaf2c66fa9e1` |
| Tela | `identidade-e-familia/Familia` | `c992c05b7a94ade2` |
| Tela | `identidade-e-familia/FamiliaAdaptativa` | `0ebde563f3e3291b` |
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
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `4c52b2b7b395e6e6` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
| 2026-12-09 | status a fazer → implementada |  |
| 2026-12-09 | status implementada → implementada |  |
| 2026-12-10 | base alterada; status implementada → a atualizar | Componente `Field` (d0756c9f→d52ff7b1); Tela `identidade-e-familia/Familia` (10c217d2→15eae810); Tela `identidade-e-familia/FamiliaAdaptativa` (0606af76→95474cac) |
| 2026-12-10 | status a atualizar → implementada |  |
| 2026-12-11 | base alterada; status implementada → a atualizar | Tela `identidade-e-familia/FamiliaAdaptativa` (95474cac→bfade68c) |
| 2026-12-11 | status a atualizar → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Cenário `Lista vista por um membro sem papel de administrador` (2795ed96→a78092a8); Componente `NavigationRail` (1ef68b25→4feab192); Componente `Sheet` (893ee580→d93df143); Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` (85039378→4c52b2b7); RN `RN-IDF-FAMILIA-010` (603965ed→7b97a7ee); Tela `identidade-e-familia/Familia` (15eae810→1c3c3b7d) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/family/queries/ListPendingInvites.v1.json` (89ce610b→f70e0f03) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Tela `identidade-e-familia/Familia` (1c3c3b7d→461fe61e); Tela `identidade-e-familia/FamiliaAdaptativa` (bfade68c→f29d7d81) |
| 2026-12-13 | base alterada | Tela `identidade-e-familia/Familia` (461fe61e→c992c05b) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-16 | base alterada; status implementada → a atualizar | Componente `ActionDock` (8b6041c4→d67f7589); Componente `Sheet` (d93df143→3bc0c698) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-17 | base alterada | Componente `Card` (b0220584→45548f54); Contrato `codigo/contratos/family/queries/ListPendingInvites.v1.json` (f70e0f03→6aa6900c); Tela `identidade-e-familia/FamiliaAdaptativa` (f29d7d81→0ebde563) |
| 2026-12-19 | base alterada | Contrato `codigo/contratos/family/queries/GetFamily.v1.json` (0cb02caa→c078b11a); Contrato `codigo/contratos/family/queries/ListFamilyMembers.v1.json` (0f942220→e84e018c); Contrato `codigo/contratos/family/queries/ListPendingInvites.v1.json` (6aa6900c→013acaf2) |
| 2026-12-23 | base alterada | Componente `Snackbar` (40edabe7→4043294f) |
