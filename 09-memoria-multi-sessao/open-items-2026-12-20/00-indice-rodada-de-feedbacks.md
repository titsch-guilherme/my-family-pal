---
status: ativo
atualizado: 2026-12-20
---

# Rodada de feedbacks: índice dos 69 itens (congelado em 2026-12-20)

> **Retomado em 2026-12-23:** a situação nova, as branches e a distribuição das threads estão em [`retomada-2026-12-23.md`](retomada-2026-12-23.md). O `gerar.py` reescreve este arquivo: ao regerar, copie esta linha de volta.

Um item por linha, com a situação, onde está, a thread dona e o próximo passo para fechar a rodada. Gerado por `08-governanca/backlog/revisoes/2026-12-20-progresso-da-primeira-rodada/gerar.py`, que também gera o relatório `index.html` da mesma pasta. Para atualizar, edite `SECOES` no `gerar.py` e rode `python3 -I gerar.py`.

Fonte dos itens: `08-governanca/backlog/revisoes/2026-12-16-primeira-rodada-de-feedbacks/`. Regra: um item só conta como implementado quando a própria thread entrega a jornada E2E (DEC-673).

Situações: `main` = Na main (21); `parte` = Parte na main (26); `doc` = Só requisitos aprovados (17); `causa` = Sem causa confirmada (1); `nao` = Não começou (1); `back` = Só backlog (3).

A coluna "Arquivos de thread" lista os arquivos desta pasta que citam o código do item.

## Treino: defeitos (Módulo 03, etapa A)

Cinco dos sete defeitos estão corrigidos nas três plataformas (PRs 251 e 255). O superset durante o treino falta só no iPhone.

| Item | Título | Situação | Onde está | Thread dona | Próximo passo | Arquivos de thread |
|---|---|---|---|---|---|---|
| EXE-03 | Editar série já registrada não grava o novo valor | `main` | Corrigido nas três plataformas (PRs 251 e 255). | Terminar a execução de treino | Nenhum. | `terminar-a-execucao-de-treino.md` |
| EXE-16 | Superset não aparece na execução depois de mudado | `parte` | Exibição corrigida nas três plataformas (PR 251). Mudar o superset na sessão: web (PR 264), Android (PR 282), serviço (PR 284). O PR 384 do iPhone já manda todas as séries ao concluir (DIV-165). | Terminar a execução de treino | No PR 384: mudar o superset durante a sessão no iPhone. | `terminar-a-execucao-de-treino.md` |
| DAD-03 | Tela preta ao iniciar e ao concluir o treino | `main` | Corrigido nas três plataformas (PRs 251 e 255). | Terminar a execução de treino | Nenhum. | `terminar-a-execucao-de-treino.md` |
| DAD-04 | Valor gravado demora a aparecer | `main` | Corrigido nas três plataformas (PRs 251 e 255). | Terminar a execução de treino | Nenhum. | `terminar-a-execucao-de-treino.md` |
| PLT-04 | Vibração do fim do descanso parou | `main` | Corrigido nos apps (PRs 251 e 255); no Android também vibra no silencioso (PR 282). | Terminar a execução de treino | Nenhum. | `terminar-a-execucao-de-treino.md` |
| PLT-05 | Notificações continuam depois do treino | `main` | Corrigido nos apps (PRs 251 e 255). | Terminar a execução de treino | Nenhum. | `terminar-a-execucao-de-treino.md` |
| PLT-06 | App fechou ao voltar para a execução | `causa` | Sem falha no Crashlytics no horário de 15/12; hipótese: o sistema fechou o app em segundo plano. Retomar sem rede foi corrigido. | Terminar a execução de treino | Reabrir só se acontecer de novo; olhar o Crashlytics no horário. | `terminar-a-execucao-de-treino.md` |

## Treino: execução (Módulo 03, etapa B)

Web e Android estão na main e em prod nos 17 itens. Falta o iPhone, cuja etapa B está no PR 384 (rascunho): já tem série digitada, registro ao fechar o teclado, sugestão de carga, pausa e ações do descanso. Faltam pular e deslizar, superset, detalhe do exercício, som, capturas e E2E.

