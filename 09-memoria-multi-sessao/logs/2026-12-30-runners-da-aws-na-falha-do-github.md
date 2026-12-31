---
status: ativo
data: 2026-12-30
resumo: "CI nos runners próprios de dev enquanto o GitHub não entrega runner (MFP_CI_RUNNER)"
pedido: 98-prompt/2026-12-30-runners-da-aws-na-falha-do-github.md
atualizado: 2026-12-30
---
# 2026-12-30: runners da AWS na falha do GitHub

- **Por que não bastou religar:** `MFP_ANDROID_RUNNER` só cobre o `verify` do Android, que espera o job `changes`, em `ubuntu-latest`. Com o GitHub sem runner, nada anda.
- **O que mudou:** `MFP_CI_RUNNER` leva todos os jobs dos `ci-*.yml` (`DEC-2571`), menos o `drift`, e o lançador passa a olhar todos eles.
- **Ordem:** o lançador novo precisa estar publicado em `dev` antes de ligar a variável para todos; o antigo só conta os jobs do `ci-app-android.yml`.
- **Vazão, medida em 30/12:** uma rodada completa de PR (todas as suítes, 18 máquinas) leva perto de 20 minutos com seis máquinas, umas três por hora. O primeiro job começa em 90 s; os últimos esperam até 9 minutos.
- **`cdk diff`:** usa segredo e role de leitura da AWS. O Guilherme escolheu no cartão levá-lo também, com o risco descrito, para o `ci-infra` poder fechar.
- **Freio (achado 1 da revisão do PR 1030):** sem ele, 12 jobs que o GitHub não entrega custavam 48 máquinas por hora. Com ele, 14 na primeira hora e no máximo uma ligada depois das seis primeiras; o ritmo normal volta quando um job é entregue (simulado com AWS e GitHub falsos).
- **Desfecho:** a falha do GitHub atingia também runner próprio: a máquina ficou em "Listening for Jobs" sem receber nada. O GitHub voltou a entregar jobs em 30/12, antes das 20:46 UTC. O Guilherme escolheu testar e guardar desligada.
- **Teste na AWS (30/12, 21:08 a 21:33 UTC, SHA `6c9430672`):** as doze suítes passaram nas máquinas, com os quatro `cdk diff` e o `verify` do Android (11 min). Na primeira tentativa as de Node falharam: faltava a `libatomic1`, agora no script de boot. Custo estimado de US$ 0,26 a 0,44, com 23 máquinas.
