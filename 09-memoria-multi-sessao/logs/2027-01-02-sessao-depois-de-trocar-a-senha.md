---
status: ativo
data: 2027-01-02
resumo: "Trocar a senha às vezes derrubava a própria sessão: o serviço espera virar o segundo da saída (DIV-2885)"
pedido: 98-prompt/2027-01-02-sessao-depois-de-trocar-a-senha.md
---

# 2027-01-02: sessão que caía depois de trocar a senha

- **O que acontecia:** em 2 de 5 trocas seguidas em dev, a pessoa via "Senha trocada" e caía na tela de entrada ao recarregar. Nas duas, a entrada com a senha nova caiu no mesmo segundo da saída geral; nas três que deram certo, caiu no segundo seguinte ou a saída tinha sido no anterior.
- **Por quê:** a saída geral do Cognito vale até o segundo em que roda, e uma entrada nesse segundo nasce revogada.
- **Conserto:** o serviço espera 1,1 s depois da saída antes de responder, em "Trocar senha" e em "Esqueci minha senha". Nenhum app muda.
- **Falta:** a jornada `01/08` prova em dev, no PR dela, depois desta publicação. O login por senha segue desligado em produção.
