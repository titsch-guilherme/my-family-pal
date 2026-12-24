---
id: ESP-RF-IDF-CONVITE-004-app-android
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-CONVITE-004
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: 9fd14b3dc8cf3526
atualizado: 2026-12-16
---

# RF-IDF-CONVITE-004 · app-android — Abertura do link (app instalado ou não)

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-CONVITE-004](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-004--abertura-do-link-decidido-em-2026-12-07-pq-021) · capacidade `convites` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como convidado, quero que o link abra o app se eu já o tiver, ou me leve a instalá-lo ou a usar a versão web, para chegar ao convite sem me perder.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | AceitarConvite, ConviteWeb |
| Componentes do design system em `3-aprovado` | ✅ | 6 componentes |
| Fluxos em `3-aprovado` | ✅ | 02-adicionar-membro-e-convidar, 03-aceitar-convite |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-02 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:family` em `codigo/apps/app-android/feature/family/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/family/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetInvitePreview` | consulta (`GET`); respeita a consistência eventual | [GetInvitePreview.v1.json](../../../../codigo/contratos/family/queries/GetInvitePreview.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [AceitarConvite](../../../../05-design/telas/3-aprovado/identidade-e-familia/AceitarConvite/README.md) | `carregando`, `valido`, `validoComSenha`, `validoConectado`, `indisponivel`, `jaMembro`, `outraFamilia`, `trocarConfirmar`, `trocarUnicoAdulto`, `saidaBloqueada`, `vinculo`, `vinculoContaEmFamilia`, `erroRede` | compact, medium, expanded, large | [AceitarConvite.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/AceitarConvite/AceitarConvite.dc.html) | 3-aprovado |
| [ConviteWeb](../../../../05-design/telas/3-aprovado/identidade-e-familia/ConviteWeb/README.md) | `android`, `ios`, `indisponivel` | compact, medium, expanded, large | [ConviteWeb.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/ConviteWeb/ConviteWeb.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| AceitarConvite | compact | sem navegação | 1 | — | — | o próprio |
| AceitarConvite | medium | sem navegação | 1 | — | — | o próprio |
| AceitarConvite | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| AceitarConvite | large | sem navegação | 2 (lado a lado) | — | — | o próprio |
| ConviteWeb | compact | sem navegação | 1 | — | — | o próprio |
| ConviteWeb | medium | sem navegação | 1 | — | — | o próprio |
| ConviteWeb | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| ConviteWeb | large | sem navegação | 2 (lado a lado) | — | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| AceitarConvite | `mfp-avatar` | `placeholder`, `tone-1`, `tone-4`, `xl` | `MfpAvatar` | ✓ |
| AceitarConvite | `mfp-avatar-stack` | — | `MfpAvatarStack` | ✓ |
| AceitarConvite | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| AceitarConvite | `mfp-button` | `block`, `danger`, `google`, `lg`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| AceitarConvite | `mfp-dialog` | — | `MfpDialog` | ✓ |
| AceitarConvite | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| AceitarConvite | `mfp-link` | — | `MfpLink` | falta |
| AceitarConvite | `mfp-progress` | `indeterminate` | `MfpProgressBar` | ✓ |
| ConviteWeb | `mfp-avatar` | `placeholder`, `tone-1`, `xl` | `MfpAvatar` | ✓ |
| ConviteWeb | `mfp-avatar-stack` | — | `MfpAvatarStack` | ✓ |
| ConviteWeb | `mfp-banner` | `info` | `MfpBanner` | ✓ |
| ConviteWeb | `mfp-button` | `block`, `lg`, `outline` | `MfpButton` | ✓ |
| ConviteWeb | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| ConviteWeb | `mfp-link` | — | `MfpLink` | falta |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- AceitarConvite: `.accept-hero`: gap 20px
- AceitarConvite: `.accept-hero .mfp-avatar--xl`: font-size 28px
- AceitarConvite: `.accept-loading .mfp-progress`: border-radius 0 · height 4px
- ConviteWeb: `.web-page`: min-height 0 · padding 28px 24px 28px · gap 24px
- ConviteWeb: `.web-hero`: gap 16px
- ConviteWeb: `.web-hero .mfp-avatar--xl`: font-size 28px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `aceitar-convite` | AceitarConvite `valido` | compact | — |

**Fluxos:** [02-adicionar-membro-e-convidar](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/02-adicionar-membro-e-convidar/README.md), [03-aceitar-convite](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/03-aceitar-convite/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-019** (2026-12-12): No celular, a ConviteWeb é a própria página do convite na landing, aberta no navegador. A captura web com user agent de Android (selo do Google Play) ou de iPhone (selo da App Store) vale como prova da tela no Android e no iOS; não se captura a página dentro do emulador ou do simulador. Aprovado por Guilherme em 202…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-351** (2026-12-14): **Telas do login por e-mail e senha aprovadas (r26 do 01).** Telas 15 LoginComSenha (tela 1 com o toggle ligado), 16 CriarConta (com aceite dos termos), 17 CodigoEmail, 18 EsqueciSenha e 19 TrocarSenha, e os estados `proprioComSenha` (PerfilAdulto) e `validoComSenha` (AceitarConvite). Depois do código, o app entra c…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-1041** (2026-12-23): **O aviso de cookies fica no canto direito também nas páginas com a ação principal à direita.** Aceito: a partir de 840 px, na 404, em `/delete-account/`, na lista de espera com link vencido e, em janelas baixas, no convite, o aviso cobre a ação principal até a pessoa responder a ele. Não é defeito nem segura PR. A…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-CONVITE-006` | O link tem o formato `https://my-family-pal.com/invite/{token}` em produção (`https://dev.my-family-pal.com/invite/{token}` em dev). O token é opaco, aleatório, não adivinhável e não contém dados pessoais nem da família. Requisitos de entropia e de limite de tentativas: `02-requisitos-nao-funcionais/01-sistema/seguranca`. |
| `RN-IDF-CONVITE-018` | Abertura do link: com o app instalado (Android e iOS), o link abre o app na tela de aceite. Sem app, abre uma página web com o resumo do convite, o botão da loja e "Continuar no navegador" (web-app). Recuperar o convite depois da instalação é desejável quando a plataforma permitir. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-ANDROID-COMPAT-002](../../../../02-requisitos-nao-funcionais/02-por-componente/app-android/README.md), [RNF-IOS-COMPAT-002](../../../../02-requisitos-nao-funcionais/02-por-componente/app-ios/README.md), [RNF-LANDING-COMPAT-001](../../../../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md), [RNF-SEG-014](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0003](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0003-dominio-e-roteamento-por-path.md) (aprovado), [ADR-0023](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0023-convites-por-link-universal-e-deferred-deep-link.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 App instalado | cobre | Mockado, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfConvite004Test.kt` |
| C02 App não instalado em celular | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfConvite004Test.kt` |
| C03 Convite preservado após instalar (decidido em 2026-12-07, PQ-021) | cobre | Mockado | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfConvite004Test.kt` |
| C04 O link funciona em qualquer ambiente | cobre | Unitário, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfConvite004Test.kt` |
| C05 App de outro ambiente instalado | cobre | Unitário | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfConvite004Test.kt` |
| C06 Continuar no navegador ou link aberto no computador | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfConvite004Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-CONVITE-004] <título do cenário>`, para `grep -r RF-IDF-CONVITE-004 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-CONVITE-004.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-CONVITE-004 --componentes id-fam,and,ios,land`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-CONVITE-004` | `0c9959a223ba99e3` |
| Cenário | `App de outro ambiente instalado` | `5f659ad766dd9694` |
| Cenário | `App instalado` | `f6f72fbdcfb514a2` |
| Cenário | `App não instalado em celular` | `14681ca03d98f242` |
| Cenário | `Continuar no navegador ou link aberto no computador` | `57a17c8ebb1f94cb` |
| Cenário | `Convite preservado após instalar (decidido em 2026-12-07, PQ-021)` | `03e9ad4dc22c5223` |
| Cenário | `O link funciona em qualquer ambiente` | `7e01ce8e9bd549e7` |
| RN | `RN-IDF-CONVITE-006` | `731fdeb4cbf85be1` |
| RN | `RN-IDF-CONVITE-018` | `4e2b9fc8e8eabb51` |
| Contrato | `codigo/contratos/family/queries/GetInvitePreview.v1.json` | `80234b6d0ef06489` |
| Tela | `identidade-e-familia/AceitarConvite` | `8e8304c384f8a8a0` |
| Tela | `identidade-e-familia/ConviteWeb` | `7fa3b59ca508a76b` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `4c52b2b7b395e6e6` |
| Fluxo | `identidade-e-familia/03-aceitar-convite` | `d0a130564255ab73` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
| 2026-12-09 | status a fazer → em implementação |  |
| 2026-12-09 | status em implementação → em implementação |  |
| 2026-12-10 | base alterada; status em implementação → a atualizar | Tela `identidade-e-familia/AceitarConvite` (7ac20c14→d67a1e89); Tela `identidade-e-familia/ConviteWeb` (63aff9d3→e3096ba4) |
| 2026-12-10 | status a atualizar → em implementação |  |
| 2026-12-11 | status em implementação → implementada |  |
| 2026-12-11 | base alterada; status implementada → a atualizar | Tela `identidade-e-familia/ConviteWeb` (e3096ba4→7fa3b59c) |
| 2026-12-11 | status a atualizar → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Componente `Sheet` (893ee580→d93df143); Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` (85039378→4c52b2b7) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-14 | base alterada; status implementada → a atualizar | Tela `identidade-e-familia/AceitarConvite` (d67a1e89→8e8304c3) |
| 2026-12-16 | base alterada | Componente `Sheet` (d93df143→3bc0c698) |
