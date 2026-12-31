---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-NOTIFICACOES-SHARED
status: proposto
deriva_de: [codigo/servicos/servicos-cqrs/servico-notificacoes, ADR-0089]
afeta: [servico-notificacoes]
atualizado: 2026-12-24
---

# shared (`@mfp/servico-notificacoes-shared`)

O que os dois lados precisam escrever e ler do mesmo jeito.

| Arquivo | O que é |
|---|---|
| `src/model.ts` | `ReminderChoices`, as escolhas de fábrica e o limite de 20 aparelhos por pessoa |
| `src/layout.ts` | Chaves dos itens da tabela |
| `src/dynamodb/` | Cliente do DynamoDB e leitura de todas as páginas |
| `src/memory/` | Tabela em memória, só para testes e para `STORE=memory`; nunca entra num pacote de Lambda (ADR-0067) |

| Item | `PK` | `SK` |
|---|---|---|
| Escolhas da pessoa | `USER#<userId>` | `CHOICES` |
| Aparelho | `USER#<userId>` | `DEVICE#<deviceId>` |
| De quem é o aparelho agora | `DEVICE#<deviceId>` | `OWNER` |
| Membro da família | `FAMILY#<familyId>` | `MEMBER#<memberId>` |
| Lembrete pedido | `FAMILY#<familyId>` | `REMINDER#<reminderId>` |
| Envio feito | `FAMILY#<familyId>` | `SENT#<reminderId>#<hora>#<deviceId>` |
