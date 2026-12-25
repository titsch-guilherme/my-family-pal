---
status: ativo
resumo: "Ways of working (DEC-670 a DEC-673)"
---
# 2026-12-17: Ways of working

- Pedido: um documento de governança que define como trabalhamos, e o `AGENTS.md` atualizado ([prompt](../../98-prompt/2026-12-17-002-ways-of-working.md), `DEC-670`).
- Criado [`08-governanca/ways-of-working.md`](../../08-governanca/ways-of-working.md): resume o que já vale e aponta para a casa de cada regra. `AGENTS.md` ganhou as regras 26 e 27 e dois itens no checklist.
- `DEC-671` registra o `./gradlew --stop` ao fim de atividade Android, que só estava na memória das threads.
- Seis regras praticadas não tinham decisão escrita do responsável (a sexta, sobre arquivo e processo de outra thread, entrou na revisão do PR 283). Ele confirmou as seis às 21:05 UTC e limitou "build pesado" ao Android e ao iOS (`DEC-672`). O documento passou a `aprovado`, e a estratégia de testes, o `07-devops`, o template do Android e a `/revisar-pr` foram alinhados.
- Entre 21:41 e 21:42 UTC ele decidiu que quem implementa escreve o próprio E2E, inclusive nas implementações do feedback. O PR da feature pode entrar antes, mas ela só conta como implementada quando a jornada passar. A thread do E2E cuida só do passivo (`DEC-673`). A regra do portão é a `DEC-663`, em PR próprio de outra thread, que também muda a `/implementar-rf` e a estratégia de testes.
