---
id: ATA-2026-12-13-CODE-REVIEW-PRS-ABERTOS
status: registro
deriva_de: [AGENTS.md, 98-prompt/2026-12-13-003-code-review-prs-abertos.md]
afeta: [web-app, app-android, app-ios, servicos-cqrs, infra, ci-cd]
atualizado: 2026-12-13
---

# Code review dos PRs abertos · 2026-12-13

Pedido do Guilherme: revisar cada PR aberto com uma estratégia para achar bugs e evitar que voltem; corrigir nas próprias branches o que for claramente bug; mergear os aprovados.

## Resultado por PR

| PR | Tema | Veredito | Bugs (alta/média/baixa) | Correções empurradas |
|---|---|---|---|---|
| 62 | Bugs do teste manual do módulo 01 | **Aprovado** | 0 / 2 / 2 | `d28b990d` (nome otimista não volta; teste iOS que não testava) e `5af26010` (main trazida, CI verde) |
| 64 | Observabilidade (ADRs 0010-0014) | **Aprovado** | 0 / 4 / 2 | `ef4c0f46` (namespace das métricas de comando, widget CommandRejected sempre vazio, PII no stack do log) |
| 65 | Variantes mock/dev/prod (fase 1) | **Aprovado** | 0 / 2 / 4 | `8c84b99b` e `d8a4f9e7` (target Mock do iOS compilava em Prod; auditoria do 02 apontava para dev) |
| 66 | Tradução para inglês (466 arquivos) | **Aprovado**, mergear depois do 65 | 0 / 0 / 0 (só risco de merge) | nenhuma |
| 67 | Catálogo de alimentos (rascunho) | **Não mergear ainda** | 0 / 4 / 6 | `c6cb958c` (calorias sem arredondar davam 400) |
| 68 | Módulo 03 completo | **Não mergear ainda** | 2 / 5 / 4 | `7f08ea4e` (avaliação livre do web dava 400) |

## O que segura o 67 e o 68

- **67:** gate bloqueado (strings gerados de Android/iOS, 5 cenários web sem tela, adiamento de capturas), revisão dos itens 7 a 13 da DEC-071, e três bugs médios: corrida na unicidade de código de barras e de item base, lista do web presa nos 25 primeiros (ignora `nextCursor`), e membro removido mantém acesso até o token expirar (a projeção de membros da DEC-070 não existe).
- **68:** o Android usa dados falsos de saúde em todas as variantes, inclusive prod; o `servico-saude` não tem stack CDK, então `/api/health` não existe em nenhum ambiente; e o serviço usa UTC como "hoje" (no Brasil, das 21h à meia-noite, o progresso cai no dia seguinte e prazos para amanhã são recusados). Também: excluir objetivo com mais de ~97 registros estoura o limite de 100 itens da transação do DynamoDB.

## Ordem de merge recomendada

1. **62** (já atualizado com a main, CI verde).
2. **65** (depois do 62, trazer a main: 8 arquivos em comum, telas e testes de Membro e conta).
3. **64** (conflita com o 65 em `AppDependencies.swift` e no `Package.swift` do Core; e com o 62 na mesma linha de `infra/bin/env.ts`: manter `telemetry` do 64 **e** `dev.fakeWaitlist` do 62).
4. **66** por último entre os aprovados. Conflita com o 65 em 30 arquivos (20 conflitos reais, 6 de arquivo apagado de um lado). Na resolução, vale a versão do 65 (remoções incluídas) e esses arquivos vão para a segunda leva da tradução; senão voltam os fakes do iOS que o 65 tirou do alvo de produção.
5. **67 e 68** quando estiverem prontos. O 67 vai conflitar com o 66 nos 9 arquivos do módulo `foods` antigo do web (aceitar a remoção feita pelo 67) e com o 68 em ~156 arquivos, quase todos specs geradas de `11-especificacoes/02-alimentacao`: regerar com `especificacao.py`, não resolver à mão. Qualquer serviço novo (o do 67 e o do 68) precisa seguir o `ObservabilityGuard` do 64 (`tracing: ACTIVE`, log group próprio, nova assinatura de `createProjectorHandler`).

## Estratégia transversal para evitar a repetição

Padrões que apareceram em mais de um PR:

1. **Nenhum workflow de CI roda o código.** Os checks dos PRs são só `checagens` e `cdk diff`; vitest, tsc, Gradle e `swift test` só rodam localmente. Três dos bugs (62, 67, 68) passariam por uma CI de código. Proposta: `.github/workflows/ci-codigo.yml` com filtro de paths: `pnpm -r typecheck test lint` em `codigo/`; `./gradlew verifyArchitecture testDebugUnitTest` e os assembles de cada variante; `swift test` por pacote em runner macOS.
2. **Fakes que "consertam" a entrada escondem bugs.** No 67 e no 68 o corpo enviado pelo web violava o contrato e o fake aceitava. Proposta: validar com Ajv, contra o JSON do contrato, todo corpo de command montado pelos clientes (helper em `@mfp/contracts/testing`), e fakes que recusam o que o contrato recusa. Mesma ideia para paginação (fake que pagina com o mesmo `PAGE_SIZE`) e para o limite de 100 itens do DynamoDB no repositório em memória.
3. **Fake imediato esconde consistência eventual** (62): testes de "aparece na hora" devem rodar sobre um gateway cuja leitura não muda com o comando (`laggingProjection`).
4. **Fakes em variante real** (65, 68): `verify.sh` do iOS deve recusar produto `*Fakes` fora do target Mock; `VerifyArchitectureTask` do Android com regex mais ampla e varrendo `@Binds`; um `testProd` e uma checagem com `dexdump` de que nenhuma classe `*.fake.*` está nas APKs de dev e prod.
5. **Contrato entre código e painel** (64): um catálogo único de métricas (`metric-catalog.ts`) usado pelo service-kit e pelo `monitoring-stack.ts`; teste de redação com mensagens hostis (várias linhas, `cause` com e-mail).
6. **Datas locais** (68): regra de arquitetura que proíbe `getUTCDay` e `toISOString().slice(0, 10)` no domínio fora de um módulo que recebe o fuso.
7. **Infra por serviço** (68): checagem que exige stack em `codigo/infra/lib/services/` para cada `servico-*` com `lambda.ts`.
8. **Preexistente:** `codigo/apps/app-ios/scripts/verify.sh` termina o `swift test` com `|| true` e nunca falha quando um teste quebra. Trocar por `set -o pipefail` sem o `|| true`.
9. **Tradução** (66): `check-text-only.py` na CI para PRs rotulados `text-only`, e checagem de que os pares (RF, Cnn) dos nomes de teste não somem.

Relatórios completos de cada PR nesta pasta: [PR 62](pr62.md), [PR 64](pr64.md), [PR 65](pr65.md), [PR 66](pr66.md), [PR 67](pr67.md), [PR 68](pr68.md) e, depois, [PR 76](pr76.md).
