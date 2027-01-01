# Pedido sem token durante uma falha passageira do login (2027-01-01)

O coordenador do projeto:

> O 1196 foi aprovado e tem a vez. Sobra um achado para você, num PR próprio do web, depois de ele entrar: durante a falha passageira, o pedido sai sem token, a API responde 401 e a tela mostra erro sem tentar de novo. Deveria contar como falha de rede (fetch-http-client.ts; detalhe no log da revisão, achado 1). Mande-me o número quando abrir.

Depois, com a revisão do PR 1207:

> A revisora do 1207 deixou um cuidado para o PR da DIV-2786/2778: o conserto não pode barrar as rotas públicas GetFeatureFlags e GetInvitePreview, que saem sem token de propósito. Confira que há teste para as duas.
