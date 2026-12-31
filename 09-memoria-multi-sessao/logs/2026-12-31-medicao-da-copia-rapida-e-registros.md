---
status: ativo
data: 2026-12-31
atualizado: 2026-12-31
pedido: 98-prompt/2026-12-31-medicao-da-copia-rapida-e-registros.md
resumo: "Medição em dev da cópia rápida dos eventos (ADR-0094) e registros da Saúde e da Alimentação revalidados"
---
# 2026-12-31: medição da cópia rápida e registros revalidados

## Medição em dev da cópia rápida (ADR-0094, DEC-2345)

Lida nos logs e métricas da mfp-dev. As cargas de antes e de depois não são iguais. A troca de shard é do DynamoDB Stream.

| O quê | Antes | Depois |
|---|---|---|
| Projetor da família, p50 (PR 1020, 2026-12-30, 22:26 a 23:30 UTC) | 0,53 s | 0,21 s |
| Comandos da família, por operação, p50 | 28 a 74 ms | 50 a 95 ms: 20 a 35 ms a mais |
| Linha do tempo do backoffice, pior caso (PR 1044, `DIV-2348`, 23:54 a 00:34 UTC) | 180,7 s | 7,2 s |

- **Troca de shard da família:** ganho provado com um caso só. Na troca das 00:07:02 UTC de 2026-12-31, um `MemberProfileUpdated` saiu em 0,19 s pela cópia rápida, e a cópia do Pipe chegou em 7,32 s.
- **Alimentação:** os eventos próprios saem com p50 de 0,18 s, contra 0,50 s da segunda cópia. O ganho numa troca de shard dela não está provado: nenhum evento próprio esperou mais de 1,07 s pelo Pipe.
- **Uma cópia só é esperado** em dois casos, pela ADR-0094: eventos da família na saúde, na alimentação e nas tarefas, menos `MemberJoined`; e eventos gravados por outra Lambda que não a Command, como o `McpClientConnected`. Numa troca de shard da família, a alimentação ainda espera o Pipe (7,26 s neste caso).
- **Não apurado:** por que uma criação de conta de teste levou mais de 2 s.

## Registros

- **Saúde:** o PR 1046 mudou três contratos com campos opcionais. Revalidados os dez registros que eles venceram: serviço, web e assistente com os testes do PR 1046; Android e iPhone sem impacto, porque os apps ainda não usam o campo. As 21 specs do web e do serviço estão em dia; as 30 dos apps ficam com os PRs que levarem a versão a eles (`DIV-2349`).
- **Alimentação:** revalidados `RF-ALI-ALIMENTO-001` e 020, `RF-ALI-DIARIO-018` e `RF-ALI-COMPRAS-001`, 002, 003 e 008, vencidos pelas telas do Cardápio, do Diário e de Adicionar alimento e por dois contratos do cardápio. As provas são as suítes dos PRs 1051 (web e serviço), 1047 (Android) e 1029 (iPhone), e o código testado é o da `main`. As jornadas e as capturas que esses registros citam são as de antes. Nenhum registro do 02 ou do 03 fica a revalidar.
- **`DEC-2591`:** confirmada pelo Guilherme em 2026-12-31 01:07 UTC.