| Item | Título | Situação | Onde está | Thread dona | Próximo passo | Arquivos de thread |
|---|---|---|---|---|---|---|
| EXE-01 | Tocar num exercício abre a execução; botão “Iniciar treino” | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios). | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-02 | Pausar o relógio do treino e o do descanso | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios), que já pausa treino e descanso. | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-04 | Corrigir valores no resumo antes de salvar | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios). | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-06 | Registrar a série ao fechar o teclado | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios), que já registra ao fechar o teclado. | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-07 | “Adicionar série” e o foco do campo | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios). | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-08 | Excluir série ao lado de “Adicionar série” | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios). | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-09 | Sugerir a carga da série anterior | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios), que já sugere a carga com “Usar”. | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-10 | Carga arredondada | `parte` | Serviço com duas casas (PR 263). Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios). | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-11 | Indicar quando aumentar, manter ou baixar a carga | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios), que já indica aumentar, manter ou diminuir. | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-12 | Pular exercício com um toque | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios); pular ainda falta nele. | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-13 | Concluir embaixo, com a confirmação como último passo | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios). | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-14 | Deslizar entre exercícios | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios); deslizar ainda falta nele. | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-15 | Sugerir mudar o descanso ao usar ±15 s | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios), que já tem “Usar {tempo} sempre”. | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-17 | Estado “com registro, não concluído” | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios). | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-18 | Tirar o treino concluído da navegação | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios). No web, o PR 296 avisa antes de sair com mudança salvando. | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| EXE-19 | Tocar no título abre o detalhe do exercício | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios); o detalhe ainda falta nele. | Terminar a execução de treino | Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge. | `terminar-a-execucao-de-treino.md` |
| PLT-03 | Som do fim do descanso no modo silencioso | `parte` | Web e Android na main e em prod (PRs 264, 282 e 293). O som é o RF-SAU-EXECUCAO-014 (r30 aprovada), com código nas três plataformas na branch claude/modulo-03-som-descanso, sem PR. No iPhone em silencioso e em segundo plano, o sistema só permite vibrar. | Terminar a execução de treino | Depois do PR 384: trazer a main para a branch do som (conflito previsto com o RF-SAU-EXECUCAO-015 no README da execução), capturas, portão e PR. | `terminar-a-execucao-de-treino.md` |

## Treinos, planos e exercícios (Módulo 03, etapa C)

A r31 (PR 381) aprovou os requisitos e protótipos da tela de treinos, e o serviço dos planos de treino entrou (PR 386). O arrastar está nas três plataformas desde o PR 383 do iPhone. O catálogo tem 1.414 exercícios com “por lado” (PR 356).

