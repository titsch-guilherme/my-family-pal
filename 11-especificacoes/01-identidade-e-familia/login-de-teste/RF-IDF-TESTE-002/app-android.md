---
id: ESP-RF-IDF-TESTE-002-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IDF-TESTE-002
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: 3df5c0972cfac8b0
atualizado: 2026-12-13
---

# RF-IDF-TESTE-002 · app-android — Entrar com e-mail e senha na build de dev

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-TESTE-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-002--entrar-com-e-mail-e-senha-na-build-de-dev) · capacidade `login-de-teste` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como teste automatizado, quero entrar no app com o e-mail e a senha da conta de teste, para percorrer o produto de verdade sem passar pela tela de login do Google.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r17 (2026-12-13) |
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/identidade-e-familia/ cita o RF. Matriz: 11 Login (sem estado no protótipo, `DEC-229`) |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `:feature:login-de-teste` em `codigo/apps/app-android/feature/login-de-teste/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/login-de-teste/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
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
| `RN-IDF-TESTE-005` | Depois do login, a conta de teste é uma conta comum: mesmos tokens e claims, mesmas regras de termos, família, convites, papéis e exclusão (`RF-IDF-AUTH-*`, `RF-IDF-FAMILIA-*`, `RF-IDF-CONVITE-*`, `RF-IDF-MEMBRO-*`). Nenhum serviço trata conta de teste de modo especial fora desta capacidade. |
| `RN-IDF-TESTE-006` | O formulário de e-mail e senha aparece só quando as duas condições valem: (a) a build é de dev (apps) ou o ambiente publicado é dev (web); (b) o toggle de interface está ligado: nos apps, `auth_password_sign_in_ui_enabled` do Firebase Remote Config; no web, `auth.password-sign-in.enabled` recebido por `QRY-GetFeatureFlags`. Valor padrão quando a leitura falha: desligado. A build de prod não contém o adaptador de senha. |
| `RN-IDF-TESTE-007` | Falha de login por senha mostra uma única mensagem ("E-mail ou senha incorretos."), igual para e-mail inexistente e senha errada. Tentativas repetidas seguem o bloqueio do próprio Cognito. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-SEG-019](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-MANUT-016](../../../../02-requisitos-nao-funcionais/01-sistema/manutenibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0013](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) (aprovado), [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0066](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Formulário visível na build de dev com o toggle ligado | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/login-de-teste/src/test/kotlin/com/myfamilypal/feature/login-de-teste/RfIdfTeste002Test.kt` |
| C02 Entrar com a conta de teste | cobre | Mockado, E2E | `codigo/apps/app-android/feature/login-de-teste/src/test/kotlin/com/myfamilypal/feature/login-de-teste/RfIdfTeste002Test.kt` |
| C03 Sessão igual à do login com Google | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/login-de-teste/src/test/kotlin/com/myfamilypal/feature/login-de-teste/RfIdfTeste002Test.kt` |
| C04 E-mail ou senha incorretos | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/login-de-teste/src/test/kotlin/com/myfamilypal/feature/login-de-teste/RfIdfTeste002Test.kt` |
| C05 Campos vazios | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/login-de-teste/src/test/kotlin/com/myfamilypal/feature/login-de-teste/RfIdfTeste002Test.kt` |
| C06 Toggle desligado | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/login-de-teste/src/test/kotlin/com/myfamilypal/feature/login-de-teste/RfIdfTeste002Test.kt` |
| C07 Build de prod | cobre | Unitário, Mockado | `codigo/apps/app-android/feature/login-de-teste/src/test/kotlin/com/myfamilypal/feature/login-de-teste/RfIdfTeste002Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-TESTE-002] <título do cenário>`, para `grep -r RF-IDF-TESTE-002 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-TESTE-002.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/login-de-teste/RF-IDF-TESTE-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-TESTE-002 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-TESTE-002` | `dfab439c25500c53` |
| Cenário | `Build de prod` | `717b0597472c0b40` |
| Cenário | `Campos vazios` | `3febc9fc76e8bd7a` |
| Cenário | `E-mail ou senha incorretos` | `a95a56e1696a6a8e` |
| Cenário | `Entrar com a conta de teste` | `f907cb37e9c23f28` |
| Cenário | `Formulário visível na build de dev com o toggle ligado` | `b39dcbc9365f4b8c` |
| Cenário | `Sessão igual à do login com Google` | `573feb152f692b36` |
| Cenário | `Toggle desligado` | `5ecf13bcef00945f` |
| RN | `RN-IDF-TESTE-005` | `78d987e2758a273e` |
| RN | `RN-IDF-TESTE-006` | `ac29e516f546c9f3` |
| RN | `RN-IDF-TESTE-007` | `b838dabc5b360ee6` |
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
