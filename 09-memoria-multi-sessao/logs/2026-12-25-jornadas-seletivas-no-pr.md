---
status: ativo
resumo: jornadas_do_pr.py escolhe as jornadas do Maestro pelo diff, e `testes --jornadas` roda só elas (DEC-2020, PR 1 de 2)
---
# 2026-12-25: Jornadas do Maestro escolhidas pelo que o PR muda

- Pedido: rodar só a jornada do fluxo alterado. O responsável escolheu seletivo no PR e completa à noite (DEC-2020).
- **Escolha:** `jornadas_do_pr.py` junta as jornadas dos RFs tocados (matriz), as mudadas e uma curta por subflow ou script mudado, por plataforma.
- **Rodada:** `testes --jornadas` e `MFP_JORNADAS` no `rodar.sh`. O resultado novo se junta ao antigo, com o SHA por jornada.
- **Portão:** resultado de suíte do `rodar.sh` em que falta jornada agora bloqueia como parcial; antes, passava calado.
- **O que falta (PR 2):** o portão de código cobrar só as jornadas escolhidas, as regras e a rodada completa da noite. Até lá, vale a suíte inteira.
- Não rodou em aparelho: a escolha e a junção foram testadas com um Maestro simulado.
