# Thread "Terminar a execução de treino" (módulo 03): estado em 2026-12-20, 17 h UTC

Congelada a pedido do Guilherme (cota semanal a 95%). Este arquivo é a passagem completa para quem retomar. Parte da
primeira rodada de feedbacks (`08-governanca/backlog/revisoes/2026-12-16-primeira-rodada-de-feedbacks/`, DEC-522 a 528).
Em 2026-12-19 o Guilherme dividiu a thread do treino em duas: esta cuida da **execução** (etapa B no iPhone, unidades,
som do fim do descanso). A tela de treinos (TRE-*, EXR-01/02, DIV-168/219, PR 383) é da thread "Melhorar a tela de
treinos" (DEC-810 a 829).

## 1. Branches (todas no GitHub; nada só no Mac Air)

| Branch | Conteúdo | PR | Estado |
|---|---|---|---|
| `claude/modulo-03-etapa-b-ios` (head `1111561e9`) | Etapa B da execução no iPhone + unidades no treino do iPhone | [384](https://github.com/titsch-guilherme/my-family-pal/pull/384) (rascunho) | gate com 4 bloqueios, só suítes de aparelho velhas (seção 3) |
| `claude/modulo-03-som-descanso` (head `abe36a290`) | Dois sons de 4 s no fim do descanso, escolha em Preferências (RF-SAU-EXECUCAO-014), 3 plataformas + serviço | sem PR | código e capturas prontos; falta gate, PR e E2E (seção 4) |
| `claude/modulo-03-div217-serie-padrao` (head `1375a65b2`) | DIV-217: exercício novo no iPhone começa com 3 séries de 12 | sem PR | entra depois do 384 (trazer a main antes) |

Fora do git, nada a guardar: `_local/` de testes e capturas são gerados de novo pelas ferramentas; as pastas `_local/`
das rodadas r29, r30 e r31 na worktree `som-descanso` são o HTML gerado das rodadas, já aprovadas e registradas.

## 2. O que já entrou na main (feito)

- Etapa A (defeitos): PRs 251 e 255 (2026-12-17), exceções DEC-561 a 563. Itens EXE-03, EXE-16, DAD-03, DAD-04,
  PLT-04, PLT-05 e o treino que não fechava.
- Etapa B: documentos r22 a r25 (PR 262, DEC-640), serviço (PR 263: pausa e carga com 2 casas, DEC-567), web
  (PR 264, DEC-568), superset com um exercício (PR 284), Android (PR 282, DEC-642), jornadas web 05-07 (PR 295),
  aviso ao sair com mudança na fila (PR 296, DEC-644).
- Catálogo do CSV e "por lado" nas 3 plataformas: PR 356 (r27, DEC-646, DIV-234/235), mergeado em 2026-12-20 02:03 UTC.
- Unidades (r28, RF-SAU-EXECUCAO-013, RF-SAU-PROGRESSO-009): PR 375, mergeado em 2026-12-20 07:46 UTC. Web, Android,
  e no iPhone Objetivos/Medidas/Avaliação. A carga em lb no treino do iPhone foi para o 384 (DEC-652).

## 3. Em andamento: PR 384 (etapa B no iPhone)

**Conteúdo:** série digitada com registro pelo teclado (EXE-06, EXE-07), botão remover série com desfazer (EXE-08),
sugestão de subir/manter/baixar carga (EXE-11, RF-SAU-EXECUCAO-012, DIV-340/341), pausa do treino e do descanso
(EXE-02, RF-SAU-EXECUCAO-011, Live Activity), ações do descanso ±15 s (EXE-15), "Pular exercício" na tela (EXE-12),
navegação entre exercícios com estado parcial, deslizar para o resumo e voltar (EXE-14, EXE-17), superset na hora,
detalhe do exercício pelo título (EXE-19), todas as séries no Finish como o Android (DIV-165), carga em lb/kg na
unidade de quem usa (RF-SAU-EXECUCAO-013: `Fmt.loadUnit`, `LoadSuggestion.stepLoad` com passo de 2/5 lb), menu do
exercício e folhas alinhados ao protótipo, seta "anterior" desabilitada sem fundo, jornada E2E do iPhone contra dev.

**Decisões desta fase (todas com ok do Guilherme):** DEC-651 e 652 (já levantadas no 384), DEC-653 (som do iPhone
vai para o PR do som), DEC-654 (capturas de histórico de membro e primeira vez no iPhone), DEC-655 (resto do resumo
no iPhone em PR próprio), DEC-656 (visual do menu do exercício no iPhone espera o PR do som; 13:37 UTC "A"),
DEC-657 (captura peso corporal compact do iPhone aceita a 94,9%, quebra de linha da fonte; 16:19 UTC "A").
Próxima DEC livre da faixa do 03: 658 (faixa 640 a 659; pedir nova faixa ao chegar em 659).

**Gate (`auditoria_dev.py gate --base origin/main --sem-relatorio`, em 1111561e9): BLOQUEADO (4)**, todos "resultado
velho" porque o fluxo 06 da pasta `codigo/e2e-mobile` mudou depois das rodadas:
1. `app-android/maestro` (03): já passou 2/2 antes da mudança.
2. `app-ios/maestro` (03): já passou 3/3.
3. `app-android/e2e` (03): 10/10 juntando rodadas (06 passou com a espera nova; 07 passou com o Air ocioso; a falha
   anterior era ANR do Android com o Gradle de outra thread rodando).
4. `app-ios/e2e` (03): 8/8 em 2026-12-20 08:03.
Tudo o mais passou: iPhone core 114, treinos 239/239 (dois testes instáveis sob carga: `RfSauTreino014ScreenTests`
C02 corrigido com espera; `RfSauTreino003ScreenTests` C04 `dependentFromLibrary` falha às vezes em paralelo e passa em
série; uma tentativa de espera no helper fez o teste travar e foi desfeita), goals 104, capturas 91, web treinos 274,
goals 115, ui-web 91, teclado (00) 16/16, serviço 100 + command-side. Revalidações do 002, 003, 004, 005, 007 e 013
registradas depois do merge da main.

**Próximos passos do 384:**
1. Pedir ao coordenador uma vez dos aparelhos (~50 min, um de cada vez, sem Gradle nem xcodebuild): rerodar
   `testes 03-saude-e-exercicios --executar --componentes app-ios/maestro,app-ios/e2e` (app Mock instalado para o
   Maestro, app Dev para o E2E) e `app-android/maestro,app-android/e2e` (APK dev instalado).
   - Antes: trazer a main (`/merge-seguro`), porque mexe em capturas; depois de trazer, rodar as suítes.
   - Chave do E2E: `MFP_E2E_TEST_KEY` vem do `.env` da worktree (comando em `07-devops/ambientes/README.md`);
     para Maestro direto, `MAESTRO_MFP_E2E_TEST_KEY`. Nunca imprimir nem commitar.
   - Android: `adb shell am force-stop com.myfamilypal.app.mock` e `pm set-app-links-user-selection --user 0
     --package com.myfamilypal.app.dev true dev.my-family-pal.com` antes do E2E.
2. Rodar o gate até PASSOU e escrever o corpo do PR 384: portão, DIV-340/341, conversão de unidades, menu sem
   "Pular exercício"/"Concluir treino agora" (DEC-528, 560, 653), adiamentos DEC-653/654/655/656, exceção DEC-657,
   DEC-651/652 levantadas, correção das colunas das DEC-651/652, tamanho acima de 1.500 linhas justificado pela
   DEC-652, aviso de "base trazida 2 vezes" (DEC-730). Tirar de rascunho e pedir revisão (thread nova por PR, DEC-600).
3. Dívida E2E (DEC-673): o caso RF-SAU-EXECUCAO-013 C02 (registrar em libras) ainda não tem jornada em nenhuma
   plataforma.

**Armadilhas medidas:** `importar-capturas` do iPhone usa `--origem swift-snapshot-testing` (com `swift` cria
cópias sem `-nativo` e sobrescreve a captura do Maestro de mesmo nome; foi o que aconteceu e foi limpo em
b5a6d3ef4). Qualquer commit depois de uma rodada deixa a suíte "velha" se mexer na pasta dela. JUnit: ler com
ElementTree, nunca regex. Maestro em pastas com colchetes: `os.walk`. Teclado (00): servidor do web-app com
`MFP_WEB_PORT_OFFSET=1600` e `MFP_WEB_BASE=http://localhost:4600/app/`. Nunca `./gradlew --stop` sem conferir
daemons de outras threads.

## 4. Depois do 384 (fila desta thread)

1. **PR do resumo no iPhone** (DEC-655): RF-SAU-EXECUCAO-007 C06 (corrigir série no resumo, EXE-04) e as capturas do
   último exercício, do resumo com séries por fazer e da correção no resumo. Abrir da main depois do 384.
2. **PR do som do fim do descanso** (branch `claude/modulo-03-som-descanso`): RF-SAU-EXECUCAO-014 nas 3 plataformas e
   serviço; r29, r30 e r31 aprovadas e registradas. Levanta DEC-653 (RF-SAU-EXECUCAO-004 C07, C11, C12 no iPhone,
   som no silencioso, PLT-03) e DEC-656 (linha "Som do fim do descanso" no menu do exercício do iPhone; recapturar o
   menu e conferir ≥ 95%). Conflito provável no README das histórias da execução com o RF-SAU-EXECUCAO-015 da thread da
   tela de treinos: manter os dois RFs em ordem. Falta: trazer a main, suítes do 01 e 03 (capturas
   `preferencias-som-descanso`), gate, PR, E2E do C03 depois do deploy.
3. **DIV-217** (branch `claude/modulo-03-div217-serie-padrao`): trazer a main e abrir PR.
4. DEC-654: capturas de histórico de outro membro e primeira vez de um exercício no iPhone (EXERCICIO-005/006).

## 5. Cada item reportado do 03 que esta thread cobre

| Item | Web | Android | iPhone | Falta |
|---|---|---|---|---|
| EXE-03, DAD-04 (série editada não gravava) | main (251/255) | main | main | nada |
| EXE-16, TRE-03 (superset na execução) | main (264) | main (282) | 384 | merge do 384 |
| DAD-03 (tela preta ao iniciar/concluir) | main | main | main | nada |
| PLT-04 (vibração no fim do descanso) | n/a | main (282) | via notificação | nada no escopo |
| PLT-05 (notificações depois do treino) | n/a | main | main | nada |
| PLT-06 (app fechou ao voltar) | — | sem causa confirmada | — | depende do Crashlytics de 15/12 |
| EXE-01 (abrir sem iniciar, "Iniciar treino") | main | main | 384 | merge do 384 |
| EXE-02 (pausar treino e descanso) | main | main | 384 | merge do 384 |
| EXE-04 (corrigir no resumo) | main | main | PR do resumo (DEC-655) | PR do resumo |
| EXE-06/07 (registrar ao fechar teclado; foco) | main | main | 384 | merge do 384 |
| EXE-08 (excluir série com desfazer) | main | main | 384 | merge do 384 |
| EXE-09 (carga da série anterior) | main | main | 384 | merge do 384 |
| EXE-10 (carga com 2 casas) | main (263/264) | main | 384 | merge do 384 |
| EXE-11 (subir/manter/baixar carga) | main | main | 384 | merge do 384 |
| EXE-12 (pular com um toque) | main | main | 384 | merge do 384 |
| EXE-13 (concluir embaixo) | main | main | 384 | merge do 384 |
| EXE-14 (deslizar entre exercícios) | main | main | 384 | merge do 384 |
| EXE-15 (sugerir mudar o descanso) | main | main | 384 | merge do 384 |
| EXE-17 (registro não concluído) | main | main | 384 | merge do 384 |
| EXE-18 (treino salvo fora da navegação) | main | main | 384 | merge do 384 |
| EXE-19 (título abre o detalhe) | main | main | 384 | merge do 384 |
| PLT-03 (som no silencioso) + som de 4 s | branch som-descanso | branch som-descanso | som-descanso (DEC-653) | PR do som |
| CFG-01 libras na execução (RF-SAU-EXECUCAO-013) | main (375) | main (375) | 384 | merge do 384; E2E do C02 |
| EXR-03/04 (catálogo do CSV, "por lado") | main (356) | main | main | nada |

No iPhone, EXE-01, EXE-09, EXE-13 e EXE-18 estão na etapa B segundo o RF, mas não têm commit com o nome deles no 384:
conferir no diff e nos testes do 384 (casos de RF-SAU-EXECUCAO-001, -003, -008) antes de dar o item por fechado.

Os itens de plataforma do módulo 00 (EXE-05 teclado, PLT-01/02 folhas, PLT-07 tema escuro, DAD-01 esqueleto) são da
thread do 00; os da tela de treinos (TRE-*, EXR-01/02) são da thread "Melhorar a tela de treinos".
