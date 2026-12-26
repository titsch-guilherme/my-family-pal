---
name: implementar-rf
description: Implementa um RF aprovado do My Family Pal (ou a fila de um componente) numa plataforma - app-android, app-ios, web-app, landing-page ou serviço - de ponta a ponta - serviço e web na nuvem, Android e iOS no Mac (DEC-792), spec de 11-especificacoes marcada em implementação, componentes do design system antes das telas, textos só do catálogo, testes que citam o RF, capturas do roteiro, comparação com o protótipo aprovado iterando até 95% pelos componentes compartilhados, registro de validação, portão G0 e PR. Use quando pedirem para implementar, concluir ou levar a 95% um RF, uma tela ou um módulo numa plataforma.
---

# Implementar RF (por plataforma, até o G0)

Junta numa ordem só o que as threads do módulo 01 fizeram em quatro rodadas. Origem: atrito A14 da [análise de 2026-12-11](../../../08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md). Processo de specs em `11-especificacoes/README.md`; validação em `06-qualidade/validacoes/README.md`; auditoria e G0 em `06-qualidade/auditorias-de-desenvolvimento/README.md` (skill `/auditar-desenvolvimento`).

## Entrada

`<RF-ID> <componente>` (ex.: `RF-IDF-CONVITE-001 app-android`), ou `<modulo> <componente>` para seguir a fila `11-especificacoes/<modulo>/_por-componente/<componente>.md`.

## Antes de escrever código

1. `/iniciar-trabalho <área>`: lugar e toolchain. Serviço e apps React na nuvem; Android e iOS só no Mac, onde compila, numa worktree do clone principal (`DEC-792`). Ao abrir o PR, cole nele o `gate.json` e, se há código nativo, o comando e o resultado das suítes: a revisão roda na nuvem e não alcança a sua worktree.
1a. **Tamanho e ponto de partida (`DEC-732`, `DEC-2250`):** a branch parte da `origin/main`, nunca da branch de outro PR. Se o trabalho depende de um PR que ainda não entrou (serviço, documentos, o web da mesma capacidade), adiante o que não depende dele e comece o resto depois do merge. Planeje um PR por RF, ou por capacidade e plataforma, com cerca de 1.500 linhas de código de produto escrito à mão no máximo; trabalho maior vira PRs em sequência.
2. **O pacote está fechado?** (`AGENTS.md`, seção 7, regras 20 a 22)
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pronto <modulo>
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pacote <modulo>
   ```
   Se `pronto` falha ou o módulo não tem `pacote.json`, **pare**: não escreva código. Devolva a lista ao responsável ou à thread dona dos protótipos (`/sincronizar-prototipo` fecha o pacote). Se a plataforma é Android ou iOS, confira também que o web já levou a capacidade ao G0 (regra 22). Durante o código, não edite protótipo, catálogo, dados de exemplo nem roteiro na branch da plataforma: cadastre a divergência e peça a correção à thread dona, que a classifica como mecânica ou decisão (regra 21).
2a. **Pré-voo do módulo** (o `pronto` já o inclui; rode sozinho para ver a lista completa; só leitura):
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pre-voo <modulo>
   ```
   Ele lista o que a rodada do módulo 01 só descobriu no fim: tela do RF sem item no roteiro de captura numa plataforma, RF que cita uma tela que não cita o RF, dependência de outro módulo, e textos dos cenários que não estão no catálogo ou em nenhum protótipo. Leve os itens "Para decidir" ao responsável **num lote só**, com uma recomendação por item. Cada resposta vira `DEC-NNN` no mesmo turno e, quando for o caso, uma entrada em `telas_por_plataforma` ou `adiamentos` na `config.json` da auditoria. Não comece o código com item "Para decidir" aberto.
3. Leia o [registro de decisões](../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md). Ele diz, por exemplo, que no tablet a Família segue o FamiliaAdaptativa (DEC-002) e que o iOS usa o Dialog do design system (DEC-001). A seção "Interface" de cada spec já traz as decisões que valem para as telas e a plataforma dela.
4. Confira a spec: `especificacao.py verificar <modulo>` e a seção "Pronta para implementar?". Spec `bloqueada` não se implementa.
5. **Protótipo coerente com o requisito?** Se algum cenário do RF não aparece na tela aprovada, ou a tela é anterior a uma mudança do RF, pare e rode `/sincronizar-prototipo` (DEC-003). Não implemente o requisito contra o desenho, nem o desenho contra o requisito.
6. Marque a spec: `especificacao.py status <RF> <componente> "em implementação" --responsavel "<thread>"`.

## Implementar

