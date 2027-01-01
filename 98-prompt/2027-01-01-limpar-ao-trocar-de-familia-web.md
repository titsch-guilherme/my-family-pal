# Limpar os dados ao trocar de família, no web (2027-01-01)

O coordenador do projeto, a partir da revisão do PR 1176:

> Ao trocar de família por convite, o web apaga só o armazenamento do navegador; o que os módulos guardam em memória (a conversa do Assistente e, por 60 s, o contexto de Alimentos, Receitas, Cardápio, Tarefas e Calendário) fica. Provar com testes do app inteiro três casos: troca de família pelo convite, troca de conta pelo convite e volta da página de login sem entrar. Corrigir num ponto comum, que valha para módulos novos, com um teste que falhe se um módulo novo ficar de fora.

E depois, às 10:45 UTC:

> Inclua os dois casos no seu teste do web, também com o botão voltar do navegador: a outra conta entra pelo convite e volta sem aceitar; e a sessão termina com o convite aberto e a pessoa volta.

E às 11:07 UTC, com o que a revisão do PR 1178 achou no Android:

> Confira os três no web e conserte no seu PR o que existir: (1) telas de entrada abaixo do convite, como "Mudar senha" com o que A digitou, continuam para B ao voltar; (2) "Criar sua família" diz a B o nome da família que A deixou; (3) se a sessão de A termina no aviso "já está em outra família", o nome da família de A continua na tela.
