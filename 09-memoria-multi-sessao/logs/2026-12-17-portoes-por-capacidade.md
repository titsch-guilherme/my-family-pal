---
status: ativo
resumo: "Portões por capacidade (ADR-0081)"
---
# 2026-12-17: Portões por capacidade

- Pedido: portões de código e de qualidade por capacidade, com a auditoria de requisito ainda por módulo ([prompt](../../98-prompt/2026-12-17-001-portoes-por-capacidade.md)). O responsável aprovou a [ADR-0081](../../03-arquitetura/01-sistema/02-decisoes-adr/0081-portoes-por-capacidade.md) às 13:52 UTC com as duas recomendações (`DEC-660` a `DEC-662`).
- `auditoria_dev.py gate` roda uma vez por PR, sem módulo, e acha os RFs nas linhas mudadas de `codigo/`. `gate <modulo>/<capacidade> --fechamento` é o portão de qualidade. `gate <modulo> --base` é recusado com o comando novo.
- `validacao.py revalidar --componentes` fecha a base de uma plataforma de cada vez. Registros antigos não mudam.
- Escolhas da implementação que a aprovação não detalhava: jornada de ponta a ponta não torna RF tocado; em módulo sem RF tocado, basta um resultado atual por pasta que o PR muda, porque vários módulos rodam as mesmas pastas.
- Limite conhecido: a ferramenta só acha o RF citado numa linha mudada. Mudança de comportamento sem citação depende da linha `Capacidades:` e da revisão.
- **E2E no fechamento (`DEC-663`, 21:42 UTC):** o PR da feature entra sem a jornada e só recebe o aviso; o RF só fica `completo`, a spec `implementada` e a capacidade fechada com a jornada de cada caso E2E passando contra dev. A ferramenta cria as suítes `e2e` a partir das pastas de jornadas. Ela ignora as suítes do Maestro do 02 e do 04, declaradas para pastas de fluxos que não existem; a `config.json` deles não mudou, porque o PR que a muda herda o pacote inteiro do módulo. As do 03 ficam até a jornada do módulo substituir os fluxos antigos (ADR-0066, Transição), mas não provam caso E2E.
