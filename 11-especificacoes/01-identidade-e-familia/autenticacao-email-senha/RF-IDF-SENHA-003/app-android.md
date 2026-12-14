---
id: ESP-RF-IDF-SENHA-003-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IDF-SENHA-003
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: ce343d489cf14743
atualizado: 2026-12-13
---

# RF-IDF-SENHA-003 · app-android — Entrar com e-mail e senha

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SENHA-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-003--entrar-com-e-mail-e-senha) · capacidade `autenticacao-email-senha` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como pessoa com conta de e-mail e senha, quero entrar com meu e-mail e minha senha, para usar o app em qualquer aparelho ou no web-app.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r24 (2026-12-14) |
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/identidade-e-familia/ cita o RF. Matriz: 11 Login e telas novas (a desenhar) |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `:feature:autenticacao-email-senha` em `codigo/apps/app-android/feature/autenticacao-email-senha/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/autenticacao-email-senha/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: — (Cognito).

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-SENHA-001` | Conta de e-mail e senha é uma conta do app como a conta Google. Onde os RFs e as regras de `autenticacao-google`, `convites`, `gestao-de-familia` e `cadastro-de-membros` dizem "conta Google" (entrar, aceitar convite, vincular conta a um dependente, excluir conta), vale **qualquer conta do app**, Google ou e-mail e senha. A exceção é o que depende do Google por natureza: a foto da conta Google no primeiro acesso (`RN-IDF-AUTH-003`) e a aba do Google (`RN-IDF-AUTH-012`). Conta de senha começa sem foto. |
| `RN-IDF-SENHA-007` | Falha de login por senha mostra uma única mensagem ("E-mail ou senha incorretos."), igual para e-mail sem conta, senha errada e conta que entra só com Google. "Esqueci a senha" responde igual exista ou não a conta. |
| `RN-IDF-SENHA-011` | O login por e-mail e senha aparece só quando as **duas** condições valem: (a) o toggle de servidor `auth.password-sign-in.enabled` (AWS AppConfig) está ligado no ambiente; (b) o toggle de interface está ligado: nos apps, `auth_password_sign_in_ui_enabled` do Firebase Remote Config do projeto do ambiente; no web, o próprio `auth.password-sign-in.enabled`, recebido por `QRY-GetFeatureFlags`. Falha na leitura vale como desligado. Com (a) desligado, o servidor recusa cadastro, login por senha, pedido de código e renovação de sessão de conta que só tem senha; o login com Google não muda. **Dev e prod usam a mesma regra e a mesma build**; o que muda é o valor dos toggles em cada ambiente. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-SEG-019](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-SEG-020](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0013](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) (aprovado), [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Entrar | cobre | Mockado, E2E | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha003Test.kt` |
| C02 Sessão igual à do login com Google | provável N/A | E2E | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha003Test.kt` |
| C03 E-mail ou senha incorretos | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha003Test.kt` |
| C04 Campos vazios | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha003Test.kt` |
| C05 Mostrar a senha | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha003Test.kt` |
| C06 Gerenciador de senhas | cobre | Unitário | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha003Test.kt` |
| C07 Entrar a partir do convite | cobre | Mockado, E2E | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha003Test.kt` |
| C08 Falha de rede | cobre | Mockado | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha003Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SENHA-003] <título do cenário>`, para `grep -r RF-IDF-SENHA-003 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-email-senha/RF-IDF-SENHA-003.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SENHA-003 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-SENHA-003` | `a71c2c91741b20e1` |
| Cenário | `Campos vazios` | `3febc9fc76e8bd7a` |
| Cenário | `E-mail ou senha incorretos` | `29e46cc92714d5ca` |
| Cenário | `Entrar` | `c9c86ccb1164d95b` |
| Cenário | `Entrar a partir do convite` | `7f4233cdcfb48901` |
| Cenário | `Falha de rede` | `7b07694f55f724fe` |
| Cenário | `Gerenciador de senhas` | `e729bbc76648cc43` |
| Cenário | `Mostrar a senha` | `ad689f1b262bcf4e` |
| Cenário | `Sessão igual à do login com Google` | `dc73e1b56fab0a87` |
| RN | `RN-IDF-SENHA-001` | `262e9e4836e2e7b6` |
| RN | `RN-IDF-SENHA-007` | `7ae2b9e691ad94e9` |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
