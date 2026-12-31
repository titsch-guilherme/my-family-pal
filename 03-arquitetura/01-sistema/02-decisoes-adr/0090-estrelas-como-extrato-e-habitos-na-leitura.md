---
id: ADR-0090
status: aprovado
deriva_de: [DEC-1247, DEC-1241, 01-requisitos-funcionais/08-tarefas-e-calendario, ADR-0086, ADR-0087]
afeta: [servico-tarefas-e-calendario, app-android, app-ios, web-app, codigo/contratos]
atualizado: 2026-12-31
aprovado_em: 2026-12-24   # revisão holística (08-tarefas-e-calendario)
---

# ADR-0090 — Estrelas como extrato e hábitos calculados na leitura

## Contexto

- O responsável decidiu incluir estrelas, recompensas, acompanhamento de hábito e cronômetro no módulo 08 (`DEC-1247`).
- O saldo de estrelas não pode errar: a mesma tarefa pode ser marcada em dois aparelhos, desmarcada e corrigida até 7 dias depois, e dois resgates podem chegar juntos.
- O Início já decidiu não ter pontos nem comparação entre membros (INI-P-14).
- A rotina em branco não gera registro (ADR-0087), então o histórico de um hábito também não tem o que ler pronto.

## Decisão (proposta)

1. **Ficam no `servico-tarefas-e-calendario`**, numa quarta parte interna, `rewards`. A estrela depende da conclusão da tarefa e precisa entrar na mesma transação.
2. **Extrato só de acréscimo.** Cada ganho, estorno, resgate e ajuste é uma linha que não muda nem é apagada, com membro, quantidade, motivo e autor. Corrigir é lançar outra linha.
3. **Saldo gravado junto.** O item de saldo do membro (total e reservado) muda na mesma transação do DynamoDB que grava a linha. O resgate só passa se o saldo cobrir o custo.
4. **Uma vez por ocorrência.** A linha usa como chave o membro e o id do evento que a criou (`STAR#<membro>~<id>`), a mesma forma para ganho, resgate, ajuste e correção; quem garante uma vez só é a marcação da ocorrência, gravada na mesma transação. Marcar duas vezes não soma duas vezes, e desmarcar estorna exatamente o valor que entrou.
5. **Pedido do dependente reserva o saldo.** Aceitar transforma a reserva em resgate; recusar ou excluir a recompensa a devolve.
6. **Hábito calculado na leitura**, com a mesma função do ADR-0087: dias previstos, feitos, sequência e recorde de até 12 meses. Nenhum resultado é gravado; a tarefa que nasce de "esta e as próximas" guarda só de qual ela continua (`follows`), para o histórico seguir junto.
7. **Cronômetro só no aparelho.** O app guarda o instante de término, não um contador, e por isso acerta ao voltar do segundo plano. No Android e no iOS, o aviso do fim é uma notificação local agendada, sem passar pelo `servico-notificacoes` (ADR-0089).
8. **Sem ranking por contrato.** `QRY-GetStars` devolve um membro por vez ou todos na ordem da família para adultos, sem posição nem soma comparada.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Só um número de saldo, sem extrato | Rejeitada: não explica de onde veio nem permite estorno certo |
| Serviço próprio de recompensas, por eventos | Rejeitada: o saldo mudaria segundos depois da marcação, e o custo de mais um serviço não se paga (`RNF-CUSTOS-009`) |
| Calcular o saldo somando o extrato a cada leitura | Rejeitada: cresce com o tempo e não impede dois resgates juntos |
| Gravar a sequência do hábito | Rejeitada: a correção de um dia passado obrigaria a refazer o valor |

## Consequências

- (+) O saldo sempre se explica pelo histórico.
- (+) Não há processo noturno nem dado novo para hábitos.
- (−) Marcar uma tarefa com estrelas grava mais itens na mesma transação.
- (−) O histórico de um ano lê mais registros. A leitura é por rotina e tem limite de 12 meses.
- (−) O extrato guarda dados de crianças: segue `RNF-PRIV-003` e é apagado com os dados do membro (`RNF-PRIV-006`).

## Relação com outros ADRs

ADR-0086 (serviço), ADR-0087 (ocorrências), ADR-0042 (só age com conexão), ADR-0089 (lembretes).

## Perguntas em aberto

TAR-P-20 a TAR-P-24.
