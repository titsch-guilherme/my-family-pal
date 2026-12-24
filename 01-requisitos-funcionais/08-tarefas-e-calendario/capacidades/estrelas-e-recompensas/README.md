---
id: CAP-TAR-ESTRELA
status: aprovado
aprovado_em: 2026-12-24   # revisão holística (r03)
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-24
---

# estrelas-e-recompensas

## Resumo

Uma tarefa pode valer estrelas. Elas se somam no saldo de quem fez e são trocadas por recompensas que a própria família cria. Não há ranking, e deixar de fazer nunca tira estrelas.

## Atores

Adultos definem estrelas e recompensas, resgatam e ajustam. O dependente com conta vê as próprias estrelas e pede resgates.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-TAR-ESTRELA-001 | Dar estrelas a uma tarefa | pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-20) | aprovado |
| RF-TAR-ESTRELA-002 | Ganhar estrelas ao concluir | pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-20) | aprovado |
| RF-TAR-ESTRELA-003 | Ver as estrelas de um membro | pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-21) | aprovado |
| RF-TAR-ESTRELA-004 | Cadastrar recompensas | pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-22) | aprovado |
| RF-TAR-ESTRELA-005 | Resgatar uma recompensa | pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-22) | aprovado |
| RF-TAR-ESTRELA-006 | Ajustar estrelas à mão | pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-22) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Produto: Conclusão: `RN-TAR-QUADRO-009` a `-011`. O Início não mostra estrelas (INI-P-14).
- Design: ainda sem protótipo; as telas são o próximo passo depois da aprovação dos requisitos.
- RNF: `RNF-CQRS-DISP-001`, `RNF-CQRS-SEG-001`, `RNF-PRIV-003`, `RNF-PRIV-017`, `RNF-USAB-011`, `RNF-USAB-013`, `RNF-USAB-014`.
- Arquitetura: ADR-0086, ADR-0090; contratos em [`catalogo-tarefas-e-calendario.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md).
- Validação: `06-qualidade/validacoes/08-tarefas-e-calendario/estrelas-e-recompensas/`.
