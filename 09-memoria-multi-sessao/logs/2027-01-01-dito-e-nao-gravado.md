---
status: ativo
data: 2027-01-01
resumo: "O assistente não termina uma resposta que diz que gravou sem ter usado a ferramenta, em qualquer registro (DIV-2813)"
pedido: 98-prompt/2027-01-01-dito-e-nao-gravado.md
---

# 2027-01-01: dito e não gravado

- **Conferência em `dev` (f38e3c512c, modelo real):** `DIV-2811`, 0 séries não pedidas em 5 (antes, 3 de 6), e "tenta de novo" grava uma vez só. `DIV-2812`, aviso certo em 9 de 9 (antes, falso "registrada" em 8 de 8), e o outro treino ficou intacto.
- **Defeito novo (`DIV-2813`):** no celular, "Registrei a 3ª série" sem ferramenta, 1 em 13. O histórico vai ao modelo só como texto, e ele imita as respostas anteriores.
- `turn.ts`: antes de encerrar, se nenhuma ferramenta que muda dados foi usada na resposta e `claimed-change.ts` acha que ela diz que algo foi feito, o serviço pede a ferramenta (`UNBACKED`). Essa rodada não escreve nada para a pessoa. Três saídas: a ferramenta roda e o cartão aparece; o modelo diz que só contou algo de antes e a resposta fica como está; ou a resposta falha com "Nada foi alterado".
- Com uma consulta na mesma resposta, só vale o que o assistente diz que ele mesmo fez ("registrei"). "Foi registrado" pode ser o dado lido.
- O `turn.unbacked` no log conta os casos: `asked_again`, `told_before`, `not_done`.
- **Visto e não mexido:** no celular, "Pronto, a sessão foi finalizada" sai antes de o app aplicar; quando ele recusa, o aviso logo abaixo desmente. Às vezes uma frase em inglês aparece antes da resposta em português.
- **Falta:** depois do deploy, repetir "fiz 10 com 30" na mesma conversa com o modelo real.
