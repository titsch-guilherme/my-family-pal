---
status: ativo
data: 2027-01-01
resumo: "Uma série dita com clareza no treino começa pela ferramenta que grava: o modelo não decide mais se grava (DIV-2818)"
pedido: 98-prompt/2027-01-01-serie-pedida-e-gravada.md
---

# 2027-01-01: série pedida e gravada

- **Defeito (`DIV-2818`):** depois de "tem certeza?", o modelo duvidava do que já tinha gravado e recusava a série nova. 8 de 36 no celular, medido pela thread que prepara `prod`.
- **Causa:** o modelo nem chamava a ferramenta. `asksForMore` já dizia que era pedido, então a trava da `DIV-2814` não era o problema.
- **Conserto:** `logged-set.ts` reconhece a mensagem inteira, por palavras. Se ela só diz uma série, `runTurn` manda `mustUse` na primeira chamada, que vira `toolChoice` (Bedrock) ou `tool_choice` (Anthropic). As chamadas seguintes são livres. O cache de ferramentas e instruções não muda.
- **Só serve com o raciocínio desligado**, e o Haiku 5.5 aceita. Os modelos Opus 5.5, Sonnet 5.5 e mais novos recusam ferramenta obrigatória: numa troca de modelo, `mustUse` tem de sair ou virar instrução.
- **Ficam com o modelo:** "feito" (pode ser só um "ok"), "10 com 30" sem verbo (pode ser correção), "fiz 3" e "fiz 3x10" (podem ser séries), e qualquer frase com mais alguma coisa.
- **`DIV-2819`:** "apaga a receita" sem resposta em 4 de 10. O log de `dev` mostrou o filtro barrando a saída do modelo (`misconduct:medium`), antes da ferramenta. As instruções agora pedem para não escrever nada antes de um cartão de apagar, remover, finalizar ou descartar. Os casos foram para a `PQ-2810`.
- **Falta:** depois do deploy, os itens 03 e 16 a 20 do roteiro de `prod` com o modelo real.
