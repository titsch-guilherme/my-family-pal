---
status: ativo
data: 2026-12-26
resumo: "Android não cria nem acrescenta duas vezes na Saúde quando a resposta se perde e a pessoa toca de novo"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Tocar de novo depois de uma resposta perdida, no Android

- O defeito da DIV-2155 (iPhone) também existia no Android (DIV-2099): cada toque mandava outra `Idempotency-Key`, e o serviço criava outro item igual.
- `CreationKeys` (`core/networking`) guarda a chave do pedido sem resposta. O mesmo comando com o mesmo corpo vai de novo com ela, até ter resposta ou até um comando que possa desfazer ou mudar o que foi criado (excluir ou editar, por exemplo). Vale para treino, exercício da família, cópia, plano novo, objetivo, registro e avaliação corporal.
- Acrescentar exercícios a um treino ou um dia ao plano regrava a lista inteira, e a chave não resolve. O app confere antes se a tentativa anterior já entrou.
- Continua aberto: criar com outro corpo depois de uma resposta perdida (a pessoa mudou o nome, por exemplo) cria outro item.
- Primeiro treino de um plano novo (DIV-2170): se o plano falha e o treino não pode ser desfeito, a tentativa seguinte usa o treino que ficou, em vez de criar outro.
- Resposta perdida do plano novo (DIV-2171): o app não exclui mais o treino. Confere se o plano entrou e, na dúvida, deixa o treino para a tentativa seguinte. Se a pessoa desistir, ele fica em Treinos livres.
