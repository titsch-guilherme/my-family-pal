---
status: ativo
resumo: "Sair da conta" sem família deixa de falar só do Google (DIV-2198, rodada r38 do 01); teste em dev de conta com senha e Google
---
# 2026-12-27: um texto de "Sair da conta" que vale para Google e senha (DIV-2198)

- **O que mudou:** quem ainda não tem família lê "Você pode entrar de novo quando quiser.", nos três apps e nos dois idiomas. Antes, o texto falava da "mesma conta Google" também para quem entrou com senha.
- **Aprovação:** rodada r38 do 01, pelo Guilherme, em 2026-12-27 12:50 UTC. O catálogo foi recarimbado depois de trazer a `main`, sem mudança nos textos da rodada.
- **Provado em dev, no Chrome:** uma conta criada com senha e depois ligada ao Google, entrando com a senha há mais de 5 minutos, vê "Confirmar com o Google" ao lado da senha atual em "Excluir conta" (`RN-IDF-SENHA-014`).
- **DIV-2199 aberta:** antes de ligar o login por senha em prod, testar lá a entrega do e-mail do código. Em dev, ele sai do remetente padrão do Cognito e caiu no lixo eletrônico.