| Item | Título | Situação | Onde está | Thread dona | Próximo passo | Arquivos de thread |
|---|---|---|---|---|---|---|
| TRE-01 | Reordenar exercícios arrastando | `main` | Nas três plataformas: web (PRs 264 e 287), Android (PR 282) e iPhone (PR 383, com DIV-217 e DIV-219). | Ajustar a tela de treinos | Nenhum. | `ajustar-a-tela-de-treinos.md` |
| TRE-02 | Registro rápido do treino | `doc` | Requisitos e protótipos aprovados na r31, na main (PR 381). Código não começou. Registrar como feito é o RF-SAU-TREINO-007. | Ajustar a tela de treinos | Implementar a r31 por capacidade no web, Android e iPhone (PRs de até ~1.500 linhas), com E2E. | `ajustar-a-tela-de-treinos.md` |
| TRE-03 | Indicador de superset no detalhe | `nao` | Fora da r31. Falta validar, agora que o superset está corrigido no web e no Android. | Ajustar a tela de treinos | Validar nas três plataformas; abrir DIV se o indicador não aparecer. | `ajustar-a-tela-de-treinos.md`, `terminar-a-execucao-de-treino.md` |
| TRE-04 | Cartão “Continuar” flutuante | `doc` | Requisitos e protótipos aprovados na r31, na main (PR 381). Código não começou. Componente SessionBar (RF-SAU-EXECUCAO-015). | Ajustar a tela de treinos | Implementar a r31 por capacidade no web, Android e iPhone (PRs de até ~1.500 linhas), com E2E. | `ajustar-a-tela-de-treinos.md` |
| TRE-05 | Tela de planos e catálogo da família | `parte` | r31 na main (PR 381); serviço dos planos da família na main (PR 386: listar, arquivar, escolher, excluir). Faltam as telas. | Ajustar a tela de treinos | Telas de planos (RF-SAU-TREINO-018) no web, Android e iPhone, com E2E. Antes, devolver a troca de modelo ao protótipo (REV-011). | `ajustar-a-tela-de-treinos.md` |
| TRE-06 | Treino entra no plano por padrão | `doc` | Requisitos e protótipos aprovados na r31, na main (PR 381). Código não começou. RF-SAU-TREINO-003. | Ajustar a tela de treinos | Implementar a r31 por capacidade no web, Android e iPhone (PRs de até ~1.500 linhas), com E2E. | `ajustar-a-tela-de-treinos.md` |
| TRE-07 | Dar nome antes de criar | `doc` | Requisitos e protótipos aprovados na r31, na main (PR 381). Código não começou. RF-SAU-TREINO-003. | Ajustar a tela de treinos | Implementar a r31 por capacidade no web, Android e iPhone (PRs de até ~1.500 linhas), com E2E. | `ajustar-a-tela-de-treinos.md` |
| TRE-08 | Texto que explica a opção no Criar plano | `doc` | Requisitos e protótipos aprovados na r31, na main (PR 381). Código não começou. RF-SAU-TREINO-010. | Ajustar a tela de treinos | Implementar a r31 por capacidade no web, Android e iPhone (PRs de até ~1.500 linhas), com E2E. | `ajustar-a-tela-de-treinos.md` |
| TRE-09 | “Por estrutura” como padrão | `doc` | Requisitos e protótipos aprovados na r31, na main (PR 381). Código não começou. RF-SAU-TREINO-010. | Ajustar a tela de treinos | Implementar a r31 por capacidade no web, Android e iPhone (PRs de até ~1.500 linhas), com E2E. | `ajustar-a-tela-de-treinos.md` |
| TRE-10 | Excluir treino de um plano | `parte` | r31 na main; “Tirar do plano” no serviço (PR 386, RF-SAU-TREINO-017). Faltam as telas. | Ajustar a tela de treinos | Telas de “Tirar do plano” e “Excluir treino” no web, Android e iPhone, com E2E. | `ajustar-a-tela-de-treinos.md` |
| TRE-11 | Arquivar e excluir plano | `parte` | r31 na main; arquivar e excluir plano no serviço (PR 386). Faltam as telas. | Ajustar a tela de treinos | Telas de arquivar e excluir plano no web, Android e iPhone, com E2E. | `ajustar-a-tela-de-treinos.md` |
| TRE-12 | “Plano” vira “Plano de treino” | `doc` | Requisitos e protótipos aprovados na r31, na main (PR 381). Código não começou. O texto muda nos protótipos; o catálogo muda com o código. | Ajustar a tela de treinos | Trocar os textos do catálogo junto com o primeiro PR de telas da r31. | `ajustar-a-tela-de-treinos.md` |
| TRE-13 | Padrões de séries, repetições e descanso | `doc` | Requisitos e protótipos aprovados na r31, na main (PR 381). Código não começou. Padrões de série do membro (RF-SAU-TREINO-019). | Ajustar a tela de treinos | Implementar a r31 por capacidade no web, Android e iPhone (PRs de até ~1.500 linhas), com E2E. | `ajustar-a-tela-de-treinos.md` |
| TRE-14 | Link de vídeo do YouTube | `doc` | Requisitos e protótipos aprovados na r31, na main (PR 381). Código não começou. Vídeo do exercício da família (RF-SAU-EXERCICIO-007). | Ajustar a tela de treinos | Implementar a r31 por capacidade no web, Android e iPhone (PRs de até ~1.500 linhas), com E2E. | `ajustar-a-tela-de-treinos.md` |
| EXR-01 | Filtro recolhido com chips | `doc` | Requisitos e protótipos aprovados na r31, na main (PR 381). Código não começou. Chip removível, RF-SAU-EXERCICIO-001 C07 (adiado no web e no iPhone até o PR da biblioteca, DEC-812). | Ajustar a tela de treinos | PR da biblioteca da r31 nas três plataformas; ao entrar, tirar o adiamento da DEC-812. | `ajustar-a-tela-de-treinos.md`, `terminar-a-execucao-de-treino.md` |
| EXR-02 | Atalho para criar exercício da família | `doc` | Requisitos e protótipos aprovados na r31, na main (PR 381). Código não começou. RF-SAU-EXERCICIO-003 C04. | Ajustar a tela de treinos | PR da biblioteca da r31 nas três plataformas. | `ajustar-a-tela-de-treinos.md` |
| EXR-03 | Rótulo “por lado” | `main` | Nas três plataformas (PR 356). | Terminar a execução de treino | Nenhum. | `terminar-a-execucao-de-treino.md` |
| EXR-04 | Conciliar o catálogo com o CSV | `main` | Exercícios do CSV no catálogo, 1.414 no total (r27, DEC-646, PR 356). | Terminar a execução de treino | Nenhum. | `relatar-as-correcoes-da-rodada-de-feedbacks.md` |
| CAR-03 | Catálogo de exercícios | `main` | 842 revisados e busca por relevância (PRs 243 a 246); 1.414 com o CSV (PR 356). | Terminar a execução de treino | Nenhum. | `relatar-as-correcoes-da-rodada-de-feedbacks.md` |

