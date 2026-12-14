---
id: ESP-RF-IDF-SENHA-001-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IDF-SENHA-001
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: 8d6c0fa4cbed6e9a
atualizado: 2026-12-13
---

# RF-IDF-SENHA-001 · app-android — Criar conta com e-mail e senha

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SENHA-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-001--criar-conta-com-e-mail-e-senha) · capacidade `autenticacao-email-senha` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como visitante que não quer usar a conta Google, quero criar uma conta com meu e-mail e uma senha, para usar o app sem depender de outro provedor.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r24 (2026-12-14) |
| Auditoria de prontidão do RF | ⛔ | Contratos no catálogo: CMD-SignUpWithPassword; Schema em codigo/contratos: Sem schema: CMD-SignUpWithPassword; Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/identidade-e-familia/ cita o RF. Matriz: 11 Login e telas novas (a desenhar) |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Schemas dos contratos em `codigo/contratos` | ⛔ | sem schema: CMD-SignUpWithPassword |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `:feature:autenticacao-email-senha` em `codigo/apps/app-android/feature/autenticacao-email-senha/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/autenticacao-email-senha/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SignUpWithPassword` | envia (`POST`, com `Idempotency-Key` por tentativa) | ⛔ sem schema | — |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-SENHA-001` | Conta de e-mail e senha é uma conta do app como a conta Google. Onde os RFs e as regras de `autenticacao-google`, `convites`, `gestao-de-familia` e `cadastro-de-membros` dizem "conta Google" (entrar, aceitar convite, vincular conta a um dependente, excluir conta), vale **qualquer conta do app**, Google ou e-mail e senha. A exceção é o que depende do Google por natureza: a foto da conta Google no primeiro acesso (`RN-IDF-AUTH-003`) e a aba do Google (`RN-IDF-AUTH-012`). Conta de senha começa sem foto. |
| `RN-IDF-SENHA-002` | O cadastro pede só **nome** (1 a 60 caracteres), **e-mail** e **senha**, mais o aceite dos Termos de Uso e da Política de Privacidade, registrado como em `RN-IDF-AUTH-011`. Nada além de nome e e-mail é coletado na criação da conta (Diretriz 4.8 da App Store, primeiro critério). |
| `RN-IDF-SENHA-003` | O e-mail é guardado e comparado em minúsculas, sem espaços nas pontas. Criar conta com e-mail que já tem conta (de senha ou Google) **não diz isso na tela**: o app segue para a tela do código, e o dono do e-mail recebe um aviso com o caminho para entrar ou recuperar a senha. Assim a tela não revela quem tem conta. |
| `RN-IDF-SENHA-004` | Senha: de **10 a 64 caracteres**, qualquer caractere (espaço e emoji inclusive), **sem regra de composição** (não exige maiúscula, número nem símbolo) e sem troca periódica obrigatória. É recusada se for igual ao e-mail ou à parte antes do "@", ou se estiver na lista de senhas mais comuns mantida no serviço. As mesmas regras valem no app (para avisar cedo) e no servidor (para valer de verdade), no cadastro, em "Esqueci a senha" e em "Trocar senha": o tamanho também é imposto pela política do pool do Cognito; as demais regras, pelo `servico-identidade-familia`, que é o único caminho de cadastro, nova senha e troca de senha (ADR-0071). |
| `RN-IDF-SENHA-005` | A conta nasce **com o e-mail não confirmado** e não entra até confirmar. Conta não confirmada em **7 dias** é apagada por uma rotina diária, e o e-mail volta a ficar livre. |
| `RN-IDF-SENHA-010` | **Google primeiro, senha depois:** e-mail que já entra só com Google não ganha conta de senha pelo cadastro (`RN-IDF-SENHA-003`); o aviso por e-mail manda usar "Continuar com Google". Criar senha para conta Google segue no backlog (`BL-IDF-AUTH-03`). Excluir a conta remove os dois meios de entrada. |
| `RN-IDF-SENHA-011` | O login por e-mail e senha aparece só quando as **duas** condições valem: (a) o toggle de servidor `auth.password-sign-in.enabled` (AWS AppConfig) está ligado no ambiente; (b) o toggle de interface está ligado: nos apps, `auth_password_sign_in_ui_enabled` do Firebase Remote Config do projeto do ambiente; no web, o próprio `auth.password-sign-in.enabled`, recebido por `QRY-GetFeatureFlags`. Falha na leitura vale como desligado. Com (a) desligado, o servidor recusa cadastro, login por senha, pedido de código e renovação de sessão de conta que só tem senha; o login com Google não muda. **Dev e prod usam a mesma regra e a mesma build**; o que muda é o valor dos toggles em cada ambiente. |
| `RN-IDF-SENHA-012` | **Dev:** o cadastro só aceita e-mails da lista de convidados de dev (a mesma das contas Google, `/mfp/dev/auth/allowed-emails`). **Todos os ambientes:** o domínio `e2e.my-family-pal.test` é reservado para contas de teste criadas pela API (`RF-IDF-TESTE-001`, só em dev) e é recusado no cadastro pela tela. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-SEG-019](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-SEG-020](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0013](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) (aprovado), [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Entrada para criar conta | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha001Test.kt` |
| C02 Criar conta | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha001Test.kt` |
| C03 Só nome e e-mail | provável N/A | Screenshot | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha001Test.kt` |
| C04 E-mail já cadastrado | cobre | Mockado | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha001Test.kt` |
| C05 E-mail que já entra com Google | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha001Test.kt` |
| C06 Termos não aceitos | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha001Test.kt` |
| C07 Senha fora das regras | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha001Test.kt` |
| C08 E-mail em formato inválido | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha001Test.kt` |
| C09 Ambiente de dev só para convidados | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha001Test.kt` |
| C10 Domínio de teste reservado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha001Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SENHA-001] <título do cenário>`, para `grep -r RF-IDF-SENHA-001 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-email-senha/RF-IDF-SENHA-001.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SENHA-001 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-SENHA-001` | `d9ebfc800d3c053c` |
| Cenário | `Ambiente de dev só para convidados` | `0a0fef65ea4a7a05` |
| Cenário | `Criar conta` | `6cb216e06a537fa3` |
| Cenário | `Domínio de teste reservado` | `efc17bec82f04d0e` |
| Cenário | `E-mail em formato inválido` | `0eb8021a3abe45a2` |
| Cenário | `E-mail já cadastrado` | `ca1836a7dc2c1c59` |
| Cenário | `E-mail que já entra com Google` | `4a192b9c309b6354` |
| Cenário | `Entrada para criar conta` | `53e158c557232b49` |
| Cenário | `Senha fora das regras` | `bf0f9c2f8ff3f8c4` |
| Cenário | `Só nome e e-mail` | `2869ec4c56b8274d` |
| Cenário | `Termos não aceitos` | `aae3513a41909ee6` |
| RN | `RN-IDF-SENHA-001` | `262e9e4836e2e7b6` |
| RN | `RN-IDF-SENHA-002` | `f6f9a00ee91ec097` |
| RN | `RN-IDF-SENHA-003` | `a1431727028dc51d` |
| RN | `RN-IDF-SENHA-004` | `36cf02e1ed7aa856` |
| RN | `RN-IDF-SENHA-005` | `eb9c541dce32b30d` |
| RN | `RN-IDF-SENHA-010` | `e1079f78bb4b43c8` |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` |
| RN | `RN-IDF-SENHA-012` | `917dbc77ae4f461a` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
