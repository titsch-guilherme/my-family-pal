---
id: CAP-BKO-CUSTO
status: proposto
deriva_de: [01-requisitos-funcionais/05-backoffice, 02-requisitos-nao-funcionais/01-sistema/custos]
afeta: [web-admin-app, api-agente, infra]
atualizado: 2026-12-07
---

# monitoramento-de-custos

> Capacidade **proposta** em 2026-12-07 (PQ-038). Revisão do módulo de backoffice adiada pelo responsável; ver `09-memoria-multi-sessao/decisoes-adiadas.md`.

## Resumo

Dashboard para acompanhar os custos do produto: custo de nuvem (AWS) por ambiente e componente, e custo de LLM por família, comparados com os orçamentos e com a meta de US$ 1,00 por família por mês (teto de US$ 3,00). O responsável pediu o dashboard junto com a aceitação da meta de custo de LLM. **Onde ele fica (backoffice ou app de infraestrutura próprio) está em aberto** (`BKO-P-13`).

## Atores

Administrador da plataforma (sugestão). Operadores com outros papéis não têm acesso nesta proposta.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-BKO-CUSTO-001 | Ver o custo de nuvem por ambiente e por componente | (decidido em 2026-12-07, PQ-038) | proposto |
| RF-BKO-CUSTO-002 | Ver o custo de LLM por família e a proporção da meta e do teto | (decidido em 2026-12-07, PQ-038) | proposto |
| RF-BKO-CUSTO-003 | Comparar o gasto com os orçamentos mensais | (decidido em 2026-12-07, PQ-038 e PQ-068) | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- RNF: `02-requisitos-nao-funcionais/01-sistema/custos` (`RNF-CUSTOS-003`, `-005`, `-006`, `-009`, `-011`).
- Dados do assistente: `01-requisitos-funcionais/05-backoffice/capacidades/monitoramento-do-assistente` (custo estimado, `BKO-P-11`).
- Arquitetura: `03-arquitetura/02-por-componente/web-admin-app`, `03-arquitetura/02-por-componente/api-agente`, `03-arquitetura/01-sistema/07-infraestrutura`.
- Perguntas em aberto: `BKO-P-13` no [README do módulo](../../README.md#perguntas-em-aberto).