## Base e design system (Módulo 00)

Teclado e folhas fechados nas três plataformas, com jornada web (PR 376). Ordem da navegação corrigida no web e nos apps (PRs 366 e 371); capturas do Android da navegação no PR 393. A evolução do DAD-02 (ADR-0078) está na família e em parte da saúde.

| Item | Título | Situação | Onde está | Thread dona | Próximo passo | Arquivos de thread |
|---|---|---|---|---|---|---|
| EXE-05 | Teclado cobre o campo da série | `main` | Nas três plataformas (PRs 256, 265, 285 e 266); jornada web no PR 376. | Melhorar base e design system | Nenhum. | `melhorar-base-e-design-system.md`, `terminar-a-execucao-de-treino.md` |
| PLT-01 | Bottom sheet não fecha ao arrastar | `main` | Nas três plataformas (PRs 256, 265, 285 e 266). | Melhorar base e design system | Nenhum. | `melhorar-base-e-design-system.md`, `terminar-a-execucao-de-treino.md` |
| PLT-02 | Bottom sheet e botão principal seguem o teclado | `main` | Nas três plataformas (PRs 256, 265, 285 e 266). | Melhorar base e design system | Nenhum. | `melhorar-base-e-design-system.md` |
| PLT-07 | Tema escuro escuro demais | `main` | Paleta mais clara nos três apps (PR 257), em prod. | Melhorar base e design system | Nenhum. | `melhorar-base-e-design-system.md`, `terminar-a-execucao-de-treino.md` |
| DAD-01 | Esqueleto no carregamento | `parte` | Base pronta: esqueleto para Família, Objetivos, Treinos e execução, e os formatos das outras telas no web (PR 256). | Melhorar base e design system | Cada módulo aplica o esqueleto nas suas telas ao mexer nelas (02, 07 e as telas novas da r31). | `melhorar-base-e-design-system.md`, `terminar-a-execucao-de-treino.md` |
| DAD-02 | Atualizar a tela de origem ao voltar | `main` | Entregue nas três plataformas (PRs 228, 230, 231 e 233). Evolução ADR-0078: família (PRs 377 a 382, 396), saúde no serviço (PRs 389, 390), web (PRs 391, 392) e Android (PR 397). | Estender o ADR-0078 à saúde e alimentação | ADR-0078 da saúde no iPhone; depois a alimentação (serviço, web, Android, iPhone), pela DEC-901. | `melhorar-base-e-design-system.md` |
| DAD-05 | Copiar os dados da família de prod para dev | `back` | No backlog, com as perguntas respondidas (PR 247). | Nenhuma (backlog) | ADR quando for priorizado. | `melhorar-base-e-design-system.md` |
| MAR-01 | Logo sem o “F” | `main` | Logo novo em todos os apps (PR 259) e ícones do site (PR 365). | Melhorar base e design system | Nenhum. | `melhorar-base-e-design-system.md` |
| MAR-02 | Logo para tema claro e escuro | `main` | Logo nos dois temas (PR 259). | Melhorar base e design system | Nenhum. | `melhorar-base-e-design-system.md` |
| CAR-01 | Carga aplicada no deploy | `main` | Em uso em dev (PRs 225, 229 e 234). | Melhorar base e design system | Registrar a validação em prod no próximo deploy de prod (só com o sim do Guilherme). | `melhorar-base-e-design-system.md` |

