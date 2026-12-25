---
id: MEM-LOG-2026-12-13-53
iteracao: 53
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree sem-mock-na-aws)
pedido: thread "Garantir que nenhum mock chegue à AWS" (prompt em 98-prompt/2026-12-13-011-sem-mock-na-aws.md)
atualizado: 2026-12-13
resumo: "Nenhum mock na AWS: ADR-0067 (aprovado), DEC-240 a DEC-249, entrada da Lambda só AWS, gêmeos `*.local`/`*.release` no web, fase 2 da ADR-0051 concluída, `verificar-sem-mock` no synth e na CI, PR 91"
---

# Iteração 53: nenhum código simulado em artefatos de dev e prod

## Pedido

Revisar a arquitetura para que nenhum mock saia da máquina: nem nas Lambdas, nem nos bundles web, nem nos builds distribuídos dos apps, em dev e principalmente em prod. O pedido teve quatro partes:

1. levantamento em HTML;
2. ADR proposta;
3. implementação com a checagem na CI;
4. PR.

Restrições do pedido: sem deploy e sem CDK aplicado.

## O que foi feito

- **Levantamento:** [`06-qualidade/sem-mock/levantamento-2026-12-13.html`](../../06-qualidade/sem-mock/levantamento-2026-12-13.html).
- **Decisões:** [ADR-0067](../../03-arquitetura/01-sistema/02-decisoes-adr/0067-nenhum-codigo-simulado-em-artefatos-de-dev-e-prod.md) (proposto), DEC-240 a DEC-249 (propostas) e a regra 23 do `AGENTS.md`.
- **Serviços:**
  - a entrada da Lambda (`main/container.ts`) só monta adaptadores da AWS;
  - o local foi para `main/local.ts` e `@mfp/service-kit/local`;
  - `lambda-guard.ts` reprova o bundle que levar algo local.
- **Web:**
  - gêmeos `*.local` e `*.release`, trocados pelo modo de build;
  - a flag `dev.fakeAdapters` só existe no build local;
  - o web-config recusa `dev.*` e `auth.mode "dev"` em dev e prod;
  - módulos sem serviço ficam vazios ou indisponíveis.
- **Apps:** fim da fase 2 da ADR-0051 (5 dublês movidos) e checagens de fonte ampliadas.
- **Checagem:**
  - `codigo/infra/scripts/verificar-sem-mock.ts` inspeciona bundles, `dist/`, `cdk.out`, APK/AAB e `.app`/`.ipa`;
  - roda no synth (`lib/paths.ts` e o aspecto `NoLocalModeGuard`), no `deploy-dev`, no `_cdk-deploy` e no `android-release`;
  - `infra/test/sem-mock.test.ts` sintetiza dev e prod.
- **Verificado no Mac:**
  - typecheck, lint e testes do workspace;
  - Android: `verifyArchitecture`, testes, APK dev e AAB prod;
  - iOS: `verify.sh` e `xcodebuild` de Dev, Prod e Mock;
  - `pnpm local:up` nos perfis memória e completo;
  - a checagem limpa em todos os artefatos de dev e prod; o APK e o app iOS Mock são reprovados (controle positivo).
- **PR:** [PR 91](https://github.com/titsch-guilherme/my-family-pal/pull/91).

## Armadilhas

- Outra sessão no Mac manda `gradle --stop`, e o build longo cai no meio ("stop command received"). Rodar com `--no-daemon` e repetir só a tarefa que faltou.
- Os testes do `family` no web estouram o tempo quando o Mac roda gradle e Xcode ao mesmo tempo. Repetir com a máquina livre.
- Na primeira subida do perfil completo, o DynamoDB Local aparece saudável antes de aceitar conexão ("socket hang up"). Repetir o `pnpm local:up`.
- Com `MFP_LOCAL_PORT_OFFSET`, os dev servers do web-app ficam na 3000 e o gateway responde 502. É do ambiente local e já acontece na `main`.
- No iOS, o `Info.plist` do app é gerado pelo `xcodegen`. Sem ele, o teste de splash do Account falha numa worktree nova.

## Pendente

- O responsável aprovar a ADR-0067 e as DEC-240 a DEC-249; depois, o merge do PR 91.
- O workflow de TestFlight, quando existir, precisa chamar a checagem no `.ipa`.
- O serviço de alimentação (PR 67) precisa seguir o padrão `container.ts`/`local.ts` ao mesclar.
- Se a frente da ADR-0066 mudar os nomes dos interruptores, atualizar `PROD_OFF_TOGGLES`.
