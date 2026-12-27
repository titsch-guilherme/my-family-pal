---
status: ativo
resumo: O portão de código cobra só as jornadas do Maestro do que o PR muda; a suíte inteira roda na main quando o responsável dispara (DEC-2020 e DEC-2021)
---
# 2026-12-25: Portão por jornada e rodada completa manual

- **Portão de código:** cobra as jornadas do `jornadas_do_pr.py`, uma a uma. O resultado vale até o próprio PR mudar a jornada, um subflow dela ou a tela do RF.
- **Portão de qualidade:** não muda; continua pedindo a suíte inteira.
- **Rodada completa:** `rodada-completa.sh and|ios [modulo]` traz a `main`, compila, instala e roda as jornadas. Era para ser à noite; às 17:48 UTC o responsável a quis manual, disparada por ele ao fechar cada módulo (DEC-2021).
- **Limite:** os cinco fluxos antigos do módulo 03 na variante `mock` continuam cobrados como suíte.
- **2026-12-27, trazido para a `main` depois da fila por área:** a `DEC-2252` continua valendo, agora para cada jornada escolhida. O portão não compara o código do app com o SHA da rodada; a thread autora e a revisão comparam.
- **Achados 3 e 4 da revisão do PR 764:** a rodada parcial interrompida deixa o resultado anterior como estava, com teste; a `DEC-2020` diz "bloqueio", e não "aviso", de resultado parcial.
- Não rodou em aparelho.
