---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-TAREFAS-E-CALENDARIO
status: proposto
deriva_de: [04-componentes/servicos-cqrs/servico-tarefas-e-calendario, 01-requisitos-funcionais/08-tarefas-e-calendario, ADR-0033]
afeta: [servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# servico-tarefas-e-calendario

Código do serviço do módulo `08-tarefas-e-calendario`. Já tem rotinas, tarefas domésticas, o quadro do dia, a edição, a exclusão, a busca, a caixa de tarefas (modelos), as estrelas, as recompensas, os hábitos e o calendário da família (sem as agendas conectadas). Criado com `node scripts/new-service.ts servico-tarefas-e-calendario planner`. Rotas: `/api/planner/v1/commands/<Command>` e `/api/planner/v1/queries/<Query>`.

| Pasta | Pacote | O que é |
|---|---|---|
| [`shared`](shared/README.md) | `@mfp/servico-tarefas-e-calendario-shared` | Repetição, ocorrências, quadro e formato dos itens, usados pelos dois lados |
| [`command-side`](command-side/README.md) | `@mfp/servico-tarefas-e-calendario-command` | Commands e outbox |
| [`query-side`](query-side/README.md) | `@mfp/servico-tarefas-e-calendario-query` | Queries e o projetor |

Os dois lados calculam as mesmas ocorrências: o command para saber se a marca é permitida, a query para montar o quadro. Por isso o domínio fica em `shared` e não é copiado.

**Estrelas (ADR-0090):** cada mudança é uma linha nova do extrato (`STAR#<membro>~<id do evento>`), gravada na mesma transação que o saldo (`BALANCE#<membro>`: `total` e `reserved`; o que dá para usar é a diferença). Que uma marca só credite uma vez vem da versão da marca e do saldo, conferidas nessa transação, e não de uma chave derivada da marca. A marca guarda quantas estrelas deu (`starsEarned`), para desmarcar tirar exatamente o que entrou. O pedido do dependente só mexe em `reserved`; a linha do extrato nasce quando um adulto aceita.

**Ainda não tem:** lembretes, calendário, hábitos e cronômetro. Cada um entra com a sua capacidade. Com a caixa cheia (100 modelos), `saveAsTemplate` cria a tarefa e a resposta vem sem `templateId`. "Excluir tudo" apaga o conteúdo da série na hora; as marcas dela, que só têm ids e datas, deixam de aparecer e ainda precisam de uma limpeza em segundo plano.

Testes por cenário: `pnpm --filter "@mfp/servico-tarefas-e-calendario-*" run "/^(typecheck|test)$/"` (a partir de `codigo/`). No ambiente local, portas `4140` e `4141`. Estrutura e regras gerais: [`_template-servico`](../_template-servico/README.md). Ficha: [`04-componentes/servicos-cqrs/servico-tarefas-e-calendario`](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md).
