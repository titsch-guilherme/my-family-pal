# Casos raros do treino sem conexão no web (2027-01-01)

A thread de revisão do PR 1200:

> Ficaram quatro pendências com você, todas no log (pr-1200.md), e nenhuma bloqueia. […] 2) Duas abas ou dois aparelhos: o reenvio automático da aba A sobrescreve as séries que a B já gravou (3 viraram 1) até a próxima mudança da B. Há mais de um conserto possível; proponha a regra numa DIV. 3) Recusa na volta com a pessoa fora das telas do treino: ninguém escuta o onResent, e as séries somem sem aviso. 4) Em finish, `visit` é lido depois do primeiro envio; leia antes do await.

O coordenador do projeto:

> De acordo com a sua recomendação para a DIV-2789: o reenvio automático só acrescenta as séries feitas sem conexão ao que o serviço já tem. Registre como decisão do coordenador, a revisar pelo Guilherme, com as duas alternativas. Faça no PR da DIV-2788. Cubra nos testes: série editada ou apagada na outra aba enquanto esta estava sem conexão (não pode ressuscitar nem desfazer a edição), a mesma série reenviada depois de uma resposta perdida (não pode duplicar) e treino já terminado na outra aba. Se algum caso não fechar sem mudar o contrato, registre o limite em vez de inventar regra.

A revisora do código:

> mudanças pedidas na 2789. 2788 e 2801 sem achado. […] Reproduzi 7 falhas […] Bloqueiam, somem séries: P1 […] P2 […] P5 […] P6 […]. Corrigir também: P3 […] P7 […] P4 […].

> O coordenador decidiu, na ausência do Guilherme (não é decisão dele): quando o treino já foi concluído na outra aba, as séries feitas aqui sem conexão não entram e a tela avisa. […] A tela nunca pode dizer que salvou sem essas séries […]. "Somar ao treino já salvo" vai ao backlog, para o Guilherme decidir.
