---
id: ESP-RF-IDF-AUTH-005-app-android
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-AUTH-005
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: bf7f062046c8dd95
atualizado: 2026-12-19
---

# RF-IDF-AUTH-005 · app-android — Destino após o login

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-AUTH-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-005--destino-após-o-login-decidido-em-2026-12-07-pq-022) · capacidade `autenticacao-google` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como usuário que acabou de entrar, quero ir direto para o lugar certo, para não me perder logo no início.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | CriarFamilia, Login, LoginComSenha |
| Componentes do design system em `3-aprovado` | ✅ | 7 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-entrada |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:account` em `codigo/apps/app-android/feature/account/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/account/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetMyContext` | consulta (`GET`); respeita a consistência eventual | [GetMyContext.v1.json](../../../../codigo/contratos/family/queries/GetMyContext.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [CriarFamilia](../../../../05-design/telas/3-aprovado/identidade-e-familia/CriarFamilia/README.md) | `padrao`, `vazio`, `criando`, `erro`, `removido`, `sairConta` | compact, medium, expanded, large | [CriarFamilia.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/CriarFamilia/CriarFamilia.dc.html) | 3-aprovado |
| [Login](../../../../05-design/telas/3-aprovado/identidade-e-familia/Login/README.md) | `primeiro`, `comFamilia`, `carregando`, `erro`, `sessao`, `bloqueada`, `devRestrito` | compact, medium, expanded, large | [Login.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/Login/Login.dc.html) | 3-aprovado |
| [LoginComSenha](../../../../05-design/telas/3-aprovado/identidade-e-familia/LoginComSenha/README.md) | `padrao`, `preenchido`, `senhaVisivel`, `vazio`, `entrando`, `incorretos`, `bloqueio`, `naoConfirmada`, `senhaCriada`, `erroRede`, `devRestrito`, `convite` | compact, medium, expanded, large | [LoginComSenha.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/LoginComSenha/LoginComSenha.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| CriarFamilia | compact | sem navegação | 1 | — | — | o próprio |
| CriarFamilia | medium | sem navegação | 1 | — | — | o próprio |
| CriarFamilia | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| CriarFamilia | large | sem navegação | 2 (lado a lado) | — | — | o próprio |
| Login | compact | sem navegação | 1 | — | — | o próprio |
| Login | medium | sem navegação | 1 | — | — | o próprio |
| Login | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| Login | large | sem navegação | 2 (lado a lado) | — | — | o próprio |
| LoginComSenha | compact | sem navegação | 1 | — | — | o próprio |
| LoginComSenha | medium | sem navegação | 1 | — | — | o próprio |
| LoginComSenha | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| LoginComSenha | large | sem navegação | 2 (lado a lado) | — | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| CriarFamilia | `mfp-avatar` | `sm`, `tone-1` | `MfpAvatar` | ✓ |
| CriarFamilia | `mfp-banner` | `danger`, `info`, `warning` | `MfpBanner` | ✓ |
| CriarFamilia | `mfp-button` | `block`, `lg`, `primary`, `text` | `MfpButton` | ✓ |
| CriarFamilia | `mfp-dialog` | — | `MfpDialog` | ✓ |
| CriarFamilia | `mfp-field` | — | `MfpField` | ✓ |
| CriarFamilia | `mfp-icon-button` | — | `MfpIconButton` | ✓ |
| CriarFamilia | `mfp-spinner` | — | `MfpSpinner` | ✓ |
| Login | `mfp-banner` | `danger`, `info`, `warning` | `MfpBanner` | ✓ |
| Login | `mfp-button` | `block`, `google`, `lg` | `MfpButton` | ✓ |
| Login | `mfp-link` | — | `MfpLink` | falta |
| Login | `mfp-spinner` | — | `MfpSpinner` | ✓ |
| LoginComSenha | `mfp-banner` | `danger`, `info`, `success`, `warning` | `MfpBanner` | ✓ |
| LoginComSenha | `mfp-button` | `block`, `google`, `lg`, `outline` | `MfpButton` | ✓ |
| LoginComSenha | `mfp-field` | `error` | `MfpField` | ✓ |
| LoginComSenha | `mfp-icon-button` | — | `MfpIconButton` | ✓ |
| LoginComSenha | `mfp-link` | — | `MfpLink` | falta |
| LoginComSenha | `mfp-spinner` | — | `MfpSpinner` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- Login: `.login-lockup`: gap 12px
- Login: `.login-hint`: margin 0
- Login: `.login-lockup` (min-width: 840px): gap 16px
- Login: `.login-lockup .proto-wordmark` (min-width: 840px): font-size 56px
- LoginComSenha: `.login-lockup`: gap 12px
- LoginComSenha: `.login-hint`: margin 0
- LoginComSenha: `.login-or`: margin 0 · gap 12px
- LoginComSenha: `.login-or::before, .login-or::after`: height 1px
- LoginComSenha: `.login-lockup` (min-width: 840px): gap 16px
- LoginComSenha: `.login-lockup .proto-wordmark` (min-width: 840px): font-size 56px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `login` | Login `primeiro` | compact | — |
| `criar-familia` | CriarFamilia `padrao` | compact | — |

**Fluxos:** [01-entrada](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/01-entrada/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-229** (2026-12-13): O formulário de e-mail e senha é recurso de teste da build de dev: usa componentes aprovados e textos do catálogo (`intro.test*`), mas **não tem estado no protótipo** da tela `Login` e não entra na comparação de aderência _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-351** (2026-12-14): **Telas do login por e-mail e senha aprovadas (r26 do 01).** Telas 15 LoginComSenha (tela 1 com o toggle ligado), 16 CriarConta (com aceite dos termos), 17 CodigoEmail, 18 EsqueciSenha e 19 TrocarSenha, e os estados `proprioComSenha` (PerfilAdulto) e `validoComSenha` (AceitarConvite). Depois do código, o app entra c…
- **DEC-355** (2026-12-14): **Login por senha do web-app passa pelo token handler (cr01 IDF-012).** O web-app manda e-mail e senha para `POST /api/auth/v1/password`, que chama o Cognito `InitiateAuth` (USER_PASSWORD_AUTH) com o client do web e guarda o refresh token no mesmo cookie HttpOnly do login Google, em todos os ambientes. O navegador n…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-AUTH-004` | O login não cria família. Família só é criada por ação explícita do usuário (`RF-IDF-FAMILIA-001`) ou o usuário entra em uma pelo aceite de convite. |
| `RN-IDF-AUTH-005` | Toda tela do app, exceto a introdução, a tela de aceite de convite e as páginas legais, exige sessão válida. Usuário com sessão e sem família só acessa a tela "Criar sua família" e o próprio perfil. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-DESEMP-001](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Usuário que já participa de uma família | cobre | Unitário, E2E | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth005Test.kt` |
| C02 Login iniciado pelo aceite de convite | cobre | Mockado | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth005Test.kt` |
| C03 Usuário sem família e sem convite | cobre | Unitário, Screenshot, E2E | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth005Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-AUTH-005] <título do cenário>`, para `grep -r RF-IDF-AUTH-005 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-AUTH-005.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/autenticacao-google/RF-IDF-AUTH-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-AUTH-005 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-AUTH-005` | `7dcfe50ea49e63a3` |
| Cenário | `Login iniciado pelo aceite de convite` | `e78ab71d51e160a2` |
| Cenário | `Usuário que já participa de uma família` | `7ccf244bb30d2455` |
| Cenário | `Usuário sem família e sem convite` | `ad657db514481f59` |
| RN | `RN-IDF-AUTH-004` | `08cea709e135a000` |
| RN | `RN-IDF-AUTH-005` | `fcdacab553983b0f` |
| Contrato | `codigo/contratos/family/queries/GetMyContext.v1.json` | `c674cea51bdbff49` |
| Tela | `identidade-e-familia/CriarFamilia` | `1cebb4dac0faaf0d` |
| Tela | `identidade-e-familia/Login` | `5671854831596d38` |
| Tela | `identidade-e-familia/LoginComSenha` | `e28487b56b3a69eb` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Fluxo | `identidade-e-familia/01-entrada` | `478aeb6db7a07c68` |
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
| 2026-12-10 | base alterada; status em implementação → a atualizar | Componente `Field` (d0756c9f→d52ff7b1); Tela `identidade-e-familia/CriarFamilia` (ac2b175f→1cebb4da); Tela `identidade-e-familia/Login` (72aeb84c→56718548) |
| 2026-12-10 | status a atualizar → em implementação |  |
| 2026-12-11 | status em implementação → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Componente `Sheet` (893ee580→d93df143) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (d9f9324f→22df786f) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-14 | base alterada; status implementada → a atualizar | Tela `identidade-e-familia/LoginComSenha` (novo) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (22df786f→90ef4685) |
| 2026-12-16 | base alterada | Componente `Sheet` (d93df143→3bc0c698) |
| 2026-12-18 | base alterada | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (90ef4685→743ad7f7) |
| 2026-12-19 | base alterada | Contrato `codigo/contratos/family/queries/GetMyContext.v1.json` (743ad7f7→c674cea5) |
