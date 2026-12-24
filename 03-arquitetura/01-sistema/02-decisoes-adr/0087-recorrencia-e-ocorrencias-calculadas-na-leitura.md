---
id: ADR-0087
status: proposto
deriva_de: [98-prompt/2026-12-24-001-tarefas-e-calendario.md, DEC-1241, DEC-1242, 01-requisitos-funcionais/08-tarefas-e-calendario, ADR-0086]
afeta: [servico-tarefas-e-calendario, app-android, app-ios, web-app, codigo/contratos]
atualizado: 2026-12-24
---

# ADR-0087 — Repetição e ocorrências calculadas na leitura

## Contexto

- A rotina não feita passa em branco e volta na próxima repetição (`DEC-1241`). A tarefa doméstica fica pendente até ser feita ou até o novo ciclo (`DEC-1242`).
- O caminho mais comum, criar um registro por dia e um processo noturno que fecha os vencidos, tem três defeitos aqui: escreve muito para rotinas diárias de todos, falha de um jeito visível (a tela da manhã mostra o dia errado) e erra na virada quando as famílias têm fusos diferentes.
- Quase tudo o que se quer saber pode ser deduzido: a regra de repetição, o que foi marcado e a hora atual no fuso da família.

## Decisão (proposta)

1. **Guardar a série e o que a pessoa fez, não os dias.** O serviço guarda a série (tipo, repetição, membros, datas) e um registro só quando há ação: feita, pulada, pega, mudada ou excluída "só esta".
2. **Calcular as ocorrências na leitura**, com uma função pura: séries, registros, período, agora e fuso. A mesma função decide os estados:
   - rotina de um dia passado sem registro: em branco;
   - tarefa doméstica sem registro: aberta se nenhum ciclo posterior começou; "Não feita" se começou.
   Nenhum processo noturno escreve esses estados.
3. **Chave da ocorrência:** `seriesId` + data prevista original + membro (ou `open`, se livre) + parte do dia, na rotina. A data original não muda quando a pessoa remarca, então marcar duas vezes ou em dois aparelhos cai na mesma chave. A gravação é condicional: vale a primeira.
4. **Repetição como subconjunto da RFC 5545** (`FREQ`, `INTERVAL`, `BYDAY`, `BYMONTHDAY`, `UNTIL`), comum a tarefas e eventos. "Dia 31" em mês curto usa o último dia, regra nossa que a RFC não tem e que fica explícita no contrato.
5. **Repetição pela conclusão** não tem regra de datas: a série guarda a próxima data, calculada ao marcar. Desmarcar volta à anterior, na mesma transação.
6. **"Esta e as próximas"** encerra a série na véspera e cria outra, ligada à primeira. O passado não é reescrito.
7. **Revezamento calculado:** a vez é a posição do ciclo na série, módulo o número de membros. Não depende de quem fez. Entrada ou saída de membro começa um novo trecho de série.
8. **Fuso e horário de verão:** datas de tarefa são locais (sem hora UTC) e valem no fuso da família. Eventos com hora guardam hora local e fuso IANA. Hora que não existe na mudança de horário vai para a próxima válida; hora repetida usa a primeira.
9. **Só o serviço calcula.** Os apps mostram as ocorrências prontas. Assim não há quatro implementações da regra.
10. **Provas:** a função tem testes por exemplos e por propriedades (nunca duas abertas por membro; rotina nunca pendente; a mesma entrada dá a mesma saída), com `America/New_York`, `America/Sao_Paulo` e um fuso que muda à meia-noite.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Um registro por dia, criado por processo noturno | Rejeitada: muita escrita, virada errada quando o processo atrasa e um fuso por família |
| Calcular nos apps | Rejeitada: a mesma regra em Kotlin, Swift e TypeScript, com risco de cada um mostrar um dia diferente |
| Repetição em formato próprio | Rejeitada: agendas de fora já chegam em iCalendar |

## Consequências

- (+) Uma rotina diária parada não gera escrita nenhuma.
- (+) Mudar a regra de estado vale também para o passado, sem migração.
- (−) A leitura faz mais conta. O limite de 7 dias no quadro e de 6 semanas no calendário a mantém curta (`RNF-DESEMP-010`).
- (−) "Quantas não foram feitas no ano" pede calcular o período inteiro. Não há tela com isso nesta fase.
- (−) Lembretes não podem esperar a leitura: precisam de agendamento próprio (ADR-0089).

## Relação com outros ADRs

ADR-0086 (serviço), ADR-0078 (ler a própria escrita), ADR-0088 (eventos de fora entram já expandidos), ADR-0089 (lembretes).

## Perguntas em aberto

TAR-P-02, TAR-P-03, TAR-P-04, TAR-P-06 e TAR-P-08.

## Fontes

- [RFC 5545, iCalendar](https://www.rfc-editor.org/rfc/rfc5545)
- [Skylight, Tasks: Routines and Chores](https://skylight.zendesk.com/hc/en-us/articles/44738601403931), só como referência de comportamento (repetição pela data ou pela conclusão)
