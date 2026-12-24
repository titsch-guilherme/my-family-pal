---
id: ADR-0087
status: aprovado
deriva_de: [98-prompt/2026-12-24-001-tarefas-e-calendario.md, DEC-1241, DEC-1242, DEC-1244, 01-requisitos-funcionais/08-tarefas-e-calendario, ADR-0086]
afeta: [servico-tarefas-e-calendario, app-android, app-ios, web-app, codigo/contratos]
atualizado: 2026-12-24
aprovado_em: 2026-12-24   # revisão holística (08-tarefas-e-calendario)
---

# ADR-0087 — Repetição e ocorrências calculadas na leitura

## Contexto

- A rotina não feita passa em branco e volta na próxima repetição (`DEC-1241`). A tarefa doméstica fica pendente até ser feita ou até o novo ciclo (`DEC-1242`).
- O caminho mais comum, criar um registro por dia e um processo noturno que fecha os vencidos, tem três defeitos aqui: escreve muito para rotinas diárias de todos, falha de um jeito visível (a tela da manhã mostra o dia errado) e erra na virada, porque cada aparelho tem o próprio dia.
- Quase tudo o que se quer saber pode ser deduzido: a regra de repetição, o que foi marcado e a data de hoje de quem está olhando.
- O responsável decidiu (`DEC-1244`): guardar sempre em UTC; tarefas pertencem a uma data, sem horário; "hoje" é definido pelo cliente, que busca os itens de uma data como "2026-12-23". O cardápio já segue o dia do aparelho (`DEC-333`).

## Decisão (proposta)

1. **Guardar a série e o que a pessoa fez, não os dias.** O serviço guarda a série (tipo, repetição, membros, datas) e um registro só quando há ação: feita, pulada, pega, mudada ou excluída "só esta".
2. **Calcular as ocorrências na leitura**, com uma função pura: séries, registros, período e a data de hoje enviada pelo cliente. A mesma função decide os estados:
   - rotina de um dia passado sem registro: em branco;
   - tarefa doméstica sem registro: aberta se nenhum ciclo posterior começou; "Não feita" se começou.
   Nenhum processo noturno escreve esses estados.
3. **Chave da ocorrência:** `seriesId` + data prevista original + membro (ou `open`, se livre) + parte do dia, na rotina. A data original não muda quando a pessoa remarca, então marcar duas vezes ou em dois aparelhos cai na mesma chave. A gravação é condicional: vale a primeira.
4. **Repetição como subconjunto da RFC 5545** (`FREQ`, `INTERVAL`, `BYDAY`, `BYMONTHDAY`, `UNTIL`), comum a tarefas e eventos. "Dia 31" em mês curto usa o último dia, regra nossa que a RFC não tem e que fica explícita no contrato.
5. **Repetição pela conclusão** não tem regra de datas: a série guarda a próxima data, calculada ao marcar. Desmarcar volta à anterior, na mesma transação.
6. **"Esta e as próximas"** encerra a série na véspera e cria outra, ligada à primeira. O passado não é reescrito.
7. **Revezamento calculado:** a vez é a posição do ciclo na série, módulo o número de membros. Não depende de quem fez. Entrada ou saída de membro começa um novo trecho de série.
8. **Datas, UTC e "hoje":**
   - a tarefa é ligada a uma **data** (`YYYY-MM-DD`), sem hora nem fuso; marcações guardam o instante em UTC e a data a que valem;
   - o cliente envia a data pedida e a data de hoje dele. O serviço aceita "hoje" com até um dia de diferença da data UTC, o que cobre todos os fusos e barra relógio errado;
   - hora de tarefa, horário de evento e lembrete são instantes em **UTC**, convertidos pelo cliente. Dia inteiro é só data;
   - numa repetição **com hora**, a regra guarda também o fuso do aparelho de quem criou, só para calcular as próximas vezes, senão a hora local andaria no horário de verão (decidido em 2026-12-24, TAR-P-19);
   - dois aparelhos em fusos diferentes podem ver dias diferentes ao mesmo tempo. É o esperado.
9. **Só o serviço calcula.** Os apps mostram as ocorrências prontas. Assim não há quatro implementações da regra.
10. **Provas:** a função tem testes por exemplos e por propriedades (nunca duas abertas por membro; rotina nunca pendente; a mesma entrada dá a mesma saída), com clientes em fusos e datas diferentes e com a mudança do horário de verão nas repetições com hora.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Um registro por dia, criado por processo noturno | Rejeitada: muita escrita e virada errada, porque o dia é de cada aparelho |
| Fuso guardado na família | Rejeitada pelo responsável na r01 (`DEC-1244`) |
| Calcular nos apps | Rejeitada: a mesma regra em Kotlin, Swift e TypeScript, com risco de cada um mostrar um dia diferente |
| Repetição em formato próprio | Rejeitada: agendas de fora já chegam em iCalendar |

## Consequências

- (+) Uma rotina diária parada não gera escrita nenhuma.
- (+) Mudar a regra de estado vale também para o passado, sem migração.
- (−) A leitura faz mais conta. O limite de 7 dias no quadro e de 6 semanas no calendário a mantém curta (`RNF-DESEMP-010`).
- (−) O histórico de um hábito pede calcular até 12 meses. A leitura é por rotina (ADR-0090).
- (−) Lembretes não podem esperar a leitura: precisam de agendamento próprio (ADR-0089).

## Relação com outros ADRs

ADR-0086 (serviço), ADR-0078 (ler a própria escrita), ADR-0088 (eventos de fora entram já expandidos), ADR-0089 (lembretes).

## Perguntas em aberto

TAR-P-02, TAR-P-03, TAR-P-06, TAR-P-08 e TAR-P-19. Decidida na r01: TAR-P-04.

## Fontes

- [RFC 5545, iCalendar](https://www.rfc-editor.org/rfc/rfc5545)
- [Skylight, Tasks: Routines and Chores](https://skylight.zendesk.com/hc/en-us/articles/44738601403931), só como referência de comportamento (repetição pela data ou pela conclusão)
