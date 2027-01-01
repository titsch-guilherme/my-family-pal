---
id: VAL-RF-IA-CARDAPIO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/cardapio-por-pedido/historias-de-usuario]
afeta: [api-agente, web-app]
rf: RF-IA-CARDAPIO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-IA-CARDAPIO-001 Gerar o cardápio da semana com pedidos

Requisito: [RF-IA-CARDAPIO-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/cardapio-por-pedido/historias-de-usuario/README.md#rf-ia-cardapio-001--gerar-o-cardápio-da-semana-com-pedidos) · capacidade `cardapio-por-pedido` · matriz: [RF-IA-CARDAPIO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CARDAPIO-001` | `37cf93257b2935d6` | — |
| Cenário | `Excluir um ingrediente ou uma categoria` | `9bfa5c7c042147ed` | — |
| Cenário | `Fixar uma receita` | `783d3e691ae297fd` | — |
| Cenário | `Limitar o tempo de preparo` | `eff15fc0d568d6bd` | — |
| Cenário | `Cartão do cardápio` | `c3a819b575362991` | — |
| Cenário | `Pedido que não pode ser atendido` | `644b5a823986e959` | — |
| Cenário | `Receita pedida não existe` | `1651e371cb3a8787` | — |
| Cenário | `Pedido que o app não sabe aplicar` | `3892971a8f5ab5fa` | — |
| Cenário | `Substituir um cardápio existente` | `b35306ee1f069313` | — |
| Cenário | `Restrições permanentes continuam valendo` | `4024ccc8f7f7b86c` | — |
| RN | `RN-IA-CARDAPIO-001` | `46ddd9de6f2e7648` | — |
| RN | `RN-IA-CARDAPIO-002` | `542f11ebc2976ef3` | — |
| RN | `RN-IA-CARDAPIO-003` | `fa476d2d790bf867` | — |
| RN | `RN-IA-CARDAPIO-004` | `44d0d2598c48c901` | — |
| RN | `RN-IA-CARDAPIO-005` | `6c21af7fd68e9e5e` | — |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `ef9f23e8cffd8809` | — |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` | — |
| Tela | `assistente-ia/Assistente` | `e3676d7e48902c4b` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `ChatBubble` | `67acb76a2d00f116` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `Composer` | `87b07821f778a31d` | — |
| Componente | `ConfirmCard` | `ea39d622ca63897c` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProposalCard` | `13e998fd1685dcf7` | — |
| Componente | `RestTimer` | `863e1849bde4e57a` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Componente | `ViewCard` | `afaced133da0ed21` | — |
| Componente | `WorkoutCoach` | `9185ee181e1e1f1e` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CARDAPIO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Excluir um ingrediente ou uma categoria | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Excluir um ingrediente ou uma categoria | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Fixar uma receita | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Fixar uma receita | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Limitar o tempo de preparo | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Limitar o tempo de preparo | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Cartão do cardápio | agente | unitário | `codigo/servicos/api-agente/tests/conversations/menu.test.ts` | Local (Vitest) | E2 | passou |
| C04 Cartão do cardápio | agente | mockado | `codigo/servicos/api-agente/tests/conversations/menu.test.ts` | Local (Vitest) | E2 | passou |
| C04 Cartão do cardápio | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/cardapio-e-tentativas.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Cartão do cardápio | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C04 Cartão do cardápio | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/08-cardapio-espera-e-conexao.yaml` | dev | E3 | passou |
| C05 Pedido que não pode ser atendido | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C05 Pedido que não pode ser atendido | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Receita pedida não existe | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C06 Receita pedida não existe | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Pedido que o app não sabe aplicar | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C07 Pedido que o app não sabe aplicar | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Substituir um cardápio existente | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C08 Substituir um cardápio existente | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C09 Restrições permanentes continuam valendo | agente | unitário | `codigo/servicos/api-agente/tests/conversations/menu.test.ts` | Local (Vitest) | E2 | passou |
| C09 Restrições permanentes continuam valendo | web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `72031b5d` | Local Linux (nuvem): Vitest (web-app: assistant 134) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#587; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-24 | `e5a3872d1` | Local Linux (nuvem): Vitest (api-agente 560; web-app: assistant 150) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#617; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2027-01-01 | `995bd1ce8d` | dev | passou | PR titsch-guilherme/my-family-pal#1211; jornada 04/08 do Android no emulador, com o app de dev desse commit, o lote dos PRs 1219 e 1211 |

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

Nenhum.
