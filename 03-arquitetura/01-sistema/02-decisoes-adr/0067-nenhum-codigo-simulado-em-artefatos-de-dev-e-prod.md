---
id: ADR-0067
status: aprovado
aprovado_em: 2026-12-13   # responsável, no chat do projeto: "Aprovado" (rodada 08-governanca/atas-e-decisoes/2026-12-13-revisao-adr-0067)
deriva_de: [ADR-0051, ADR-0033, ADR-0021, ADR-0009, AGENTS.md (ambientes dev e prod; nenhum mock na AWS)]
relaciona: [ADR-0066 (login de teste por e-mail e senha, ligado só em dev por interruptor)]
afeta: [codigo/servicos/servicos-cqrs, codigo/pacotes/service-kit, codigo/pacotes/web-auth, codigo/pacotes/web-runtime, codigo/pacotes/web-config, codigo/apps/web-app, codigo/apps/web-admin-app, codigo/apps/landing-page, codigo/apps/app-android, codigo/apps/app-ios, codigo/infra, .github/workflows]
atualizado: 2026-12-13
---

# ADR-0067 — Nenhum código simulado em artefatos de dev e prod

## Contexto

O responsável pediu que nenhum mock saia da máquina: as contas AWS de dev e, principalmente, de prod não podem ter código simulado nos serviços e Lambdas, nos bundles web publicados (web-app, web-admin-app, landing-page) nem nos builds distribuídos dos apps (Firebase App Distribution, TestFlight, Play). O [ADR-0051](0051-variantes-mock-dev-prod-dos-apps-nativos.md) já tinha tirado os simulados do binário de dev e prod dos apps nativos (fase 1), com exceções nomeadas em Treinos e Objetivos.

O levantamento de 2026-12-13 (relatório standalone [`06-qualidade/sem-mock/levantamento-2026-12-13.html`](../../../06-qualidade/sem-mock/levantamento-2026-12-13.html)) achou, na `main`:

- **Serviços:** o `main/container.ts` de cada lado importava os adaptadores em memória e, na saúde, a família de exemplo (`SAMPLE_FAMILY`) de forma estática. O esbuild levava os dois para o bundle da Lambda, ao lado do cabeçalho `x-dev-actor` (identidade local), da cifra local de campos (com a chave fixa de desenvolvimento) e do `InMemoryIdempotencyStore`. O ambiente escolhia o modo por variável (`STORE`, `TOKEN_CIPHER`, `MAILER`). O CDK passa os modos da AWS, mas nada impedia outro valor.
- **Web:**
  - os adaptadores simulados de todos os módulos e o provedor de sessão de desenvolvimento (`createDevSessionProvider`) estavam em todos os bundles;
  - a escolha era uma flag de tempo de execução (`dev.fakeAdapters`) lida do `config.json`;
  - `home`, `foods`, `recipes`, `menu` e `assistant` no web-app, e catálogo e monitoramento do assistente no backoffice, só tinham o simulado;
  - o `config.json` de dev e prod é gravado pelo CDK com `flags: {}`. Por isso o mock não ligava na AWS, mas o código ia junto.
- **Apps nativos:** a fase 2 do ADR-0051 estava quase completa (`:feature:workouts:fake`, `:feature:goals:fake`, produtos `*Fakes`). Faltavam:
  - Android: `InMemorySessionDrafts` em `src/main`;
  - iOS: `InMemorySessionStore`, `RecordingRestAlerts`, `RecordingActivityPresenter` e `RecordingNotifier` no código de produção.
- **Checagem:** nada inspecionava o que de fato foi gerado. As regras de arquitetura olham fontes, e só nos apps nativos.

Não entram nesta decisão, porque não são simulados:

- o login de teste por e-mail e senha;
- o endpoint de criação de contas de teste.

Os dois são do [ADR-0066](0066-e2e-caixa-preta-e-login-de-teste.md): código real atrás de interruptores de tempo de execução (AppConfig `auth.password-sign-in.enabled`; Firebase Remote Config `auth_password_sign_in_ui_enabled`), ligados só em dev.

## Decisão

### a) Exclusão no build

