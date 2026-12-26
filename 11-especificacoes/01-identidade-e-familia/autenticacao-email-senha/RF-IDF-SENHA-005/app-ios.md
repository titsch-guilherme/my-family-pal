---
id: ESP-RF-IDF-SENHA-005-app-ios
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-SENHA-005
componente: app-ios
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-ios]
base: dafe983e68401ced
atualizado: 2026-12-26
---

# RF-IDF-SENHA-005 · app-ios — Regras de senha

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SENHA-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-005--regras-de-senha) · capacidade `autenticacao-email-senha` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como responsável pelo produto, quero regras de senha simples e fortes, para proteger as contas sem irritar quem cria a senha.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r24 (2026-12-14) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | CodigoEmail, CriarConta, TrocarSenha |
| Componentes do design system em `3-aprovado` | ✅ | 5 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeatureAutenticacao-email-senha` em `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `Sources/MFPFeatureAutenticacao-email-senha/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SignUpWithPassword` | envia (`POST`, com `Idempotency-Key` por tentativa) | [SignUpWithPassword.v1.json](../../../../codigo/contratos/family/commands/SignUpWithPassword.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-ConfirmPasswordReset` | envia (`POST`, com `Idempotency-Key` por tentativa) | [ConfirmPasswordReset.v1.json](../../../../codigo/contratos/family/commands/ConfirmPasswordReset.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-ChangePassword` | envia (`POST`, com `Idempotency-Key` por tentativa) | [ChangePassword.v1.json](../../../../codigo/contratos/family/commands/ChangePassword.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `MFPContracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [CodigoEmail](../../../../05-design/telas/3-aprovado/identidade-e-familia/CodigoEmail/README.md) | `padrao`, `preenchido`, `confirmando`, `senhaNaoConfere`, `codigoErrado`, `codigoVencido`, `reenviado`, `limite`, `novaSenha`, `novaSenhaComum`, `salvandoSenha` | compact, medium, expanded, large | [CodigoEmail.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/CodigoEmail/CodigoEmail.dc.html) | 3-aprovado |
| [CriarConta](../../../../05-design/telas/3-aprovado/identidade-e-familia/CriarConta/README.md) | `preenchido`, `vazio`, `semAceite`, `digitando`, `criando`, `emailInvalido`, `senhaCurta`, `senhaIgualEmail`, `senhaComum`, `limite`, `erroRede`, `devRestrito` | compact, medium, expanded, large | [CriarConta.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/CriarConta/CriarConta.dc.html) | 3-aprovado |
| [TrocarSenha](../../../../05-design/telas/3-aprovado/identidade-e-familia/TrocarSenha/README.md) | `preenchido`, `salvando`, `atualErrada`, `senhaCurta`, `senhaComum`, `limite` | compact, medium, expanded, large | [TrocarSenha.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/TrocarSenha/TrocarSenha.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| CodigoEmail | compact | sem navegação | 1 | — | — | o próprio |
| CodigoEmail | medium | sem navegação | 1 | — | — | o próprio |
| CodigoEmail | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| CodigoEmail | large | sem navegação | 2 (lado a lado) | — | — | o próprio |
| CriarConta | compact | sem navegação | 1 | — | — | o próprio |
| CriarConta | medium | sem navegação | 1 | — | — | o próprio |
| CriarConta | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| CriarConta | large | sem navegação | 2 (lado a lado) | — | — | o próprio |
| TrocarSenha | compact | sem navegação | 1 | — | — | o próprio |
| TrocarSenha | medium | sem navegação | 1 | — | — | o próprio |
| TrocarSenha | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| TrocarSenha | large | sem navegação | 2 (lado a lado) | — | — | o próprio |

- CodigoEmail: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).
- CriarConta: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).
- TrocarSenha: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Banner | [Banner/app-ios.md](../../../00-design-system/Banner/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| Checkbox | [Checkbox/app-ios.md](../../../00-design-system/Checkbox/app-ios.md) | 3-aprovado |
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
| CriarConta | `mfp-banner` | `danger`, `warning` | `MfpBanner` | ✓ |
| CriarConta | `mfp-button` | `block`, `lg`, `primary` | `MfpButton` | ✓ |
| CriarConta | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| CriarConta | `mfp-field` | `error` | `MfpField` | ✓ |
| CriarConta | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| CriarConta | `mfp-link` | — | `MfpLink` | falta |
| CriarConta | `mfp-spinner` | — | `MfpSpinner` | falta |
| TrocarSenha | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| TrocarSenha | `mfp-button` | `block`, `lg`, `primary` | `MfpButton` | ✓ |
| TrocarSenha | `mfp-field` | `error` | `MfpField` | ✓ |
| TrocarSenha | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| TrocarSenha | `mfp-spinner` | — | `MfpSpinner` | falta |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- CodigoEmail: `.pw-head`: gap 16px
- CodigoEmail: `.pw-center`: margin 0
- CriarConta: `.pw-head`: gap 16px
- CriarConta: `.pw-center`: margin 0
- TrocarSenha: `.pw-head`: gap 16px
- TrocarSenha: `.pw-center`: margin 0

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `criar-conta-digitando` | CriarConta `digitando` | compact | — |
| `criar-conta-senha-curta` | CriarConta `senhaCurta` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-001** (2026-12-11): No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo transparente, não como `alert`)
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-351** (2026-12-14): **Telas do login por e-mail e senha aprovadas (r26 do 01).** Telas 15 LoginComSenha (tela 1 com o toggle ligado), 16 CriarConta (com aceite dos termos), 17 CodigoEmail, 18 EsqueciSenha e 19 TrocarSenha, e os estados `proprioComSenha` (PerfilAdulto) e `validoComSenha` (AceitarConvite). Depois do código, o app entra c…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-2047** (2026-12-26): **O PR 812 entra sem o resultado da suíte `app-ios/e2e` e sem a captura iOS `meta-nutricional-dia-a-dia` no portão.** A correção do achado 1 da revisão muda o `UnbalancedSplit` em `MemberSettingsViews.swift`, e por isso o portão passa a contar RF-ALI-MACRO-009 como tocado e a cobrar a capacidade 02/macros-por-membro… _(vigente, a revisar pelo Guilherme)_

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-SENHA-004` | Senha: de **10 a 64 caracteres**, qualquer caractere (espaço e emoji inclusive), **sem regra de composição** (não exige maiúscula, número nem símbolo) e sem troca periódica obrigatória. É recusada se for igual ao e-mail ou à parte antes do "@", ou se estiver na lista de senhas mais comuns mantida no serviço. As mesmas regras valem no app (para avisar cedo) e no servidor (para valer de verdade), no cadastro, em "Esqueci a senha" e em "Trocar senha": o tamanho também é imposto pela política do pool do Cognito; as demais regras, pelo `servico-identidade-familia`, que é o único caminho de cadastro, nova senha e troca de senha (ADR-0071). |
| `RN-IDF-SENHA-011` | O login por e-mail e senha aparece só quando as **duas** condições valem: (a) o toggle de servidor `auth.password-sign-in.enabled` (AWS AppConfig) está ligado no ambiente; (b) o toggle de interface está ligado: nos apps, `auth_password_sign_in_ui_enabled` do Firebase Remote Config do projeto do ambiente; no web, o próprio `auth.password-sign-in.enabled`, recebido por `QRY-GetFeatureFlags`. Falha na leitura vale como desligado. Com (a) desligado, o servidor recusa cadastro, login por senha, pedido de código e renovação de sessão de conta que só tem senha; o login com Google não muda. **Dev e prod usam a mesma regra e a mesma build**; o que muda é o valor dos toggles em cada ambiente. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-SEG-020](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0013](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) (aprovado), [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Tamanho | provável N/A | Unitário, Screenshot | `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/Tests/MFPFeatureAutenticacao-email-senhaTests/RfIdfSenha005Tests.swift` |
| C02 Sem regra de composição | provável N/A | Unitário | `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/Tests/MFPFeatureAutenticacao-email-senhaTests/RfIdfSenha005Tests.swift` |
| C03 Senha igual ao e-mail | provável N/A | Unitário | `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/Tests/MFPFeatureAutenticacao-email-senhaTests/RfIdfSenha005Tests.swift` |
| C04 Senha comum | cobre | Mockado | `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/Tests/MFPFeatureAutenticacao-email-senhaTests/RfIdfSenha005Tests.swift` |
| C05 Indicação ao digitar | cobre | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/Tests/MFPFeatureAutenticacao-email-senhaTests/RfIdfSenha005Tests.swift` |
| C06 Servidor confere as mesmas regras | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-ios/Packages/Features/Autenticacao-email-senha/Tests/MFPFeatureAutenticacao-email-senhaTests/RfIdfSenha005Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SENHA-005] <título do cenário>`, para `grep -r RF-IDF-SENHA-005 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-SENHA-005.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/autenticacao-email-senha/RF-IDF-SENHA-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SENHA-005 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-SENHA-005` | `5049ed3949bce685` |
| Cenário | `Indicação ao digitar` | `a045d07ab045eada` |
| Cenário | `Sem regra de composição` | `9bf0ab93950ad2f0` |
| Cenário | `Senha comum` | `e51fa3bee494869a` |
| Cenário | `Senha igual ao e-mail` | `2a03dfeb6a9c6292` |
| Cenário | `Servidor confere as mesmas regras` | `ec4c5d444589d139` |
| Cenário | `Tamanho` | `aa1e0da29ab6eeb6` |
| RN | `RN-IDF-SENHA-004` | `36cf02e1ed7aa856` |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` |
| Contrato | `codigo/contratos/family/commands/ChangePassword.v1.json` | `f72f7049722544c7` |
| Contrato | `codigo/contratos/family/commands/ConfirmPasswordReset.v1.json` | `a629aaa612d50392` |
| Contrato | `codigo/contratos/family/commands/SignUpWithPassword.v1.json` | `9567335747e8b558` |
| Tela | `identidade-e-familia/CodigoEmail` | `a66051b2c0f252c4` |
| Tela | `identidade-e-familia/CriarConta` | `2a395cd168e3219f` |
| Tela | `identidade-e-familia/TrocarSenha` | `1812b654d9fbb234` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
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
| 2026-12-14 | base alterada | Componente `Banner` (novo); Componente `Button` (novo); Componente `Checkbox` (novo); Componente `Field` (novo); Componente `IconButton` (novo); Contrato `codigo/contratos/family/commands/ChangePassword.v1.json` (novo); Contrato `codigo/contratos/family/commands/ConfirmPasswordReset.v1.json` (novo); Contrato `codigo/contratos/family/commands/SignUpWithPassword.v1.json` (novo); Tela `identidade-e-familia/CodigoEmail` (novo); Tela `identidade-e-familia/CriarConta` (novo); Tela `identidade-e-familia/TrocarSenha` (novo) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/family/commands/ConfirmPasswordReset.v1.json` (a0c8b7d8→a629aaa6) |
| 2026-12-26 | base alterada | Tela `identidade-e-familia/CodigoEmail` (f2a4c098→a66051b2); Tela `identidade-e-familia/CriarConta` (74513175→2a395cd1); Tela `identidade-e-familia/TrocarSenha` (1f41efc2→1812b654) |
