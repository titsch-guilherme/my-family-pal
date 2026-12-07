---
id: RN-ALI-MACRO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-07
---

# regras-de-negocio — macros-por-membro

Dado de saúde (e de menor): ver `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-ALI-MACRO-001 | A **meta de macros** é a quantidade **diária** de proteína, carboidrato e gordura, em gramas, de **um** membro. Cada membro tem no máximo uma meta ativa. Ela é opcional. | pedido (iteração 1); [sugestão ALI-P-16] | RF-ALI-MACRO-001, -002 |
| RN-ALI-MACRO-002 | Cada macro é opcional, mas ao menos um deve ser informado. Valores: de 0 a 999 g, inteiros. **Calorias derivadas** = 4 × proteína + 4 × carboidrato + 9 × gordura, mostradas só quando os três macros estão definidos. A cobertura (`RN-ALI-CARDAPIO-005`) considera apenas os macros definidos. | pedido (visão: "160 g de proteína por dia"); [sugestão ALI-P-02] | RF-ALI-MACRO-001, -002 |
| RN-ALI-MACRO-003 | **Quem define:** o próprio membro adulto sobre a própria meta; o **responsável** sobre a meta do menor (autonomia total, sem aprovação do menor, mesmo com conta vinculada: `RN-IDF-MEMBRO-005`). Menor com conta vinculada vê a própria meta, mas não a altera. Administrador **não** define a meta de outro adulto, salvo delegação. | pedido (iteração 3); [sugestão IDF-P-09]; [sugestão ALI-P-19] | RF-ALI-MACRO-001 a -003 |
| RN-ALI-MACRO-004 | O app não calcula, não sugere e não valida metas do ponto de vista nutricional (inclusive de crianças). Exibe o aviso de que não substitui profissional de saúde na primeira definição e na edição. | [sugestão ALI-P-15] | RF-ALI-MACRO-001, -002 |
| RN-ALI-MACRO-005 | Membro **sem meta** não entra no cálculo do cardápio: come 1 porção padrão em cada refeição e aparece como "sem meta". | pedido (iteração 1: "todos os membros que têm meta"); [sugestão ALI-P-04] | RF-ALI-MACRO-003 |
| RN-ALI-MACRO-006 | **Visibilidade:** o valor da meta é visto só pelo próprio membro e, no caso de menor, pelos responsáveis. Os demais adultos veem somente a **cobertura em %** do membro no cardápio. Menor com conta vê só a própria. Vale para tela, assistente e backoffice (operadores não veem metas). | `IDF-P-12`; [sugestão ALI-P-17] | RF-ALI-MACRO-007 |
| RN-ALI-MACRO-007 | **Delegação** [sugestão ALI-P-19]: um adulto pode conceder a outro adulto da família o direito de ver e alterar sua meta; é pessoal, explícita, revogável a qualquer momento e vale na hora, em todos os canais. Alterações feitas por outra pessoa são registradas com o autor. Enquanto não decidida, nenhuma delegação existe. | [sugestão ALI-P-19] | RF-ALI-MACRO-006 |
| RN-ALI-MACRO-008 | Remover a meta tira o membro dos cálculos seguintes; cardápios aprovados não mudam. Membro removido ou que sai da família perde as metas conforme `RN-IDF-FAMILIA-008` e `-011` (exclusão ou exportação, `IDF-P-11`). | derivado; `IDF-P-11` | RF-ALI-MACRO-005 |
| RN-ALI-MACRO-009 | Alterar a meta não modifica cardápios aprovados (guardam a cobertura da aprovação). O cardápio em rascunho recalcula a cobertura com a meta vigente e avisa que o planejamento pode ser refeito. | [sugestão ALI-P-16] | RF-ALI-MACRO-004 |
| RN-ALI-MACRO-010 | Cada alteração gera uma **versão** com data, valores e autor. O histórico é visível ao dono da meta (e ao responsável, no caso do menor). Retenção: privacidade. | [sugestão ALI-P-16] | RF-ALI-MACRO-004, -008 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Aviso ao definir meta | "O My Family Pal não substitui orientação de nutricionista ou médico." |
| Nenhum macro informado | "Informe ao menos um macro." |
| Sem meta | "Sem meta definida. Você não entra no cálculo do cardápio." |
| Outro adulto tenta ver a meta | "Você pode ver só quanto do alvo de {nome} o cardápio atende." |
