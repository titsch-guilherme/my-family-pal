---
id: CAP-SAU-EXERCICIO
status: aprovado
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 98-prompt/2026-12-09-001-treinos-expandidos.md]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude, web-admin-app]
atualizado: 2026-12-19
aprovado_em: 2026-12-10   # revisão r02 do módulo 03
---

# exercicios

## Resumo

**Biblioteca de exercícios** usada para montar treinos: exercícios **base** (mantidos pela equipe do produto, iguais para todas as famílias) e **personalizados** (criados pela família, visíveis só para ela). Cada exercício tem grupos musculares, equipamento e tipo de registro, o que permite trocar por equivalente, desenhar o mapa muscular do resumo e acompanhar o **histórico por exercício** de cada membro, com **1RM estimado** e **recordes pessoais**. O histórico e os recordes são **dado de saúde**; a definição de um exercício base não é.

Criada em 2026-12-09 a partir do pedido de expandir a área de treinos (referência de funcionalidades: JEFIT, aba "Exercises" e gráfico do exercício). Substitui a sugestão de nome livre (`SAU-P-05` → `SAU-P-17`).

## Atores

Membro adulto e administrador (buscam, criam personalizados, veem o próprio histórico e o de outros adultos), responsável (histórico do dependente), dependente com conta vinculada (busca e vê o próprio histórico; cria personalizados só para si, (decidido em 2026-12-09, SAU-P-17)), assistente, operador do backoffice (curadoria da base, capacidade a criar, PQ-242).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-SAU-EXERCICIO-001 | Buscar e filtrar exercícios da biblioteca | pedido (2026-12-09); (decidido em 2026-12-09, SAU-P-17) | aprovado |
| RF-SAU-EXERCICIO-002 | Ver exercício | pedido (2026-12-09) | aprovado |
| RF-SAU-EXERCICIO-003 | Criar exercício personalizado da família | pedido (2026-12-09); (decidido em 2026-12-09, SAU-P-17) | aprovado |
| RF-SAU-EXERCICIO-004 | Editar e excluir exercício personalizado | derivado | aprovado |
| RF-SAU-EXERCICIO-005 | Ver o histórico do exercício de um membro (cargas, 1RM estimado, gráfico) | pedido (2026-12-09; referência: botão de gráfico na execução); (decidido em 2026-12-09, SAU-P-18) | aprovado |
| RF-SAU-EXERCICIO-006 | Recordes pessoais por exercício | pedido (2026-12-09; referência: "Records" no resumo); (decidido em 2026-12-09, SAU-P-21) | aprovado |
| RF-SAU-EXERCICIO-007 | Vídeo de execução do exercício (link do YouTube da família) | pedido de 2026-12-15 (TRE-14) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design (rascunho): [`BibliotecaExercicios`](../../../../05-design/telas/3-aprovado/saude-e-exercicios/BibliotecaExercicios/README.md); componente [`MuscleMap`](../../../../05-design/design-system/componentes/3-aprovado/MuscleMap/README.md).
- Treinos: [`treinos`](../treinos/README.md) (`RN-SAU-TREINO-003`, `-014`). Execução: [`execucao-de-treino`](../execucao-de-treino/README.md).
- Catálogo base (anexo do requisito, decidido em 2026-12-09, `SAU-P-17`): [`_artefatos/catalogo-de-exercicios`](../../../_artefatos/catalogo-de-exercicios/README.md) (`ART-EXERCICIOS`), em `.json` com JSON Schema.
- Backoffice: curadoria do catálogo base de exercícios ainda sem capacidade em `05-backoffice` (PQ-242); o padrão a seguir é `gestao-de-catalogo-base` (alimentos).
- **Dado sensível (histórico e recordes; dependentes):** `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
- Perguntas em aberto: `SAU-P-17`, `SAU-P-18`, `SAU-P-21` no [README do módulo](../../README.md#perguntas-em-aberto).
