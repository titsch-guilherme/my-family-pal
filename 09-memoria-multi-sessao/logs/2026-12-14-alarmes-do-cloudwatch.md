---
status: ativo
resumo: "Alarmes do CloudWatch agregados por conta (ADR-0073)"
---
# 2026-12-14: Alarmes do CloudWatch agregados por conta

- Pedido: revisar e reduzir os alarmes depois do aviso de free tier da AWS ([prompt](../../98-prompt/2026-12-14-021-reduzir-alarmes-do-cloudwatch.md)).
- Leitura nas contas, só com os perfis SSO e sem escrita: `mfp-dev` tem 87 alarmes e 226 métricas de alarme, `mfp-prod` tem 86 e 225, `mfp-shared` e `mfp-security` não têm nenhum. Na `mfp-management` o perfil Billing não lê alarmes, mas lê o free tier e o Cost Explorer: o uso começou em 2026-12-13, quando o PR 64 subiu as pilhas `observability` e `monitoring`.
- Custo: são US$ 0,10 por métrica de alarme por mês, e um alarme com expressão conta cada métrica. Os 14 alarmes do DynamoDB por conta somavam 9 operações cada, 126 métricas. A projeção era de uns US$ 44 por mês, não US$ 2.
- Proposta ([ADR-0073](../../03-arquitetura/01-sistema/02-decisoes-adr/0073-alarmes-agregados-por-conta.md), `DEC-510`, faixa DEC-510 a DEC-519):
  - Lambda (erros e throttles) e EventBridge com um alarme por conta, nas métricas sem dimensão.
  - DynamoDB e idade das filas só no dashboard.
  - DLQ com alarme só em `prod`.
  - Volume de logs com teto fixo de 100 MB por hora.
  - Resultado: `dev` com 6 alarmes e 7 métricas, `prod` com 16 e 17, cerca de US$ 1,40 por mês. O synth de `dev` e de `prod` confirma esses números.
- Achados em `dev`: `mfp-dev-critical-dlq-lista-de-espera-mailer` estava em ALARM, com mensagens na DLQ do mailer, e o alarme de banda de anomalia de logs também.
- O Guilherme aprovou em 2026-12-14 às 21:02 UTC ("aprovado"): ADR-0073 `aprovado`, com merge e deploy em `dev` e `prod`. Depois do code review, o limiar do `lambda-errors` em `dev` passou a mais de 2 erros em 5 minutos.