## Configurações do membro (Módulo 01)

Preferências, idioma e zona de perigo estão nas três plataformas. A conversão de unidades está no treino (PR 375) e na alimentação do web (PRs 395 e 398).

| Item | Título | Situação | Onde está | Thread dona | Próximo passo | Arquivos de thread |
|---|---|---|---|---|---|---|
| CFG-01 | Libras e conversão | `parte` | Escolha da unidade nas três plataformas (PRs 334, 354, 355). Conversão no treino (PR 375): web e Android completos; no iPhone, Objetivos, Medidas e Avaliação. Alimentação no web (PRs 395 e 398). | Atender os feedbacks da alimentação | Carga do treino em lb no iPhone com o PR 384 (DEC-652, dono: Terminar a execução de treino). Unidades da alimentação no Android e no iPhone, e meta sugerida nos apps (DEC-748). Jornada E2E das Preferências. | `relatar-as-correcoes-da-rodada-de-feedbacks.md`, `terminar-a-execucao-de-treino.md` |
| CFG-02 | Idioma escolhido pelo membro | `main` | Nas três plataformas (PRs 334, 354 e 355). | Atender os feedbacks da alimentação | Nenhum. | `relatar-as-correcoes-da-rodada-de-feedbacks.md` |
| CFG-03 | Zona de perigo no perfil | `main` | Nas três plataformas (PRs 334, 354 e 355). | Atender os feedbacks da alimentação | Nenhum. | `relatar-as-correcoes-da-rodada-de-feedbacks.md` |

## Alimentação (Módulo 02)

Guia do cardápio e Diário primeiro estão nas três plataformas (PRs 372, 373 e 394). “Comi o planejado” e a troca de item estão no web (PR 388). Requisitos da r18 e r19 na main.

