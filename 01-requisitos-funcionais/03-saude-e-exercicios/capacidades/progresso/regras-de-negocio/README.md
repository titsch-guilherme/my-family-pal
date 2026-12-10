---
id: RN-SAU-PROGRESSO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude]
atualizado: 2026-12-10
---

# regras-de-negocio — progresso

Dado de saúde (e de dependente): `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-SAU-PROGRESSO-001 | Um **registro de progresso** pertence a um **membro** e a uma **medida**: uma das medidas do catálogo [`ART-MEDIDAS`](../../../../_artefatos/catalogo-de-medidas/README.md) (peso; gordura corporal em %; circunferências em cm; dobras cutâneas em mm), ou uma medida de desempenho com nome e unidade (`RN-SAU-OBJETIVO-002`) e conta para os objetivos ativos dessa medida, se houver (decidido em 2026-12-09, SAU-P-07). Tem: valor (maior que 0, até duas casas decimais, na unidade da medida), data (padrão: hoje), nota opcional (até 200 caracteres) e autor. Unidades só métricas nesta fase. | protótipo; (decidido em 2026-12-09, SAU-P-09) | RF-SAU-PROGRESSO-001 |
| RN-SAU-PROGRESSO-002 | **Quem registra:** o próprio membro adulto; o responsável, no caso de dependente; dependente com conta vinculada registra apenas o **próprio** progresso. Dependente não registra para outros membros. Todo adulto registra e edita progresso e medidas de outro adulto, sem delegação (`RN-SAU-TREINO-008`). | pedido (iteração 3); (decidido em 2026-12-07, PQ-026); (decidido em 2026-12-07, PQ-028 e PQ-144) | RF-SAU-PROGRESSO-001, -006 |
| RN-SAU-PROGRESSO-003 | A data não pode ser futura. Pode haver mais de um registro no mesmo dia; o **valor atual** do objetivo é o registro de data mais recente (em empate, o último criado). | (decidido em 2026-12-09, SAU-P-08) | RF-SAU-PROGRESSO-001 |
| RN-SAU-PROGRESSO-004 | Após cada registro, edição ou exclusão, o valor atual, o % concluído e o aviso de alvo atingido (`RN-SAU-OBJETIVO-005`) são recalculados. | derivado | RF-SAU-PROGRESSO-001, -003, -004 |
| RN-SAU-PROGRESSO-005 | O **histórico** lista todos os registros por data. O **gráfico** mostra, por padrão, os últimos 2 meses (ou o que houver) com o alvo como referência; o período pode ser ampliado. | protótipo ("8 semanas") | RF-SAU-PROGRESSO-002 |
| RN-SAU-PROGRESSO-006 | **Editar** registros: o próprio dono ou o responsável (dependente). Dependente com conta vinculada não edita nem exclui. Alterações de registro mantêm autor e data de criação originais e guardam quem editou. | derivado; (decidido em 2026-12-07, PQ-026) | RF-SAU-PROGRESSO-003, -004 |
| RN-SAU-PROGRESSO-007 | **Excluir** um registro: exclusão por item, confirmação simples. O registro inicial do objetivo não pode ser excluído isoladamente (edite-o ou exclua o objetivo). | derivado; `RN-IA-LIMITES-005` | RF-SAU-PROGRESSO-004 |
| RN-SAU-PROGRESSO-008 | **Registro sem objetivo:** permitido, só para manter o histórico da medida; objetivo e registro não precisam existir juntos. Sem objetivo ativo da medida, o app (e o assistente) **sugere** criar um, sem exigir ("Agora não" mantém o registro). Com um ou mais objetivos ativos da medida, o registro conta para todos, sem perguntar. Um objetivo criado depois sugere como valor inicial o registro mais recente da medida e mostra no histórico os registros anteriores. | (decidido em 2026-12-09, SAU-P-07; revisão r01) | RF-SAU-PROGRESSO-005 |
| RN-SAU-PROGRESSO-009 | **Avaliação corporal:** um conjunto de medidas do catálogo registradas na mesma data, livre ou por **protocolo** (`ART-MEDIDAS`): 3 dobras de Jackson e Pollock (homens: peitoral, abdominal, coxa; mulheres: tríceps, supra-ilíaca, coxa), 7 dobras de Jackson e Pollock, ou circunferências completas. Cada medida vira um registro de progresso próprio (conta para os objetivos da medida), ligado à avaliação. No protocolo, todas as medidas são obrigatórias; na avaliação livre, ao menos uma. Dobras: lado direito, em mm, uma casa decimal, de 2 a 80 mm (a média de 3 medições é feita por quem mede); circunferências de 10 a 250 cm; a tela mostra o "como medir" de cada medida. Excluir a avaliação exclui os registros dela (confirmação simples). | pedido (2026-12-10, revisão r02 do módulo) | RF-SAU-PROGRESSO-007 |
| RN-SAU-PROGRESSO-010 | **Gordura corporal estimada** (decidido em 2026-12-10, SAU-P-25): ao salvar uma avaliação de 3 ou 7 dobras de um **adulto** (18 anos ou mais), o app calcula a densidade corporal pelas equações de Jackson e Pollock (conforme o protocolo e o sexo) e a gordura pela equação de Siri (495 ÷ densidade − 450), arredondada a 0,1%. Precisa de sexo e idade: se o perfil não tiver, a própria avaliação pergunta (só para o cálculo). O resultado é registrado em "Gordura corporal (%)" com a origem "estimado pelas dobras" e é sempre exibido com a palavra "estimado". Dependentes: sem estimativa (as equações são de adultos). Sem interpretação nem recomendação de saúde. | pedido (2026-12-10, revisão r02 do módulo); (decidido em 2026-12-10, SAU-P-25) | RF-SAU-PROGRESSO-008 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Data futura | "A data não pode ser depois de hoje." |
| Registro sem objetivo | "Registrado: {valor} em {data}. Quer criar um objetivo de {tipo}?" (ações: "Criar objetivo", "Agora não") |
| Excluir registro inicial | "Este é o registro inicial do objetivo. Edite o valor ou exclua o objetivo." |
