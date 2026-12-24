---
id: CAP-TAR-MODELO
status: aprovado
aprovado_em: 2026-12-24   # revisão holística (r03)
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-24
---

# caixa-de-tarefas

## Resumo

A caixa de tarefas guarda modelos de rotinas e tarefas domésticas que a família usa de vez em quando, para criar de novo em poucos toques.

## Atores

Membro adulto.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-TAR-MODELO-001 | Guardar uma tarefa na caixa de tarefas | pedido de 2026-12-24 (referência: guardar na caixa de tarefas) | aprovado |
| RF-TAR-MODELO-002 | Criar uma tarefa a partir da caixa | pedido de 2026-12-24 (referência: caixa de tarefas) | aprovado |
| RF-TAR-MODELO-003 | Mudar e excluir modelos | derivado de `RF-TAR-MODELO-001` | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Produto: Criação: `RF-TAR-ROTINA-001`, `RF-TAR-CHORE-001`.
- Design: ainda sem protótipo; as telas são o próximo passo depois da aprovação dos requisitos.
- RNF: `RNF-CQRS-DISP-001`, `RNF-USAB-010`, `RNF-USAB-011`.
- Arquitetura: ADR-0086; contratos em [`catalogo-tarefas-e-calendario.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md).
- Validação: `06-qualidade/validacoes/08-tarefas-e-calendario/caixa-de-tarefas/`.
