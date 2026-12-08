---
id: CAP-SAU-TREINO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/_arquivo/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude]
atualizado: 2026-12-07
---

# treinos

## Resumo

Cadastro dos **treinos** de um membro (exercícios com séries, repetições ou duração e carga), plano semanal (qual treino em qual dia) e registro das sessões realizadas. O responsável gerencia os treinos do dependente. **Dado de saúde.**

## Atores

Membro adulto e administrador (os próprios treinos), responsável (treinos do dependente), dependente com conta vinculada (vê, altera os próprios e registra sessões (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08)), assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-SAU-TREINO-001 | Listar os treinos do membro | protótipo `Saude` ("Meus treinos") | rascunho |
| RF-SAU-TREINO-002 | Ver treino | protótipo `Saude` | rascunho |
| RF-SAU-TREINO-003 | Criar treino | pedido (iteração 1: "cadastro de treinos") | rascunho |
| RF-SAU-TREINO-004 | Editar treino | derivado | rascunho |
| RF-SAU-TREINO-005 | Excluir treino | derivado | rascunho |
| RF-SAU-TREINO-006 | Plano semanal de treinos | protótipo `Saude`; [sugestão SAU-P-03] | rascunho |
| RF-SAU-TREINO-007 | Registrar sessão de treino realizada | protótipo `Saude` ("Iniciar treino", "feito há 3 dias"); [sugestão SAU-P-04] | rascunho |
| RF-SAU-TREINO-008 | Gerenciar os treinos de um dependente | pedido (iteração 3) | rascunho |
| RF-SAU-TREINO-009 | Adulto vê e edita os treinos de outro adulto (sem delegação) | (decidido em 2026-12-07, PQ-028 e PQ-144) | rascunho |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/_arquivo/0-prototipo-inicial/Saude.dc.html` (segmento Treinos: plano da semana A/B/C, próximo treino, exercícios, "Iniciar treino", "Editar", "Meus treinos", "Novo treino").
- Matriz de permissões: `01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio`.
- **Dado sensível (saúde; dependentes):** `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
- Futuro: calendário e lembretes (`01-requisitos-funcionais/README.md`, módulos futuros).
- Perguntas em aberto: `SAU-P-03` a `SAU-P-05` (`SAU-P-01` e `SAU-P-02` decididas, PQ-028) no [README do módulo](../../README.md#perguntas-em-aberto).
