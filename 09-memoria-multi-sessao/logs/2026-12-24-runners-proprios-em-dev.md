---
status: ativo
---
# 2026-12-24: Runners próprios na conta de dev

- Pedido: 2 runners próprios do GitHub na conta AWS de dev ([prompt](../../98-prompt/2026-12-24-runners-proprios-em-dev.md)). Thread na nuvem, `DEC-1652`.
- **Medida:** 18 jobs rodando e 311 na fila às 14:45 UTC; o `verify` do Android leva 9 min em média, os outros cerca de 1 min.
- **Pilha `mfp-dev-ci-runners` (nova):** função que olha a fila a cada minuto e liga máquinas EC2 descartáveis, até 2.
- **Fica a fazer depois do merge:** guardar o token, ligar a variável `MFP_ANDROID_RUNNER` e conferir o primeiro job ([runbook](../../07-devops/operacao/README.md#34-ligar-trocar-o-token-ou-desligar-os-runners-próprios)).
