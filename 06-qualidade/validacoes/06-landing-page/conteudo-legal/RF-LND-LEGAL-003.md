---
id: VAL-RF-LND-LEGAL-003
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario]
afeta: [landing-page, servico-identidade-familia]
rf: RF-LND-LEGAL-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-LND-LEGAL-003 Versão e data de vigência dos textos legais

Requisito: [RF-LND-LEGAL-003](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario/README.md#rf-lnd-legal-003--versão-e-data-de-vigência-dos-textos-legais) · capacidade `conteudo-legal` · matriz: [RF-LND-LEGAL-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-LEGAL-003` | `e08d911700e93b26` | — |
| Cenário | `Versão visível` | `fcf26fa8f05ab3f1` | — |
| Cenário | `Mesma versão nos canais` | `d697cc9568f46b12` | — |
| Cenário | `Resumo das mudanças` | `6ce436522550d370` | — |
| RN | `RN-LND-LEGAL-003` | `2518ec70b2b3c721` | — |
| RN | `RN-LND-LEGAL-004` | `0bd0a257c01cec67` | — |
| Tela | `landing-page/LandingPrivacidade` | `4b8f05e92d4adf3d` | — |
| Componente | `Accordion` | `630532d0a271b2d3` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `ConsentBanner` | `96b2177a2d454a24` | — |
| Componente | `SiteFooter` | `71263947a27618fc` | — |
| Componente | `SiteHeader` | `562c1669c8022c4b` | — |
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-LEGAL-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Versão visível | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Versão visível | id-fam | unidade | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-lnd-legal-003.test.ts` | Local (Vitest) | E2 | passou |
| C02 Mesma versão nos canais | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Mesma versão nos canais | land | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/06-landing-page/03-termos-a-partir-do-app.spec.mjs` | dev | E3 | passou |
| C02 Mesma versão nos canais | id-fam | unidade (fonte única `@mfp/contracts/legal/legal-versions.json` + constantes Android/iOS) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-lnd-legal-003.test.ts` | Local (Vitest) | E2 | passou |
| C03 Resumo das mudanças | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Resumo das mudanças | id-fam | — | N/A — o resumo é conteúdo da landing; o serviço só registra a versão aceita | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-08 | `e2b9264` | Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`) | passou (landing-page) | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-09 | `35f12256` | Local macOS, Node 26, `pnpm --filter @mfp/servico-identidade-familia-command test` | passou (id-fam) | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E3 | 2027-01-02 | `82d332319c` | dev, Chromium (Playwright), a partir da nuvem | 1 passou / 0 falhou / 0 pulou: jornada `03-termos-a-partir-do-app` (uma conta de teste), com o PR 1233 publicado em dev no 7548fc3234 | [PR @PR@](https://github.com/titsch-guilherme/my-family-pal/pull/@PR@) |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
