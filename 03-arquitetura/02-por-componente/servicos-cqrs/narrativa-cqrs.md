---
id: ARQ-CQRS-NARRATIVA
status: proposto
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, 03-arquitetura/01-sistema/03-cqrs-e-eventos, 03-arquitetura/01-sistema/04-dados, ADR-0006, ADR-0018, ADR-0019, ADR-0020, ADR-0033, ADR-0073, ADR-0078]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, servico-lista-de-espera]
atualizado: 2027-01-01
---

# Narrativa arquitetural do CQRS

Este documento percorre a cadeia de componentes do CQRS, elo por elo, na ordem em que uma mudança atravessa o sistema. Os números `[1]` a `[34]` são os mesmos do desenho [`diagramas/cqrs-detalhado.drawio`](diagramas/cqrs-detalhado.drawio).

Ele descreve **o que está no código e no IaC em 2026-12-21**. As regras e o porquê das escolhas continuam em [`03-cqrs-e-eventos`](../../01-sistema/03-cqrs-e-eventos/README.md), [`04-dados`](../../01-sistema/04-dados/README.md) e nos ADRs. Onde documento e código divergem, a seção 10 diz. A fonte foi o repositório; nenhuma conta AWS foi consultada.

## 1. A ideia em um minuto

Cada serviço tem dois lados que não compartilham código de execução nem tabela principal:

- **Escrita.** O comando valida, aplica a regra e grava na tabela `-write`. O cliente recebe a resposta nesse momento.
- **Leitura.** A consulta lê a tabela `-read`, que guarda cópias prontas para a tela.

Quem liga os dois é um **evento**, gravado na mesma transação do estado. Ele sai da tabela, passa pelo barramento e chega ao projetor, que atualiza a `-read`. Por isso a leitura fica atrás da escrita por um intervalo curto. A meta é p95 de até 2 s e p99 de até 10 s, com alerta acima de 30 s (`RNF-CQRS-CONS-001`, em [`02-requisitos-nao-funcionais`](../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md)).

Três propriedades sustentam o desenho:

1. **Nenhum evento se perde entre gravar e publicar**, porque estado e evento entram na mesma transação (outbox).
2. **Entregar duas vezes não estraga nada**, porque o projetor relê o estado atual e só grava versão mais nova.
3. **Nenhum serviço chama outro de forma síncrona.** Um serviço conhece o outro só pelos eventos.

### Quem participa

| Serviço | Caminho | Comandos | Consultas | Tipos de evento | Lado de leitura |
|---|---|---|---|---|---|
| identidade-familia | `/api/family/` | 18, mais 5 de senha e 2 de conta de teste | 7, mais 2 públicas | 20 | sim |
| alimentacao | `/api/nutrition/` | 24 | 12 | 17 | sim |
| saude | `/api/health/` | 29 | 15 | 24 | sim |
| lista-de-espera | `/api/waitlist/` | 3, mais o descadastro | 0 | 3 | **não** |

## 2. Entrada: do cliente à função [1 a 5]

| Elo | De → para | O que passa |
|---|---|---|
| **[1]** | Cliente → Cognito | Login OAuth com PKCE. Google federado; e-mail e senha atrás de flag ([ADR-0071](../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md)) |
| **[2]** | Cognito → Lambda PreToken | O Cognito chama o gatilho **a cada token**, inclusive na renovação. A função lê a `-read` da identidade e põe no token `mfp:uid` e `mfp:memberships` |
| **[3]** | Cliente → Amplify Hosting | HTTPS em `dev.my-family-pal.com` ou `my-family-pal.com` |
| **[4]** | Amplify → API Gateway | Repasse de `/api/*` para a HTTP API do ambiente |
| **[5]** | API Gateway → Cognito | O autorizador JWT confere o token antes de chamar a Lambda |

**[2] fecha um ciclo.** O papel da pessoa na família é escrito por um comando, projetado na `-read` e só então vira claim. Um papel novo, portanto, só aparece no token depois da projeção **e** da renovação. É por isso que alimentação e saúde não confiam só na claim (elo [7]). Código: [`triggers.ts`](../../../codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/src/adapters/inbound/cognito/triggers.ts), [`identity-stack.ts`](../../../codigo/infra/lib/identity-stack.ts).

