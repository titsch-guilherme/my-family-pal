---
id: CAP-TAR-QUADRO
status: aprovado
aprovado_em: 2026-12-24   # revisão holística (r03)
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-24
---

# quadro-de-tarefas

## Resumo

O quadro mostra as tarefas de cada membro num dia ou numa semana, com o progresso, e é onde se marca, pula, edita e exclui. Foi pensado também para um tablet aberto o dia todo na cozinha.

## Atores

Todo membro da família. O dependente com conta vê só o próprio grupo e as livres.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-TAR-QUADRO-001 | Ver o dia de cada membro | pedido de 2026-12-24 (referência: quadro por pessoa, com partes do dia) | aprovado |
| RF-TAR-QUADRO-002 | Navegar entre dias e ver a semana | pedido de 2026-12-24 (referência: Dia e Semana, anterior, hoje, próximo) | aprovado |
| RF-TAR-QUADRO-003 | Filtrar o quadro | pedido de 2026-12-24 (referência: tela de filtro) | aprovado |
| RF-TAR-QUADRO-004 | Buscar uma tarefa | pedido de 2026-12-24 (referência: Buscar) | aprovado |
| RF-TAR-QUADRO-005 | Marcar e desmarcar como feita | pedido de 2026-12-24 | aprovado |
| RF-TAR-QUADRO-006 | Pular uma vez | pedido de 2026-12-24 (referência: tarefas puladas) | aprovado |
| RF-TAR-QUADRO-007 | Editar uma tarefa | derivado de `RF-TAR-ROTINA-001` e `RF-TAR-CHORE-001` | aprovado |
| RF-TAR-QUADRO-008 | Excluir uma tarefa | derivado de `RF-TAR-ROTINA-001` e `RF-TAR-CHORE-001` | aprovado |
| RF-TAR-QUADRO-009 | O quadro do dependente com conta | `RN-IDF-MEMBRO-007`; (decidido em 2026-12-24, TAR-P-09) | aprovado |
| RF-TAR-QUADRO-010 | Comemorar ao concluir todas as tarefas | revisão r01 (TAR-P-16) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Produto: Início: um widget de tarefas fica para uma rodada do módulo 07 (`RF-INI-PAINEL-*`). Atualização de dados: `RF-APP-DADOS-001` a `-005`.
- Design: ainda sem protótipo; as telas são o próximo passo depois da aprovação dos requisitos.
- RNF: `RNF-CQRS-CONS-002`, `RNF-CQRS-DISP-001`, `RNF-CQRS-SEG-001`, `RNF-DESEMP-001`, `RNF-DESEMP-010`, `RNF-I18N-003`, `RNF-PRIV-003`, `RNF-USAB-008`, `RNF-USAB-011`, `RNF-USAB-014`.
- Arquitetura: ADR-0015, ADR-0042, ADR-0078, ADR-0086, ADR-0087; contratos em [`catalogo-tarefas-e-calendario.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md).
- Validação: `06-qualidade/validacoes/08-tarefas-e-calendario/quadro-de-tarefas/`.
