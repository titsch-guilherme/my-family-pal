---
id: RN-IA-PLANOS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino]
afeta: [api-agente, servico-saude]
atualizado: 2026-12-09
---

# regras-de-negocio — planos-de-treino

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IA-PLANOS-001 | A proposta é montada **só a pedido** da pessoa; o assistente não oferece planos sem ser perguntado. Ela usa: o pedido (objetivo, dias, tempo por treino, equipamento), os treinos e o histórico do membro-alvo e a biblioteca de exercícios. Falta de informação vira pergunta curta, uma de cada vez. | pedido (2026-12-09, `SAU-P-14`); [sugestão IA-P-13] | RF-IA-PLANOS-001 |
| RN-IA-PLANOS-002 | A proposta segue o formato do módulo 03: modelo semanal ou por estrutura (`RN-SAU-TREINO-010`), treinos com exercícios da biblioteca, séries, alvos, descanso e supersets válidos (`RN-SAU-TREINO-003`, `-011`, `-013`, `-015`). Exercícios só da biblioteca (base ou da família); o assistente não inventa exercício. | derivado | RF-IA-PLANOS-001 |
| RN-IA-PLANOS-003 | **Nada é salvo sem confirmação:** a proposta é um rascunho na conversa até "Salvar plano" (confirmação simples, `RN-IA-LIMITES-005`). Salvar cria os treinos e o plano com as ferramentas do módulo 03 e as mesmas validações e permissões da interface (`RN-IA-LIMITES-003`). | `RN-IA-LIMITES-003`, `-005` | RF-IA-PLANOS-001 |
| RN-IA-PLANOS-004 | **Não é recomendação de saúde:** toda proposta traz o aviso de que é sugestão e não substitui profissional de educação física ou de saúde. O assistente não sugere cargas sem histórico do exercício, não promete resultado e não trata dor ou lesão: nesses casos, orienta procurar um profissional e não monta o plano. | `SAU-P-11` (padrão dos objetivos de dependentes); `RN-SAU-OBJETIVO-009` | RF-IA-PLANOS-001 |
| RN-IA-PLANOS-005 | **Para quem:** o assistente monta propostas para quem o usuário do chat pode alterar (`RN-SAU-TREINO-002`): o próprio, outro adulto e dependentes de quem é responsável. Para dependente, a proposta mostra o aviso de `RN-IA-PLANOS-004` em destaque. | `RN-SAU-TREINO-002`; `RN-IA-LIMITES-006` | RF-IA-PLANOS-001 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Aviso da proposta | "Esta é uma sugestão para você começar. Ela não substitui a orientação de um profissional de educação física ou de saúde." |
| Dor ou lesão no pedido | "Com dor ou lesão, o melhor é falar com um profissional antes. Posso registrar os treinos que ele indicar." |