**[3] e [4] são provisórios.** O destino é o CloudFront, já escrito em [`edge-stack.ts`](../../../codigo/infra/lib/edge-stack.ts) e ainda não implantado, porque depende da verificação da conta. Até lá quem responde é o Amplify ([`preview-stack.ts`](../../../codigo/infra/lib/preview-stack.ts)). Para os serviços a troca não muda nada, porque o caminho continua `/api/<slug>/v1/...`.

**[5] tem limite e exceções** ([`api-stack.ts`](../../../codigo/infra/lib/api-stack.ts)). O estágio aceita 100 requisições por segundo, com rajada de 200, em `dev` e em `prod` (`DEC-2439`). O valor é de cada ambiente, em [`envs/`](../../../codigo/infra/envs). O log de acesso não guarda corpo nem token. Ficam sem JWT as rotas que existem antes do login:

- prévia do convite e flags públicas;
- cadastro e códigos de senha;
- o token handler do web (`/api/auth/v1/`);
- as rotas da lista de espera, com limite próprio de 10 por segundo e rajada de 20.

## 3. Escrita: do POST à transação [6 a 9]

**[6] API Gateway → Lambda Command.** `POST /api/<slug>/v1/commands/<Nome>`. A função é uma app Fastify com 512 MB e 10 s. O `registerCommand` do service-kit ([`routes.ts`](../../../codigo/pacotes/service-kit/src/routes.ts)) faz, nesta ordem:

1. exige o ator (`401`);
2. exige `Idempotency-Key`, de 8 a 128 caracteres (`400`);
3. valida o corpo contra o JSON Schema do contrato ([ADR-0018](../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md)), com limite de 256 KB;
4. procura a chave em `IDEMP#<userId>#<chave>`. Se já existe com o mesmo corpo, devolve a resposta guardada com `idempotent-replayed: true`. Com outro corpo, `409 idempotency-key-reuse`;
5. chama o caso de uso.

A lista de espera é a exceção: os comandos são públicos, sem ator nem registro `IDEMP#`.

**[7] Command → `-read` (só alimentação e saúde).** Antes de decidir, o caso de uso lê o item `DIRECTORY` da família com leitura consistente. Ele diz quem é membro e com que papel, e foi montado a partir dos eventos da identidade. É a forma de autorizar com dado mais fresco que o do token sem chamar o outro serviço. A identidade não precisa deste elo: ela é a dona do dado e consulta a própria `-write`. Código: [`dynamo-directory.ts`](../../../codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/src/adapters/outbound/dynamodb/dynamo-directory.ts).

**[8] Command → `-write`.** O caso de uso carrega o estado, o domínio decide e o adaptador grava com um `TransactWriteItems`, tudo ou nada:

| Item | Condição | Vida |
|---|---|---|
| Estado do agregado | a `version` ainda é a que foi lida, ou o item não existe | permanente |
| Evento `EVENT#<ulid>`, com `entity=Event` e o CloudEvent pronto | — | 90 dias |
| Resposta em `IDEMP#<userId>#<chave>` | a chave ainda não existe | 24 h |

- **Duas pessoas mudam a mesma coisa:** a segunda transação é cancelada. O caso de uso relê e tenta de novo, até 3 tentativas no total, e depois devolve `409 concurrent-update`.
- **A mesma chave chega duas vezes ao mesmo tempo:** a segunda transação é cancelada e devolve a resposta da primeira.
- **Mais de 100 itens**, o limite da transação: a saúde divide em lotes e deixa evento e idempotência no último. A alimentação confirma o principal e recalcula o resto em commits seguintes (`DEC-338`). A identidade apaga convites em lotes de 25 depois do commit. Nesses casos a operação inteira deixa de ser uma transação só.