| Item | Título | Situação | Onde está | Thread dona | Próximo passo | Arquivos de thread |
|---|---|---|---|---|---|---|
| ALI-01 | Guia de primeiro uso do cardápio | `main` | Serviço e web (PR 372), Android e iPhone (PR 394). | Atender os feedbacks da alimentação | Jornada E2E do guia. | `atender-os-feedbacks-da-alimentacao.md` |
| ALI-02 | Deslizar no Cardápio e no Diário | `doc` | Requisitos da r18 na main (PR 369). Código não começou. | Atender os feedbacks da alimentação | Web, depois Android e iPhone. | `atender-os-feedbacks-da-alimentacao.md` |
| ALI-03 | Diário como primeira aba | `main` | Web (PR 373, jornada no PR 387), Android e iPhone (PR 394). | Atender os feedbacks da alimentação | Nenhum. | `atender-os-feedbacks-da-alimentacao.md` |
| ALI-04 | Avisos dispensáveis e empilhados | `doc` | Requisitos da r19 na main (PR 374, componente BannerStack). Código não começou. | Atender os feedbacks da alimentação | BannerStack e avisos no serviço e web, depois Android e iPhone. | `atender-os-feedbacks-da-alimentacao.md` |
| ALI-06 | Cardápio considera alimentos fora das refeições | `doc` | Requisitos da r19 na main (PR 374). Código não começou. | Atender os feedbacks da alimentação | Alimentos do dia a dia na Meta nutricional e desconto no cardápio: serviço, web, Android, iPhone. | `atender-os-feedbacks-da-alimentacao.md` |
| ALI-07 | Substituições na refeição | `parte` | Web (PR 388): “Trocar” sugere a quantidade que mantém as calorias. | Atender os feedbacks da alimentação | Android e iPhone. | `atender-os-feedbacks-da-alimentacao.md` |
| ALI-08 | Registrar a refeição alimento por alimento | `parte` | Web (PR 388): “Comi o planejado” abre a folha e grava um registro por item. | Atender os feedbacks da alimentação | Android e iPhone; jornada E2E. | `atender-os-feedbacks-da-alimentacao.md` |
| CAR-02 | Catálogo base de alimentos | `parte` | 8.157 alimentos da USDA e busca (PRs 229 e 241), alimentação em prod no web (PR 328). Nomes em pt-BR no PR 315 (rascunho, DEC-347 aprovada); visual do Android em claude/visual-02-android-u09xzi. | Atender os feedbacks da alimentação | Terminar o visual do Android (Alimentos em 76%, leitor de código na lista), portão e merge do PR 315. Depois, produtos de marca (Open Food Facts, GTIN). | `atender-os-feedbacks-da-alimentacao.md` |
| CAR-04 | Catálogo base de receitas | `doc` | Requisitos da r19 na main (PR 374): “Do app” e “Adicionar à família”, carga a partir da planilha (DEC-521). | Atender os feedbacks da alimentação | Carga das receitas do app e telas nas três plataformas. | `atender-os-feedbacks-da-alimentacao.md` |

## Início (Módulo 07)

A r10 do 07 foi aprovada em 20/12 (painel de widgets e guia por módulo, 27/27 RFs prontos), na branch claude/project-thread-0jnzqe, ainda sem PR.

| Item | Título | Situação | Onde está | Thread dona | Próximo passo | Arquivos de thread |
|---|---|---|---|---|---|---|
| INI-01 | Guia por módulo no Início | `doc` | RF-INI-PASSOS-004 aprovado na r10, na branch claude/project-thread-0jnzqe, sem PR. Reaproveita o SetupGuide do PR 394. | Redesenhar o Início em widgets | PR dos documentos da r10; depois serviço e web, Android e iPhone. Guias das outras features ficam com os módulos donos. | `redesenhar-inicio-widgets.md` |
| INI-02 | Novo layout do Início | `doc` | Painel em widgets (RF-INI-PAINEL-001 a 012, componente Widget, tela InicioPainel) aprovado na r10, na branch claude/project-thread-0jnzqe, sem PR. | Redesenhar o Início em widgets | PR dos documentos da r10; depois o código do painel nas três plataformas. | `redesenhar-inicio-widgets.md` |

## Só backlog (Sem implementação prevista agora)

Registrados para depois, como combinado.

| Item | Título | Situação | Onde está | Thread dona | Próximo passo | Arquivos de thread |
|---|---|---|---|---|---|---|
| ALI-05 | Alimento pela foto do rótulo | `back` | No backlog. Espera o assistente existir. | Nenhuma (backlog) | Retomar quando o assistente existir. | `atender-os-feedbacks-da-alimentacao.md` |
| MEN-01 | Saúde mental como nova capacidade | `back` | No backlog. Precisa reabrir a SAU-P-13 e responder a PQ-088. | Nenhuma (backlog) | Decisão do Guilherme. | `atender-os-feedbacks-da-alimentacao.md` |

## Item novo fora da rodada (observabilidade)

