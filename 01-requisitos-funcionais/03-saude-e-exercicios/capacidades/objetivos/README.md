---
id: CAP-SAU-OBJETIVO
status: aprovado
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/_arquivo/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude]
atualizado: 2026-12-10
aprovado_em: 2026-12-10   # revisão r03 do módulo 03
---

# objetivos

## Resumo

Cadastro dos **objetivos** de um membro: um resultado desejado, com valor inicial, **valor-alvo** e prazo opcional, de um dos tipos peso corporal, medida corporal (do catálogo [`ART-MEDIDAS`](../../../_artefatos/catalogo-de-medidas/README.md)) ou desempenho. O app calcula o **% concluído** a partir dos registros de [progresso](../progresso/README.md). **Dado de saúde.**

## Atores

Membro adulto e administrador (os próprios objetivos), responsável (objetivos do dependente), dependente com conta vinculada (vê e altera os próprios (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08)), assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-SAU-OBJETIVO-001 | Listar e ver os objetivos do membro | protótipo `Objetivo` | aprovado |
| RF-SAU-OBJETIVO-002 | Criar objetivo | pedido (iteração 1: "cadastro de objetivos"); (decidido em 2026-12-09, SAU-P-06) | aprovado |
| RF-SAU-OBJETIVO-003 | Ver andamento do objetivo | protótipo `Objetivo` | aprovado |
| RF-SAU-OBJETIVO-004 | Editar objetivo | derivado | aprovado |
| RF-SAU-OBJETIVO-005 | Concluir e arquivar objetivo | derivado; (decidido em 2026-12-09, SAU-P-10) | aprovado |
| RF-SAU-OBJETIVO-006 | Excluir objetivo | derivado; (decidido em 2026-12-09, SAU-P-12) | aprovado |
| RF-SAU-OBJETIVO-007 | Gerenciar os objetivos de um dependente | pedido (iteração 3); (decidido em 2026-12-09, SAU-P-11) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/_arquivo/0-prototipo-inicial/Objetivo.dc.html` (seletor de objetivo, cartão "Chegar a 78 kg", % concluído, "faltam 4,4 kg", gráfico, "Registrar progresso").
- Usa: `01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso` (valor atual).
- **Dado sensível (saúde; dependentes):** `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
- RNF: `02-requisitos-nao-funcionais/01-sistema/internacionalizacao` (unidades).
- Perguntas em aberto: `SAU-P-06`, `SAU-P-10` a `SAU-P-12` (`SAU-P-01` e `SAU-P-09` decididas, PQ-028 e PQ-147) no [README do módulo](../../README.md#perguntas-em-aberto).
