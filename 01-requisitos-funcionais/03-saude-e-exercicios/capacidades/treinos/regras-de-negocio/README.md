---
id: RN-SAU-TREINO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude]
atualizado: 2026-12-07
---

# regras-de-negocio — treinos

Dado de saúde (e de menor): `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-SAU-TREINO-001 | Um **treino** pertence a **um membro**. Tem nome (1 a 60 caracteres, obrigatório; ex.: "Treino A — Peito e tríceps"), duração estimada em minutos (opcional, 1 a 300) e uma lista ordenada de exercícios (1 a 50). | protótipo; pedido (iteração 1) | RF-SAU-TREINO-001, -003 |
| RN-SAU-TREINO-002 | **Quem vê e altera:** o próprio membro adulto; o responsável, no caso de menor (autonomia total, `RN-IDF-MEMBRO-005`). Menor com conta vinculada vê os próprios treinos e registra sessões, mas não cria, edita nem exclui [sugestão IDF-P-09]. Nenhum adulto vê ou altera os treinos de outro adulto, nem o administrador, salvo delegação [sugestão SAU-P-01]. | pedido (iteração 3); `IDF-P-12` | RF-SAU-TREINO-001, -008 |
| RN-SAU-TREINO-003 | Um **exercício** tem nome livre (1 a 80), séries (1 a 20) e **repetições (1 a 200) ou duração** (em segundos, 1 a 7200), e carga opcional em kg (0 a 999, uma casa decimal). Não há biblioteca de exercícios nesta fase. | protótipo; glossário ("séries, repetições ou duração"); [sugestão SAU-P-05], [sugestão SAU-P-09] | RF-SAU-TREINO-002, -003 |
| RN-SAU-TREINO-004 | Um treino precisa de ao menos um exercício para ser salvo. Nomes de treino podem repetir. | derivado | RF-SAU-TREINO-003, -004 |
| RN-SAU-TREINO-005 | **Plano semanal:** cada dia da semana tem zero ou um treino atribuído (dos treinos do próprio membro); o mesmo treino pode ocupar mais de um dia. Horário opcional por dia. O "próximo treino" é o próximo dia com treino, a partir de agora. Sem lembretes nesta fase. | protótipo; [sugestão SAU-P-03] | RF-SAU-TREINO-006 |
| RN-SAU-TREINO-006 | Uma **sessão** registra: treino, data e hora, duração em minutos (opcional) e, por exercício, carga e repetições realizadas (opcional). A sessão guarda o nome do treino e dos exercícios de quando foi feita; editar ou excluir o treino depois não altera as sessões. "Feito há N dias" vem da sessão mais recente. | protótipo; [sugestão SAU-P-04] | RF-SAU-TREINO-007 |
| RN-SAU-TREINO-007 | Excluir um treino o remove do plano semanal e mantém as sessões já registradas (histórico). Exclusão é por item, com confirmação simples. | derivado; `RN-IA-LIMITES-005` | RF-SAU-TREINO-005 |
| RN-SAU-TREINO-008 | **Delegação** [sugestão SAU-P-02]: o adulto dono dos dados concede a outro adulto da família o direito de ver e gerenciar seus treinos; é explícita, revogável e vale imediatamente em todos os canais; ações do delegado ficam registradas com o autor. Enquanto não decidida, não existe. | [sugestão SAU-P-02] | RF-SAU-TREINO-009 |
| RN-SAU-TREINO-009 | As mesmas permissões valem na tela e no assistente; a autoridade final é o serviço (`RN-IDF-MEMBRO-013`). | pedido (item 4.1.2) | todos |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Treino sem exercícios | "Adicione ao menos um exercício." |
| Exercício sem repetições nem duração | "Informe repetições ou duração." |
| Sem treinos | "Nenhum treino ainda." |
