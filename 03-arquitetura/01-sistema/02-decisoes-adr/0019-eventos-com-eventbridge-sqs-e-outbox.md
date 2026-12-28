---
id: ADR-0019
status: aprovado
deriva_de: [02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia, 02-requisitos-nao-funcionais/01-sistema/escalabilidade, 02-requisitos-nao-funcionais/01-sistema/custos, ADR-0018]
afeta: [servicos-cqrs, codigo/infra]
atualizado: 2026-12-28
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0019 — Eventos com EventBridge + SQS e outbox via DynamoDB Streams e EventBridge Pipes

## Contexto

- Projeções de leitura e reações entre serviços dependem de eventos de domínio confiáveis.
- Gravar no banco e publicar o evento em duas operações separadas perde eventos em falhas (problema de dupla escrita).
- Preferência por serverless, scale-to-zero e serviços gerenciados.

## Decisão

1. **Um barramento customizado do Amazon EventBridge por ambiente** (`mfp-<env>-bus`), com arquivo (Archive) para replay.
2. **Outbox transacional**: o command grava estado e evento na mesma `TransactWriteItems` do DynamoDB; **DynamoDB Streams → EventBridge Pipes** (filtrando itens de evento) publica no barramento.
3. **Uma fila SQS por consumidor** (projeção ou reação) assinada por regra do EventBridge, com **DLQ** e alarme; consumidores Lambda idempotentes.
4. Entrega at-least-once, sem ordem global; ordem por agregado verificada por `aggregateVersion`.
5. Comunicação entre serviços só por eventos; chamada síncrona entre serviços exige ADR.

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| Publicar no EventBridge direto do handler | Simples | Dupla escrita: evento perdido ou fantasma em falha parcial |
| SNS + SQS (fan-out) | Barato, maduro | Filtragem e roteamento menos ricos; sem archive/replay nativo |
| Amazon Kinesis Data Streams | Ordem por partição, alto volume | Custo por shard-hora (não zera sem uso) |
| Amazon MSK (Kafka) | Ecossistema rico | Custo fixo alto, operação; incompatível com scale-to-zero |
| Event sourcing com o stream como fonte | Histórico completo | Complexidade de modelagem e de evolução de esquema (ver ADR-0020) |
| Consumidor Lambda direto na regra do EventBridge (sem SQS) | Menos peças | Retentativa e backpressure mais limitados; DLQ por consumidor fica menos explícita |

## Consequências

- (+) Sem perda de eventos por dupla escrita; custo por uso; replay para reconstruir projeções.
- (+) Isolamento de falhas por consumidor (fila própria e DLQ).
- (−) Latência adicional de Streams + Pipes (centenas de ms); consistência eventual (meta a definir em RNF).
- (−) Mais recursos por serviço na IaC (stream, pipe, regras, filas, DLQs, alarmes) — padronizar em construto reutilizável em `codigo/infra/`.

## Evolução decidida (2026-12-28): um segundo caminho, mais rápido, até o barramento

Aprovada pelo responsável em 2026-12-28 12:16 UTC ("Aprovado todas as decisões", opção B da proposta sobre o atraso da projeção). A decisão acima não muda: o outbox na mesma transação e o Pipe continuam sendo a **garantia** de que nenhum evento se perde.

**Por quê.** Em `dev`, a mediana do atraso é 0,56 s, mas quem grava logo depois de uma troca de shard do DynamoDB Stream pode esperar bem mais: em 29 h de registros houve cinco ocasiões, com piores atrasos de 13,4 a 25,7 s, e o maior em 14 dias foi de 33,8 s. Nada se perdeu, mas os apps desistem aos 15 s. A ligação com a troca de shard foi medida; o motivo dentro da AWS é dedução.

1. **Quem publica.** Depois que a transação é gravada, a própria Lambda Command publica os mesmos eventos no barramento. O Pipe os publica de novo, na vez deles.
2. **Tipo próprio.** A cópia rápida sai com o `detail-type` prefixado por `direct.` (`direct.mfp.family.MemberJoined.v1`). O conteúdo é o mesmo CloudEvent, com o mesmo `id` e o `type` sem prefixo.
3. **Cada consumidor escolhe.** Só recebe a cópia rápida quem a pede na sua regra, e só pode pedir quem dá o mesmo resultado com o evento repetido e fora de ordem, com teste que prove isso. Quem não pede continua com a entrega única do Pipe.
4. **A falha não aparece para a pessoa.** A mudança já está gravada. A publicação tem no máximo 800 ms, não tenta de novo por conta própria, nunca faz o comando falhar e conta a métrica `EventRelayFailed`.
5. **O archive guarda cada evento uma vez.** Ele deixa de fora o prefixo `direct.`, para que um replay não repita tudo.
6. **Ordem.** Família primeiro e alimentação em seguida, um PR por vez. Os outros serviços esperam a medida em `dev`; `prod` recebe a mudança só no próximo deploy que o responsável pedir.

**Quem pede a cópia rápida dos eventos da família**

| Consumidor | O que pede | Por que é seguro |
|---|---|---|
| Projetor da identidade | todos (`direct.mfp.family.`) | Relê o agregado e só avança de versão: repetido ou fora de ordem, termina igual |
| Projetores da saúde, da alimentação e das tarefas | só `MemberJoined` | É o primeiro evento de um membro, então nada pode passar à frente dele. Os seguintes (vínculo de conta, papel, saída) se apoiam uns nos outros e precisam da ordem do Pipe |
| Exclusão de conta, exportação de dados, linha do tempo e demais reações | nada | Agem uma vez por evento; a pressa não ajuda |

**Alternativas da proposta, recusadas:** (A) os apps esperarem até 45 s com um aviso novo, que não tira a demora e não alcança quem não atualizar o app; (C) deixar como está, com erro e "Tentar de novo" nos casos raros. Entregar a cópia rápida a todos os consumidores, sem prefixo, também foi descartado na implementação: uma cópia perdida seguida de outra mais nova faria os outros serviços ignorarem para sempre a mais antiga.

**Consequências**

- (+) O caso comum deixa de depender do Stream. A troca de shard só volta a ser sentida quando a publicação direta também falha.
- (−) O comando ganha uma chamada ao EventBridge antes de responder.
- (−) O projetor que pede a cópia rápida roda duas vezes por evento. A segunda não grava nada e não conta em `ProjectionLagSeconds`.
- (−) A Lambda Command do serviço passa a ter `events:PutEvents` no barramento do ambiente. Comandos do backoffice, expiração de convites e limpezas seguem só com o Pipe.
