---
status: ativo
data: 2026-12-28
resumo: "Eventos da família chegam também direto do comando (ADR-0094), com o Pipe como garantia"
pedido: 98-prompt/2026-12-28-entrega-por-dois-caminhos.md
atualizado: 2026-12-28
---
# 2026-12-28: entrega dos eventos por dois caminhos

- **Neste PR:** a ADR-0094, que complementa a ADR-0019, e o serviço da família. O comando publica no barramento logo depois da transação, com o tipo prefixado por `direct.`; o Pipe entrega de novo (`DEC-2345`).
- **Prova:** `adr-0019-two-paths.test.ts` sorteia 200 entregas por consumidor, com cópias rápidas perdidas, repetidas e fora de ordem. A família e os diretórios da saúde, da alimentação e das tarefas terminam iguais aos de quem só ouve o Pipe.
- **O que continua lento:** nos outros serviços, vínculo de conta, papel e saída de um membro ainda esperam o Pipe. A ordem deles importa.
- **A medir em `dev`, depois do deploy:** `ProjectionLagSeconds` do projetor da família logo depois de uma troca de shard e o tempo que a publicação acrescenta ao comando. O deploy espera o fim da rodada completa da Saúde.
- **Depois:** a alimentação, em outro PR, com o recálculo das receitas quando um alimento do catálogo é corrigido.
