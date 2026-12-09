---
id: RN-SAU-PROGRESSO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude]
atualizado: 2026-12-07
---

# regras-de-negocio — progresso

Dado de saúde (e de dependente): `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-SAU-PROGRESSO-001 | Um **registro de progresso** pertence a um **membro** e a uma **medida** (peso corporal, medida corporal com nome, ou desempenho com nome e unidade; `RN-SAU-OBJETIVO-002`) e conta para os objetivos ativos dessa medida, se houver (decidido em 2026-12-09, SAU-P-07). Tem: valor (maior que 0, até duas casas decimais, na unidade da medida), data (padrão: hoje), nota opcional (até 200 caracteres) e autor. Unidades só métricas nesta fase. | protótipo; (decidido em 2026-12-09, SAU-P-09) | RF-SAU-PROGRESSO-001 |
| RN-SAU-PROGRESSO-002 | **Quem registra:** o próprio membro adulto; o responsável, no caso de dependente; dependente com conta vinculada registra apenas o **próprio** progresso. Dependente não registra para outros membros. Todo adulto registra e edita progresso e medidas de outro adulto, sem delegação (`RN-SAU-TREINO-008`). | pedido (iteração 3); (decidido em 2026-12-07, PQ-026); (decidido em 2026-12-07, PQ-028 e PQ-144) | RF-SAU-PROGRESSO-001, -006 |
| RN-SAU-PROGRESSO-003 | A data não pode ser futura. Pode haver mais de um registro no mesmo dia; o **valor atual** do objetivo é o registro de data mais recente (em empate, o último criado). | (decidido em 2026-12-09, SAU-P-08) | RF-SAU-PROGRESSO-001 |
| RN-SAU-PROGRESSO-004 | Após cada registro, edição ou exclusão, o valor atual, o % concluído e o aviso de alvo atingido (`RN-SAU-OBJETIVO-005`) são recalculados. | derivado | RF-SAU-PROGRESSO-001, -003, -004 |
| RN-SAU-PROGRESSO-005 | O **histórico** lista todos os registros por data. O **gráfico** mostra, por padrão, os últimos 2 meses (ou o que houver) com o alvo como referência; o período pode ser ampliado. | protótipo ("8 semanas") | RF-SAU-PROGRESSO-002 |
| RN-SAU-PROGRESSO-006 | **Editar** registros: o próprio dono ou o responsável (dependente). Dependente com conta vinculada não edita nem exclui. Alterações de registro mantêm autor e data de criação originais e guardam quem editou. | derivado; (decidido em 2026-12-07, PQ-026) | RF-SAU-PROGRESSO-003, -004 |
| RN-SAU-PROGRESSO-007 | **Excluir** um registro: exclusão por item, confirmação simples. O registro inicial do objetivo não pode ser excluído isoladamente (edite-o ou exclua o objetivo). | derivado; `RN-IA-LIMITES-005` | RF-SAU-PROGRESSO-004 |
| RN-SAU-PROGRESSO-008 | **Registro sem objetivo:** permitido, só para manter o histórico da medida; objetivo e registro não precisam existir juntos. Sem objetivo ativo da medida, o app (e o assistente) **sugere** criar um, sem exigir ("Agora não" mantém o registro). Com um ou mais objetivos ativos da medida, o registro conta para todos, sem perguntar. Um objetivo criado depois sugere como valor inicial o registro mais recente da medida e mostra no histórico os registros anteriores. | (decidido em 2026-12-09, SAU-P-07; revisão r01) | RF-SAU-PROGRESSO-005 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Data futura | "A data não pode ser depois de hoje." |
| Registro sem objetivo | "Registrado: {valor} em {data}. Quer criar um objetivo de {tipo}?" (ações: "Criar objetivo", "Agora não") |
| Excluir registro inicial | "Este é o registro inicial do objetivo. Edite o valor ou exclua o objetivo." |
