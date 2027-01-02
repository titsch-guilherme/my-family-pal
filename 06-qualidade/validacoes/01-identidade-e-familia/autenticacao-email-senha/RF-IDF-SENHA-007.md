---
id: VAL-RF-IDF-SENHA-007
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, infra]
rf: RF-IDF-SENHA-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IDF-SENHA-007 Trocar a senha no perfil

Requisito: [RF-IDF-SENHA-007](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-007--trocar-a-senha-no-perfil) · capacidade `autenticacao-email-senha` · matriz: [RF-IDF-SENHA-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SENHA-007` | `d0d3677e58814aca` | — |
| Cenário | `Item no perfil` | `9b04fecd7dee5c99` | — |
| Cenário | `Conta só com Google` | `a2c3c991bbbea9aa` | — |
| Cenário | `Trocar` | `44bc0adfe097c8bc` | — |
| Cenário | `Senha atual errada` | `8f386e2cc07fdb9f` | — |
| RN | `RN-IDF-SENHA-004` | `36cf02e1ed7aa856` | — |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` | — |
| RN | `RN-IDF-SENHA-013` | `288683aa9569cb49` | — |
| RN | `RN-IDF-SENHA-014` | `b968ff2343e43886` | — |
| Contrato | `codigo/contratos/family/commands/ChangePassword.v1.json` | `f72f7049722544c7` | — |
| Tela | `identidade-e-familia/PerfilAdulto` | `9b3085dbc4bcba13` | — |
| Tela | `identidade-e-familia/TrocarSenha` | `1f41efc2dce10731` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SENHA-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Item no perfil | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/modules/account/tests/rf-idf-senha-007.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C01 Item no perfil | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/08-entrar-e-trocar-a-senha.spec.mjs` | dev | E5 | passou |
| C01 Item no perfil | ios |  |  |  |  |  |
| C02 Conta só com Google | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/modules/account/tests/rf-idf-senha-007.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C02 Conta só com Google | ios |  |  |  |  |  |
| C03 Trocar | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E4 | passou |
| C03 Trocar | infra | unitário (Vitest, síntese do CDK, dev e prod) | `codigo/infra/test/test-accounts.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C03 Trocar | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/modules/account/tests/rf-idf-senha-007.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C03 Trocar | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/08-entrar-e-trocar-a-senha.spec.mjs` | dev | E5 | passou |
| C03 Trocar | ios |  |  |  |  |  |
| C04 Senha atual errada | id-fam | unitário (Vitest, comandos do serviço com pool em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E4 | passou |
| C04 Senha atual errada | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/modules/account/tests/rf-idf-senha-007.test.tsx` | Local (Vitest, Linux) | E2 | passou |
| C04 Senha atual errada | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/08-entrar-e-trocar-a-senha.spec.mjs` | dev | E5 | passou |
| C04 Senha atual errada | ios |  |  |  |  |  |
| C01 Item no perfil | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyScreenContentTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Item no perfil | id-fam | N/A | N/A — o item é da tela; o serviço não decide | — | — | N/A |
| C02 Conta só com Google | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordViewModelsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Conta só com Google | id-fam | N/A | N/A — quem esconde o item é a tela, pelo tipo da conta | — | — | N/A |
| C03 Trocar | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordViewModelsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C04 Senha atual errada | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordViewModelsTest.kt` | Local (JVM, Gradle) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `2e4647b14e` | Local (Linux, nuvem): Vitest do serviço (command-side 232, query-side 152) e `test-accounts` da infra (28) | passou | PR titsch-guilherme/my-family-pal#696 |
| E2 | 2026-12-26 | `ee67a33826` | Local (Linux, nuvem): Vitest do web-app e do `web-auth`, e capturas das telas no Chromium | passou | PR titsch-guilherme/my-family-pal#879 |
| E3 | 2026-12-27 | `95e039a527` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#940; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E4 | 2027-01-02 | `4b4545ab6c` | Local (Linux, nuvem): Vitest do serviço | 323 passou / 0 falhou / 0 pulou (command-side); o serviço responde depois do segundo da saída (`DIV-2885`) | [PR 1281](https://github.com/titsch-guilherme/my-family-pal/pull/1281) |
| E5 | 2027-01-02 | `36e1627961` | dev, Chromium (Playwright), a partir da nuvem | 1 passou / 0 falhou / 0 pulou: jornada `08-entrar-e-trocar-a-senha` (duas contas de teste, três navegadores) | [PR 1299](https://github.com/titsch-guilherme/my-family-pal/pull/1299) |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- **Apps:** as telas do login com e-mail e senha existem no web desde 2026-12-26. No Android e no iPhone ainda não: as linhas deles ficam vazias até a implementação.
- As provas novas do web são de tela, com a rede simulada. Falta a jornada E2E em dev, que só pode rodar depois do merge.
