# Sem token é falha de rede (2027-01-01)

A revisão do PR 1202, às 16:19 UTC:

> Com a renovação falhando, MfpHeadersPlugin.kt envia o pedido sem token, a API responde 401, e AccountStartViewModel.retry lê "não autorizado" em vez de falha de rede. Quem abre o app nesse momento fica só com "Tentar de novo", sem os dados guardados e sem como sair. Sugestão: com a sessão aberta e sem token, falhar como rede, sem enviar. [...] confirme com um teste. No mesmo PR, vale um teste que prenda os textos de triggers.ts que o app reconhece, porque hoje nada avisa se um deles mudar.
