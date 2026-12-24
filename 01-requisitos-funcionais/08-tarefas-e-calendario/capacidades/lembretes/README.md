---
id: CAP-TAR-LEMBRETE
status: aprovado
aprovado_em: 2026-12-24   # revisão holística (r03)
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, servico-notificacoes, api-agente]
atualizado: 2026-12-24
---

# lembretes

## Resumo

Lembretes são notificações no celular e no tablet para tarefas domésticas com hora e para eventos da família. Rotinas não têm lembrete.

## Atores

Membro com conta, no app Android ou iOS.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-TAR-LEMBRETE-001 | Ligar os lembretes no aparelho | pedido de 2026-12-24 (referência: ligar lembretes); (decidido em 2026-12-24, TAR-P-13) | aprovado |
| RF-TAR-LEMBRETE-002 | Lembrar de uma tarefa doméstica com hora | pedido de 2026-12-24 (referência: hora e lembretes) | aprovado |
| RF-TAR-LEMBRETE-003 | Lembrar de um evento | `VIS-FASE-3` | aprovado |
| RF-TAR-LEMBRETE-004 | Abrir o item pelo lembrete | derivado de `RF-TAR-LEMBRETE-002`; (decidido em 2026-12-24, TAR-P-14) | aprovado |
| RF-TAR-LEMBRETE-005 | Escolher quais lembretes receber | derivado; (decidido em 2026-12-24, TAR-P-14) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Produto: Destino do toque: `RF-APP-NAV-*`. Preferências do membro: ADR-0070.
- Design: ainda sem protótipo; as telas são o próximo passo depois da aprovação dos requisitos.
- RNF: `RNF-ANDROID-COMPAT-001`, `RNF-DISP-010`, `RNF-I18N-011`, `RNF-PRIV-019`, `RNF-USAB-011`.
- Arquitetura: ADR-0040, ADR-0070, ADR-0087, ADR-0088, ADR-0089; contratos em [`catalogo-tarefas-e-calendario.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md).
- Validação: `06-qualidade/validacoes/08-tarefas-e-calendario/lembretes/`.
