# Thread "Melhorar base e design system": itens do módulo 00 da primeira rodada de feedbacks

Estado congelado em 2026-12-20, 17:00 UTC, a pedido do Guilherme (cota semanal perto de 95%).
Worktree de trabalho no Mac: `hopeful-pasteur-c084f3`. Ela não tem nenhuma mudança local nem commit fora do GitHub.
A thread não tem nenhum PR aberto. Todos os PRs dela estão na `main`.

Fonte dos itens: `08-governanca/backlog/revisoes/2026-12-16-primeira-rodada-de-feedbacks/gerar.py` (módulo 00: EXE-05, PLT-01, PLT-02, PLT-07, DAD-01, DAD-02, DAD-05, MAR-01, MAR-02, CAR-01), mais os pedidos que vieram depois na thread (ordem da navegação, ADR-0078, capturas do Android).

## 1. Situação por item reportado

| Item | Pedido | Situação | Onde |
|---|---|---|---|
| EXE-05 | Teclado cobre o campo da série | **Feito nas três plataformas.** RNF de teclado e rodapé (RF-APP-TELA-001), ActionDock e folhas seguem o teclado | r13 a r15 do 00 aprovadas; PRs 256 (web), 265 e 285 (Android), 266 (iPhone), 376 (jornada web `02-teclado-e-folhas`, TELA-001 C02 e TELA-002 C01) |
| PLT-01 | Bottom sheet não fecha ao arrastar | **Feito.** Android com o componente do Google sem as mudanças que pioravam o arrastar; iPhone com folha UIKit (`MfpSystemSheetLink`), porque `presentationDetents` só entrega a primeira altura | PRs 265, 285 (Android), 266 (iPhone), DEC-570..579 |
| PLT-02 | Bottom sheet e botão principal seguem o teclado | **Feito** (mesmo tratamento do EXE-05, RF-APP-TELA-002) | PRs 256, 265, 266, 376 |
| PLT-07 | Tema escuro escuro demais | **Feito.** Paleta revisada, capturas escuras refeitas | PR 257 (tokens), capturas escuras com os PRs 265 e 266 |
| DAD-01 | Esqueleto no carregamento | **Parte do 00 encerrada** (RN-APP-DADOS-007 com formato por tela). **Falta em cada módulo:** cada thread de módulo aplica o esqueleto nas próprias telas; não é mais trabalho do 00 | decisão registrada em 2026-12-19 (ver `modulo-00-primeira-rodada` na memória do Claude) |
| DAD-02 | Atualizar a tela de origem ao voltar | **Feito na família** com o ADR-0078 (versão do agregado, DEC-801, PQ-343 fechada em 2026-12-19). Saúde e alimentação ficaram com a thread do ADR-0078 na saúde (DEC-900..902, PRs 389 a 392, 396, 397). **Falta:** a jornada E2E da família contra dev que prova o ADR-0078 nos três apps (DEC-673) | PRs 377 (docs), 378 (serviço), 379 (web), 380 (Android), 382 (iPhone), todos mergeados em 2026-12-20 |
| DAD-05 | Copiar dados da família de prod para dev | **Só backlog**, com as cinco perguntas respondidas (PR 247). As regras hoje proíbem a cópia; precisa de ADR próprio quando for priorizado | backlog |
| MAR-01 | Logo sem o "F" | **Feito.** Logo, ícone do iPhone na tela inicial, capturas do 01 no iPhone; apple-touch-icon e ícones do manifest no web | PRs 259 e 365 |
| MAR-02 | Logo para tema claro e escuro | **Feito.** Android com ícone de launcher escuro (commit f4f21d965); iPhone com `AppIcon-Dark` e `AppIcon-Tinted` | `main` |
| CAR-01 | Carga aplicada no deploy (ADR-0074) | **Não feito por esta thread.** O ADR-0074 está na main e em uso; falta conferir em prod (só leitura) e registrar a validação | próximo passo 3 |

## 2. Pedidos que vieram depois na thread

