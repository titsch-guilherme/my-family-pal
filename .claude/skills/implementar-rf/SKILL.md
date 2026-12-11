---
name: implementar-rf
description: Implementa um RF aprovado do My Family Pal (ou a fila de um componente) numa plataforma - app-android, app-ios, web-app, landing-page ou serviço - de ponta a ponta no Mac - worktree no clone principal, spec de 11-especificacoes marcada em implementação, componentes do design system antes das telas, textos só do catálogo, testes que citam o RF, capturas do roteiro, comparação com o protótipo aprovado iterando até 95% pelos componentes compartilhados, registro de validação, portão G0 e PR. Use quando pedirem para implementar, concluir ou levar a 95% um RF, uma tela ou um módulo numa plataforma.
---

# Implementar RF (por plataforma, até o G0)

Junta numa ordem só o que as threads do módulo 01 fizeram em quatro rodadas. Origem: atrito A14 da [análise de 2026-12-11](../../../08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md). Processo de specs em `11-especificacoes/README.md`; validação em `06-qualidade/validacoes/README.md`; auditoria e G0 em `06-qualidade/auditorias-de-desenvolvimento/README.md` (skill `/auditar-desenvolvimento`).

## Entrada

`<RF-ID> <componente>` (ex.: `RF-IDF-CONVITE-001 app-android`), ou `<modulo> <componente>` para seguir a fila `11-especificacoes/<modulo>/_por-componente/<componente>.md`.

## Antes de escrever código

1. `/iniciar-trabalho <área>`: worktree no clone principal e toolchain. Código de Android e iOS só no Mac, onde compila.
2. Leia o [registro de decisões](../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md). Ele diz, por exemplo, que no tablet a Família segue o FamiliaAdaptativa (DEC-002) e que o iOS usa o Dialog do design system (DEC-001).
3. Confira a spec: `especificacao.py verificar <modulo>` e a seção "Pronta para implementar?". Spec `bloqueada` não se implementa.
4. **Protótipo coerente com o requisito?** Se algum cenário do RF não aparece na tela aprovada, ou a tela é anterior a uma mudança do RF, pare e rode `/sincronizar-prototipo` (DEC-003). Não implemente o requisito contra o desenho, nem o desenho contra o requisito.
5. Marque a spec: `especificacao.py status <RF> <componente> "em implementação" --responsavel "<thread>"`.

## Implementar

- **Design system primeiro.** Para cada componente que a tela usa, confira a spec da plataforma (`11-especificacoes/00-design-system/<Componente>/<plataforma>.md`) e **todas** as props do componente em `05-design/design-system/componentes/3-aprovado/<Componente>`. Corrigir o componente compartilhado conserta todas as telas.
- **Mapa da tela na spec:** a seção "Interface" da spec traz os blocos e variantes do protótipo com o nome na sua stack e se já existem (o que "falta" vai antes, no design system), as medidas próprias da tela e as capturas esperadas; a spec de cada componente traz as medidas dele. Rode `especificacao.py gerar <modulo>` se a spec ainda não tem essas seções.
- **Medidas do protótipo**, não do olho: espaçamentos, alturas de linha, ancoragem e larguras vêm de `proto.css`, `mfp-components.css` e `tokens.css`. Margens contam a partir da borda da tela (DEC-006c).
- **Todos os estados e tamanhos** da tela (`?state=`, `?size=` compact, medium, expanded, large), claro e escuro.
- **Textos só do catálogo** (`01-requisitos-funcionais/_artefatos/catalogo-de-textos`): falta chave → acrescente no JSON e rode `catalogo_de_textos.py gerar` e `verificar`. Nunca texto fixo no código; nunca edite arquivo gerado.
- **Dados de exemplo** iguais aos do protótipo (família semente, "hoje" = 8 de dezembro), nos fakes, snapshots e fluxos Maestro.
- **Testes citam o RF** no nome (`[RF-IDF-CONVITE-001] <cenário>`), um por critério de aceite da spec.

### Por plataforma

| | Android | iOS | Web |
|---|---|---|---|
| Onde | `codigo/apps/app-android` (`:feature:*`, `:core:designsystem`) | `codigo/apps/app-ios` (`Packages/Core/Sources/MFPDesignSystem`, pacote da feature) | `codigo/apps/web-app` (remote do domínio), `@mfp/ui` |
| Build e testes | `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` | `scripts/verify.sh`, `scripts/generate-project.sh`, `xcodebuild` do esquema `MyFamilyPal-Dev` no simulador | em `codigo/`: `pnpm --filter "./apps/web-app/**" typecheck`, `test`, `lint` (lista completa em `07-devops/README.md`, "Comandos de verificação") |
| Capturas nativas | Roborazzi (`-Proborazzi.test.record=true`, cache de build desligado) | `scripts/snapshots.sh` | `capturar-web.cjs <modulo>` com o web-app de pé (`pnpm local:up --profile memory --only web-app`) |
| Fluxos | Maestro em `codigo/e2e-mobile` (emulador de referência) | Maestro (simulador de referência) | Playwright |
| Nativo permitido | Barras do sistema mascaradas; folha de compartilhar só evidência (DEC-005, DEC-006a) | Idem; TopBar, TabBar e Dialog do design system (DEC-001) | — |

## Medir e iterar até 95%

1. `auditoria_dev.py testes <modulo> --executar` e `importar-capturas`.
2. `node .../comparar-design.cjs <modulo> --plataforma <and|ios|web>` (Playwright via `NODE_PATH=~/projects/.mfp-tools/node_modules`).
3. Para cada captura abaixo de 95% ou com divergência localizada, **da pior para a melhor**: abra a captura, o protótipo e o diff em `<modulo>/_local/design/`, ache a causa (prop do componente, espaçamento, ancoragem, dado, texto) e corrija **no app**. Recapture só o que mudou.
4. **Pare de iterar** quando o que sobra é inerente à plataforma (rasterização do texto, por exemplo). Divergência que só se resolve mudando o protótipo aprovado, ou protótipo desatualizado em relação ao requisito: **não contorne no código e não edite o protótipo**. Liste com o motivo e leve a `/sincronizar-prototipo`.
5. Nunca baixe `aderencia_minima` (DEC-008) nem mude o comparador ou o roteiro na branch da plataforma: isso é "ferramenta primeiro" (`/merge-seguro`).

## Fechar

1. Registro de validação: `/validar-requisito` (linhas do seu componente e a execução com SHA).
2. `auditoria_dev.py gate <modulo> --base origin/<base> --publicar <worktree>/06-qualidade/auditorias-de-desenvolvimento/<modulo>/_local/relatorio-publicado`.
3. Base atualizada com `/merge-seguro`; commit e push na branch da thread (regra 15).
4. PR com o template do componente (`.github/PULL_REQUEST_TEMPLATE/<componente>.md`) e o relatório do gate como evidência. Spec `implementada` só com o código na base.
5. Resposta ao responsável: antes e depois por tela, o resultado do G0, o que ainda bloqueia e por quê, e o caminho absoluto do relatório (`/preparar-revisao`).
