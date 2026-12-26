---
id: ESP-RF-IDF-SENHA-004-app-ios
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-SENHA-004
componente: app-ios
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-ios]
base: 18b1b7286d19966a
atualizado: 2026-12-26
---

# RF-IDF-SENHA-004 · app-ios — Esqueci minha senha

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SENHA-004](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-004--esqueci-minha-senha) · capacidade `autenticacao-email-senha` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como pessoa que esqueceu a senha, quero definir uma nova senha com um código enviado ao meu e-mail, para voltar a entrar sem pedir ajuda.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r24 (2026-12-14) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | CodigoEmail, EsqueciSenha, Login, LoginComSenha |
| Componentes do design system em `3-aprovado` | ✅ | 4 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-22, IDF-P-23 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeatureAutenticacao-email-senha` em `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `Sources/MFPFeatureAutenticacao-email-senha/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-ConfirmPasswordReset` | envia (`POST`, com `Idempotency-Key` por tentativa) | [ConfirmPasswordReset.v1.json](../../../../codigo/contratos/family/commands/ConfirmPasswordReset.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `MFPContracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [CodigoEmail](../../../../05-design/telas/3-aprovado/identidade-e-familia/CodigoEmail/README.md) | `padrao`, `preenchido`, `confirmando`, `senhaNaoConfere`, `codigoErrado`, `codigoVencido`, `reenviado`, `limite`, `novaSenha`, `novaSenhaComum`, `salvandoSenha` | compact, medium, expanded, large | [CodigoEmail.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/CodigoEmail/CodigoEmail.dc.html) | 3-aprovado |
| [EsqueciSenha](../../../../05-design/telas/3-aprovado/identidade-e-familia/EsqueciSenha/README.md) | `preenchido`, `enviando`, `emailInvalido`, `limite`, `erroRede`, `aposConfirmar` | compact, medium, expanded, large | [EsqueciSenha.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/EsqueciSenha/EsqueciSenha.dc.html) | 3-aprovado |
| [Login](../../../../05-design/telas/3-aprovado/identidade-e-familia/Login/README.md) | `primeiro`, `comFamilia`, `carregando`, `erro`, `sessao`, `devRestrito` | compact, medium, expanded, large | [Login.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/Login/Login.dc.html) | 3-aprovado |
| [LoginComSenha](../../../../05-design/telas/3-aprovado/identidade-e-familia/LoginComSenha/README.md) | `padrao`, `preenchido`, `senhaVisivel`, `entrando`, `incorretos`, `bloqueio`, `naoConfirmada`, `senhaCriada`, `erroRede`, `devRestrito`, `convite` | compact, medium, expanded, large | [LoginComSenha.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/LoginComSenha/LoginComSenha.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| CodigoEmail | compact | sem navegação | 1 | — | — | o próprio |
| CodigoEmail | medium | sem navegação | 1 | — | — | o próprio |
| CodigoEmail | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| CodigoEmail | large | sem navegação | 2 (lado a lado) | — | — | o próprio |
| EsqueciSenha | compact | sem navegação | 1 | — | — | o próprio |
| EsqueciSenha | medium | sem navegação | 1 | — | — | o próprio |
| EsqueciSenha | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| EsqueciSenha | large | sem navegação | 2 (lado a lado) | — | — | o próprio |
| Login | compact | sem navegação | 1 | — | — | o próprio |
| Login | medium | sem navegação | 1 | — | — | o próprio |
| Login | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| Login | large | sem navegação | 2 (lado a lado) | — | — | o próprio |
| LoginComSenha | compact | sem navegação | 1 | — | — | o próprio |
| LoginComSenha | medium | sem navegação | 1 | — | — | o próprio |
| LoginComSenha | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| LoginComSenha | large | sem navegação | 2 (lado a lado) | — | — | o próprio |

- CodigoEmail: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).
- LoginComSenha: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Banner | [Banner/app-ios.md](../../../00-design-system/Banner/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| Field | [Field/app-ios.md](../../../00-design-system/Field/app-ios.md) | 3-aprovado |
| IconButton | [IconButton/app-ios.md](../../../00-design-system/IconButton/app-ios.md) | 3-aprovado |

**Mapa da tela para SwiftUI** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; pt = px do protótipo):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| CodigoEmail | `mfp-banner` | `success`, `warning` | `MfpBanner` | ✓ |
| CodigoEmail | `mfp-button` | `block`, `lg`, `primary`, `text` | `MfpButton` | ✓ |
| CodigoEmail | `mfp-field` | `error` | `MfpField` | ✓ |
| CodigoEmail | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| CodigoEmail | `mfp-spinner` | — | `MfpSpinner` | falta |
| EsqueciSenha | `mfp-banner` | `danger`, `info`, `warning` | `MfpBanner` | ✓ |
| EsqueciSenha | `mfp-button` | `block`, `lg`, `primary` | `MfpButton` | ✓ |
| EsqueciSenha | `mfp-field` | `error` | `MfpField` | ✓ |
| EsqueciSenha | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| EsqueciSenha | `mfp-spinner` | — | `MfpSpinner` | falta |
| Login | `mfp-banner` | `danger`, `info`, `warning` | `MfpBanner` | ✓ |
| Login | `mfp-button` | `block`, `google`, `lg` | `MfpButton` | ✓ |
| Login | `mfp-link` | — | `MfpLink` | falta |
| Login | `mfp-spinner` | — | `MfpSpinner` | falta |
| LoginComSenha | `mfp-banner` | `danger`, `info`, `success`, `warning` | `MfpBanner` | ✓ |
| LoginComSenha | `mfp-button` | `block`, `google`, `lg`, `outline` | `MfpButton` | ✓ |
| LoginComSenha | `mfp-field` | — | `MfpField` | ✓ |
| LoginComSenha | `mfp-icon-button` | — | `MfpIconButton` | ✓ |
| LoginComSenha | `mfp-link` | — | `MfpLink` | falta |
| LoginComSenha | `mfp-spinner` | — | `MfpSpinner` | falta |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- CodigoEmail: `.pw-head`: gap 16px
- CodigoEmail: `.pw-center`: margin 0
- EsqueciSenha: `.pw-head`: gap 16px
- EsqueciSenha: `.pw-center`: margin 0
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

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `codigo-email-errado` | CodigoEmail `codigoErrado` | compact | — |
| `nova-senha` | CodigoEmail `novaSenha` | compact | — |
| `esqueci-senha` | EsqueciSenha `preenchido` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-001** (2026-12-11): No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo transparente, não como `alert`)
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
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
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1660** (2026-12-24): **O web da tela "Sua conta está bloqueada" (`RF-IDF-AUTH-012`) começa com o módulo 01 em "não pronto".** `auditoria_dev.py pronto 01` ainda acusa 27 bloqueios, nenhum deste RF nem da tela `ContaBloqueada`. A exceção à regra 20 vale só para o `RF-IDF-AUTH-012`. Bloqueios antigos e dono de cada um: (1) `ART-DADOS-EXEM…
- **DEC-1662** (2026-12-25): **Nove RFs do módulo 01 não pedem captura em uma segunda tela, e o estado `comFamilia` do Login desenha o mesmo que `primeiro` (a revisar pelo Guilherme).** Cada um desses RFs (senha 001 a 006 e 009, teste 002 e membro 011) já tem captura na tela principal dele; na outra, a tabela de casos de teste aprovada pede só… _(vigente até a revisão)_
- **DEC-2047** (2026-12-26): **O PR 812 entra sem o resultado da suíte `app-ios/e2e` e sem a captura iOS `meta-nutricional-dia-a-dia` no portão.** A correção do achado 1 da revisão muda o `UnbalancedSplit` em `MemberSettingsViews.swift`, e por isso o portão passa a contar RF-ALI-MACRO-009 como tocado e a cobrar a capacidade 02/macros-por-membro… _(vigente, a revisar pelo Guilherme)_

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-SENHA-004` | Senha: de **10 a 64 caracteres**, qualquer caractere (espaço e emoji inclusive), **sem regra de composição** (não exige maiúscula, número nem símbolo) e sem troca periódica obrigatória. É recusada se for igual ao e-mail ou à parte antes do "@", ou se estiver na lista de senhas mais comuns mantida no serviço. As mesmas regras valem no app (para avisar cedo) e no servidor (para valer de verdade), no cadastro, em "Esqueci a senha" e em "Trocar senha": o tamanho também é imposto pela política do pool do Cognito; as demais regras, pelo `servico-identidade-familia`, que é o único caminho de cadastro, nova senha e troca de senha (ADR-0071). |
| `RN-IDF-SENHA-006` | Os códigos têm **6 dígitos** e chegam por e-mail, no idioma do app de quem pediu (en-US ou pt-BR). Código de confirmação vale **24 horas**; código de nova senha vale **1 hora**. Pedir um código novo invalida o anterior do mesmo tipo. "Reenviar código" fica indisponível por 60 s depois de cada envio. Os e-mails saem de `no-reply@my-family-pal.com` (prod) e `no-reply@dev.my-family-pal.com` (dev). |
| `RN-IDF-SENHA-007` | Falha de login por senha mostra uma única mensagem ("E-mail ou senha incorretos."), igual para e-mail sem conta, senha errada e conta que entra só com Google. "Esqueci a senha" responde igual exista ou não a conta. |
| `RN-IDF-SENHA-011` | O login por e-mail e senha aparece só quando as **duas** condições valem: (a) o toggle de servidor `auth.password-sign-in.enabled` (AWS AppConfig) está ligado no ambiente; (b) o toggle de interface está ligado: nos apps, `auth_password_sign_in_ui_enabled` do Firebase Remote Config do projeto do ambiente; no web, o próprio `auth.password-sign-in.enabled`, recebido por `QRY-GetFeatureFlags`. Falha na leitura vale como desligado. Com (a) desligado, o servidor recusa cadastro, login por senha, pedido de código e renovação de sessão de conta que só tem senha; o login com Google não muda. **Dev e prod usam a mesma regra e a mesma build**; o que muda é o valor dos toggles em cada ambiente. |
| `RN-IDF-SENHA-013` | Trocar a senha ou concluir "Esqueci a senha" **encerra todas as outras sessões** da conta (outros aparelhos e web-app); a sessão de quem trocou continua ou começa com a nova senha. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-SEG-020](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0013](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) (aprovado), [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Pedir o código | cobre | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/Tests/MFPFeatureAutenticacao-email-senhaTests/RfIdfSenha004Tests.swift` |
| C02 Resposta igual exista ou não a conta | cobre | Mockado | `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/Tests/MFPFeatureAutenticacao-email-senhaTests/RfIdfSenha004Tests.swift` |
| C03 Definir a nova senha | provável N/A | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/Tests/MFPFeatureAutenticacao-email-senhaTests/RfIdfSenha004Tests.swift` |
| C04 Código errado ou vencido | cobre | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/Tests/MFPFeatureAutenticacao-email-senhaTests/RfIdfSenha004Tests.swift` |
| C05 Conta bloqueada por tentativas | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/Tests/MFPFeatureAutenticacao-email-senhaTests/RfIdfSenha004Tests.swift` |
| C06 Conta ainda não confirmada | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/Tests/MFPFeatureAutenticacao-email-senhaTests/RfIdfSenha004Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SENHA-004] <título do cenário>`, para `grep -r RF-IDF-SENHA-004 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-SENHA-004.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/autenticacao-email-senha/RF-IDF-SENHA-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SENHA-004 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-SENHA-004` | `28db6b2409273cf9` |
| Cenário | `Conta ainda não confirmada` | `8d6df0e80a4e5756` |
| Cenário | `Conta bloqueada por tentativas` | `eec0ca530e2af6ed` |
| Cenário | `Código errado ou vencido` | `a90b311b0cf6f4d1` |
| Cenário | `Definir a nova senha` | `186fa34058542845` |
| Cenário | `Pedir o código` | `a68f9d3b9f488a59` |
| Cenário | `Resposta igual exista ou não a conta` | `37bb6c84e7ed9937` |
| RN | `RN-IDF-SENHA-004` | `36cf02e1ed7aa856` |
| RN | `RN-IDF-SENHA-006` | `0cb41c2b5610a81b` |
| RN | `RN-IDF-SENHA-007` | `7ae2b9e691ad94e9` |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` |
| RN | `RN-IDF-SENHA-013` | `288683aa9569cb49` |
| Contrato | `codigo/contratos/family/commands/ConfirmPasswordReset.v1.json` | `a629aaa612d50392` |
| Tela | `identidade-e-familia/CodigoEmail` | `a66051b2c0f252c4` |
| Tela | `identidade-e-familia/EsqueciSenha` | `accb4a3b42f5e1b3` |
| Tela | `identidade-e-familia/Login` | `fd5a2eef860b04b9` |
| Tela | `identidade-e-familia/LoginComSenha` | `6cfbfc6483c9ad4b` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-14 | base alterada | Componente `Banner` (novo); Componente `Button` (novo); Componente `Field` (novo); Componente `IconButton` (novo); Contrato `codigo/contratos/family/commands/ConfirmPasswordReset.v1.json` (novo); Tela `identidade-e-familia/CodigoEmail` (novo); Tela `identidade-e-familia/EsqueciSenha` (novo); Tela `identidade-e-familia/LoginComSenha` (novo) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/family/commands/ConfirmPasswordReset.v1.json` (a0c8b7d8→a629aaa6) |
| 2026-12-26 | base alterada | Tela `identidade-e-familia/CodigoEmail` (f2a4c098→a66051b2); Tela `identidade-e-familia/Login` (novo); Tela `identidade-e-familia/LoginComSenha` (e28487b5→6cfbfc64) |
