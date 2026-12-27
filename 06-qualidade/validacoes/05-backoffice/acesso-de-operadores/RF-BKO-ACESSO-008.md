---
id: VAL-RF-BKO-ACESSO-008
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario]
afeta: []
rf: RF-BKO-ACESSO-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-BKO-ACESSO-008 Recuperar o acesso quando perde a passkey

Requisito: [RF-BKO-ACESSO-008](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-008--recuperar-o-acesso-quando-perde-a-passkey) · capacidade `acesso-de-operadores` · matriz: [RF-BKO-ACESSO-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-ACESSO-008` | `bf1fe926a6d6c9ac` | — |
| Cenário | `Entrar com o método de reserva e trocar a passkey` | `7682f44e94f785ca` | — |
| Cenário | `Perdeu os dois métodos` | `5a5b3dc9f35e4922` | — |
| Cenário | `Sem autoatendimento` | `b30e6f4bdda858ea` | — |
| RN | `RN-BKO-ACESSO-002` | `e3b80cfda8c9176a` | — |
| RN | `RN-BKO-ACESSO-008` | `c6823c013ed9215f` | — |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminResetOperatorFactors.v1.json` | `c00b9e47613141e3` | — |
| Tela | `backoffice/Entrar` | `4084071cc89e71ce` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-ACESSO-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Entrar com o método de reserva e trocar a passkey |  |  |  |  |  |  |
| C02 Perdeu os dois métodos |  |  |  |  |  |  |
| C03 Sem autoatendimento |  |  |  |  |  |  |
| C03 Sem autoatendimento | bko | — | N/A — é a configuração do pool (`codigo/infra`, `backoffice-identity-stack`) | — | — | — |
| C02 Perdeu os dois métodos | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/operators.test.ts` | Local (Vitest) | E1 | passou |
| C01 Entrar com o método de reserva e trocar a passkey | admin | mockado | `codigo/apps/web-admin-app/tests/operator-access.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Perdeu os dois métodos | admin | mockado | `codigo/apps/web-admin-app/tests/operators.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Perdeu os dois métodos | admin | mockado | `codigo/apps/web-admin-app/tests/account.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Perdeu os dois métodos | admin | mockado | `codigo/apps/web-admin-app/tests/audit.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Perdeu os dois métodos | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Perdeu os dois métodos | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/05-perdeu-os-metodos.spec.mjs` | dev (Playwright) | E5 | passou |
| C03 Sem autoatendimento | admin | mockado | `codigo/apps/web-admin-app/tests/operator-access.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Entrar com o método de reserva e trocar a passkey | bko | mockado | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/passkeys.test.ts` | Local (Vitest) | E6 | passou |
| C01 Entrar com o método de reserva e trocar a passkey | admin | mockado | `codigo/apps/web-admin-app/tests/account.test.tsx` | Local (Vitest) | E6 | passou |
| C01 Entrar com o método de reserva e trocar a passkey | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E6 | passou |
| C01 Entrar com o método de reserva e trocar a passkey | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/03-sem-a-passkey.spec.mjs` | dev (Playwright) | E7 | passou |
| C04 A última passkey não sai | mcp | — | N/A — listar e remover passkeys só existem no painel (`RN-BKO-MCP-002`) | — | — | — |
| C04 A última passkey não sai | bko | mockado | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/passkeys.test.ts` | Local (Vitest) | E6 | passou |
| C04 A última passkey não sai | admin | mockado | `codigo/apps/web-admin-app/tests/account.test.tsx` | Local (Vitest) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `dcda3a9c3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#477; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `be4516f3c` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#502; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-25 | `56629f0dc` | Local (Vitest) | passou | PR das correções das fichas e da perda de acesso no painel; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E4 | 2026-12-25 | `22dcd17d4` | Local (Vitest) | passou | PR da jornada de quem perdeu os métodos; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E5 | 2026-12-25 | `768e2f010` | dev (Playwright, deploy de `20a7a4321`) | passou | PR do acesso perdido e das jornadas de saída; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E6 | 2026-12-25 | `4c5464210` | Local (Vitest) | passou | PR da Trilha e da troca de passkey; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E7 | 2026-12-25 | `2d67f7df7` | dev (Playwright, deploy de `353d2e618`) | passou | PR da jornada da troca de passkey; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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

Em C01, a jornada 03 prova em dev, com o Cognito real: quem entra com a senha e o código cadastra outra passkey, remove a perdida e volta a entrar com a nova. A jornada 05 prova C02 em dev, no painel e no cliente MCP, até o convite novo, que vai por e-mail.
