---
id: VAL-RF-BKO-ACESSO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario]
afeta: [codigo/infra, web-admin-app]
rf: RF-BKO-ACESSO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-BKO-ACESSO-001 Entrar com passkey

Requisito: [RF-BKO-ACESSO-001](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-001--entrar-com-passkey) · capacidade `acesso-de-operadores` · matriz: [RF-BKO-ACESSO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-ACESSO-001` | `d98383677f7a015f` | — |
| Cenário | `Entrar com passkey` | `6fdccd3e68b1a44b` | — |
| Cenário | `Passkey sem verificação do usuário` | `332499f71f7dda6d` | — |
| Cenário | `Sem passkey no aparelho` | `b379d00d2b0bd0b7` | — |
| Cenário | `Página de login de outro pool` | `0f0a38dcff9f38dc` | — |
| RN | `RN-BKO-ACESSO-001` | `13e592351a6a7353` | — |
| RN | `RN-BKO-ACESSO-002` | `e3b80cfda8c9176a` | — |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminGetMyOperator.v1.json` | `29da6ca2036059e6` | — |
| Tela | `backoffice/Entrar` | `4084071cc89e71ce` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-ACESSO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Entrar com passkey |  |  |  |  |  |  |
| C02 Passkey sem verificação do usuário |  |  |  |  |  |  |
| C03 Sem passkey no aparelho |  |  |  |  |  |  |
| C04 Página de login de outro pool |  |  |  |  |  |  |
| C01 Entrar com passkey | admin | mockado | `codigo/apps/web-admin-app/tests/operator-access.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Passkey sem verificação do usuário | admin | — | N/A — a recusa é do login gerenciado; prova na jornada E2E (DEC-1201) | — | — | — |
| C03 Sem passkey no aparelho | admin | mockado | `codigo/apps/web-admin-app/tests/operator-access.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Página de login de outro pool | admin | mockado | `codigo/apps/web-admin-app/tests/operator-access.test.tsx` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `b14a633af` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#481; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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

O painel prova o seu lado: abrir o login gerenciado do pool dos operadores, com o e-mail preenchido, e nunca oferecer o Google das famílias. A leitura da passkey, a recusa da que não verifica o usuário (C02) e o código do autenticador acontecem na página do Cognito: a configuração é conferida por `codigo/infra/test/backoffice-identity.test.ts`, a passkey com verificação já entrou no Cognito real ([`07-devops/operacao`](../../../../07-devops/operacao/README.md) §3.2), e C01 a C03 fecham com a jornada E2E, que espera o painel hospedado em dev.
