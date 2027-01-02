---
status: ativo
data: 2027-01-02
resumo: "Fechamento do 02 no Android: rodada das jornadas no emulador, 1.314 capturas refeitas e specs do app implementadas"
pedido: 98-prompt/2027-01-02-fechamento-da-alimentacao.md
---

# 2027-01-02: fechamento da alimentação, parte do Android

- **Jornadas:** as do 02, no emulador, contra dev, no lote `0f0f6114e7` (a 02/12 em `791289fd9d`, com o app igual). Nenhuma falhou por causa do app. A 02/18 parou uma vez por erro da ferramenta, com a máquina sobrecarregada, e passou na repetição.
- **Roteiro da 02/19:** ela tocava no último botão "Ajustar" da tela, que às vezes era o do almoço. No Android passa a abrir o jantar pelo nome, num subfluxo só dela; o iPhone e o subfluxo comum não mudam. A rodada oficial passou em `b4d9427843`, com o app do lote.
- **Suíte do app:** 5.598 testes em `38299e1795`, sem falha.
- **Capturas do Android:** as 1.314 refeitas e comparadas. Só quatro ficam abaixo de 95%, as de "Alterar calorias rápidas" no tablet em pé, já aceitas (`DEC-2920`).
- **Web:** um conserto de teste do cardápio (PR 1301) venceu a prova da manhã, porque o portão de fechamento conta teste como mudança do módulo. Capturas do cardápio e da lista refeitas, todas com 95% ou mais, e as 31 jornadas passaram de novo, com o web publicado de `2d67b57907`.
- **Registros:** entram os RFs que só esperavam o Android. Os que ainda esperam o iPhone ficam para depois dele, com a prova do web e do Android pronta (`DEC-933`, `DEC-2661`).
- **Specs:** as do app Android passam a `implementada`, pela prova que `auditoria_dev.py specs` confere.