- **Design system primeiro.** Para cada componente que a tela usa, confira a spec da plataforma (`11-especificacoes/00-design-system/<Componente>/<plataforma>.md`) e **todas** as props do componente em `05-design/design-system/componentes/3-aprovado/<Componente>`. Corrigir o componente compartilhado conserta todas as telas.
- **Mapa da tela na spec:** a seção "Interface" da spec traz os blocos e variantes do protótipo com o nome na sua stack e se já existem (o que "falta" vai antes, no design system), as medidas próprias da tela e as capturas esperadas; a spec de cada componente traz as medidas dele. Rode `especificacao.py gerar <modulo>` se a spec ainda não tem essas seções.
- **Medidas do protótipo**, não do olho: espaçamentos, alturas de linha, ancoragem e larguras vêm de `proto.css`, `mfp-components.css` e `tokens.css`. Margens contam a partir da borda da tela (DEC-006c).
- **Todos os estados e tamanhos** da tela (`?state=`, `?size=` compact, medium, expanded, large), claro e escuro.
- **Textos só do catálogo** (`01-requisitos-funcionais/_artefatos/catalogo-de-textos`): falta chave → acrescente no JSON e rode `catalogo_de_textos.py gerar` e `verificar`. Nunca texto fixo no código; nunca edite arquivo gerado.
- **Dados de exemplo** iguais aos do protótipo (família semente, "hoje" = 8 de dezembro), nos fakes, snapshots e fluxos Maestro.
- **Cada caso de teste na camada declarada:** a tabela **Casos de teste** do RF (coluna "Camada" da spec) diz se o cenário é provado em unitário, mockado, screenshot ou E2E em cada componente. Escreva o teste nessa camada, e no registro a coluna `Nível` começa pelo nome dela (`mockado (Compose + gateway em memória)`). Se a camada declarada não der, não troque por conta própria: leve a mudança da tabela ao responsável (é item de revisão).
- **A jornada E2E é sua (`DEC-673`):** a thread que implementa escreve também a jornada dos casos da camada E2E que cria ou muda, em `codigo/e2e-mobile` ou `codigo/e2e-web`, pelas regras da [estratégia de testes](../../../06-qualidade/estrategia-de-testes/README.md) §2.7. Ela pode vir depois do merge (seção "Fechar", passo 6). A thread de E2E cuida só do passivo.
- **Testes citam o RF e o cenário** no nome (`[RF-IDF-CONVITE-001] C01 <cenário>`), um por critério de aceite da spec, **em cada componente do RF** (app, serviço, landing). É o `Cnn` no nome que deixa a ferramenta ligar o teste ao cenário no registro; cenário que não é daquele componente entra no registro como `N/A — motivo`.

### Por plataforma

| | Android | iOS | Web |
|---|---|---|---|
| Onde | `codigo/apps/app-android` (`:feature:*`, `:core:designsystem`) | `codigo/apps/app-ios` (`Packages/Core/Sources/MFPDesignSystem`, pacote da feature) | `codigo/apps/web-app` (remote do domínio), `@mfp/ui` |
| Build e testes | `./gradlew assembleMockDebug assembleDevDebug testDebugUnitTest testDevDebugUnitTest testMockDebugUnitTest testProdDebugUnitTest :core:common:test :core:config:test :core:contracts:test verifyArchitecture` (fakes só em módulos `:fake`, ADR-0051) | `scripts/verify.sh`, `scripts/generate-project.sh`, `xcodebuild` dos esquemas `MyFamilyPal-Mock` e `MyFamilyPal-Dev` no simulador (fakes só em produtos `*Fakes`, ADR-0051) | em `codigo/`: `pnpm --filter "./apps/web-app/**" typecheck`, `test`, `lint` (lista completa em `07-devops/README.md`, "Comandos de verificação") |
| Capturas nativas | Roborazzi (`-Proborazzi.test.record=true`, cache de build desligado) | `scripts/snapshots.sh` | `capturar-web.cjs <modulo>` com o web-app de pé **a partir desta worktree** (`pnpm local:up --profile memory --only web-app`). O script recusa servidor de outra worktree; `--conferir-servidor sim` só confere |
| Fluxos | Maestro em `codigo/e2e-mobile` (emulador de referência) | Maestro (simulador de referência) | Playwright |
| Nativo permitido | Barras do sistema mascaradas; folha de compartilhar só evidência (DEC-005, DEC-006a) | Idem; TopBar, TabBar e Dialog do design system (DEC-001) | — |

## Medir e iterar até 95%

Capturas só no fim (`DEC-731`): enquanto o código muda, compare só a tela em que está trabalhando. Com o código pronto e os testes passando, faça **uma** rodada de capturas das telas que o PR tocou. O `gate` (seção "Fechar") lista as que faltam ou que o próprio PR envelheceu, com o comando do web (`capturar-web.cjs <modulo> --so <ids>`). Não recapture o módulo inteiro, e nunca recapture só porque trouxe a `main`.

