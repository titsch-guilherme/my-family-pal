---
id: ADR-0016
status: proposto
deriva_de: [02-requisitos-nao-funcionais/01-sistema/manutenibilidade, 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/desempenho]
afeta: [servicos-cqrs, api-agente, web-app, web-admin-app, landing-page, codigo/contratos]
atualizado: 2026-12-07
---

# ADR-0016 — Linguagem e runtime do back-end: TypeScript em Node.js (arm64)

## Contexto

- Serviços CQRS e `api-agente` rodam, na linha de base, em AWS Lambda (análise em `03-arquitetura/01-sistema/07-infraestrutura/analise-compute-microsservicos.md`). Cold start e custo por ms importam (custo tendendo a zero, escala horizontal).
- Frontends web são React (ADR-0021). Contratos são JSON Schema em `codigo/contratos/` e precisam virar tipos nos dois lados e definições de ferramentas do assistente.
- Equipe pequena: menos linguagens = menos ferramentas, bibliotecas e pipelines.
- A linguagem dos apps nativos é invariante (Kotlin/Swift) e não está em discussão.

## Decisão

Escrever os serviços CQRS e o `api-agente` em **TypeScript**, runtime **Node.js LTS** em **arm64** (Graviton), com **AWS Lambda Powertools for TypeScript** (logs estruturados, métricas, tracing, idempotência) e tipos gerados a partir de `codigo/contratos/`.

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| Python | Ecossistema de IA forte (frameworks de agentes), Powertools maduro, cold start bom | Tipos compartilhados com o front exigem geração em duas linguagens; tipagem opcional |
| Kotlin/JVM | Mesma linguagem do Android | Cold start alto (mitigável com SnapStart, com restrições); pacotes maiores |
| Go | Cold start e custo excelentes | Sem compartilhamento com o front; ecossistema de agentes menor |
| Mistura por serviço | Melhor ferramenta por caso | Mais pipelines e conhecimento para manter |

## Consequências

- (+) Uma linguagem para back-end, web e (se escolhido em ADR de infraestrutura) IaC com CDK; tipos de contrato compartilhados.
- (+) Cold start baixo em Lambda; bom suporte a response streaming para o agente.
- (−) Se o framework de agente escolhido for melhor em Python, o `api-agente` pode ser exceção — exige novo ADR (ver pergunta em `03-arquitetura/02-por-componente/api-agente`).
- Componentes: estrutura de monorepo TypeScript em `codigo/` (workspaces) a definir pelo escopo de componentes/devops.
