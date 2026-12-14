---
id: ESP-RF-IDF-SENHA-009-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IDF-SENHA-009
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: 4e49ecdf025120b2
atualizado: 2026-12-13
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
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/identidade-e-familia/ cita o RF. Matriz: 11 Login |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Bloqueada:** resolva os itens ⛔ antes de começar.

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

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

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
- **Registro de validação:** `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-email-senha/RF-IDF-SENHA-009.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SENHA-009 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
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
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