Código: [`dynamo-identity-repository.ts`](../../../codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/src/adapters/outbound/dynamodb/dynamo-identity-repository.ts), [`run.ts`](../../../codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/src/application/run.ts), [`dynamo-health-repository.ts`](../../../codigo/servicos/servicos-cqrs/servico-saude/command-side/src/adapters/outbound/dynamodb/dynamo-health-repository.ts).

**[9] Resposta ao cliente.** `200 CommandAccepted`. Na identidade e na saúde vem também a versão do agregado, que o cliente usa no elo [26]. Neste ponto a mudança está gravada, mas o evento pode ainda não ter saído. Nada do que vem depois pode desfazer a resposta.

## 4. Publicação: da tabela ao barramento [10 a 15]

Quem garante a publicação é a infraestrutura, a partir do que foi gravado ([ADR-0019](../../../03-arquitetura/01-sistema/02-decisoes-adr/0019-eventos-com-eventbridge-sqs-e-outbox.md)). Tudo aqui está em [`cqrs-service.ts`](../../../codigo/infra/lib/services/cqrs-service.ts) e [`messaging-stack.ts`](../../../codigo/infra/lib/messaging-stack.ts).

| Elo | De → para | O que acontece |
|---|---|---|
| **[10]** | `-write` → DynamoDB Stream | Toda mudança da tabela entra no Stream, que guarda 24 h |
| **[11]** | Stream → EventBridge Pipe | O filtro deixa passar só `INSERT` com `entity=Event`. Estado, idempotência e expiração por TTL ficam de fora |
| **[12]** | Pipe ↔ OutboxEnricher | Lambda de 128 MB que troca a imagem do DynamoDB pelo CloudEvent guardado no item ([`index.mjs`](../../../codigo/infra/lib/functions/outbox-enricher/index.mjs)) |
| **[13]** | Pipe → barramento `mfp-<env>-bus` | Publica com `source` e `detail-type` do evento |
| **[14]** | Pipe → DLQ do outbox | Destino depois de 10 novas tentativas. Retém 14 dias |
| **[15]** | Barramento → archive | Guarda todo evento com origem `mfp/`: 365 dias em prod, 30 em dev |

**O atalho.** Nos serviços de identidade e família e de alimentação, a Lambda Command também publica os eventos no barramento logo depois da transação, com o `detail-type` prefixado por `direct.` ([`event-relay.ts`](../../../codigo/pacotes/service-kit/src/event-relay.ts)). É a cópia rápida: chega antes quando o Stream demora, e o Pipe entrega o mesmo evento de novo. Se ela falhar, o comando segue e a métrica `EventRelayFailed` conta. O archive não a guarda.

Quem pede a cópia dos eventos da família está na [ADR-0094](../../01-sistema/02-decisoes-adr/0094-copia-rapida-dos-eventos-publicada-pelo-comando.md). Nos eventos da alimentação vale o mesmo critério:

| Consumidor | O que pede | Por que é seguro |
|---|---|---|
| Projetor da alimentação | todos (`direct.mfp.nutrition.`) | Relê da tabela de escrita o que o evento aponta. A cópia só avança de versão, e o que foi excluído deixa uma marca |
| Recálculo das receitas, sugestões de alimentos, exportação de dados e linha do tempo | nada | Agem uma vez por evento, e ninguém espera por eles na tela |

O envelope é um CloudEvent 1.0 com estes campos:

| Campo | Conteúdo |
|---|---|
| `id`, `time`, `specversion`, `datacontenttype` | padrão CloudEvents |
| `source` | `mfp/servico-<nome>` |
| `type` | `mfp.<slug>.<Evento>.v1`. É o mesmo valor do `detail-type`, usado pelas regras |
| `subject`, `aggregateid`, `familyid` | de quem é a mudança. `familyid` vale `none` em evento de conta e do catálogo base |
| `correlationid`, `traceparent` | ligam o evento à requisição original |
| `causationid` | a `Idempotency-Key` do comando |
| `actortype` | que tipo de ator agiu |
| `data` | em geral só ids e nomes de campo |