1. **Composition root por variante nos serviços.**
   - `main/container.ts` é a entrada da Lambda e só monta adaptadores da AWS: recusa `STORE`, `TOKEN_CIPHER` ou `MAILER` que não sejam `dynamodb`, `kms` e `ses`.
   - `main/local.ts` (`createLocalContainer`) monta memória, sementes e identidade local, e só `main/server.ts` (o `pnpm local:up`) e os testes o importam.
   - O `scripts/build.ts` de cada lado passa o metafile do esbuild por `servicos-cqrs/scripts/lambda-guard.ts`, que reprova o build se um módulo local entrar no bundle.
2. **`@mfp/service-kit/local`.** As peças locais do kit moram num subpath próprio, que a entrada da Lambda não importa:
   - armazenamento de idempotência em memória;
   - identidade pelo cabeçalho `x-dev-actor`;
   - cifra local e a sua chave.

   Ficam também algumas travas:
   - `createServiceApp` recusa uma `localIdentity` fora de `local`/`test`;
   - `createFieldCipher` só conhece KMS.
3. **Web: gêmeos `*.local` / `*.release` trocados pelo modo de build.**
   - O que é só local mora num arquivo `*.local.ts(x)`: fakes, personas, sessão de desenvolvimento e a leitura da flag `dev.fakeAdapters`.
   - Ao lado fica um gêmeo `*.release.ts(x)`, que exporta `undefined` ou o vazio.
   - O build de produção troca um pelo outro: `NormalModuleReplacementPlugin` no webpack do web-app e plugin `releaseTwins` no Vite da landing e do backoffice. Sem gêmeo, o build falha.
   - O dev server usa o local.
   - A flag `dev.fakeAdapters` só existe dentro do build local: escolhe entre o perfil memória e o perfil completo do `pnpm local:up`.
   - O `@mfp/web-config` recusa `auth.mode "dev"` e qualquer flag `dev.*` em dev e prod.
4. **Módulo sem serviço em dev e prod** (DEC-245, aprovada em 2026-12-13). A porta recebe um adaptador vazio ou indisponível (lista vazia, ou estado de erro no backoffice). É o mesmo princípio da decisão 6 do ADR-0051: o simulado não entra nem como substituto temporário.
5. **Apps nativos: fim da fase 2 do ADR-0051.**
   - Os dublês que restavam vão para `src/test`, `MFPFeatureWorkoutsFakes` e `MFPTesting`.
   - O módulo de Treinos usa `SilentRestAlerts` por padrão.
   - `verifyArchitecture` passa a reprovar `Fake*`, `InMemory*`, `Sample*` e `Recording*` fora dos módulos `fake` e dos testes.
   - `scripts/verify.sh` reprova o mesmo e reprova o target `MyFamilyPal` (Dev e Prod) que ligar um produto `*Fakes`.

### b) Checagem do que foi gerado, antes de publicar

6. **`codigo/infra/scripts/verificar-sem-mock.ts`** inspeciona os artefatos, não as fontes:
   - Abre bundles das Lambdas, `dist/` web, `cdk.out`, `.zip`, APK, AAB, `.ipa` e `.app`.
   - Procura nomes de simulados: `Fake*`, `createFake*`, `InMemory*`, `Memory*Repository`, `Recording*` (dublês), `sample-family`, `mfp.dev-fake`/`mfp.persona`, `dev.fakeAdapters`, `createDevSessionProvider`, `x-dev-actor`, a chave e o segredo locais.
   - Em binários (dex, Mach-O), lê as cadeias imprimíveis, como `strings`. Pega nomes Swift *mangled* e descritores dex.
   - Lê os source maps só pela lista de módulos, à procura de um `*.local.ts`, fake ou semente.
   - Reprova Lambda em modo local nos templates.
   - Com `--env prod`, exige desligados os interruptores do ADR-0066 onde um config os carregar.
   - Ignora pastas de terceiros (`node_modules`, a camada `awscli` do BucketDeployment).
   - Tem uma lista curta de exceções nomeadas (DEC-246).
