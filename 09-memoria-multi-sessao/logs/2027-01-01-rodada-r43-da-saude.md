---
status: ativo
data: 2027-01-01
resumo: "Rodada r43 do 03 aprovada por delegação, a revisar pelo Guilherme: o aviso fica acima do botão fixo em Objetivos e no resumo do treino (DIV-2736)"
pedido: 98-prompt/2027-01-01-rodada-r43-da-saude.md
---

# 2027-01-01: rodada r43 da Saúde

- **Dois itens, só telas:** Objetivos (`criado` e `arquivado`, no celular) e ResumoTreino (`salvo`). O aviso cobria os botões fixos; agora fica acima deles. Nenhum requisito, texto ou componente muda: a regra já está no Snackbar aprovado ("sempre acima do dock").
- **Conferido:** medidas do aviso e dos botões nos quatro protótipos do 03 que desenham aviso, em todos os estados e nos quatro tamanhos. Progresso e TreinosPlano já estavam certos; AvaliacaoCorporal, BibliotecaExercicios e ExecucaoTreino não desenham aviso.
- **Em ResumoTreino**, sem botões fixos (`jaSalvoAtualizado`), o aviso continua a 24 px da borda.
- **Não entrou:** SAU-P-52 ("Cancelar" no aviso de excluir objetivo).
- **Aprovação:** por delegação do Guilherme (chat do projeto, 03:44 UTC), decidido pelo coordenador às 03:51 UTC, a revisar por ele. O Guilherme ainda não viu as duas telas; se ele recusar, os protótipos voltam ao desenho anterior e o código também.
- **Ordem:** este PR entra depois do PR 1139 e do PR do foco do leitor de tela no Android, e logo antes do código, porque deixa a revalidar os registros que usam as duas telas. A DIV-2736 fecha quando as três plataformas entrarem.
