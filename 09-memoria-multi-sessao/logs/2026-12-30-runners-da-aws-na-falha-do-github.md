---
status: ativo
data: 2026-12-30
resumo: "CI nos runners próprios de dev enquanto o GitHub não entrega runner (MFP_CI_RUNNER)"
pedido: 98-prompt/2026-12-30-runners-da-aws-na-falha-do-github.md
atualizado: 2026-12-30
---
# 2026-12-30: runners da AWS na falha do GitHub

- **Por que não bastou religar:** `MFP_ANDROID_RUNNER` só cobre o `verify` do Android, que espera o job `changes`, em `ubuntu-latest`. Com o GitHub sem runner, nada anda.
- **O que mudou:** `MFP_CI_RUNNER` leva todos os jobs sem segredo dos `ci-*.yml` (`DEC-2571`), e o lançador passa a olhar todos eles.
- **Ordem:** o lançador novo precisa estar publicado em `dev` antes de ligar a variável para todos; o antigo só conta os jobs do `ci-app-android.yml`.
- **Vazão:** cada job leva uma máquina nova, com 2 a 3 minutos de boot. Com seis, a estimativa é de umas 6 rodadas completas de PR por hora.
- **Fica no GitHub:** `cdk diff` e `drift` do `ci-infra`, por usarem segredo e OIDC. O `resultado` do `ci-infra` espera por eles quando a infraestrutura muda.
