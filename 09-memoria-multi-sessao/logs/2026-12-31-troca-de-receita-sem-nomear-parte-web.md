---
status: ativo
data: 2026-12-31
resumo: "A pergunta da troca de receita no web diz o que o prato tem, sem nomes, quando falta a restrição de alguém (DIV-2582)"
pedido: 98-prompt/2026-12-31-troca-de-receita-sem-nomear-parte-web.md
---

# 2026-12-31: a pergunta da troca de receita no web não nomeia só parte das pessoas (DIV-2582)

- `MealPage.tsx`: sem as restrições de todos, a pergunta diz o que o prato tem ("Vegetariana. Leite."), sem nomes, com os textos já aprovados, como o Android (PR 1060) e o passo a passo do web. O que só as restrições lidas mostram também entra.
- Provas: três testes em `rf-ali-restricao-004.test.tsx`; dois falham com a tela da `main`. O teste que esperava o nome de quem foi lido mudou, porque era o defeito.
- Suítes: alimentos 356, receitas 82, cardápio 207, estrutura do app 223, componentes 138 e teclado 25, sem falha; as três capturas do requisito refeitas nos quatro tamanhos, de 98,0% a 99,7%.
- Sem a lista de membros, "Ajustar refeição" de uma refeição com prato quebra ao abrir (`MealEditor`, `member.memberId`); a refeição vazia abre. É anterior a esta mudança e ficou fora do PR.
- A página da refeição e a frase que diz de quem o app não leu as restrições esperam a rodada r37 do 02.
