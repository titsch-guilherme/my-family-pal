---
id: VAL-RF-BKO-ACESSO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario]
afeta: []
rf: RF-BKO-ACESSO-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-BKO-ACESSO-005 Sessão com prazo e saída

Requisito: [RF-BKO-ACESSO-005](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-005--sessão-com-prazo-e-saída) · capacidade `acesso-de-operadores` · matriz: [RF-BKO-ACESSO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-ACESSO-005` | `c5ca3b956091ea66` | — |
| Cenário | `Ociosidade` | `72c7ab586c93bc2e` | — |
| Cenário | `Prazo máximo` | `373b46219c79c3cd` | — |
| Cenário | `Sair` | `eec7170ef6efa2bb` | — |
| RN | `RN-BKO-ACESSO-004` | `ded9952d2d832281` | — |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminSignOutEverywhere.v1.json` | `b4e369421d71e638` | — |
| Tela | `backoffice/Entrar` | `4084071cc89e71ce` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-ACESSO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ociosidade |  |  |  |  |  |  |
| C01 Ociosidade | bko | — | N/A — o prazo de 30 minutos sem uso é do painel | — | — | — |
| C02 Prazo máximo |  |  |  |  |  |  |
| C03 Sair |  |  |  |  |  |  |
| C03 Sair | bko | — | N/A — "Sair" encerra a sessão no painel e no Cognito | — | — | — |
| C02 Prazo máximo | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/operators.test.ts` | Local (Vitest) | E1 | passou |
| C01 Ociosidade | admin | mockado | `codigo/apps/web-admin-app/tests/operator-access.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Ociosidade | admin | screenshot (Chromium, captura `bko-entrar-sessao-expirada`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |
| C02 Prazo máximo | admin | mockado | `codigo/apps/web-admin-app/tests/operator-access.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Sair | admin | mockado | `codigo/apps/web-admin-app/tests/operator-access.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `dcda3a9c3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#477; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `b14a633af` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#481; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-24 | `be4516f3c` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#PENDENTE; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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

O serviço prova o seu lado de C02 (linhas `bko`), com o pool em memória, e o painel prova os três casos com a API simulada. E3 refaz C01 com o aviso em todas as abas. Falta a jornada E2E contra dev, que espera o painel hospedado.
