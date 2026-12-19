---
id: CAP-SAU-TREINO
status: aprovado
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/_arquivo/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude]
atualizado: 2026-12-19
aprovado_em: 2026-12-10   # revisão r02 do módulo 03
---

# treinos

## Resumo

Cadastro dos **treinos** de um membro (exercícios da biblioteca com séries, alvo por série, descanso e superset), **plano de treino** (semanal, por dia da semana, ou por estrutura: ciclo de treinos e folgas sem dia fixo, como Dia 1, Dia 2…), registro rápido das sessões realizadas e cópia de treinos entre membros da família. A execução guiada fica em [`execucao-de-treino`](../execucao-de-treino/README.md) e a biblioteca em [`exercicios`](../exercicios/README.md). O responsável gerencia os treinos do dependente. **Dado de saúde.**

## Atores

Membro adulto e administrador (os próprios treinos), responsável (treinos do dependente), dependente com conta vinculada (vê, altera os próprios e registra sessões (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08)), assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-SAU-TREINO-001 | Listar os treinos do membro | protótipo `Saude` ("Meus treinos") | aprovado |
| RF-SAU-TREINO-002 | Ver treino | protótipo `Saude` | aprovado |
| RF-SAU-TREINO-003 | Criar treino | pedido (iteração 1: "cadastro de treinos") | aprovado |
| RF-SAU-TREINO-004 | Editar treino | derivado | aprovado |
| RF-SAU-TREINO-005 | Excluir treino | derivado | aprovado |
| RF-SAU-TREINO-006 | Plano semanal de treinos | protótipo `Saude`; (decidido em 2026-12-09, SAU-P-03) | aprovado |
| RF-SAU-TREINO-007 | Registrar sessão de treino realizada | protótipo `Saude` ("Iniciar treino", "feito há 3 dias"); (decidido em 2026-12-09, SAU-P-04) | aprovado |
| RF-SAU-TREINO-008 | Gerenciar os treinos de um dependente | pedido (iteração 3) | aprovado |
| RF-SAU-TREINO-009 | Adulto vê e edita os treinos de outro adulto (sem delegação) | (decidido em 2026-12-07, PQ-028 e PQ-144) | aprovado |
| RF-SAU-TREINO-010 | Plano de treino por estrutura (ciclo com folgas) | pedido (2026-12-09, referência JEFIT: plano com "Day 1…N"); (decidido em 2026-12-09, SAU-P-15) | aprovado |
| RF-SAU-TREINO-011 | Alvo por série (repetições e carga diferentes em cada série) | pedido (2026-12-09, referência: "4 × 6, 5, 5, 5") | aprovado |
| RF-SAU-TREINO-012 | Reordenar exercícios do treino | pedido (2026-12-09, referência: arrastar para reordenar) | aprovado |
| RF-SAU-TREINO-013 | Agrupar exercícios em superset | pedido (2026-12-09, referência: ação "Superset") | aprovado |
| RF-SAU-TREINO-014 | Trocar um exercício do treino por outro equivalente | pedido (2026-12-09, referência: ação "Swap"); (decidido em 2026-12-09, SAU-P-17) | aprovado |
| RF-SAU-TREINO-015 | Descanso por exercício e duração estimada do treino | pedido (2026-12-09, referência: "Est. 58m", "Rest timer 01:30") | aprovado |
| RF-SAU-TREINO-016 | Copiar treino ou plano para outro membro da família | derivado (contexto familiar); (decidido em 2026-12-09, SAU-P-22) | aprovado |
| RF-SAU-TREINO-017 | Tirar um treino do plano de treino | pedido de 2026-12-15 (primeira rodada de feedbacks, TRE-10) | aprovado |
| RF-SAU-TREINO-018 | Planos de treino da família: arquivar, escolher e excluir | pedido de 2026-12-15 (TRE-05, TRE-11) | aprovado |
| RF-SAU-TREINO-019 | Padrões de série do membro | pedido de 2026-12-15 (TRE-13); decidido: por membro | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design (rascunho, 2026-12-09): [`TreinosPlano`](../../../../05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano/README.md) e fluxo [`01-montar-plano`](../../../../05-design/fluxos/3-aprovado/saude-e-exercicios/01-montar-plano/README.md).
- Design arquivado: `05-design/_arquivo/0-prototipo-inicial/Saude.dc.html` (segmento Treinos: plano da semana A/B/C, próximo treino, exercícios, "Iniciar treino", "Editar", "Meus treinos", "Novo treino").
- Matriz de permissões: `01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio`.
- **Dado sensível (saúde; dependentes):** `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
- Futuro: calendário e lembretes (`01-requisitos-funcionais/README.md`, módulos futuros).
- Perguntas em aberto: `SAU-P-03`, `SAU-P-15`, `SAU-P-17`, `SAU-P-22` (`SAU-P-04` e `SAU-P-05` revistas em 2026-12-09) (`SAU-P-01` e `SAU-P-02` decididas, PQ-028) no [README do módulo](../../README.md#perguntas-em-aberto).