1. `auditoria_dev.py testes <modulo> --executar` e `importar-capturas`.
2. `node .../comparar-design.cjs <modulo> --plataforma <and|ios|web>` (Playwright via `NODE_PATH=~/projects/.mfp-tools/node_modules`).
3. Para cada captura abaixo de 95% ou com divergência localizada, **da pior para a melhor**: abra a captura, o protótipo e o diff na pasta de imagens (`auditoria_dev.py pasta-imagens <modulo> design`, `DEC-602`), ache a causa (prop do componente, espaçamento, ancoragem, dado, texto) e corrija **no app**. Recapture só o que mudou.
4. **Pare de iterar** quando o que sobra é inerente à plataforma (rasterização do texto, por exemplo). Divergência que só se resolve mudando o protótipo aprovado, ou protótipo desatualizado em relação ao requisito: **não contorne no código e não edite o protótipo**. Liste com o motivo e leve a `/sincronizar-prototipo`.
5. Nunca baixe `aderencia_minima` (DEC-008) nem mude o comparador ou o roteiro na branch da plataforma: isso é "ferramenta primeiro" (`/merge-seguro`).

## Fechar

1. Registro de validação: `auditoria_dev.py ligar <modulo>` mostra cada cenário × componente sem linha e o teste executado que o prova; `ligar <modulo> --aplicar --evidencia "PR <repo>#<n>"` escreve as linhas e a execução com o SHA. O que sobra (cenário sem teste, `N/A`, status do registro) segue por `/validar-requisito`.
2. `auditoria_dev.py gate --base origin/<base> --publicar <worktree>/06-qualidade/auditorias-de-desenvolvimento/_local/relatorio-publicado`, uma vez por PR (ADR-0081). Ele avisa PR acima de cerca de 1.500 linhas de produto, base trazida mais de uma vez e branch empilhada (`DEC-732`, `DEC-2250`), e lista em `capturas_a_refazer` só as capturas que faltam. O gate acha os RFs citados nas linhas que o código muda; some com `--rfs` o que ele não achou e copie as capacidades para a linha `Capacidades:` do PR. Ele cobra esses RFs nos componentes que o PR muda e diz, por capacidade, quantos RFs estão completos e quantos itens faltam: G0 verde no PR não é capacidade completa. RF a revalidar: `validacao.py revalidar <RF> --execucao E<n> --componentes <componente>` fecha só a sua plataforma.
3. Commit e push na branch da thread (regra 15). **Não traga a `main` agora:** ela vem uma vez, quando o coordenador disser que é a vez do PR na fila de entrada da área dele (`DEC-2250`). Nessa hora, `/merge-seguro`, testes das áreas tocadas e `gate` de novo, sem recapturar e sem repetir a jornada em aparelho se o código do app for igual ao da rodada (`DEC-2252`, comando no ways of working, seção 3). Se a revisão pedir mudança no código, recapture só as telas que a correção tocou.
4. PR com o template do componente (`.github/PULL_REQUEST_TEMPLATE/<componente>.md`) e o relatório do gate como evidência. Spec `implementada` só com o código na base: `auditoria_dev.py specs <modulo>` lista as que o registro já prova, e `--aplicar` marca.
5. Resposta ao responsável: antes e depois por tela, o resultado do G0, `X de Y` RFs completos, o que ainda bloqueia e por quê, e o caminho absoluto do relatório (`/preparar-revisao`). Sem a jornada E2E, diga "na `main`, falta o E2E", e não "implementado".
6. **Depois do merge, o E2E (`DEC-673`):** com a mudança em dev, escreva a jornada dos casos E2E que você criou ou mudou, aponte os casos para ela (`coberto`) em `cobertura-e2e.json`, rode `auditoria_dev.py testes <modulo> --executar --componentes web-app/e2e` (ou `app-android/e2e`, `app-ios/e2e`), conserte o que falhar e abra o PR dela. O portão de qualidade lê esse resultado: sem ele, o RF não fica `completo` nem a spec `implementada` (`DEC-663`). Só então a feature conta como implementada. Não encerre a thread antes disso.

## Fechar a capacidade e o módulo

Quando a última plataforma de uma capacidade entra, rode `auditoria_dev.py gate <modulo>/<capacidade> --fechamento`. Ele cobra a capacidade inteira (todos os RFs, componentes e plataformas, E2E incluído) e só passa com cada RF completo ou adiado com `DEC`. Com só o módulo, confere todas as capacidades dele. Módulo que passa em todas vai para a `main` antes de o próximo começar (`AGENTS.md`, seção 7, regra 18).
