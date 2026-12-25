---
status: ativo
resumo: "Ações de família do backoffice (módulo 05): serviço de bloquear, encerrar sessões, cancelar convite, promover e remover membro; alimentação, saúde e tarefas recusam quem está bloqueado"
---
# 2026-12-24: Ações de família do backoffice (módulo 05)

- Pedido: o desenvolvimento do módulo 05 ([prompt](../../98-prompt/2026-12-23-001-retomada-e-backoffice.md)), dividido em frentes. Esta frente faz `RF-BKO-ACAO-001` a `-009`, em PRs que entram um por vez: (1) o serviço de bloquear, desbloquear, encerrar sessões, cancelar convite, promover e remover membro; (2) exportar e excluir conta; (3) os botões nas fichas; (4) a recusa de quem está bloqueado na alimentação, na saúde e no assistente.
- **Serviço das ações (1):** função `AdminCommand` no `command-side` da identidade, na API dos operadores. A conta e a família guardam `block { since, by, reasonCategory }`; a conta guarda também `sessionsEndedAt`. Bloqueio e fim das sessões emitem evento, e `EVT-UserSessionsEnded` é um contrato novo.
- Convite, papel e remoção usam as mesmas regras dos commands das famílias, com o operador como autor. Entraram junto do bloqueio porque o `RF-BKO-API-006`, tocado pelo contrato de encerrar sessões, pede as duas partes.
- Decisões: DEC-1480 (um só código de recusa e onde ela vale), DEC-1481 (sessões encerradas antes da gravação), DEC-1482 (bloqueado não exclui a própria conta) e DEC-1483 (administrador bloqueado não conta como ativo), a revisar pelo responsável.
- **Recusa nos outros serviços (4):** alimentação, saúde e tarefas guardam o bloqueio no diretório da família e respondem `403 account-blocked` nos dois lados; `UserBlocked` e `UserUnblocked` levam a família e o membro (DEC-1484).
- **Falta:** os PRs 2 e 3, o RF da tela "Sua conta está bloqueada" no módulo 01 (BKO-P-23) e as jornadas E2E.
- Faixa desta frente: 1480 a 1499 para DEC, DIV e PQ.
