---
status: ativo
data: 2027-01-01
resumo: "Perguntar se registrou não grava de novo: o histórico mostra as ferramentas usadas, e o serviço não repete sem pedido (DIV-2814)"
pedido: 98-prompt/2027-01-01-gravado-em-dobro.md
---

# 2027-01-01: gravado em dobro

- **Defeito (`DIV-2814`):** em `dev`, com o modelo real, "você registrou?" depois de um registro certo gravava de novo, 12 de 12 (9 no web, 3 no celular). Medido pela thread que prepara `prod`, itens 17 e 18 do roteiro dela.
- **Histórico:** cada resposta guarda `made` (ferramenta e dados do que ela mudou ou propôs, interno, fora do contrato). `toModel` põe as mudanças feitas de volta como chamada e resultado, antes do texto. O que esperou toque segue contado pelo cartão. Conversas de antes não têm isso.
- **Trava:** `made-before.ts` decide por palavras se a mensagem pede algo. Se não pede, `ToolGate` não refaz uma mudança igual a outra feita na conversa. Igual é a mesma ferramenta sem nenhum valor diferente: o que só um dos dois traz é padrão que o outro omitiu, salvo outra pessoa, outro dia e, nas ferramentas `update_`, outro campo.
- Um botão de escolha e uma foto sempre pedem. "Sim" só pede quando a última resposta terminou em pergunta.
- O erro possível é leve: um pedido numa forma fora da lista, com os mesmos valores, recebe "já foi feito, quer outro?".
- **Da revisão do PR 1228:** `claimed-change.ts` passou a reconhecer "Peso atualizado", "Treino concluído", "Série 3 feita", "Acabei de registrar", "I've now added" e "I have successfully logged".
- **Falta:** depois do deploy, os itens 17 e 18 com o modelo real têm de dar 0. É condição para o modelo em `prod` (runbook de operação, §3.3).
