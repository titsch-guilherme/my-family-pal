---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-TAREFAS-E-CALENDARIO
status: proposto
deriva_de: [04-componentes/servicos-cqrs/servico-tarefas-e-calendario, 01-requisitos-funcionais/08-tarefas-e-calendario, ADR-0033]
afeta: [servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# servico-tarefas-e-calendario

Código do serviço do módulo `08-tarefas-e-calendario`. Já tem rotinas, tarefas domésticas, o quadro do dia, a edição, a exclusão, a busca, a caixa de tarefas (modelos), as estrelas, as recompensas, os hábitos, o calendário da família, as agendas conectadas e os lembretes. Criado com `node scripts/new-service.ts servico-tarefas-e-calendario planner`. Rotas: `/api/planner/v1/commands/<Command>` e `/api/planner/v1/queries/<Query>`.

| Pasta | Pacote | O que é |
|---|---|---|
| [`shared`](shared/README.md) | `@mfp/servico-tarefas-e-calendario-shared` | Repetição, ocorrências, quadro e formato dos itens, usados pelos dois lados |
| [`command-side`](command-side/README.md) | `@mfp/servico-tarefas-e-calendario-command` | Commands e outbox |
| [`query-side`](query-side/README.md) | `@mfp/servico-tarefas-e-calendario-query` | Queries e o projetor |

Os dois lados calculam as mesmas ocorrências: o command para saber se a marca é permitida, a query para montar o quadro. Por isso o domínio fica em `shared` e não é copiado.

**Estrelas (ADR-0090):** cada mudança é uma linha nova do extrato (`STAR#<membro>~<id do evento>`), gravada na mesma transação que o saldo (`BALANCE#<membro>`: `total` e `reserved`; o que dá para usar é a diferença). Que uma marca só credite uma vez vem da versão da marca e do saldo, conferidas nessa transação, e não de uma chave derivada da marca. A marca guarda quantas estrelas deu (`starsEarned`), para desmarcar tirar exatamente o que entrou. O pedido do dependente só mexe em `reserved`; a linha do extrato nasce quando um adulto aceita.

**Agendas conectadas (ADR-0088):** uma conexão (`CONNECTION`) é uma conta com as suas agendas, ou um link, que tem uma só. O link fica cifrado num item à parte (`CREDENTIAL`), que o projetor nunca copia. Os eventos de fora não são estado deste serviço: a função `calendar-sync`, do lado dos commands, lê cada agenda na hora certa e grava uma cópia deles direto na tabela de leitura (`EXTCAL#<família>#<agenda>`), com o estado de cada agenda ao lado. É a única escrita na tabela de leitura fora do projetor. A cópia vai de um mês atrás a um ano à frente (até 5.000 ocorrências) e "Só ocupado" tira o texto antes de gravar. O leitor de iCalendar é próprio, com limite de trabalho, porque o arquivo vem de qualquer lugar.

**Conta do Google:** a conexão tem cliente OAuth próprio, só com leitura. `StartCalendarConnection` guarda por 15 minutos um `PENDING` com o `state` e o verificador do PKCE; `FinishCalendarConnection` troca o código e cifra o token. Cada agenda ligada é lida a cada 4 minutos com o `syncToken`, dentro da meta de 5 minutos (RNF-DISP-011). Os avisos do Google (item 4 do ADR-0088) ainda não são usados. A lista de agendas da conta só é relida ao conectar de novo. Sem cliente configurado no ambiente (`googleCalendar` em `codigo/infra/envs`), conectar responde 503 `google-unavailable`; no ambiente local, uma conta de exemplo responde no lugar do Google.

**Lembretes (ADR-0089):** a função `reminders` olha cada tarefa doméstica e cada evento quando eles mudam, e uma vez por minuto os que venceram, e pede ao [`servico-notificacoes`](../servico-notificacoes/README.md) só o próximo lembrete de cada um. O título sai cifrado com uma chave que este serviço não abre.

**Ainda não tem:** com a caixa cheia (100 modelos), `saveAsTemplate` cria a tarefa e a resposta vem sem `templateId`. "Excluir tudo" apaga o conteúdo da série na hora; as marcas dela, que só têm ids e datas, deixam de aparecer e ainda precisam de uma limpeza em segundo plano.

Testes por cenário: `pnpm --filter "@mfp/servico-tarefas-e-calendario-*" run "/^(typecheck|test)$/"` (a partir de `codigo/`). No ambiente local, portas `4140` e `4141`. Estrutura e regras gerais: [`_template-servico`](../_template-servico/README.md). Ficha: [`04-componentes/servicos-cqrs/servico-tarefas-e-calendario`](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md).
