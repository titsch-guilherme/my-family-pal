---
status: ativo
data: 2027-01-02
resumo: "Rodada r48 do 03, aprovada pelo Guilherme (DEC-2940), no Android e no web: a busca mostra \"Já está no treino\" e as telas da Saúde sem conexão têm desenho; falta o iPhone"
pedido: 98-prompt/2027-01-02-rodada-r48-da-saude.md
---

# 2027-01-02: rodada r48 da Saúde

- **Aprovada pelo Guilherme** em 2027-01-02, 03:42 UTC ("Aprovar as três", cartão da thread "Fechar a Saúde no Android"): `DEC-2940`. Página da rodada: https://claude.ai/artifact/XEV2sUENXi2fGd5z8x2PB3.
- `SAU-P-61` (`PQ-2766`, `DIV-2767`): durante o treino, a busca por texto mostra o exercício que já está nele com "Já está no treino", sem ação. `SAU-P-62`: o mesmo em "Trocar exercício", na biblioteca. Sem texto digitado, as listas seguem só com o que se pode escolher.
- `SAU-P-63` (`DIV-2768`): o desenho das telas da Saúde sem conexão e sem nada guardado. **No web faltava uma parte:** quando nem a família estava guardada, a tela perdia o título e as seções. Corrigido nas telas de Treinos, Objetivos e Medidas (`LoadScreen`).
- **Capturas novas:** `execucao-treino-trocar-busca-ja-no-treino`, `biblioteca-exercicios-trocar-ja-no-treino` e `treinos-plano-sem-conexao`, no Android (claro e escuro) e no web.
- **Jornada nova:** Android 03/73, a queda e a volta da rede em Treinos e em Objetivos, passou em dev no MacBook Air.
- **Falta o iPhone**, com a thread "Fechar a execução do treino no iPhone".
