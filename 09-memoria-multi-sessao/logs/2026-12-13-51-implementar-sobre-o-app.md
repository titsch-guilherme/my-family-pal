---
id: MEM-LOG-2026-12-13-51
iteracao: 51
status: ativo
data: 2026-12-13
executado_por: Claude (thread "Implementar Sobre o app", branch claude/sobre-o-app)
pedido: 98-prompt/2026-12-13-011-implementar-sobre-o-app.md
atualizado: 2026-12-13
---

# Iteração 51 — "Sobre o app" nos três apps

## Pedido

Brief do coordenador depois do merge do PR 72: implementar RF-IDF-SOBRE-001 a 006 no web-app, no Android e no iOS. A ordem pedida foi ADR das ferramentas de licença, `pronto`, roteiro de captura, código, testes que citam os RFs, capturas a 95%, registro de validação, G0 e PR sem merge. O prompt bruto está em [`98-prompt/2026-12-13-011-implementar-sobre-o-app.md`](../../98-prompt/2026-12-13-011-implementar-sobre-o-app.md).

## O que foi feito

| Pasta | Mudança |
|---|---|
| `03-arquitetura` | ADR-0066 (lista de licenças gerada no build, **proposto**); AboutLibraries 15.3.0 em `09-modulos-e-camadas` §7 |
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
| ADR-0066 | Proposta do agente | `03-arquitetura/01-sistema/02-decisoes-adr/` |

## Perguntas em aberto

- `/sincronizar-prototipo` do SobreApp: TabBar no compact, snackbar a 84 px no medium e o mapeamento do Accordion nos apps (DEC-215, DEC-217, DEC-218).
- Ajuste do `MfpButton` `Small` no Android (8 dp a mais do mínimo de toque do Material), que afeta telas do 03.

## Próximos passos sugeridos

- Revisão do PR 94 e confirmação das DEC-210 a 218 e do ADR-0066.
- Marcar as specs SOBRE como `implementada` depois do merge (`auditoria_dev.py specs 01-identidade-e-familia --aplicar`).

## Observações para a próxima sessão

- Mexer em código compartilhado da Família faz o G0 pedir todas as suítes e capturas do 01 de novo: rode `testes --executar` por componente, `capturar-web.cjs` com `pnpm local:up --profile memory --only web-app,landing-page`, importe e compare antes do gate.
- `kspDebugKotlin` falhou com "Number of loaded files in snapshots differs" depois de builds de outras threads; apagar `build/kspCaches` desta worktree resolveu.
- Nos testes Swift, o xunit usa o nome da função: funções com o mesmo nome em suítes diferentes (ex.: `offline()`) não ligam ao cenário.
