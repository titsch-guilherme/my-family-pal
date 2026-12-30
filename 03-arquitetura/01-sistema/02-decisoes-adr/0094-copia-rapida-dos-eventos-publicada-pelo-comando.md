---
id: ADR-0094
status: aprovado
deriva_de: [ADR-0019, ADR-0078, 02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs]
afeta: [servicos-cqrs, codigo/infra]
atualizado: 2026-12-30
---

# ADR-0094 — Cópia rápida dos eventos, publicada pelo comando

Complementa o ADR-0019, que não muda: o outbox na mesma transação e o Pipe continuam sendo a **garantia** de que nenhum evento se perde.

## Contexto

Em `dev`, a mediana do atraso é 0,56 s, mas quem grava logo depois de uma troca de shard do DynamoDB Stream pode esperar bem mais: em 29 h de registros houve cinco ocasiões, com piores atrasos de 13,4 a 25,7 s, e o maior em 14 dias foi de 33,8 s. Nada se perdeu, mas os apps desistem aos 15 s. A ligação com a troca de shard foi medida; o motivo dentro da AWS é dedução.

## Decisão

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

**Quem pede a cópia rápida dos eventos da alimentação**

| Consumidor | O que pede | Por que é seguro |
|---|---|---|
| Projetor da alimentação | todos (`direct.mfp.nutrition.`) | Relê da tabela de escrita o que o evento aponta. A cópia só avança de versão, e o que foi excluído deixa uma marca |
| Recálculo das receitas, sugestões de alimentos, exportação de dados e linha do tempo | nada | Agem uma vez por evento, e ninguém espera por eles na tela |

## Alternativas consideradas

(A) os apps esperarem até 45 s com um aviso novo, que não tira a demora e não alcança quem não atualizar o app; (C) deixar como está, com erro e "Tentar de novo" nos casos raros. Entregar a cópia rápida a todos os consumidores, sem prefixo, também foi descartado na implementação: uma cópia perdida seguida de outra mais nova faria os outros serviços ignorarem para sempre a mais antiga.

## Consequências

- (+) O caso comum deixa de depender do Stream. A troca de shard só volta a ser sentida quando a publicação direta também falha.
- (−) O comando ganha uma chamada ao EventBridge antes de responder.
- (−) O projetor que pede a cópia rápida roda duas vezes por evento. A segunda não grava nada e não conta em `ProjectionLagSeconds`.
- (−) A Lambda Command do serviço passa a ter `events:PutEvents` no barramento do ambiente. Comandos do backoffice, expiração de convites e limpezas seguem só com o Pipe.
