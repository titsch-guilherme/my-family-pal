---
id: RN-IA-REGISTRO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar]
afeta: [api-agente, servico-alimentacao]
atualizado: 2026-12-12
---

# regras-de-negocio — registro-alimentar

Dado de saúde: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Depende de (decidido em 2026-12-12, ALI-P-21) e (adiado, ALI-P-33, `ADI-013`).

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IA-REGISTRO-001 | **Só itens do catálogo:** cada item da descrição vira um registro de um alimento ou receita encontrado com `search_foods`/`search_recipes` (família primeiro). Item sem correspondência nunca recebe valores estimados pelo modelo: fica de fora ou vira calorias rápidas com o número dito pela pessoa. | (adiado, ALI-P-33, `ADI-013`); `RN-ALI-DIARIO-001` | RF-IA-REGISTRO-001 |
| RN-IA-REGISTRO-002 | **Quantidade:** usa a medida e a quantidade ditas; sem quantidade, usa a medida padrão do alimento (1 unidade, 1 porção) e diz isso no cartão. Conversões seguem as medidas do alimento (`RN-ALI-ALIMENTO-013`). | (adiado, ALI-P-33, `ADI-013`) | RF-IA-REGISTRO-001 |
| RN-IA-REGISTRO-003 | **Refeição e dia:** os ditos pela pessoa; sem menção, a janela do horário atual (`RN-INI-RESUMO-003`) e hoje. Dia futuro não é aceito (`RN-ALI-DIARIO-005`). | `RN-ALI-DIARIO-002` | RF-IA-REGISTRO-001 |
| RN-IA-REGISTRO-004 | **Confirmação por cartão:** nada é registrado antes do toque em "Registrar" no cartão (confirmação simples, `RN-IA-LIMITES-005`, válida por 5 minutos, PQ-040). "Ajustar" permite mudar item, quantidade e refeição no próprio cartão. | `RN-IA-LIMITES-005` | RF-IA-REGISTRO-001 |
| RN-IA-REGISTRO-005 | **Para quem:** o membro-alvo é o usuário do chat, ou o membro citado se o usuário pode editar o diário dele (`RN-ALI-DIARIO-008`). Avisos de restrição do membro-alvo aparecem no cartão. | `RN-ALI-DIARIO-008`, `-012` | RF-IA-REGISTRO-001 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Medida padrão usada | "Usei 1 {medida} porque você não disse a quantidade." |
| Item não encontrado | "Não achei {item} no catálogo. Quer registrar só as calorias?" |
