---
status: ativo
resumo: "Carga do catálogo base de receitas (`RF-ALI-RECEITA-011`): 36 receitas geradas da planilha do responsável e aplicadas no deploy"
---
# 2026-12-24: carga das receitas do app

- Segundo item da alimentação a entrar, depois do alimento composto (`RF-ALI-ALIMENTO-018`). Só serviço, infraestrutura e artefato; nenhuma tela muda. Quem mostra as receitas é o `RF-ALI-RECEITA-010`, em PR próprio.
- `codigo/ferramentas-de-carga/receitas/gerar.ts` lê a planilha, que fica fora do repositório (DEC-521), e grava 36 receitas. Duas ficam para revisão, porque um ingrediente não tem par na base de alimentos: tapioca com queijo e risoto de funghi.
- A carga usa a mesma função da base de alimentos no deploy, na partição `CATALOG#recipes-base` (DEC-1672).
- Quando a base de alimentos muda de versão, o artefato das receitas é gerado de novo. Com a carga 2026-12-24.3 do PR 315, as receitas saíram iguais: elas guardam só o identificador do alimento, e o nome no idioma do app vem da base.
- Pendente: conferir a carga em dev depois do primeiro deploy (C04) e achar par para os ingredientes das duas receitas em revisão.
