---
id: UA-ALI-RESTRICAO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-12
---

# uso-via-assistente — preferencias-e-restricoes

**Adiado em 2026-12-12** (revisão r02 do módulo 02). O ADR-0024 (provedor de LLM) foi rejeitado com o pedido "adiar, remover usecases e requisitos que precisem de LLM" e segue adiado (`ADI-001`). Sem o modelo de linguagem não há assistente, então esta capacidade **não tem ferramentas do assistente** na primeira implementação: tudo é feito pelas telas do app.

As ferramentas, os exemplos de pedido e os cenários que estavam aqui continuam no histórico do git (versão de 2026-12-12 da branch `claude/project-thread-18g3yx`, antes da rodada r03) e voltam a ser escritos quando o módulo `04-assistente-ia` for desenvolvido. As regras de permissão das telas valem igual para o assistente quando ele existir.