| Pedido | Situação | Onde |
|---|---|---|
| Ordem da navegação que volta ao recarregar (projeção do GetMyPreferences atrasada) | **Feito.** Web guarda a mudança aceita em `mfp.preferences.sent.<membro>` até a leitura mostrar; Android e iPhone com a entrada `sent.<membro>` do `PendingPreferencesStorage` | PRs 366 (web) e 371 (apps) |
| Revalidar o Android de DADOS-005, NAV-002/005/007 depois de Preferências (DEC-761) | **Feito** | PR 351 |
| As 3 capturas do Android do 00 que nunca existiram (`nav-secoes-alimentacao`, `nav-secoes-gaveta`, `nav-tela-interna-larga`) | **Feito.** O Guilherme escolheu escrever os testes que o portão cobrava (opção B, 2026-12-20 13:05 UTC) em vez de exceção. Entraram 7 testes mockados do Android da navegação (`NavigationSectionsMockedTest`), a captura da entrada por convite (`NavigationEntryScreenshotTest`, DIV-346), a gaveta com `bg-subtle` na seção atual e o `MemberChip` de Treinos `selectable`. Android 1.267 testes, jornada E2E do Android 1/1, 118/118 capturas acima de 95%, portão passou | PR 393, mergeado em 2026-12-20 16:00 UTC |
| Pergunta "o ADR-0078 precisa ir para os outros serviços?" | **Respondida** em 2026-12-20 00:25 UTC: o ADR cobre a família; saúde e alimentação seguem o mesmo padrão com decisão própria; lista de espera e api-agente ficam fora. A thread do ADR-0078 na saúde assumiu | DEC-900..902 |

## 3. Em andamento

Nada. A thread parou sem trabalho pela metade.

## 4. Próximos passos para fechar a rodada de feedbacks do 00

1. **Jornada E2E da família com o ADR-0078 contra dev** (DEC-673: a feature só conta como implementada com o E2E de quem implementou). Web, Android e iPhone: mudar algo na família (adicionar membro, editar nome) e conferir que a tela de origem já volta com o dado novo, sem esperar a projeção. Rodar contra o publicado em dev (PR 290: comparar com o SHA do deploy-dev). Android e iPhone pedem a vez do emulador e do simulador.
2. **DAD-01 por módulo:** cada thread de módulo (01, 02, 03, 07) aplica o esqueleto (RN-APP-DADOS-007) nas telas dela. Hoje só Família, Objetivos e Treinos têm nas três plataformas.
3. **CAR-01:** conferir em prod (só leitura) que a carga do ADR-0074 foi aplicada no último deploy e registrar a validação em `06-qualidade/validacoes`.
4. **Próxima rodada do 00:** no "uso via assistente" da navegação, trocar "sem contrato CQRS" pelas ferramentas `update_my_preferences` e `get_my_preferences` (ADR-0082 §4, que substitui o §5 do ADR-0070).
5. **DIV-156** no módulo 06 (pendência herdada, sem trabalho iniciado).
6. **Dado do app Mock da saúde:** Treinos (`FakeHealthStore`, ids `m-marina1`) e Objetivos/Medidas (`FakeHealthGateway`, ids `marina`) têm famílias semente diferentes, então o membro escolhido em Treinos não acompanha as outras seções no mock (em dev funciona). Alinhar os ids das duas famílias semente quando a thread da saúde mexer nos fakes.

## 5. Numeração usada

- DEC: 570..579, 630..639 e 800..809 (o 00 usou 800 e 801; próxima livre na faixa: 802).
- DIV: 346 (próxima: 347).
- PQ: 365 a 370 e 374 a 376 respondidas; próxima livre 377.

## 6. Como retomar

- Ambiente: `06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes 00-compartilhado --executar --componentes <suíte>` e `gate --base origin/main`. As capturas do Android são Roborazzi na JVM (sem emulador); a suíte `app-ios/snapshots` usa o simulador.
- Armadilhas: KSP com "Number of loaded files in snapshots differs" se resolve apagando `build/kspCaches` (com `find ... -name kspCaches -prune -exec rm -rf {} +`, porque o glob do zsh sem resultado aborta o comando); a suíte `web-app/teclado` precisa do servidor de dev (`MFP_WEB_PORT_OFFSET=1100`, `MFP_WEB_BASE=http://localhost:4100/app/`); depois de trazer a main, os arquivos gerados da auditoria ficam com a versão da main e são refeitos pelo `gate`.
