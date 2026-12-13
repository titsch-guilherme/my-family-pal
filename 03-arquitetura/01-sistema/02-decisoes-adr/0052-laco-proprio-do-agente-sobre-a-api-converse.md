---
id: ADR-0052
status: aprovado
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 03-arquitetura/02-por-componente/api-agente, ADR-0017, ADR-0024, ADR-0033, 08-governanca/backlog/perguntas-em-aberto.md (PQ-046)]
afeta: [api-agente]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # revisão holística (04-assistente-ia)
---

# ADR-0052 — Laço do agente próprio, em TypeScript, sobre a API Converse

## Contexto

A PQ-046 (laço próprio ou framework de agente) foi adiada junto com o ADR-0024. O módulo 04 agora define o comportamento com precisão: ferramentas filtradas por papel antes de o modelo vê-las, confirmação estruturada, propostas validadas, limite de iterações, cartões montados pelo sistema. Tudo isso é código que precisa ser nosso e testável, qualquer que seja o laço.

O que sobra para um framework é pouco: chamar o modelo, receber pedidos de ferramenta, devolver resultados, repetir.

## Decisão (proposta)

1. **Laço próprio e pequeno**, em TypeScript, dentro de `application/` do `api-agente`, sobre a porta `LLM` (adaptador para a API ConverseStream do Bedrock). Sem framework de agente no MVP.
2. **O modelo propõe; o executor decide.** Cada pedido de ferramenta passa, nesta ordem, por: ferramenta existe e foi oferecida neste turno; argumentos válidos pelo schema do contrato; contexto fixado pelo sistema (família e usuário nunca vêm do modelo); nível de confirmação. Só então a chamada sai, com o token do usuário (ADR-0017).
3. **Ferramentas geradas dos contratos:** o registro é montado na build a partir de `x-assistant` em `codigo/contratos`. Não existe definição de ferramenta escrita à mão para commands e queries.
4. **Limites do laço:** no máximo 8 chamadas de ferramenta por pedido e 60 segundos por turno; ao atingir, o turno termina com uma explicação. Consultas independentes podem rodar em paralelo; commands, nunca.
5. **Prompt versionado:** as instruções do sistema ficam em arquivo no repositório, com versão. A versão vai no registro de cada turno (`RNF-AGENTE-QUAL-003`).
6. **Modelo falso para testes:** a porta `LLM` tem um adaptador roteirizado, que devolve respostas e pedidos de ferramenta fixos. Os testes determinísticos do `api-agente` usam esse adaptador; nenhum deles chama um modelo de verdade (ADR-0053).

## Alternativas consideradas

| Alternativa | Por que não agora |
|---|---|
| Framework de agente (Strands Agents, LangGraph) | Traz abstrações de memória, planejamento e multiagente que não usamos, e esconde o ponto exato onde precisamos interceptar (antes de executar). Pode entrar depois, por trás da mesma porta |
| Agente gerenciado (Bedrock Agents ou o laço gerenciado do AgentCore) | A confirmação estruturada, o filtro por papel e o repasse do token do usuário teriam de se encaixar no modelo de execução do serviço; menos controle sobre o que é auditado |
| Ferramentas expostas por um servidor MCP próprio | Útil se outros clientes forem usar as mesmas ferramentas; hoje só o `api-agente` usa. Fica como evolução |

## Consequências

- Responde a PQ-046.
- Pouco código para manter (o laço cabe em um arquivo) e tudo o que importa fica testável sem modelo.
- Se o laço crescer (subagentes, planejamento longo), reavaliar um framework. A porta `LLM` e o executor não mudam.

## Perguntas em aberto

- Nenhuma.