**Atenção ao [11]:** o Pipe começa em `LATEST`. Se ele for recriado, o que foi gravado no intervalo não sai e também não está no archive. O item continua 90 dias na `-write`, e o procedimento está em [`07-devops/operacao`](../../../07-devops/operacao/README.md) (`TRV-007`).

## 5. Entrega e projeção [16 a 22]

**[16] Barramento → regra.** Cada consumidor tem sua regra, que casa a origem e o prefixo do tipo:

| Regra `mfp-<env>-…` | Escuta | Consumidor |
|---|---|---|
| `identidade-familia-projector` | `mfp.family.`, `direct.mfp.family.` | projetor da identidade |
| `identidade-familia-account-erasure` | `mfp.family.UserAccountDeleted.` | AccountErasure |
| `alimentacao-projector` | `mfp.nutrition.`, `mfp.family.`, `mfp.health.`, `direct.mfp.nutrition.`, `direct.mfp.family.MemberJoined.` | projetor da alimentação |
| `saude-projector` | `mfp.health.` | projetor da saúde |
| `saude-projector-family` | `mfp.family.`, `direct.mfp.family.MemberJoined.` | projetor da saúde, na mesma fila |
| `alimentacao-data-export`, `saude-data-export`, `tarefas-e-calendario-data-export` | `mfp.family.UserDataExportRequested.` | DataExport de cada serviço (só em ambiente com backoffice) |
| `alimentacao-data-erasure`, `saude-data-erasure`, `tarefas-e-calendario-data-erasure`, `notificacoes-data-erasure` | `mfp.family.FamilyDeleted.`; em `alimentacao`, `saude` e `tarefas-e-calendario`, também `mfp.family.MemberLeft.` e `mfp.family.MemberRemoved.` | DataErasure de cada serviço, 15 minutos depois |
| `lista-de-espera-mailer` | `mfp.waitlist.WaitlistSignupRequested.` | Mailer |

**[17] Regra → SQS.** O evento inteiro vai para a fila do consumidor. A fila isola: um consumidor lento ou quebrado não atrasa os outros. **Este é o elo menos protegido da cadeia**, porque a regra não tem DLQ. Se a entrega falhar, vale o padrão do EventBridge, até 24 h e 185 tentativas, e depois o evento é [descartado](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html). O alarme `events-failed` avisa e o archive permite repetir.

**[18] SQS → projetor.** Lotes de 10, com visibilidade de 180 s e função de 30 s. O `createEventConsumer` ([`worker.ts`](../../../codigo/pacotes/service-kit/src/worker.ts)) abre o CloudEvent, continua o trace, mede o atraso (`ProjectionLagSeconds`) e devolve só as mensagens que falharam. As outras do lote não voltam.

**[19] SQS → DLQ do projetor.** Depois de 5 recebimentos sem sucesso. Retém 14 dias.

**[20] Projetor → `-write`.** O projetor não aplica o conteúdo do evento. Ele usa o evento para saber **o que** mudou e relê **como está agora**, com leitura consistente. Assim, evento repetido, fora de ordem ou vindo de replay leva ao mesmo resultado.

**[21] Projetor → `-read`.** Grava só se a versão for mais nova que a da cópia. O que sumiu da `-write` é tratado assim:

| Serviço | Item apagado na origem |
|---|---|
| identidade | apaga a visão |
| alimentação | deixa uma marca de apagado por 7 dias |
| saúde | deixa uma marca de apagado, sem prazo |

A marca impede que um evento atrasado ressuscite o item.

**Exceção a [20].** `DIRECTORY` (alimentação e saúde) e `HEALTH#<membro>` (alimentação) usam os **dados do evento**, porque a origem é a tabela de outro serviço, que o projetor não pode ler. Aí a ordem é protegida pelo horário do evento, e a gravação tem versão própria, com 3 tentativas.

Código: [`projector.ts da identidade`](../../../codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/src/application/projector.ts), [`projector.ts da alimentação`](../../../codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/src/application/projector.ts), [`projector-handler.ts da saúde`](../../../codigo/servicos/servicos-cqrs/servico-saude/query-side/src/adapters/inbound/sqs/projector-handler.ts).

