---
id: RN-IA-REGISTRO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar]
afeta: [api-agente, servico-alimentacao]
atualizado: 2026-12-13
---

# regras-de-negocio — registro-alimentar

Dado de saúde: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Depende de `IA-P-14` (era ALI-P-33, `ADI-013`).

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IA-REGISTRO-001 | **Só itens do catálogo:** cada item da descrição vira um registro de um alimento ou receita encontrado com `search_foods` ou `search_recipes` (família primeiro). Item sem correspondência nunca recebe valores estimados pelo modelo: fica de fora ou vira calorias rápidas com o número dito pela pessoa. Os valores nutricionais do cartão são calculados pelo serviço a partir do catálogo. | (decidido em 2026-12-13, `IA-P-14`); `RN-ALI-DIARIO-001` | RF-IA-REGISTRO-001 |
| RN-IA-REGISTRO-002 | **Quantidade:** usa a medida e a quantidade ditas; sem quantidade, usa a medida padrão do alimento (1 unidade, 1 porção) e marca o item no cartão. Conversões seguem as medidas do alimento (`RN-ALI-ALIMENTO-013`). | (decidido em 2026-12-13, `IA-P-14`) | RF-IA-REGISTRO-001 |
| RN-IA-REGISTRO-003 | **Refeição e dia:** os ditos pela pessoa; sem menção, a janela do horário atual (`RN-INI-RESUMO-003`) e hoje. Dia futuro não é aceito (`RN-ALI-DIARIO-005`). | `RN-ALI-DIARIO-002` | RF-IA-REGISTRO-001 |
| RN-IA-REGISTRO-004 | **Proposta por cartão:** nada é registrado antes do toque em "Registrar". "Ajustar" leva o foco ao campo de mensagem para a pessoa dizer o que muda (item, quantidade, refeição); cada ajuste gera uma proposta nova. A proposta vale 30 minutos e segue `RN-IA-PLANOS-006`. | `RN-IA-LIMITES-005`; (decidido em 2026-12-13, `IA-P-19`) | RF-IA-REGISTRO-001 |
| RN-IA-REGISTRO-005 | **Para quem:** o membro-alvo é o usuário do chat, ou o membro citado se o usuário pode editar o diário dele (`RN-ALI-DIARIO-008`). Avisos de restrição do membro-alvo aparecem no cartão. | `RN-ALI-DIARIO-008`, `-012` | RF-IA-REGISTRO-001 |
| RN-IA-REGISTRO-006 | **Tudo ou nada:** os itens da proposta são registrados de uma vez (ADR-0054). Até 20 itens por proposta. "Comi o planejado" não usa proposta: é um registro direto (`log_planned_meal`), com "Desfazer". | ADR-0054 | RF-IA-REGISTRO-001 |

## Mensagens ao usuário

Textos no [catálogo de textos](../../../../_artefatos/catalogo-de-textos/README.md), chaves `assistant.proposal.*`.

| Situação | Mensagem |
|---|---|
| Medida padrão usada | "Medida padrão" (marca no item) |
| Item não encontrado | "Não encontrado" (marca no item) |
| Falha ao registrar | "Não consegui registrar. Nada foi alterado." |
