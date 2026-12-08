---
id: MEM-LOG-2026-12-08-16
iteracao: 16
status: ativo
data: 2026-12-08
executado_por: Claude (Opus 5.5)
pedido: 98-prompt/2026-12-08-008-specs-de-implementacao.md
atualizado: 2026-12-08
---

# Iteração 16 — Specs de implementação por RF e componente (`11-especificacoes`)

## O que foi feito

| Onde | Mudança |
|---|---|
| `11-especificacoes/` (nova) | Pasta entre a revisão (`10`) e o código: uma spec por RF e componente em `<modulo>/<capacidade>/<RF>/<componente>.md`, visão do RF, fila por componente (`_por-componente/`), índice do módulo e specs do design system por plataforma (`00-design-system/<Componente>/<plataforma>.md`) |
| `11-especificacoes/_ferramentas/especificacao.py` | `gerar`, `verificar` e `status`. Reaproveita o coletor da revisão e a base da validação (mesmo hash); preserva notas manuais, status e responsável; base alterada → histórico e `a atualizar` |
| `11-especificacoes/01-identidade-e-familia` | 168 specs para os 44 RFs aprovados (serviço, `api-agente`, Android, iOS, web e landing), 51 specs de design system (17 componentes × 3 plataformas), todas `pronta` e `a fazer`. `config.json` com a ordem das capacidades, o módulo de domínio por RF e os pré-requisitos (gerar o serviço; criar o código da `api-agente`) |
| `AGENTS.md`, `README.md`, `04-componentes`, `06-qualidade/validacoes`, `10-revisoes-de-requisitos` | Nova pasta no mapa e na hierarquia (nível 3, derivada), critérios de passagem Revisão → Especificação → Código, receita e checklist |

## Decisões e achados

- `api-agente` entra na spec de um RF quando uma ferramenta de `uso-via-assistente` cita o RF (invariante 5), mesmo que a matriz não liste `agente` na coluna "Componentes". A matriz ficou desatualizada nesse ponto; não foi editada aqui para não conflitar com a branch da landing page.
- O contrato é a costura: clientes e assistente implementam contra o fake; só a integração ou o E2E do RF espera o serviço.
- Ainda não há registros de validação: o primeiro PR de código de cada RF cria o registro com todos os componentes.

## Próximos passos

- Ligar `especificacao.py verificar` no `ci-docs`, junto com `validacao.py verificar`.
- Gerar o `servico-identidade-familia` e o esqueleto da `api-agente` (pré-requisitos das filas).
- Implementar pelas filas, em paralelo por componente.