**[22] Regra → reações.** Quatro consumidores não projetam nada, só causam um efeito. Cada um tem fila e DLQ próprias.

- **AccountErasure** apaga o usuário no Cognito quando a conta é excluída. Não toca em tabela.
- **DataExport** lê das tabelas do serviço os dados da pessoa e grava a parte dele no bucket das exportações, a pedido do titular (`RF-BKO-ACAO-007`, `DEC-1490`). O `api-agente` tem a mesma reação.
- **DataErasure** apaga tudo o que o serviço guarda de uma família excluída (`RN-IDF-FAMILIA-009`, `RNF-PRIV-006`, `DEC-2740`), nas duas tabelas: registros, cópias e outbox. Na partição fica a marca `DIRECTORY#DELETED`, por 30 dias, que impede um evento atrasado de trazer a família de volta. Ficam também a resposta guardada de cada comando (`IDEMP#`, 24 horas; quase sempre só ids, mas a de conectar uma agenda leva os nomes das agendas, e a de registrar comida, os avisos) e a lápide, só com ids, que um evento velho, reenviado depois da limpeza, grava de novo na leitura (na Saúde, sem prazo). Evento sem família, ou com uma no envelope e outra nos dados, falha sem apagar nada. A fila espera 15 minutos antes da primeira leitura, para o que estava em andamento terminar antes. Em Tarefas, apaga também as cópias das agendas conectadas e os horários dos lembretes, que ficam fora da partição da família, e espera o acesso ao Google ser devolvido. Existe em todo ambiente. O `api-agente` tem a própria reação.
- **Mailer** lê a inscrição e envia o e-mail de confirmação da lista de espera pelo SES ([ADR-0037](../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md)).

### O que atravessa de um serviço para outro

| De | Para | Conteúdo | Para quê |
|---|---|---|---|
| identidade | alimentação e saúde | família, membros e papéis | autorizar no elo [7] e nas consultas |
| saúde | alimentação | peso, meta de peso e perfil (`DEC-744`) | sugerir a meta alimentar |

## 6. Leitura: do GET à tela [23 a 26]

**[23] API Gateway → Lambda Query.** `GET /api/<slug>/v1/queries/<Nome>`. O `registerQuery` exige o ator e valida os parâmetros. A consulta autoriza a família de novo, mesmo com o JWT já conferido.

**[24] Query → `-read`.** É o caminho normal: buscar por chave uma cópia já montada.

**[25] Query → `-write`, só leitura.** Duas exceções:

- **Saúde:** a sessão de treino em andamento, porque a pessoa registra séries e não pode ver dado atrasado.
- **Alimentação:** o catálogo base de alimentos, que mora em `CATALOG#base` e é igual para todos. A busca usa um índice empacotado na Lambda, e os itens vêm por `BatchGet`, com cache de 5 minutos por instância. A correção feita no backoffice chega à busca em até um minuto: cada instância lê a lista `CATALOG#base-changes` e corrige o próprio índice (`DEC-1421`).

**[26] Resposta, com espera da própria escrita** ([ADR-0078](../../../03-arquitetura/01-sistema/02-decisoes-adr/0078-ler-a-propria-escrita-pela-versao-do-agregado.md)). O cliente devolve a versão recebida no elo [9]:

1. a consulta compara essa versão com a da projeção;
2. se a projeção estiver atrás, responde `409 projection-behind` com `Retry-After: 1`;
3. o cliente web espera 1, 2, 4 e 8 s, e por fim lê sem exigir versão.

O Android tem o mesmo mecanismo na família e na saúde. O iPhone tem na família; na saúde ainda está numa branch.

| Serviço | Parâmetro |
|---|---|
| identidade | `minVersion` |
| saúde | `minVersion` no item e `versions` na lista, até 50 pares (`DEC-900`) |
| alimentação | ainda não tem |

