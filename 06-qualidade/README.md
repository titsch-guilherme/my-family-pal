---
id: QUAL-README
status: rascunho
deriva_de: [00-visao, 01-requisitos-funcionais, 02-requisitos-nao-funcionais, 03-arquitetura, 04-componentes]
afeta: [07-devops, codigo]
atualizado: 2026-12-07
---

# 06-qualidade

Como o projeto **prova** que o que foi especificado foi construído: estratégia de testes, avaliação do assistente de IA e a matriz que liga requisito a teste. Esta pasta é nível 4 (apoio transversal): não define comportamento, apenas o verifica. Testes de **um** componente ficam no `tests/` dele (em `codigo/`); aqui ficam a estratégia comum, os conjuntos de avaliação compartilhados e a rastreabilidade.

## Subpastas

| Pasta | Conteúdo | Liga-se a |
|---|---|---|
| [`rastreabilidade/`](rastreabilidade/README.md) | Matriz RF → capacidade → componentes → contratos → RNF → ADR → tela → status de teste; tabela RNF → forma de verificação → pipeline | `01` (RF), `02` (RNF), `03` (ADR, contratos), `05-design` (telas) |
| [`estrategia-de-testes/`](estrategia-de-testes/README.md) | Pirâmide por tipo de componente, ambientes onde cada teste roda, portões de qualidade no CI | `04-componentes`, `codigo/`, [`07-devops/ci-cd`](../07-devops/ci-cd/README.md), ADR-0009 |
| [`avaliacao-do-assistente/`](avaliacao-do-assistente/README.md) | Conjunto de avaliação do assistente (ferramentas, permissões, confirmação, prompt injection), métricas e limiares | `01-requisitos-funcionais/04-assistente-ia`, `02/02-por-componente/api-agente` |

## Como se liga ao resto do repositório

- **`01` (RF):** cada critério de aceite (Dado/Quando/Então) vira pelo menos um caso de teste; a linha da matriz cita o RF.
- **`02` (RNF):** cada RNF tem "forma de verificação" na própria ficha; a segunda tabela da rastreabilidade a transforma em ferramenta e estágio de pipeline.
- **`03` (arquitetura):** contratos CQRS (JSON Schema em `codigo/contratos/`) são a base dos testes de contrato; ADRs determinam o que verificar (ex.: IaC com `cdk-nag`, ADR-0008).
- **`04` (componentes):** os testes executáveis vivem em `codigo/apps/<app>/`, `codigo/servicos/<servico>/` e `codigo/infra/` (ADR-0030).
- **`07-devops`:** o pipeline executa os portões definidos na estratégia.

## Regras

1. Toda entrega de código atualiza a matriz de rastreabilidade (`AGENTS.md`, regra 6).
2. Status de teste: `não iniciado` (`NI` na matriz) → `em andamento` → `automatizado` → `verificado em prod`. Hoje **tudo está não iniciado** (não há código). A matriz cobre os cinco módulos de `01` (`RF-IDF`, `RF-ALI`, `RF-SAU`, `RF-IA`, `RF-BKO`).
3. Os documentos desta pasta são `rascunho`; limiares numéricos refletem os RNF `proposto` e mudam com eles.
