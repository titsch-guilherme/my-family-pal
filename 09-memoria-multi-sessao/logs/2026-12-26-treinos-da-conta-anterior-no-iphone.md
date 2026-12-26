---
status: ativo
resumo: No iPhone, sair da conta apaga o que Treinos guardava da pessoa (DIV-1617); falta compilar e testar no Mac
---
# 2026-12-26: Treinos da conta anterior no iPhone

- Pedido: PR próprio para a DIV-1617, a partir do patch da thread de E2E (commit local `501c0e01e`).
- **Causa:** o `HTTPWorkoutsGateway` vive enquanto o app vive e guardava quem é a pessoa. A saída da conta apagava as sessões em andamento, mas não o gateway.
- **Correção:** ao sair, o gateway apaga a pessoa e os exercícios guardados. Uma resposta pedida antes da saída não é mais guardada para a conta seguinte.
- **Além do patch:** a mesma proteção vale para a lista de exercícios e para o exercício criado, que também podiam chegar depois da saída. Sem teste próprio.
- **O que falta:** compilar e rodar os testes do pacote `Workouts` no Mac, e decidir o portão de código, que cobra também a dívida antiga do `RF-SAU-TREINO-001` no iOS.