Código: [`read-your-writes.ts`](../../../codigo/pacotes/web-networking/src/read-your-writes.ts), [`read-your-writes.ts da saúde`](../../../codigo/servicos/servicos-cqrs/servico-saude/query-side/src/application/read-your-writes.ts).

## 7. Apoio: o que sustenta a cadeia [27 a 34]

| Elo | De → para | Papel |
|---|---|---|
| **[27]** | Funções → KMS | Uma chave por ambiente cifra as tabelas e o segredo do HMAC, e sela o token do convite ([ADR-0041](../../../03-arquitetura/01-sistema/02-decisoes-adr/0041-token-de-convite-cifrado-com-kms.md)) |
| **[28]** | Funções → Secrets Manager | Segredo do HMAC que troca ids por hash nos logs, e chave de assinatura do cadastro. A configuração leva só o nome do segredo |
| **[29]** | Identidade → AppConfig | Flags operacionais ([ADR-0013](../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md)) |
| **[30]** | Funções → CloudWatch e X-Ray | Logs JSON sem ids em claro, métricas `ProjectionLagSeconds` e `ProjectionFailed`, tracing ativo ([ADR-0010](../../../03-arquitetura/01-sistema/02-decisoes-adr/0010-logging-e-tracing.md)) |
| **[31]** | Alarmes → SNS → e-mail | Por conta: erro e throttle de Lambda e falha de regra. Da API: 5xx acima de 5% e p95 acima de 1 s. DLQ com mensagem, só em prod ([ADR-0073](../../../03-arquitetura/01-sistema/02-decisoes-adr/0073-alarmes-agregados-por-conta.md)) |
| **[32]** | Regras agendadas → rotinas da identidade | Convites vencidos a cada 6 h; cadastros não confirmados e contas de teste (só dev) a cada dia |
| **[33]** | SES → SNS → SQS → Notifications | E-mail devolvido ou reclamação apaga a inscrição da lista de espera e grava o evento no outbox |
| **[34]** | Deploy → BaseCatalogLoad | Aplica o catálogo base depois que as funções sobem, quando o artefato muda ([ADR-0074](../../../03-arquitetura/01-sistema/02-decisoes-adr/0074-cargas-de-dados-como-artefato-aplicado-no-deploy.md)). Não vira evento. Onde o ambiente tem produtos de marca (`brandedFoods`, só `dev`), a BrandedCatalogLoad faz o mesmo a partir do bucket de cargas da `mfp-shared`, numa tabela à parte |

### Permissões por função

Cada função tem role própria. A regra "comando escreve, consulta lê" é garantida pelo IAM, não só por convenção.

| Função | `-write` | `-read` |
|---|---|---|
| Command da identidade | lê e grava | sem acesso |
| Command da alimentação e da saúde | lê e grava | lê [7] |
| Command da lista de espera | lê e grava | não existe |
| Query da identidade | sem acesso | lê |
| Query da alimentação e da saúde | lê [25] | lê |
| Projetores | lê [20] | lê e grava |
| DataErasure | lê as chaves e apaga, só nas partições de família | lê as chaves e apaga, só nas partições de família; grava a marca |
| Gatilhos do Cognito | sem acesso | lê (identidade) |
| Pipe | lê o Stream | sem acesso |

Nenhuma função acessa tabela de outro serviço.

## 8. Um exemplo de ponta a ponta

Uma pessoa registra o peso no web:

1. O web envia o comando à saúde com uma `Idempotency-Key` nova [3, 4, 5, 6].
2. A saúde confere no `DIRECTORY` que ela pode editar aquele membro [7], grava a medida, o evento e a resposta numa transação [8] e devolve a versão [9].
3. O evento sai do outbox, passa pelo Pipe e chega ao barramento e ao archive [10 a 15].
4. Duas regras casam [16]. Uma leva à fila da saúde, a outra à fila da alimentação [17].
5. O projetor da saúde relê a medida e atualiza a cópia [18, 20, 21]. O da alimentação guarda o peso em `HEALTH#<membro>`, com os dados do evento.
6. O web pede o histórico com a versão que recebeu [23]. Se a projeção ainda não chegou, recebe `409` e tenta de novo [26]. Se chegou, a medida aparece [24].

