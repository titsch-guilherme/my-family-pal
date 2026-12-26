---
id: ESP-RF-IDF-SENHA-009-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-SENHA-009
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: b9020da688eec801
atualizado: 2026-12-26
---

# RF-IDF-SENHA-009 · app-android — Toggle no servidor e na interface, em dev e prod

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SENHA-009](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-009--toggle-no-servidor-e-na-interface-em-dev-e-prod) · capacidade `autenticacao-email-senha` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como responsável pelo produto, quero ligar e desligar o login por e-mail e senha sem publicar versão nova, em cada ambiente, para liberar o recurso quando ele estiver pronto e poder recuar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r24 (2026-12-14) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | CriarConta, Login, LoginComSenha |
| Componentes do design system em `3-aprovado` | ✅ | 5 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-entrada |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-24 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:autenticacao-email-senha` em `codigo/apps/app-android/feature/autenticacao-email-senha/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/autenticacao-email-senha/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetFeatureFlags` | consulta (`GET`); respeita a consistência eventual | [GetFeatureFlags.v1.json](../../../../codigo/contratos/family/queries/GetFeatureFlags.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [CriarConta](../../../../05-design/telas/3-aprovado/identidade-e-familia/CriarConta/README.md) | `preenchido`, `vazio`, `semAceite`, `digitando`, `criando`, `emailInvalido`, `senhaCurta`, `senhaIgualEmail`, `senhaComum`, `limite`, `erroRede`, `devRestrito` | compact, medium, expanded, large | [CriarConta.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/CriarConta/CriarConta.dc.html) | 3-aprovado |
| [Login](../../../../05-design/telas/3-aprovado/identidade-e-familia/Login/README.md) | `primeiro`, `comFamilia`, `carregando`, `erro`, `sessao`, `devRestrito` | compact, medium, expanded, large | [Login.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/Login/Login.dc.html) | 3-aprovado |
| [LoginComSenha](../../../../05-design/telas/3-aprovado/identidade-e-familia/LoginComSenha/README.md) | `padrao`, `preenchido`, `senhaVisivel`, `entrando`, `incorretos`, `bloqueio`, `naoConfirmada`, `senhaCriada`, `erroRede`, `devRestrito`, `convite` | compact, medium, expanded, large | [LoginComSenha.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/LoginComSenha/LoginComSenha.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| CriarConta | compact | sem navegação | 1 | — | — | o próprio |
| CriarConta | medium | sem navegação | 1 | — | — | o próprio |
| CriarConta | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| CriarConta | large | sem navegação | 2 (lado a lado) | — | — | o próprio |
| Login | compact | sem navegação | 1 | — | — | o próprio |
| Login | medium | sem navegação | 1 | — | — | o próprio |
| Login | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| Login | large | sem navegação | 2 (lado a lado) | — | — | o próprio |
| LoginComSenha | compact | sem navegação | 1 | — | — | o próprio |
| LoginComSenha | medium | sem navegação | 1 | — | — | o próprio |
| LoginComSenha | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| LoginComSenha | large | sem navegação | 2 (lado a lado) | — | — | o próprio |

- CriarConta: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).
- LoginComSenha: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| CriarConta | `mfp-banner` | `danger`, `warning` | `MfpBanner` | ✓ |
| CriarConta | `mfp-button` | `block`, `lg`, `primary` | `MfpButton` | ✓ |
| CriarConta | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| CriarConta | `mfp-field` | `error` | `MfpField` | ✓ |
| CriarConta | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| CriarConta | `mfp-link` | — | `MfpLink` | falta |
| CriarConta | `mfp-spinner` | — | `MfpSpinner` | ✓ |
| Login | `mfp-banner` | `danger`, `info`, `warning` | `MfpBanner` | ✓ |
| Login | `mfp-button` | `block`, `google`, `lg` | `MfpButton` | ✓ |
| Login | `mfp-link` | — | `MfpLink` | falta |
| Login | `mfp-spinner` | — | `MfpSpinner` | ✓ |
| LoginComSenha | `mfp-banner` | `danger`, `info`, `success`, `warning` | `MfpBanner` | ✓ |
| LoginComSenha | `mfp-button` | `block`, `google`, `lg`, `outline` | `MfpButton` | ✓ |
| LoginComSenha | `mfp-field` | — | `MfpField` | ✓ |
| LoginComSenha | `mfp-icon-button` | — | `MfpIconButton` | ✓ |
| LoginComSenha | `mfp-link` | — | `MfpLink` | falta |
| LoginComSenha | `mfp-spinner` | — | `MfpSpinner` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- CriarConta: `.pw-head`: gap 16px
- CriarConta: `.pw-center`: margin 0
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
| `login-senha` | LoginComSenha `padrao` | compact | — |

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
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1660** (2026-12-24): **O web da tela "Sua conta está bloqueada" (`RF-IDF-AUTH-012`) começa com o módulo 01 em "não pronto".** `auditoria_dev.py pronto 01` ainda acusa 27 bloqueios, nenhum deste RF nem da tela `ContaBloqueada`. A exceção à regra 20 vale só para o `RF-IDF-AUTH-012`. Bloqueios antigos e dono de cada um: (1) `ART-DADOS-EXEM…
- **DEC-1662** (2026-12-25): **Nove RFs do módulo 01 não pedem captura em uma segunda tela, e o estado `comFamilia` do Login desenha o mesmo que `primeiro` (a revisar pelo Guilherme).** Cada um desses RFs (senha 001 a 006 e 009, teste 002 e membro 011) já tem captura na tela principal dele; na outra, a tabela de casos de teste aprovada pede só… _(vigente até a revisão)_
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-SENHA-011` | O login por e-mail e senha aparece só quando as **duas** condições valem: (a) o toggle de servidor `auth.password-sign-in.enabled` (AWS AppConfig) está ligado no ambiente; (b) o toggle de interface está ligado: nos apps, `auth_password_sign_in_ui_enabled` do Firebase Remote Config do projeto do ambiente; no web, o próprio `auth.password-sign-in.enabled`, recebido por `QRY-GetFeatureFlags`. Falha na leitura vale como desligado. Com (a) desligado, o servidor recusa cadastro, login por senha, pedido de código e renovação de sessão de conta que só tem senha; o login com Google não muda. **Dev e prod usam a mesma regra e a mesma build**; o que muda é o valor dos toggles em cada ambiente. |
| `RN-IDF-SENHA-015` | **Prod começa desligado.** Ligar os toggles de prod é decisão do responsável, depois de: telas aprovadas e implementadas nas três plataformas, envio de e-mail de prod fora do sandbox do SES e E2E verde em dev. Desligar o toggle de servidor em prod quando já existem contas de senha deixa essas contas sem entrar (as ligadas ao Google entram pelo Google): só com decisão do responsável e aviso às pessoas afetadas (runbook do `servico-identidade-familia`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-SEG-019](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0013](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) (aprovado), [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Toggle desligado | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha009Test.kt` |
| C02 Servidor recusa com o toggle desligado | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha009Test.kt` |
| C03 Mesma build em dev e prod | cobre | Unitário | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha009Test.kt` |
| C04 Prod começa desligado | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha009Test.kt` |
| C05 Conta Google não é afetada | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha009Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SENHA-009] <título do cenário>`, para `grep -r RF-IDF-SENHA-009 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-SENHA-009.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/autenticacao-email-senha/RF-IDF-SENHA-009.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SENHA-009 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-SENHA-009` | `50f21ca794360876` |
| Cenário | `Conta Google não é afetada` | `a4403babc6f5174f` |
| Cenário | `Mesma build em dev e prod` | `8ec67292a2672066` |
| Cenário | `Prod começa desligado` | `2b7bec836635e504` |
| Cenário | `Servidor recusa com o toggle desligado` | `9f01dfed84fd2d48` |
| Cenário | `Toggle desligado` | `6d5646afb312b3f5` |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` |
| RN | `RN-IDF-SENHA-015` | `3783cdd54b2896dc` |
| Contrato | `codigo/contratos/family/queries/GetFeatureFlags.v1.json` | `73b9b541db5b7576` |
| Tela | `identidade-e-familia/CriarConta` | `2a395cd168e3219f` |
| Tela | `identidade-e-familia/Login` | `fd5a2eef860b04b9` |
| Tela | `identidade-e-familia/LoginComSenha` | `6cfbfc6483c9ad4b` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Fluxo | `identidade-e-familia/01-entrada` | `4ce184758e7f2cd7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-14 | base alterada | Componente `Banner` (novo); Componente `Button` (novo); Componente `Checkbox` (novo); Componente `Field` (novo); Componente `IconButton` (novo); Tela `identidade-e-familia/CriarConta` (novo); Tela `identidade-e-familia/LoginComSenha` (novo) |
| 2026-12-26 | base alterada | Fluxo `identidade-e-familia/01-entrada` (novo); Tela `identidade-e-familia/CriarConta` (74513175→2a395cd1); Tela `identidade-e-familia/Login` (novo); Tela `identidade-e-familia/LoginComSenha` (e28487b5→6cfbfc64) |
