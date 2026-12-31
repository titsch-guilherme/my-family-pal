---
status: ativo
data: 2026-12-31
resumo: "Execução do treino no web: fim do descanso anunciado e com foco, e letra em 200% (DIV-2585); a DIV-2415 não acontece no web"
pedido: 98-prompt/2026-12-31-achados-da-saude-web.md
---

# 2026-12-31: três achados da Saúde no Android, conferidos no web

- **Novo objetivo (DIV-2415):** não acontece no web. "Voltar" sai do formulário, e o que foi digitado some; não há como trocar o tipo com valores na tela. Há teste. A ajuda de "Valor de partida" aparece inteira com a letra em 200%.
- **Execução do treino (DIV-2585):** corrigidos o anúncio do fim do descanso, o foco, o cabeçalho "Série" e os botões "+15 s" e "Remover série" com a letra em 200%.
- **Unidade dos campos (DIV-2585):** "kcal" e "min" já apareciam inteiras em 200%, mas o valor digitado passava por cima delas (18 px em "kcal"). O espaço da unidade agora cresce com a letra; na letra normal continua em 56 px. A primeira versão dava 98 px a qualquer unidade em 200% e escondia o número nos campos estreitos (achado da revisão do PR 1074): agora o espaço segue o tamanho da unidade, e "Medidas do alimento" e "Corrigir", no backoffice, passam a uma coluna quando a letra cresce. Em letra normal a posição não muda.
- **Caixa "Atualizar o treino com essas mudanças":** no web, como no Android, cita a troca, o descanso e o superset, e não o exercício acrescentado. A opção aparece e leva o exercício ao treino. Citar o acrescentado pede um texto que o catálogo não tem: fica para a próxima rodada do 03.
- Para a próxima rodada do 03: no Android, "Voltar" em "Novo objetivo" volta um passo; no web, sai do formulário e perde o que foi digitado.
- `check-keyboard.mjs` mede a execução em 360 x 640 e 320 x 568, em letra normal e em 200%: os nomes das colunas não se encostam e nenhum botão ou campo sai da tela. Sem o conserto, os dois casos de 200% falham.
- Provas: `workouts` 509, `goals` 181, `foods` 356, `ui-web` 138 e `check-keyboard.mjs` 53, sem falha. As dez telas dos dois RFs foram recapturadas, de 99,5% a 100% do protótipo. Três telas do treino no assistente, que usam o mesmo relógio, ficaram de 97,8% a 99%; essas capturas não entram no PR.
- Não testado: leitor de tela de verdade e a letra grande de um telefone de verdade.