7. **Onde roda:**
   - no synth:
     - `lib/paths.ts` passa cada `dist/` pela checagem antes de virar asset, o que cobre também o deploy feito à mão do Mac;
     - o aspecto `NoLocalModeGuard` reprova Lambda com `STORE=memory`, `TOKEN_CIPHER=local`, `MAILER=memory`, `SEED_SAMPLE_FAMILY` ou `SERVICE_ENV=local|test`;
   - no `deploy-dev`, em cada `cdk.out` (dev e prod) antes de cifrar;
   - no `_cdk-deploy`, no `cdk.out` decifrado, antes do `cdk deploy`, inclusive em prod;
   - no `android-release`, no APK de dev e no AAB de prod, antes da distribuição, junto com `verifyArchitecture`;
   - no iOS, quando existir o workflow do TestFlight, no `.ipa`, antes do envio. Hoje não há distribuição de iOS na CI.

   O teste `codigo/infra/test/sem-mock.test.ts` sintetiza dev e prod como o `cdk synth` e exige:
   - nenhuma função em modo local;
   - todas as funções com `STORE=dynamodb`;
   - a checagem limpa sobre a montagem inteira.
8. **Login de teste (ADR-0066).**
   - O código do login de teste pode estar nos artefatos de prod, com o interruptor desligado: é código real, não simulado.
   - A checagem não reprova a presença desse código. Só reprova os interruptores ligados num config de prod.
   - O trinco do synth sobre `auth.testAccounts` é do ADR-0066 e não é repetido aqui.

### c) Regra

9. **Regra no `AGENTS.md` (seção 7):**
   - nenhum código simulado sai da máquina;
   - simulado mora onde o build de dev e prod não o compila (`main/local.ts`, `*.local.ts(x)`, módulos e produtos `fake`, testes);
   - `verificar-sem-mock` roda antes de qualquer publicação.

   Os READMEs dos serviços, do kit, dos apps web e de CI/CD remetem a esta decisão.

## Alternativas consideradas

- **Manter a flag de tempo de execução e só garantir `flags: {}` na AWS.** Resolve o comportamento, mas o código simulado continua publicado e pode ser ligado por um erro de config. O pedido é que ele não saia da máquina.
- **Tirar o simulado do web por `if (process.env.NODE_ENV === 'development')` e confiar no *tree shaking*.** Depende do minificador provar que o ramo é morto. Um import com efeito colateral ou uma reexportação basta para o fake voltar, sem aviso. A troca de arquivo por modo de build é explícita, e o build falha sem gêmeo.
- **Checar só as fontes (lint).** As regras de arquitetura continuam, mas não veem o que o empacotador levou. A checagem do artefato pega o que escapar de qualquer camada.
- **Analisar o dex com `dexdump` e o Mach-O com `nm`.** Exige o Android build-tools e o Xcode no runner, só para ler nomes. As cadeias imprimíveis dão a mesma informação (o R8 está desligado nos apps) com Node puro, nos runners Linux.

## Consequências

- **Positivas:**
  - Lambdas, bundles web e builds de apps de dev e prod não contêm simulados;
  - o que escapar das camadas de build para a CI antes de publicar, e o deploy feito à mão também;
  - quem lê o código vê pelo nome do arquivo (`local`, `release`, `fake`) o que fica na máquina.
- **Negativas:**
  - Cada arquivo local do web precisa do gêmeo `*.release`.
  - Os módulos web sem serviço aparecem vazios em dev (antes mostravam dados simulados quando a flag era ligada à mão).
  - A checagem acrescenta segundos ao synth e alguns minutos ao `deploy-dev`, porque varre a montagem inteira.
  - Os marcadores podem dar falso positivo num nome de terceiro. Aí entra uma exceção nomeada no script, com DEC.
- **Neutras:**
  - `pnpm local:up` (memória e completo), as capturas, o Maestro na variante `mock` e os testes continuam com os simulados.
  - O Maestro e o Playwright contra a API real de dev usam o login de teste do ADR-0066, não simulados.

## Perguntas em aberto

- DEC-240 a DEC-249 aprovadas pelo responsável em 2026-12-13 com o ADR, na rodada `2026-12-13-revisao-adr-0067` ("Aprovado" no chat do projeto); a DEC-245 já tinha sido aprovada pelo cartão de decisão ("Vazios em dev").
- Workflow de TestFlight do iOS: quando existir, chama `verificar-sem-mock` no `.ipa` (decisão 7).

## Relação com o ADR-0051

Esta decisão conclui a fase 2 do ADR-0051 e estende o mesmo princípio aos serviços e ao web:

- não há mais exceções nomeadas em Treinos e Objetivos;
- a nota "o web-app segue com `dev.fakeAdapters` no `config.json`" das consequências do ADR-0051 deixa de valer.