Pedido do Guilherme em 2026-12-20 (rodada própria O1 a O16, decisão O13 mudada). Não está no `gerar.py`, que só aceita os 69 itens congelados e reescreve este arquivo: ao regerar o índice, copie esta seção de volta à mão.

| Item | Título | Situação | Onde está | Thread dona | Próximo passo | Arquivos de thread |
|---|---|---|---|---|---|---|
| OBS-01 | Crashlytics nos apps | `nao` | Decisão O13 mudada na rodada própria da observabilidade (2026-12-20). Projetos Firebase de dev e prod já existem. Código não começou. | Nenhuma ainda | Setup do Crashlytics no Android e no iOS, usando os projetos Firebase de dev e prod, atrás do `SanitizingTelemetry` (O12) e com o UUID de instalação (O14). | `configurar-o-crashlytics-nos-apps.md` |

## Item novo fora da rodada (alimentação, Módulo 02)

Pedido do Guilherme em 2026-12-22, depois do congelamento; não conta nos 69. Não está no `gerar.py`, que só aceita os 69 itens congelados e reescreve este arquivo: ao regerar o índice, copie esta seção de volta à mão.

| Item | Título | Situação | Onde está | Thread dona | Próximo passo | Arquivos de thread |
|---|---|---|---|---|---|---|
| ALI-09 | Ingrediente flexível na receita, ajustado pela meta de cada membro | `doc` | Requisitos e protótipos aprovados na r20 (DEC-950), na main (PR 410). Código não começou. | Retomar os feedbacks da alimentação | Implementar RF-ALI-RECEITA-012 e RF-ALI-CARDAPIO-014: serviço e web, depois Android e iPhone. | `atender-os-feedbacks-da-alimentacao.md` |

Texto do Guilherme (ALI-09):

> **O ingrediente de uma receita ter uma opção dizendo que é flexível para composição dinâmica de acordo com a meta de cada membro**
>
> basicamente, dentro de uma receita temos sempre alguns ingredientes
> Arroz, feijão, carne moída, legumes, etc.
>
> mas os macro nutrientes de uma refeição ficam "engessados" e não da pra atender a familia de forma satisfatoria
> a ideia é que com essa opcão eu possa dizer que o arroz e a carne moída daquela receita podem ser ajustados de acordo com os macros da meta
>
> e o gerador de cardapio considera essa flexiblidade para atender os macro nutrientes do dia, sempre tentando mexer o minimo possivel de uma receita, no dia, se uma pessoa tem uma meta de carbohidratos muito alta, o gerador de cardapio aumenta o pão do cafe da manha, o arroz no almoco, o macarrao na janta, para não sobrecarregar uma refeição só

Regra vigente que o item toca: hoje o gerador só muda a porção inteira da receita por membro, em passos de 0,25 entre 0,5 e 3 (`RN-ALI-CARDAPIO-004`), então a proporção entre os macros da receita não muda.

## Cobertura

Arquivos de thread nesta pasta: `adr-0078-saude-e-alimentacao.md`, `ajustar-a-tela-de-treinos.md`, `atender-os-feedbacks-da-alimentacao.md`, `configurar-o-crashlytics-nos-apps.md`, `melhorar-base-e-design-system.md`, `redesenhar-inicio-widgets.md`, `retomada-2026-12-23.md`, `relatar-as-correcoes-da-rodada-de-feedbacks.md`, `terminar-a-execucao-de-treino.md`.

Todos os 69 itens são citados por pelo menos um arquivo de thread.

## Abertos e branches

- PR 384 (rascunho): etapa B do iPhone, branch `claude/modulo-03-etapa-b-ios`.
- PR 315 (rascunho): nomes dos alimentos em pt-BR, branch `claude/alimentos-pt-br-54486`.
- Branch `claude/modulo-03-som-descanso`: som do fim do descanso (PLT-03), sem PR.
- Branch `claude/visual-02-android-u09xzi`: visual do Android da alimentação, para o PR 315.
- Branch `claude/project-thread-0jnzqe`: r10 do 07 (INI-01, INI-02), sem PR.
