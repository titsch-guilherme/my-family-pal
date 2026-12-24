---
status: ativo
resumo: "Índice de logs gerado a partir de `logs/`, no lugar da tabela do `RESUMO.md` que fazia quase todo PR conflitar (estende a `DEC-1360`)"
---
# 2026-12-24: Índice de logs gerado

- Pedido: tirar do `RESUMO.md` a tabela que quase todo PR edita ([prompt](../../98-prompt/2026-12-24-005-indice-de-logs-gerado.md)). Thread na nuvem.
- **Mudança:** a tabela saiu. O `indice-de-logs.md` é gerado por `indice_de_logs.py`, chamado pelo `gerar_indices.py`, e fica fora do git, como os outros índices da `DEC-1360`.
- O texto de cada linha antiga foi para o campo `resumo` do log dela. Sem `resumo`, o índice usa o título do log.
- As linhas 40 e 47 apontavam para a mesma revisão de PRs e viraram um `resumo` só. A linha do congelamento de 2026-12-20 não tinha log; o assunto continua em "Onde estamos", no `RESUMO.md`.
- **Regra que fica:** a iteração escreve o `resumo` no próprio log e só edita o `RESUMO.md` se mudou uma decisão vigente ou uma pendência.
- PR aberto que ainda soma linha na tabela: ao trazer a `main`, ficar com a versão dela nesse trecho e pôr o texto da linha no `resumo` do próprio log.