Se a alimentação estiver fora do ar no passo 5, a saúde não percebe. As mensagens esperam na fila e a sugestão de meta se atualiza depois.

## 9. Quando um elo falha

| Onde | O que acontece | Fim da linha | O que a pessoa vê |
|---|---|---|---|
| Antes de [8] | nada foi gravado | erro RFC 9457 | erro; repetir é seguro com a mesma chave |
| Resposta [9] perdida na rede | já está gravado | o cliente repete a chave e recebe a resposta guardada | nada |
| Conflito em [8] | até 3 tentativas | `409 concurrent-update` | pedido para tentar de novo |
| [11] a [13] | 10 novas tentativas | DLQ do outbox [14] | a leitura não atualiza |
| [17] | 24 h, até 185 tentativas | **evento descartado**, com alarme; replay pelo archive | a leitura não atualiza |
| [18], [20] ou [21] | só a mensagem que falhou volta, até 5 vezes | DLQ do projetor [19] | a leitura não atualiza |
| Projeção atrasada | espera da própria escrita [26] | lê sem exigir versão | espera curta |

**Para recuperar:**

- **Projeção errada ou consumidor novo:** replay do archive só para a regra do consumidor, com [`replay-to-subscriber.ts`](../../../codigo/infra/scripts/replay-to-subscriber.ts). É seguro porque os projetores são idempotentes. As reações [22] repetem o efeito, então confira antes de reenviar para elas. Reenviar `FamilyDeleted` a uma regra `…-data-erasure` apaga de vez o que restou das famílias excluídas, e é o último reenvio a fazer: um evento velho reenviado depois grava lápides de novo. Nenhum reenvio, a esta ou a outra regra, apaga dado de família que existe; nas outras, `FamilyDeleted` só tira as cópias de membros da família excluída. Reenviar `MemberLeft` e `MemberRemoved` a essa regra apaga só os dados de quem já saiu: quem volta à família entra com outro `memberId`, então quem está nela hoje não perde nada (testado com todos os eventos reenviados duas vezes, fora de ordem).
- **Pipe recriado:** republicar os itens `EVENT#` da janela perdida (`TRV-007`).

## 10. Onde a documentação e o código divergem

Encontrado ao mapear os elos. Nada foi corrigido aqui: cada linha pede decidir se muda o documento ou o código.

| # | O documento diz | O código faz |
|---|---|---|
| 1 | [`03-cqrs-e-eventos`](../../01-sistema/03-cqrs-e-eventos/README.md): `source` é `mfp.<servico>` | `mfp/servico-<nome>` |
| 2 | O envelope tem `dataschema`, `aggregatetype`, `aggregateversion` e `actor{}`, e o consumidor deduplica por evento | Esses campos não existem (há `actortype`). O consumidor relê o estado e compara versão |
| 3 | A consulta lê só a `-read`; pelo [README](README.md), o comando só escreve na `-write` e o projetor só usa a `-read` | Há as exceções dos elos [7], [20] e [25] |
| 4 | O archive guarda 30 dias | 365 em prod, 30 em dev |
| 5 | [`04-dados`](../../01-sistema/04-dados/README.md) mostra o índice `GSI1` | Nenhuma tabela tem GSI. A identidade ainda grava `GSI1PK` e `GSI1SK`, e acha convites vencidos por `Scan` |
| 6 | [README](README.md): eventos da saúde não levam valores de medidas | Desde a `DEC-744`, peso, meta de peso e perfil vão no evento |
| 7 | O README do componente não lista a `lista-de-espera`, e a [ficha operacional](../../../04-componentes/servicos-cqrs/README.md) diz que os serviços ainda não foram gerados | Os quatro existem |
| 8 | CMK só nos serviços sensíveis | Todas as tabelas dos serviços usam a chave do ambiente |

Além delas, há uma **lacuna de projeto**: a regra do elo [17] não tem DLQ, e é o único ponto em que um evento pode ser descartado sem ficar numa fila.
