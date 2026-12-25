---
id: MEM-LOG-2026-12-08-16
iteracao: 16
status: ativo
data: 2026-12-08
executado_por: Claude (Opus 5.5)
pedido: 98-prompt/2026-12-08-008-specs-de-implementacao.md
atualizado: 2026-12-08
resumo: "Specs de implementação por RF e componente (`11-especificacoes`): 145 specs do módulo 01, filas por componente e design system por plataforma, script `especificacao.py`"
---

# Iteração 16 — Specs de implementação por RF e componente (`11-especificacoes`)

## O que foi feito

| Onde | Mudança |
|---|---|
| `11-especificacoes/` (nova) | Pasta entre a revisão (`10`) e o código: uma spec por RF e componente em `<modulo>/<capacidade>/<RF>/<componente>.md`, visão do RF, fila por componente (`_por-componente/`), índice do módulo e specs do design system por plataforma (`00-design-system/<Componente>/<plataforma>.md`) |
| `11-especificacoes/_ferramentas/especificacao.py` | `gerar`, `verificar` e `status`. Reaproveita o coletor da revisão e a base da validação (mesmo hash); preserva notas manuais, status e responsável; base alterada → histórico e `a atualizar` |
| `11-especificacoes/01-identidade-e-familia` | 145 specs para os 44 RFs aprovados (serviço, Android, iOS, web e landing), 51 specs de design system (17 componentes × 3 plataformas), todas `pronta` e `a fazer`. `config.json` com a ordem das capacidades, o módulo de domínio por RF e os pré-requisitos (gerar o serviço) |
| `AGENTS.md`, `README.md`, `04-componentes`, `06-qualidade/validacoes`, `10-revisoes-de-requisitos` | Nova pasta no mapa e na hierarquia (nível 3, derivada), critérios de passagem Revisão → Especificação → Código, receita e checklist |

## Decisões e achados

- Decisão do responsável (2026-12-08): o assistente tem requisitos funcionais próprios (`04-assistente-ia`) e cronograma próprio, desacoplado da interface. A `api-agente` só ganha specs dos `RF-IA-*` (`MODULO_DEDICADO` no script); as linhas `agente` da matriz em RFs de outros módulos são ignoradas. O módulo 04 ainda está em rascunho, sem specs.
- Escolha da estrutura: pasta nova `11-especificacoes` (card de decisão), em vez de specs dentro de `04-componentes/<c>`.
- O contrato é a costura: clientes e assistente implementam contra o fake; só a integração ou o E2E do RF espera o serviço.
- Ainda não há registros de validação: o primeiro PR de código de cada RF cria o registro com todos os componentes.

## Próximos passos

- Ligar `especificacao.py verificar` no `ci-docs`, junto com `validacao.py verificar`.
- Gerar o `servico-identidade-familia` (pré-requisito da fila do serviço).
- Revisar o módulo `04-assistente-ia` para gerar as specs da `api-agente`.
- Implementar pelas filas, em paralelo por componente.
