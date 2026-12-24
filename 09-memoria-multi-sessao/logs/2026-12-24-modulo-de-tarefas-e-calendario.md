---
status: ativo
---
# 2026-12-24: Módulo de tarefas e calendário (08)

- Pedido: criar o módulo com regras, RNFs e ADRs, com um aplicativo de calendário familiar como inspiração de comportamento ([prompt](../../98-prompt/2026-12-24-001-tarefas-e-calendario.md)).
- **Decidido pelo responsável:** DEC-1240 (o módulo), DEC-1241 (rotina não acumula nem cobra) e DEC-1242 (tarefa doméstica fica pendente até ser feita ou até o novo ciclo).
- **Escrito, tudo `proposto`:** `01-requisitos-funcionais/08-tarefas-e-calendario` (sigla TAR, 7 capacidades, 40 RFs), 11 RNFs, ADR-0086 a ADR-0089, catálogo de contratos sem schemas, matriz e ferramentas do assistente.
- **Sugestões, não decisões:** TAR-P-01 a TAR-P-18 (PQ-1240 a PQ-1257). As que mais mudam o trabalho: fuso da família (TAR-P-04), agendas de fora (TAR-P-10 a -12) e lembrete como recurso comum (TAR-P-13).
- As ferramentas de auditoria, specs e validação passaram a conhecer as abreviações `tar` (`servico-tarefas-e-calendario`) e `notif` (`servico-notificacoes`).
- As capturas de referência não entraram no repositório: mostram contas e agendas reais.
- **Falta:** aprovação da r01; protótipos; schemas; fuso da família no módulo 01; destinos na navegação (00) e widget no Início (07).
- Faixa desta thread: 1240 a 1259 para DEC, DIV e PQ.
