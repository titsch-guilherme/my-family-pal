---
status: ativo
resumo: No iPhone, sair da conta apaga o que Treinos guardava da pessoa (DIV-1617); falta repetir os testes no Mac e revisar
---
# 2026-12-26: Treinos da conta anterior no iPhone

- Pedido: PR próprio para a DIV-1617, a partir do patch da thread de E2E (commit local `501c0e01e`).
- **Causa:** o `HTTPWorkoutsGateway` vive enquanto o app vive e guardava quem é a pessoa. A saída da conta apagava as sessões em andamento, mas não o gateway.
- **Correção:** ao sair, o gateway apaga a pessoa e os exercícios guardados. Uma resposta pedida antes da saída não é mais guardada para a conta seguinte.
- **Além do patch:** a mesma proteção vale para a lista de exercícios e para o exercício criado, que também podiam chegar depois da saída. Cada um tem o seu teste.
- **Portão:** o Guilherme aceitou a exceção só para o PR 797 (`DEC-2040`); as pendências antigas do `RF-SAU-TREINO-001` no iOS ficaram com dona.
- **Mac:** em `e8136133e`, o pacote `Workouts` passou com 265 testes. O `verify.sh` parou na pasta `Onboarding`, que está sem `Package.swift` desde `f03961b5e`; a correção dele vai em PR à parte.
- **O que falta:** rodar de novo o pacote `Workouts` no Mac, com os 2 testes novos, e a revisão do PR.
