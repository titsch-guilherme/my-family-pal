---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-TAREFAS-E-CALENDARIO-SHARED
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, ADR-0020, ADR-0033]
afeta: [servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# shared (`@mfp/servico-tarefas-e-calendario-shared`)

Domínio comum aos dois lados do serviço. Não é publicado nem tem função Lambda: entra no bundle de cada lado.

| Arquivo | O que faz |
|---|---|
| `model.ts`, `keys.ts` | A série (`TASK`), a marca de uma ocorrência (`MARK`), o dia concluído (`DAYDONE`) e a chave da ocorrência (`série~data~membro ou open~parte do dia`) |
| `recurrence.ts` | Ciclos de uma repetição, por aritmética: abrir o quadro de um ano à frente não percorre os dias do caminho |
| `occurrences.ts` | Ocorrências de uma série num dia, revezamento, repetição a partir da conclusão e em que dias cada ocorrência aparece |
| `board.ts`, `window.ts` | O quadro de um período visto por um membro, e o que é preciso ler para montá-lo |
| `calendar.ts` | Os eventos do calendário: em que dias cada um cai, com repetição, mudança de uma vez só e horário de verão |
| `access.ts`, `directory.ts` | Quem pode o quê, e a projeção da família a partir de `mfp.family.*` |
| `layout.ts` | Chaves dos itens nas tabelas `-write` e `-read` |
| `dynamodb/`, `memory/` | Leitura das tarefas em cada armazenamento. São adaptadores: o teste de arquitetura proíbe importá-los no domínio e nos casos de uso |

## Itens (`PK=FAMILY#<familyId>`)

| `SK` | Conteúdo |
|---|---|
| `TASK#<id>` | A série |
| `OPEN#<id>` | Cópia da série que ainda pode aparecer. Sai quando a tarefa única é feita, para o quadro não ler o histórico |
| `MARK#<data>#<chave>` | A marca, no dia original da ocorrência |
| `SHOWN#<data>#<chave>` | A mesma marca, no dia em que ela aparece no quadro (só se for outro dia) |
| `DAYDONE#<data>~<membro>` | O evento de dia concluído já saiu para este membro neste dia |
| `CALEVENT#<id>` | O evento do calendário (`EVENT#` é a outbox) |
| `ONDAY#<data>#<id>` | Cópia do evento de até 7 dias que não se repete, no primeiro dia |
| `LASTS#<data>#<id>` | Cópia do evento que se repete ou dura mais de 7 dias, no último dia (`9999-12-31` se não termina) |

O calendário lê duas faixas: os eventos curtos que começam perto do período e os longos que ainda não tinham acabado. O histórico não entra na conta.

Mudança de uma vez só e exclusão de uma vez só ficam na própria série (`exceptions`, pela chave da ocorrência sem o id). "Esta e as próximas" corta a série (`endsBefore`, ou `memberEnds` quando vale para um membro só) e cria outra. O que já foi feito ou pulado depois do corte continua na série antiga (`added`), e a nova não pede de novo.

Uma ocorrência não é gravada: só existe item quando alguém marca, pula ou pega a tarefa. Uma rotina que passou em branco não gera item nenhum.
