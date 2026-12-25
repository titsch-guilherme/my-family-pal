---
status: ativo
data: 2026-12-25
resumo: "Receitas do app com a família no Android (RF-ALI-RECEITA-010)"
pedido: 98-prompt/2026-12-25-003-fechar-a-alimentacao.md
atualizado: 2026-12-25
---
# 2026-12-25: receitas do app no Android

- A lista de receitas ganhou o filtro "Do app" e lê todas as páginas de 50, tanto das receitas da família (RF-ALI-RECEITA-001, achado da revisão do PR 705) quanto das do app (RF-ALI-RECEITA-010). Uma página que falha mostra o erro, e não uma lista pela metade.
- A captura `receitas-detalhe-dependente` passa a ser só evidência no Android, como já é no web: o protótipo desenha apenas as ações do adulto (DIV-1970).
- A exceção de aderência da DEC-1961 (`receitas-lista` em compact, só para o PR 708) vence neste PR.
- Ao editar um ingrediente de 1.000 g ou mais, o campo mostrava "1.250" e lia 1,25. Agora mostra 1250 (achado da revisão do PR 708, RF-ALI-RECEITA-004).
- Falta a jornada Maestro, que pode entrar depois do merge (DEC-673).
