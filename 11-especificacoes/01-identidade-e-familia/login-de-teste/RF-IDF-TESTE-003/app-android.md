---
id: ESP-RF-IDF-TESTE-003-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-TESTE-003
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: be9f1cfd987b9ce6
atualizado: 2026-12-13
---

# RF-IDF-TESTE-003 · app-android — Contas de teste só em dev e só com o toggle ligado

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-TESTE-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-003--contas-de-teste-só-em-dev-e-só-com-o-toggle-ligado) · capacidade `login-de-teste` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como responsável pelo produto, quero que a criação e a limpeza de contas de teste por API sejam recusadas pelo servidor quando não deveriam existir, para que nenhuma conta escape da verificação de e-mail fora do ambiente de teste.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r24 (2026-12-14) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Módulo:** `:feature:login-de-teste` em `codigo/apps/app-android/feature/login-de-teste/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/login-de-teste/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateTestAccount` | envia (`POST`, com `Idempotency-Key` por tentativa) | [CreateTestAccount.v1.json](../../../../codigo/contratos/family/commands/CreateTestAccount.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-GetFeatureFlags` | consulta (`GET`); respeita a consistência eventual | [GetFeatureFlags.v1.json](../../../../codigo/contratos/family/queries/GetFeatureFlags.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-TESTE-003` | `CMD-CreateTestAccount` e `CMD-DeleteTestAccount` exigem a **chave de teste** no cabeçalho `x-mfp-test-key`, guardada no Secrets Manager do ambiente e comparada em tempo constante. Sem chave válida: 401, sem dizer o motivo. A chave e as senhas nunca entram no repositório nem nos logs. |
| `RN-IDF-TESTE-004` | A capacidade só existe onde a configuração de infraestrutura do ambiente a liga (`testAccounts`), e a configuração de **prod não pode ligá-la** (o `synth` falha). Onde existe, depende do toggle `auth.password-sign-in.enabled` do AppConfig, lido com cache de até 60 s; com o toggle desligado ou ilegível, tudo é recusado (padrão seguro). |
| `RN-IDF-TESTE-009` | A recusa vale no servidor em todas as emissões de token: conta do domínio de teste só nasce pela API, só em dev; login e renovação de conta de teste só com o toggle ligado. A lista de convidados de dev vale para contas Google e para o cadastro por senha (`RN-IDF-SENHA-012`); a conta de teste passa pelo domínio reservado mais o toggle. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-SEG-019](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0013](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) (aprovado), [ADR-0066](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md) (aprovado), [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Prod não tem a API de contas de teste | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/login-de-teste/src/test/kotlin/com/myfamilypal/feature/login-de-teste/RfIdfTeste003Test.kt` |
| C02 Toggle desligado em dev recusa a criação | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/login-de-teste/src/test/kotlin/com/myfamilypal/feature/login-de-teste/RfIdfTeste003Test.kt` |
| C03 Toggle desligado em dev recusa o login e a renovação | provável N/A | Mockado | `codigo/apps/app-android/feature/login-de-teste/src/test/kotlin/com/myfamilypal/feature/login-de-teste/RfIdfTeste003Test.kt` |
| C04 Domínio de teste só pela API | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/login-de-teste/src/test/kotlin/com/myfamilypal/feature/login-de-teste/RfIdfTeste003Test.kt` |
| C05 Conta Google não é afetada | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/login-de-teste/src/test/kotlin/com/myfamilypal/feature/login-de-teste/RfIdfTeste003Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-TESTE-003] <título do cenário>`, para `grep -r RF-IDF-TESTE-003 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-TESTE-003.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/login-de-teste/RF-IDF-TESTE-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-TESTE-003 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-TESTE-003` | `d2a2195ac8d20cb7` |
| Cenário | `Conta Google não é afetada` | `1fa06d1043740850` |
| Cenário | `Domínio de teste só pela API` | `45c1fe55ba645908` |
| Cenário | `Prod não tem a API de contas de teste` | `6b163b3b0aa4280c` |
| Cenário | `Toggle desligado em dev recusa a criação` | `a2f1fce928093db6` |
| Cenário | `Toggle desligado em dev recusa o login e a renovação` | `46983d21a71a5382` |
| RN | `RN-IDF-TESTE-003` | `2af804d667c99f5f` |
| RN | `RN-IDF-TESTE-004` | `52fb3be5dca0f07f` |
| RN | `RN-IDF-TESTE-009` | `2dd4a52a42c19d43` |
| Contrato | `codigo/contratos/family/commands/CreateTestAccount.v1.json` | `0a036a0db8448662` |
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
| 2026-12-13 | base alterada | Cenário `Domínio de teste só pela API` (novo); Cenário `Prod não tem a API de contas de teste` (novo); Cenário `Prod não tem o caminho` (removido); Cenário `Senha só para contas de teste` (removido); RF `RF-IDF-TESTE-003` (693295f4→d2a2195a); RN `RN-IDF-TESTE-009` (e4d11e23→2dd4a52a) |
