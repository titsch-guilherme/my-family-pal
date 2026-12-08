---
id: RN-ALI-MACRO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-07
---

# regras-de-negocio — macros-por-membro

Dado de saúde (e de dependente): ver `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-ALI-MACRO-001 | A **meta de macros** é a quantidade **diária** de proteína, carboidrato e gordura, em gramas, de **um** membro. Cada membro tem no máximo uma meta ativa. Ela é opcional. | pedido (iteração 1); [sugestão ALI-P-16] | RF-ALI-MACRO-001, -002 |
| RN-ALI-MACRO-002 | Cada macro é opcional, mas ao menos um deve ser informado. Valores: de 0 a 999 g, inteiros. **Calorias derivadas** = 4 × proteína + 4 × carboidrato + 9 × gordura, mostradas só quando os três macros estão definidos. A cobertura (`RN-ALI-CARDAPIO-005`) considera apenas os macros definidos. | pedido (visão: "160 g de proteína por dia"); [sugestão ALI-P-02] | RF-ALI-MACRO-001, -002 |
| RN-ALI-MACRO-003 | **Quem define:** o próprio membro adulto sobre a própria meta; o **responsável** sobre a meta do dependente (autonomia total, sem aprovação do dependente, mesmo com conta vinculada: `RN-IDF-MEMBRO-005`). Dependente com conta vinculada vê e altera a própria meta (revisto em 2026-12-08, revisão r01); o responsável continua podendo alterá-la. Um adulto (administrador ou membro) **pode definir e alterar a meta de outro adulto**, sem delegação (`RN-IDF-MEMBRO-012`). | pedido (iteração 3); (decidido em 2026-12-07, PQ-026); (decidido em 2026-12-07, PQ-028 e PQ-144) | RF-ALI-MACRO-001 a -003 |
| RN-ALI-MACRO-004 | O app não calcula, não sugere e não valida metas do ponto de vista nutricional (inclusive de crianças). Exibe o aviso de que não substitui profissional de saúde na primeira definição e na edição. | [sugestão ALI-P-15] | RF-ALI-MACRO-001, -002 |
| RN-ALI-MACRO-005 | Membro **sem meta** não entra no cálculo do cardápio: come 1 porção padrão em cada refeição e aparece como "sem meta". | pedido (iteração 1: "todos os membros que têm meta"); [sugestão ALI-P-04] | RF-ALI-MACRO-003 |
| RN-ALI-MACRO-006 | **Visibilidade:** o valor da meta é visto pelo próprio membro, por **todos os adultos da família** e, no caso de dependente, pelos responsáveis (dependente segue só com os responsáveis). Dependente com conta vê só a própria. Vale para tela e assistente; operadores do backoffice não veem metas. | (decidido em 2026-12-07, PQ-028 e PQ-144; substitui a sugestão `ALI-P-17` de mostrar só a cobertura em % a outros adultos) | RF-ALI-MACRO-007 |
| RN-ALI-MACRO-007 | **Sem delegação:** não há concessão nem revogação de acesso entre adultos; todos os adultos já veem e alteram a meta uns dos outros (`RN-ALI-MACRO-003`, `-006`). Alterações feitas por outra pessoa são registradas com o autor (`RN-ALI-MACRO-010`). | (decidido em 2026-12-07, PQ-028 e PQ-144; anula `ALI-P-19`) | RF-ALI-MACRO-006 |
| RN-ALI-MACRO-008 | Remover a meta tira o membro dos cálculos seguintes; cardápios aprovados não mudam. Membro removido ou que sai da família perde as metas conforme `RN-IDF-FAMILIA-008` e `-011` (exclusão ou exportação, `IDF-P-11`; na exclusão da conta, `RN-IDF-AUTH-010`). | derivado; `IDF-P-11` | RF-ALI-MACRO-005 |
| RN-ALI-MACRO-009 | Alterar a meta não modifica cardápios aprovados (guardam a cobertura da aprovação). O cardápio em rascunho recalcula a cobertura com a meta vigente e avisa que o planejamento pode ser refeito. | [sugestão ALI-P-16] | RF-ALI-MACRO-004 |
| RN-ALI-MACRO-010 | Cada alteração gera uma **versão** com data, valores e autor. O histórico é visível ao dono da meta, aos demais adultos e ao responsável (no caso do dependente). Retenção: privacidade. | [sugestão ALI-P-16] | RF-ALI-MACRO-004, -008 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Aviso ao definir meta | "O My Family Pal não substitui orientação de nutricionista ou médico." |
| Nenhum macro informado | "Informe ao menos um macro." |
| Sem meta | "Sem meta definida. Você não entra no cálculo do cardápio." |
