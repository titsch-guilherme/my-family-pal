---
status: ativo
resumo: Página "Como excluir a conta" da landing vale para quem entra com senha (DIV-2195, rodada r06 do 06)
---
# 2026-12-26: a landing explica a exclusão a quem entra com senha (DIV-2195)

- **O que mudou:** o passo 3 diz para confirmar com o Google ou com a senha atual; "Não consegue entrar?" pede o e-mail da conta, sem falar do Google; "O que é excluído" fala do acesso à conta. O cenário C05 do `RF-LND-LEGAL-004` passou a se chamar "Sem acesso à conta".
- **Ordem do passo 3:** agora segue o app: primeiro a pessoa lê o que será excluído e confirma, depois prova que é ela.
- **O texto vale hoje e depois:** em prod o login por senha está desligado, e a frase da senha só fala com quem entra com e-mail e senha.
- **Jornada da landing:** a `01-visitar-a-landing` procura "Entre de novo com o Google" e falha em dev assim que este PR for publicado. A troca vai num PR logo depois do deploy, como no 883; uma jornada mudada aqui faria o portão cobrar todos os RFs do módulo.
- **DIV-2196 aberta:** a pergunta "Preciso de conta Google?", o passo "Entre com o Google" e os textos legais ainda dizem que o login é só com Google. Certo enquanto o login por senha estiver desligado em prod; muda junto com a ligação dele.
