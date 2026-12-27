---
status: ativo
resumo: No Android e no iOS, o treino pedido na conversa começa no aparelho (DEC-1539); o serviço devolve um session_action de início
---
# 2026-12-25: O app começa o treino pedido na conversa

- Pedido: responder a PQ-1530 e seguir com o modo treino nos apps. O coordenador decidiu pela sugestão registrada, a revisar pelo Guilherme (DEC-1539).
- **Serviço:** pedido vindo do Android ou do iOS não chama mais `CMD-StartWorkoutSession`; sai um `session_action` com `action: start`. O web continua igual.
- **Contrato:** `action` ganha `start`, e a parte ganha `workoutId` e `target`, os dois opcionais.
- **O que falta:** as telas da conversa no Android e no iOS ainda são um esqueleto. O painel do treino depende delas.
