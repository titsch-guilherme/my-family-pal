---
status: ativo
data: 2027-01-02
resumo: "No Android, a leitura se repete também quando é a renovação do token que falha na volta da conexão (DIV-2831)"
pedido: 98-prompt/2027-01-02-renovacao-do-token-na-volta-android.md
---

# 2027-01-02: renovação do token na volta da conexão, no Android

- O token vale pouco tempo. Quem abre o app sem conexão costuma estar com ele vencido, e o primeiro pedido depois da volta é a renovação, no Cognito, e não a leitura.
- A releitura da DIV-2805 repete o **envio**. A renovação acontece antes dele, no `MfpHeadersPlugin`, e por isso uma falha ali chegava direto à tela, que ficava em "Não foi possível carregar".
- `SessionProvider.tokenFor` repete a renovação, só para leitura e só com conexão, com as esperas que a leitura já tem. O limite de 30 s do cliente não conta a renovação: por isso ela não se repete depois de uma que levou mais de 10 s.
- O comando continua sem repetir sozinho, para que a pessoa decida.
- Achado pela leitura do código, não reproduzido em aparelho. Os testes trocam a sessão por uma cuja renovação falha.
