---
id: VAL-RF-BKO-ACAO-006
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/historias-de-usuario]
afeta: [servico-identidade-familia, web-admin-app]
rf: RF-BKO-ACAO-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-ACAO-006 Remover membro da família

Requisito: [RF-BKO-ACAO-006](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/historias-de-usuario/README.md#rf-bko-acao-006--remover-membro-da-família) · capacidade `acoes-de-familia` · matriz: [RF-BKO-ACAO-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-ACAO-006` | `a35e34df5377e4f6` | — |
| Cenário | `Remover adulto` | `7975972864e8afc9` | — |
| Cenário | `Remover dependente` | `ea3c5e0ba8fa13c3` | — |
| Cenário | `Último administrador` | `b739cc7375cb59b8` | — |
| RN | `RN-BKO-ACAO-002` | `31d12048dd707698` | — |
| RN | `RN-BKO-ACAO-004` | `197983932f6f9c80` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminRemoveMember.v1.json` | `d9869123666d822e` | — |
| Tela | `backoffice/FichaFamilia` | `734932175d52b998` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `InlineConfirm` | `77a0f4211b0b008b` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Fluxo | `backoffice/01-atender-suporte` | `03634ee6ec36aab4` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-ACAO-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Remover adulto | id-fam, admin |  |  |  |  |  |
| C02 Remover dependente | id-fam, admin |  |  |  |  |  |
| C03 Último administrador | id-fam, admin |  |  |  |  |  |
| C01 Remover adulto | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-006.test.ts` | Local (Vitest) | E1 | passou |
| C02 Remover dependente | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-006.test.ts` | Local (Vitest) | E1 | passou |
| C03 Último administrador | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-006.test.ts` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `7738adaf` | Local (Vitest) | passou | PR do serviço das ações de família; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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

- Digitar o nome antes de remover um dependente é da tela (`admin`); o serviço exige a passkey e a segunda etapa.
