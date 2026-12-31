---
status: ativo
data: 2026-12-31
resumo: "iPhone: deslizar não aciona o botão, o treino editado é visto pela versão e os formulários funcionam com o celular deitado"
pedido: 98-prompt/2026-12-31-gesto-treino-editado-e-formularios-no-iphone.md
atualizado: 2026-12-31
---
# 2026-12-31: gesto, treino editado e formulários deitados no iPhone

- **PR 1062**, com quatro consertos: o gesto único no Core (`DIV-2445`, `DIV-2444`), a versão do treino no lugar do relógio (`DIV-2349`), a ação que rola nos formulários (`DIV-2593`) e o cartão "Impacto no dia" que cobria o campo da porção com o celular deitado (`DIV-2446`).
- **Um PR só, e por quê:** o portão vence a evidência de uma jornada quando o código da área muda. Em PRs separados, a rodada de um não valeria para o outro.
- **O teste do cardápio deitado falhou por duas causas:** procurava o campo da folha anterior ao PR 1029, e o cartão preso no topo cobria o campo no 18 Pro. No 18 Pro Max sobrava espaço, e o teste passava sem o conserto.
- **`DIV-2349`:** o Android entrou no PR 1059; com este, os três apps usam a versão. Falta o Guilherme confirmar a regra, aceita pelo coordenador em 2026-12-30.
- **Provas em `98ddc0b6c1`:** 13 de 13 jornadas do iPhone contra dev (nove delas em `6f20f7f447`, sem mudança no código das áreas), suítes e capturas sem falha.
