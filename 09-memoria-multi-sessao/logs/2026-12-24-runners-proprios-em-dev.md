---
status: ativo
---
# 2026-12-24: Runners próprios na conta de dev

- Pedido: 2 runners próprios do GitHub na conta AWS de dev ([prompt](../../98-prompt/2026-12-24-runners-proprios-em-dev.md)). Thread na nuvem, `DEC-1652`.
- **Medida:** 18 jobs rodando e 311 na fila às 14:45 UTC; o `verify` do Android leva 9 min em média, os outros cerca de 1 min.
- **Pilha `mfp-dev-ci-runners` (nova):** função que olha a fila a cada minuto e liga máquinas EC2 descartáveis, até 2.
- **Fica a fazer depois do merge:** guardar o token, ligar a variável `MFP_ANDROID_RUNNER` e conferir o primeiro job ([runbook](../../07-devops/operacao/README.md#34-ligar-trocar-o-token-ou-desligar-os-runners-próprios)).
- **Orçamento de `dev` em US$ 40 por mês (`DEC-1653`):** muda `mfp-dev-mensal` no app `org`, que precisa do deploy da plataforma com aprovação. O `mfp-dev-monthly`, criado à mão na conta de `dev`, já foi ajustado.
- **Achados 3 e 4 da revisão do PR 551:** a função passa a ler primeiro as execuções mais antigas, no máximo 40 por minuto, e só liga imagem publicada pela Canonical.
- **Boot de teste em `dev`:** a máquina ficou pronta em 64 s e, sem job, desligou-se sozinha em 7 min.
- **Ligados em 2026-12-24:** os 4 primeiros `verify` completos passaram, em cerca de 8 min 40 s cada. Com 2 máquinas, 15 jobs ficaram à espera, e a variável saiu às 20:26 UTC.
- **Seis máquinas, só para PRs (`DEC-1690`):** a `main` roda o `verify` em todo merge, e 7 dos 15 jobs à espera eram dela.
- **Fila medida às 21:59 UTC:** 522 jobs à espera e 16 rodando. O Android já não era o gargalo: 207 eram do `verify` do `ci-web-app`, um por pacote, e 58 do `ci-servicos`.
- **`ci-web-app` e `ci-servicos` num job só cada (`DEC-1691`):** de 23 e 18 jobs por PR para 1 e 1, com os mesmos pacotes e as mesmas checagens.
- **Mais seis suítes num job só (`DEC-1692`):** `ci-contratos`, `ci-landing-page`, `ci-api-agente`, `ci-web-admin-app`, `ci-mcp-backoffice` e `ci-docs`. Ficam separados o `ci-infra`, porque só o `diff` tem acesso à AWS, e o `ci-app-android`, cujo `verify` roda nos runners próprios.
- **CI da `main` cancelada a cada merge (`DEC-1693`):** `ci-contratos`, `ci-infra` e `ci-docs` tinham `cancel-in-progress` também na `main`, e com um merge a cada poucos minutos nenhuma terminava. O `deploy-dev` não tinha esse defeito: as 39 execuções canceladas desde as 20:05 UTC estavam só na espera, com zero jobs, e a de f8e004866 levou duas horas por causa da fila e publicou às 23:38 UTC.
