---
status: ativo
data: 2027-01-01
resumo: "Rodada r43 do 03 proposta: o aviso fica acima do botão fixo em Objetivos e no resumo do treino (DIV-2736)"
pedido: 98-prompt/2027-01-01-rodada-r43-da-saude.md
---

# 2027-01-01: rodada r43 da Saúde, à espera de aprovação

- **Dois itens, só telas:** Objetivos (`criado` e `arquivado`, no celular) e ResumoTreino (`salvo`). O aviso cobria os botões fixos; agora fica acima deles. Nenhum requisito, texto ou componente muda: a regra já está no Snackbar aprovado ("sempre acima do dock").
- **Conferido:** medidas do aviso e dos botões nos sete protótipos do 03, nos estados com aviso e nos quatro tamanhos. Progresso e TreinosPlano já estavam certos; AvaliacaoCorporal, BibliotecaExercicios e ExecucaoTreino não desenham aviso.
- **Em ResumoTreino**, sem botões fixos (`jaSalvoAtualizado`), o aviso continua a 24 px da borda.
- **Não entrou:** SAU-P-52 ("Cancelar" no aviso de excluir objetivo).
