---
id: CAP-TAR-CHORE
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-24
---

# tarefas-domesticas

## Resumo

Tarefas domésticas são o que precisa ser feito: uma vez só ou com repetição. Ficam pendentes até serem feitas ou até começar um novo ciclo. Podem ser de um membro, de vários, em revezamento ou livres.

## Atores

Adultos criam. Todo membro pode ter tarefas; o dependente com conta marca as dele e as livres.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-TAR-CHORE-001 | Criar uma tarefa doméstica | pedido de 2026-12-24 (referência: formulário de tarefa) | proposto |
| RF-TAR-CHORE-002 | Tarefa doméstica fica pendente até ser feita | pedido de 2026-12-24 (`DEC-1242`); [sugestão TAR-P-07] | proposto |
| RF-TAR-CHORE-003 | O novo ciclo encerra a pendência anterior | pedido de 2026-12-24 (`DEC-1242`) | proposto |
| RF-TAR-CHORE-004 | Repetir a partir da conclusão | pedido de 2026-12-24 (referência: repetir pela data em que foi feita) | proposto |
| RF-TAR-CHORE-005 | Deixar livre para quem puder fazer | pedido de 2026-12-24 (referência: tarefas para qualquer um) | proposto |
| RF-TAR-CHORE-006 | Dar a tarefa a mais de um membro | pedido de 2026-12-24 (referência: Atribuir); [sugestão TAR-P-05] | proposto |
| RF-TAR-CHORE-007 | Revezar entre membros | `VIS-FASE-3`, `VIS-PRI-07`; [sugestão TAR-P-06] | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Produto: Quadro: `RN-TAR-QUADRO-001` a `-003`. Lembretes: `RN-TAR-LEMBRETE-004`.
- Design: ainda sem protótipo; as telas são o próximo passo depois da aprovação dos requisitos.
- RNF: `RNF-CQRS-CONS-002`, `RNF-CQRS-DISP-001`, `RNF-I18N-011`, `RNF-USAB-008`, `RNF-USAB-010`, `RNF-USAB-013`.
- Arquitetura: ADR-0086, ADR-0087; contratos em [`catalogo-tarefas-e-calendario.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md).
- Validação: `06-qualidade/validacoes/08-tarefas-e-calendario/tarefas-domesticas/`.
