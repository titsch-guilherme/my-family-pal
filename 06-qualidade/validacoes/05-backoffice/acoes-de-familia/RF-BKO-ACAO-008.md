---
id: VAL-RF-BKO-ACAO-008
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/historias-de-usuario]
afeta: [servico-identidade-familia, web-admin-app]
rf: RF-BKO-ACAO-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-ACAO-008 Excluir a conta a pedido do titular

Requisito: [RF-BKO-ACAO-008](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/historias-de-usuario/README.md#rf-bko-acao-008--excluir-a-conta-a-pedido-do-titular) · capacidade `acoes-de-familia` · matriz: [RF-BKO-ACAO-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-ACAO-008` | `6e21a87e8bb7767a` | — |
| Cenário | `Excluir conta` | `c3ea5f2c1b91dd70` | — |
| Cenário | `Único administrador com outros adultos` | `329ccbc3e46f681d` | — |
| Cenário | `Sem desfazer` | `aa6bb5bf2390ca03` | — |
| RN | `RN-BKO-ACAO-002` | `31d12048dd707698` | — |
| RN | `RN-BKO-ACAO-004` | `197983932f6f9c80` | — |
| RN | `RN-BKO-ACAO-005` | `b304a608f5d008cb` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminDeleteUserAccount.v1.json` | `e36db12c67100b10` | — |
| Tela | `backoffice/FichaUsuario` | `3391510ecc24e5e6` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `InlineConfirm` | `77a0f4211b0b008b` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Fluxo | `backoffice/01-atender-suporte` | `03634ee6ec36aab4` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-ACAO-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Excluir conta | id-fam, admin |  |  |  |  |  |
| C02 Único administrador com outros adultos | id-fam, admin |  |  |  |  |  |
| C03 Sem desfazer | id-fam, admin |  |  |  |  |  |
| C01 Excluir conta | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-008.test.ts` | Local (Vitest) | E1 | passou |
| C02 Único administrador com outros adultos | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-008.test.ts` | Local (Vitest) | E1 | passou |
| C03 Sem desfazer | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-008.test.ts` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `e8be04cf` | Local (Vitest) | passou | PR da exclusão de conta pelo backoffice; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-25 | `cb9f35e9` | Local (Vitest) | passou | PR das pendências das revisões; a trilha diz quando a família foi excluída junto |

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

- Digitar o e-mail antes de excluir é da tela (`admin`); o serviço exige a passkey, a segunda etapa e o número do pedido.
