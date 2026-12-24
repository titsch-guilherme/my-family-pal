---
id: CAP-TAR-AGENDA
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-24
---

# agendas-externas

## Resumo

Um adulto conecta a conta do Google ou cola o link de uma agenda publicada (iCloud, Outlook, escola, time, feriados). O app só lê, e quem conectou escolhe o que a família vê.

## Atores

Membro adulto conecta e escolhe. Os demais veem o resultado no calendário.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-TAR-AGENDA-001 | Conectar uma conta do Google | pedido de 2026-12-24 (referência: sincronizar agenda); [sugestão TAR-P-10] | proposto |
| RF-TAR-AGENDA-002 | Assinar uma agenda por link | pedido de 2026-12-24 (referência: URL de agenda, iCloud, Outlook, feriados); [sugestão TAR-P-10] | proposto |
| RF-TAR-AGENDA-003 | Escolher agendas, donos e o que mostrar | pedido de 2026-12-24 (referência: agendas sincronizadas); [sugestão TAR-P-11] | proposto |
| RF-TAR-AGENDA-004 | Manter as agendas atualizadas | derivado de `RF-TAR-AGENDA-001` e `-002` | proposto |
| RF-TAR-AGENDA-005 | Avisar e reconectar quando a conexão cai | derivado de `RF-TAR-AGENDA-001` | proposto |
| RF-TAR-AGENDA-006 | Desconectar uma agenda ou conta | `RNF-PRIV-006` | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Produto: Calendário: `RN-TAR-CALENDARIO-007` e `-009`.
- Design: ainda sem protótipo; as telas são o próximo passo depois da aprovação dos requisitos.
- RNF: `RNF-DISP-005`, `RNF-DISP-011`, `RNF-PRIV-006`, `RNF-PRIV-018`, `RNF-SEG-016`, `RNF-SEG-017`.
- Arquitetura: ADR-0071, ADR-0088; contratos em [`catalogo-tarefas-e-calendario.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md).
- Validação: `06-qualidade/validacoes/08-tarefas-e-calendario/agendas-externas/`.
