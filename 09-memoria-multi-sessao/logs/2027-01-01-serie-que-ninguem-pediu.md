---
status: ativo
data: 2027-01-01
resumo: "O assistente deixa de registrar sozinho, no pedido seguinte, a série que o app recusou porque o treino mudou (DIV-2811)"
pedido: 98-prompt/2027-01-01-serie-que-ninguem-pediu.md
---

# 2027-01-01: a série que ninguém pediu

- Com a sessão no aparelho, o serviço manda a série e não sabe se o app a aplicou. O histórico a mostrava como `proposed`, mesmo quando aplicada.
- `transcript.ts`: a série vai ao modelo como `closed`. Na revisão, também começar, concluir e descartar, que têm o mesmo defeito, e a versão do prompt subiu para `2027-01-01.28`. `prompt.ts`, modo treino: só registra o que a última mensagem pede, ou a resposta a uma pergunta do assistente.
- O contrato e o que o app recebe não mudam.
- **Falta:** depois do deploy, repetir em `dev` o pedido seguinte ao aviso, e conferir que registrar pela conversa segue funcionando.
