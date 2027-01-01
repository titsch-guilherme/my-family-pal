---
id: UA-ALI-DIARIO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-31
---

# uso-via-assistente — diario-alimentar

**Adiado em 2026-12-12** (revisão r02 do módulo 02). O ADR-0024 (provedor de LLM) foi rejeitado com o pedido "adiar, remover usecases e requisitos que precisem de LLM" e segue adiado (`ADI-001`). Sem o modelo de linguagem não há assistente, então esta capacidade **não tem ferramentas do assistente** na primeira implementação: tudo é feito pelas telas do app.

As ferramentas, os exemplos de pedido e os cenários que estavam aqui continuam no histórico do git (versão de 2026-12-12 da branch `claude/project-thread-18g3yx`, antes da rodada r03) e voltam a ser escritos quando o módulo `04-assistente-ia` for desenvolvido. As regras de permissão das telas valem igual para o assistente quando ele existir.

## Proposta de 2026-12-27

| Requisito | Pelo assistente |
|---|---|
| RF-ALI-DIARIO-018 | "O que eu comi no almoço?" responde com o prato e os ingredientes, porque a consulta do diário passa a trazê-los. |
| RF-ALI-DIARIO-019 | "Comi o almoço do cardápio, mas com 60 g de arroz e sem creme de leite": a ferramenta de registrar recebe a quantidade de cada ingrediente citado (`log_planned_meal`, `log_food`), e a resposta lista os ingredientes registrados. Quantidade zero tira o ingrediente só do registro. A barra é só da tela. |
| RF-ALI-DIARIO-020 | "Muda o café na padaria para 300 calorias": `update_diary_entry` recebe só o valor citado, e os outros ficam como estão. A resposta mostra o registro com os valores novos. |
| RF-ALI-DIARIO-021 | Não se aplica: é o comportamento das telas do app. O assistente só responde depois que o registro terminou. |
