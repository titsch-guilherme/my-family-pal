---
status: ativo
---
# 2026-12-24: Ações de família do backoffice (módulo 05)

- Pedido: o desenvolvimento do módulo 05 ([prompt](../../98-prompt/2026-12-23-001-retomada-e-backoffice.md)), dividido em frentes. Esta frente faz `RF-BKO-ACAO-001` a `-009`, um PR por capacidade: (1) bloquear, desbloquear e encerrar sessões; (2) cancelar convite, promover e remover membro; (3) exportar e excluir conta; (4) os botões nas fichas; (5) a recusa de quem está bloqueado na alimentação, na saúde e no assistente.
- **Serviço de bloqueio e sessões (1):** função `AdminCommand` no `command-side` da identidade, na API dos operadores. A conta e a família guardam `block { since, by, reasonCategory }`; a conta guarda também `sessionsEndedAt`. Bloqueio e fim das sessões emitem evento, e `EVT-UserSessionsEnded` é um contrato novo.
- Decisões: DEC-1480 (um só código de recusa e onde ela vale), DEC-1481 (sessões encerradas antes da gravação) e DEC-1482 (bloqueado não exclui a própria conta), a revisar pelo responsável.
- **Falta:** os PRs 2 a 5, o RF da tela "Sua conta está bloqueada" no módulo 01 (BKO-P-23) e as jornadas E2E.
- Faixa desta frente: 1480 a 1499 para DEC, DIV e PQ.
