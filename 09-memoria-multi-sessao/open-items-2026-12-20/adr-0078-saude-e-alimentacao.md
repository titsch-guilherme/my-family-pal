# Thread "ADR-0078 na saúde e na alimentação": estado em 2026-12-20 (congelamento)

Thread aberta em 2026-12-20 a pedido do Guilherme ("Sim abra uma thread para tratar a ADR 78 de forma geral"). Objetivo: levar o ADR-0078 (versão do agregado, leia o que escreveu) da família para a saúde e depois para a alimentação. Lista de espera e api-agente ficam fora. Congelada em 2026-12-20 ~16:55 UTC a pedido do Guilherme (cota semanal a 95%).

Branch de trabalho: `claude/project-thread-iudonp`. Nada desta thread ficou só no Mac Air: todo o código está na main ou nessa branch (commit 9b548288a).

## Decisões

- **DEC-900 a DEC-902**, aprovadas pelo Guilherme em 2026-12-20 00:41 UTC ("Sim"):
  - DEC-900: o agregado é o documento. Uma consulta de item usa `minVersion`, uma lista usa `versions` (pares `tipo/id:versão`, no máximo 50). O serviço muda para todos os comandos de uma vez.
  - DEC-901: os apps começam pela saúde no fim do treino e pela alimentação no diário.
  - DEC-902: esperar os PRs 377 a 382 (temporária, já cumprida).
  - Registradas como emenda do ADR-0078 (PR 385).
- **DEC-931:** exceção usada pelo coordenador para mergear o PR 392 com a jornada 12 do 03 falhando. Fechada pelo PR 396.
- **DEC-932:** exceção do portão do PR 396. Fechada: a jornada 12 passou contra dev depois do deploy.
- A faixa desta thread é 900–909, e a próxima livre é 903 (confira com grep na main antes de usar).

## Feito (tudo na main)

| PR | O quê |
|---|---|
| 385 | Emenda do ADR-0078 com DEC-900..902 |
| 389 | Serviço da saúde: `versions` no CommandAccepted (`aggregateId` = `<tipo>/<id>`), `minVersion` nas 5 consultas de item e `versions` nas listas, 409 `projection-behind` |
| 390 | 403 de quem é de fora antes da espera pela versão |
| 391 | Web do fim do treino: `readMany`/`versionsParam` em web-networking, `health-calls.ts` no módulo workouts |
| 392 | Fonte única `codigo/contratos/health/read-scopes.json` (`read-scopes.ts`; o serviço deriva `READ_SCOPES`, o web usa `healthReadScope`). Família no web aprende `me` pelas versões do AcceptInvite. Jornadas 05/10 com `exact: true` |
| 396 | Web: a tela do convite relê o contexto (esperando a versão) antes de ir para Início; jornada 12 espera Início antes de clicar em Família |
| 397 | Android do fim do treino: `ReadYourWrites.readMany` (core:networking), `HttpHealthStore` manda `versions` por tipo (`HealthReadScopes`, cópia do JSON com teste), família aprende `me` no AcceptInvite, `WorkoutsPlanViewModel.refresh` mantém o treino aberto durante a leitura (o E2E Android 03/06 achou o toque perdido), e o teste `rf-idf-aceite` do web que agora falha sem a correção do 396 |

Verificação contra dev, depois dos deploys: a jornada web 12 do 03, a 07 do 03 e a 01 do 00 passaram, e as 10 jornadas Android do 03 também.

## Em andamento: iPhone do fim do treino (código pronto, falta verificar e abrir o PR)

Commit `9b548288a` na branch `claude/project-thread-iudonp`, um commit acima de `05ac08c41` (a main de então):
- `Packages/Core/Sources/MFPNetworking/ReadYourWrites.swift`: `readMany(select:read:)` com ordem de escrita, `maxVersionsPerRead = 50` e `versionsParam`. Testes em `Tests/MFPNetworkingTests/ReadYourWritesTests.swift` (3, passando).
- `Features/Workouts/.../Adapters/Outbound/HealthReadScopes.swift` (novo, cópia do JSON) e `HTTPWorkoutsGateway.swift`: a consulta da saúde passa por `readMany`, e o comando registra `versions`. O init ganhou `versions: ReadYourWrites = ReadYourWrites()`. Testes em `Tests/MFPFeatureWorkoutsTests/Adr0078FimDoTreinoTests.swift` (2, passando: plano depois do fim do treino com versões e espera de 1 s; tabela igual ao JSON).
- `Features/Family/.../HTTPFamilyGateway.swift`: `acceptInvite` aprende `me` pelas versões (a última que não é a família). Teste novo em `HTTPFamilyGatewayVersionTests` (passando).
- Ainda **não verificado:** as suítes do iOS do 00, 01 e 03 pelo `auditoria_dev.py testes <mod> --executar --componentes app-ios` (a rodada foi parada no congelamento), as jornadas E2E iOS contra dev e o portão.

## Próximos passos

1. **iPhone (pede a vez no build pesado ao coordenador):**
   - Trazer a main para a branch.
   - Gerar e instalar os apps Dev e Mock no simulador: `scripts/generate-project.sh`, depois `xcodebuild -scheme MyFamilyPal-{Dev,Mock} -configuration {Dev,Mock} -destination id=<udid> -derivedDataPath ~/projects/.mfp-tools/derived/ios-sim-<x> build` e `xcrun simctl install`.
   - Rodar as suítes `app-ios` de 00, 01 e 03, com `MFP_IOS_DEVICE` e `MFP_E2E_TEST_KEY` vindos do Secrets Manager `mfp/dev/identity/test-account-key`, perfil mfp-dev.
   - Ver se o iOS tem o mesmo toque perdido do Android (tela de treinos relida enquanto se abre um treino): a jornada 03/06 do iPhone mostra.
   - Rodar o portão com `--capacidades compartilhado`. Abrir o PR com o cabeçalho de atribuição, o assignee e a review do titsch-guilherme.
2. **Alimentação (DEC-901, pelo diário):**
   - Serviço: `versions` no CommandAccepted e `minVersion`/`versions` nas consultas, como no PR 389. Medição de 2026-12-20: p95 do atraso de 0,9 s em dev e 2–3 s em prod.
   - Depois o web, o Android e o iPhone, cada um num PR pequeno (DEC-730, sem empilhar). Criar `codigo/contratos/foods/read-scopes.json` no mesmo molde.
3. **Ao fechar, a validação:** registrar no RNF-CQRS-CONS-001 as execuções (os testes do ADR-0078 citam `(RNF-CQRS-CONS-001)`, não RF-APP-DADOS-006, que puxa capturas do Android para o portão).

## Armadilhas registradas

- KSP incremental do Android às vezes quebra (`Number of loaded files in snapshots differs`): apagar `*/*/build/kspCaches`.
- O teste web com o gateway falso só cobre o caminho versionado se o override der `versionedCommands`.
- A suíte web de teclado do 00 precisa do servidor (`MFP_WEB_PORT_OFFSET=1600 pnpm --filter "./apps/web-app/**" --parallel dev`) e envelhece quando os contratos mudam. Matar o servidor ao terminar.
- `cp` no Mac pede confirmação (alias `-i`): usar `command cp -f`.
