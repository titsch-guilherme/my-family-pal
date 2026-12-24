---
id: CAP-TAR-ROTINA
status: aprovado
aprovado_em: 2026-12-24   # revisão holística (r03)
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-24
---

# rotinas

## Resumo

Rotinas são hábitos que se repetem numa parte do dia. Não acumulam e não geram cobrança: a que não foi feita passa em branco e volta na próxima repetição.

## Atores

Adultos criam. Todo membro da família tem as próprias rotinas; o dependente com conta marca as dele.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-TAR-ROTINA-001 | Criar uma rotina | pedido de 2026-12-24 (referência: formulário de rotina) | aprovado |
| RF-TAR-ROTINA-002 | Rotina não feita passa em branco | pedido de 2026-12-24 (`DEC-1241`) | aprovado |
| RF-TAR-ROTINA-003 | A mesma rotina para vários membros | pedido de 2026-12-24 (referência: Atribuir) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Produto: Quadro: `RN-TAR-QUADRO-001` a `-004`.
- Design: ainda sem protótipo; as telas são o próximo passo depois da aprovação dos requisitos.
- RNF: `RNF-CQRS-DISP-001`, `RNF-I18N-011`, `RNF-USAB-010`, `RNF-USAB-013`.
- Arquitetura: ADR-0086, ADR-0087; contratos em [`catalogo-tarefas-e-calendario.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md).
- Validação: `06-qualidade/validacoes/08-tarefas-e-calendario/rotinas/`.
