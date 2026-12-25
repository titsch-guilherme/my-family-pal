---
id: MEM-LOG-2026-12-13-51
iteracao: 51
status: ativo
data: 2026-12-13
executado_por: Claude (thread "Implementar Sobre o app", branch claude/sobre-o-app)
pedido: 98-prompt/2026-12-13-011-implementar-sobre-o-app.md
atualizado: 2026-12-13
resumo: "\"Sobre o app\" nos três apps"
---

# Iteração 51 — "Sobre o app" nos três apps

## Pedido

Brief do coordenador depois do merge do PR 72: implementar RF-IDF-SOBRE-001 a 006 no web-app, no Android e no iOS. A ordem pedida foi ADR das ferramentas de licença, `pronto`, roteiro de captura, código, testes que citam os RFs, capturas a 95%, registro de validação, G0 e PR sem merge. O prompt bruto está em [`98-prompt/2026-12-13-011-implementar-sobre-o-app.md`](../../98-prompt/2026-12-13-011-implementar-sobre-o-app.md).

## O que foi feito

| Pasta | Mudança |
|---|---|
| `03-arquitetura` | ADR-0068 (lista de licenças gerada no build, **proposto**); AboutLibraries 15.3.0 em `09-modulos-e-camadas` §7 |
| `codigo/apps/web-app` | Remote `family`: rotas `family/about`, `/faq`, `/licenses` e `/licenses/:id`, lista de licenças gerada no build, `Accordion` no `@mfp/ui` |
| `codigo/apps/app-android` | `:feature:family` (telas do Sobre, AboutLibraries offline e estrito, textos SPDX versionados); `MfpAccordion` e `MfpBrandSymbol` no design system |
| `codigo/apps/app-ios` | Pacote Family (telas, `BundleLicenseSource`), `MfpAccordion` sobre `DisclosureGroup`, `scripts/generate-licenses.sh` na fase de build do app |
| `codigo/servicos` | `GetMyContext` com `termsAcceptedAt` |
| `06-qualidade` | Roteiro e capturas do SobreApp; registros `validacoes/01-identidade-e-familia/sobre-o-app/`; registros do 01 revalidados pelo contrato e pelas telas da Família |
| `11-especificacoes` | Specs SOBRE e do Accordion (Android e iOS) em `em implementação` |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| DEC-210 a DEC-218 | Proposta do agente, todas "a confirmar" | `08-governanca/atas-e-decisoes/decisoes-de-implementacao.md` |
| ADR-0068 | Proposta do agente | `03-arquitetura/01-sistema/02-decisoes-adr/` |

## Perguntas em aberto

- `/sincronizar-prototipo` do SobreApp: TabBar no compact, snackbar a 84 px no medium e o mapeamento do Accordion nos apps (DEC-215, DEC-217, DEC-218).
- Ajuste do `MfpButton` `Small` no Android (8 dp a mais do mínimo de toque do Material), que afeta telas do 03.

## Próximos passos sugeridos

- Revisão do PR 94 e confirmação das DEC-210 a 218 e do ADR-0068.
- Marcar as specs SOBRE como `implementada` depois do merge (`auditoria_dev.py specs 01-identidade-e-familia --aplicar`).

## Observações para a próxima sessão

- Mexer em código compartilhado da Família faz o G0 pedir todas as suítes e capturas do 01 de novo: rode `testes --executar` por componente, `capturar-web.cjs` com `pnpm local:up --profile memory --only web-app,landing-page`, importe e compare antes do gate.
- `kspDebugKotlin` falhou com "Number of loaded files in snapshots differs" depois de builds de outras threads; apagar `build/kspCaches` desta worktree resolveu.
- Nos testes Swift, o xunit usa o nome da função: funções com o mesmo nome em suítes diferentes (ex.: `offline()`) não ligam ao cenário.

## Pausa em 2026-12-14 01:52 UTC (reinício do Mac)

Feito nesta etapa (casos de teste por camada dos RF-IDF-SOBRE-001..006, pedido do Guilherme às 00:41 UTC):
- Unitários novos em web, Android e iOS; mockado de tela do iOS com ViewInspector (DEC-291); C01 da SOBRE-003 no serviço como mockado.
- Main com o PR 109 trazida (merge-seguro); roteiro: `sobre-sem-conexao` cita 002:C04, itens novos `sobre-licencas-sem-conexao` (004:C05) e `familia-carregando` (001:C04, só Android e iOS); DEC-292 (003 C06 espera o `novaVersao` do AUTH-011), DEC-293 (003 C02 para a próxima rodada), DEC-294 (captura web do carregando espera passo novo no `capturar-web.cjs`).
- Capturas Android (Roborazzi, todo o FamilyScreenshotTest) e iOS (só o pacote Família) regravadas e comparadas; Sobre ≥ 95% nas duas plataformas.
- G0 no último commit: BLOQUEADO (742 no módulo, 0/54 RFs completos).

Onde parou e o que falta no Sobre (G0):
1. `familia-carregando` com aderência de 92 a 94% (Android e iOS): o protótipo `Familia · carregando` desenha a barra de progresso dentro do fluxo, logo abaixo da TopBar; os apps usam a faixa de 4 dp sobreposta (DEC-170) e, no Android, o indicador do puxar para atualizar. Decisão do Guilherme: exceção como a DEC-219 ou sincronizar o protótipo.
2. Web: recapturar `sobre-sem-conexao` (para levar o 002:C04), `sobre-licencas-sem-conexao` (nova) e `familia-admin` (velha). A porta 3000 estava com o web-app da worktree keen-dijkstra-121419 (thread de E2E); o `MFP_LOCAL_PORT_OFFSET` não move as portas do webpack. Rodar `pnpm local:up --profile memory --only web-app,landing-page` nesta worktree quando a 3000 estiver livre e `capturar-web.cjs 01-identidade-e-familia --so sobre-sem-conexao,sobre-licencas-sem-conexao,familia-admin`, depois `comparar-design.cjs --plataforma web` e o G0.
3. Pendentes com DEC: 003 C02 e C06 (3 plataformas cada) e o web do 001 C04.
4. 49 casos E2E do Sobre: só depois do merge e deploy em dev (ADR-0066).
5. A suíte `app-ios__snapshots.xml` ficou só com o pacote Família (21 testes): rodar `scripts/snapshots.sh` completo antes do G0 final, para não perder os resultados de Account.
6. Atualizar a descrição do PR 94 (rascunho em scratchpad, perdido no reinício) separando o que é do Sobre do que fica fora.

## Retomada depois do reinício (2026-12-14, 02:00 a 02:40 UTC)

- DEC-295: protótipo `Familia · carregando` com a faixa sobreposta (DEC-170); rodada `2026-12-13-r21` só com essa tela, standalone em `_local/` e publicada em https://claude.ai/artifact/TatyLDqR8SRL5qLrK19Kic. Falta a aprovação do Guilherme.
- Main trazida de novo (estado do 01 juntado; aprovações da r18 desta branch mantidas). Capturas web (18), Android e iOS (Family e Account) refeitas; RF-IDF-SOBRE-001 revalidado (E5, rodada V3).
- G0 em `74bf61e9`: BLOQUEADO (679 no módulo); no Sobre só os 49 E2E (pós-deploy) e 7 de screenshot com DEC-292 a 294. Descrição do PR 94 atualizada com a separação.
- Próximo: registrar a r21 quando o Guilherme aprovar; servidor da rodada na porta 8021 (pid 7291).
