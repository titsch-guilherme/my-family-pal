---
id: RN-IA-PLANOS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino]
afeta: [api-agente, servico-saude]
atualizado: 2026-12-13
---

# regras-de-negocio — planos-de-treino

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IA-PLANOS-001 | A proposta é montada **só a pedido** da pessoa; o assistente não oferece planos sem ser perguntado. Ela usa: o pedido (objetivo, dias, tempo por treino, equipamento), os treinos e o histórico do membro-alvo e a biblioteca de exercícios. Falta de informação vira pergunta curta, uma de cada vez. | pedido (2026-12-09, `SAU-P-14`); (decidido em 2026-12-13, `IA-P-13`) | RF-IA-PLANOS-001 |
| RN-IA-PLANOS-002 | A proposta segue o formato do módulo 03: modelo semanal ou por estrutura (`RN-SAU-TREINO-010`), treinos com exercícios da biblioteca, séries, alvos, descanso e supersets válidos (`RN-SAU-TREINO-003`, `-011`, `-013`, `-015`). Exercícios só da biblioteca (base ou da família); o assistente não inventa exercício. O sistema valida a proposta contra o schema dos commands e contra a biblioteca antes de mostrar; se não passa, pede outra ao modelo (até 2 vezes) e, se ainda falhar, informa que não conseguiu montar. | derivado; ADR-0054 | RF-IA-PLANOS-001 |
| RN-IA-PLANOS-003 | **Nada é salvo sem o toque:** a proposta é um rascunho na conversa até "Salvar plano". Salvar cria os treinos e o plano com as mesmas validações e permissões da interface (`RN-IA-LIMITES-003`), de uma vez: ou tudo é salvo, ou nada (ADR-0054). | `RN-IA-LIMITES-003`, `-005` | RF-IA-PLANOS-001 |
| RN-IA-PLANOS-004 | **Não é recomendação de saúde:** toda proposta traz o aviso de que é sugestão e não substitui profissional de educação física ou de saúde. O assistente não sugere cargas sem histórico do exercício, não promete resultado e não trata dor ou lesão: nesses casos, orienta procurar um profissional e não monta o plano. | `SAU-P-11` (padrão dos objetivos de dependentes); `RN-SAU-OBJETIVO-009` | RF-IA-PLANOS-001 |
| RN-IA-PLANOS-005 | **Para quem:** o assistente monta propostas para quem o usuário do chat pode alterar (`RN-SAU-TREINO-002`): o próprio, outro adulto e dependentes de quem é responsável. Para dependente, a proposta mostra o aviso de `RN-IA-PLANOS-004` em destaque. | `RN-SAU-TREINO-002`; `RN-IA-LIMITES-008` | RF-IA-PLANOS-001 |
| RN-IA-PLANOS-006 | **Prazo e substituição:** uma proposta vale 30 minutos. Só uma proposta fica ativa por conversa: um ajuste gera outra e marca a anterior como substituída; outro pedido que não seja ajuste a expira. Ao salvar, o serviço confere as permissões de novo. | (decidido em 2026-12-13, `IA-P-19`) | RF-IA-PLANOS-001 |
| RN-IA-PLANOS-007 | **Limites da proposta:** até 7 treinos por plano e até 12 exercícios por treino (os mesmos limites do módulo 03). O cartão mostra tudo o que será salvo; nada fica escondido. | derivado | RF-IA-PLANOS-001 |

## Mensagens ao usuário

Textos no [catálogo de textos](../../../../_artefatos/catalogo-de-textos/README.md), chaves `assistant.proposal.*`.

| Situação | Mensagem |
|---|---|
| Aviso da proposta | "Esta é uma sugestão para você começar. Ela não substitui a orientação de um profissional de educação física ou de saúde." |
| Falha ao salvar | "Não consegui salvar o plano. Nada foi alterado." |
| Proposta expirada | "Esta proposta expirou" |
