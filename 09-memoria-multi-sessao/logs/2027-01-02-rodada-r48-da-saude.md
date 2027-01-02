---
status: ativo
data: 2027-01-02
resumo: "Rodada r48 do 03, à espera do Guilherme: SAU-P-61 e SAU-P-62 (busca que acha um exercício que já está no treino) e SAU-P-63 (telas da Saúde sem conexão)"
pedido: 98-prompt/2027-01-02-rodada-r48-da-saude.md
---

# 2027-01-02: rodada r48 da Saúde

- **À espera do Guilherme**, num cartão da thread "Fechar a Saúde no Android"; página: https://claude.ai/artifact/XEV2sUENXi2fGd5z8x2PB3. Três perguntas, cada uma com a recomendação escrita nas regras, nos cenários e no protótipo. Nenhum app mudou.
- `SAU-P-61` (`PQ-2766`, `DIV-2767`): durante o treino, a busca mostra o exercício que já está nele com "Já está no treino", sem ação.
- `SAU-P-62`: o mesmo em "Trocar exercício", na biblioteca. Entrou porque os três apps escondem o exercício também ali.
- `SAU-P-63` (`DIV-2768`): o desenho das telas da Saúde sem conexão e sem nada guardado. Segue o que o Android e o web já fazem.
- **Estados do protótipo:** `trocarBuscaJaNoTreino` em ExecucaoTreino, `trocarJaNoTreino` em BibliotecaExercicios e `semConexao` em TreinosPlano.
- **Texto novo no catálogo:** `session.alreadyInWorkout`. Os arquivos gerados dos três apps já o têm, sem uso.
- **Jornada nova, ainda não rodada:** Android 03/73, a queda e a volta da rede em Treinos e em Objetivos.
- Falta, depois da aprovação: o código dos três apps com os testes e a captura de `semConexao`.
