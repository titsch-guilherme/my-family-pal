---
id: TELAS-SAU
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/design-system, 05-design/design-system/componentes, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# Telas de saúde e exercícios: treinos, objetivos e progresso

Protótipo navegável da área de **treinos** do módulo [`03-saude-e-exercicios`](../../01-requisitos-funcionais/03-saude-e-exercicios/README.md), feito a pedido do responsável em 2026-12-09 para expandir os requisitos e o design de treinos. As funcionalidades de um app de musculação de mercado (JEFIT) serviram de **referência de funcionalidades**: plano com dias, alvo por série, trocar e superset, registro por série com descanso de ±15 s, resumo com volume, recordes e mapa muscular. Marca, imagens, ilustrações, cores e layout são **próprios** do My Family Pal: design system em abeto (ações), sálvia (sucesso e descanso), porcelana (módulo saúde e músculos) e rosé só como acento de conquista; silhuetas desenhadas do zero em formas simples; nenhuma foto ou vídeo de exercício.

Design é nível 4: o protótipo **não cria requisitos**. As perguntas `SAU-P-NN` que o protótipo desenha foram decididas na revisão r01 do módulo (2026-12-09); o selo da barra do protótipo cita a decisão de cada estado.

## Como abrir

```sh
cd 05-design                      # a partir da raiz do repositório
python3 -I -m http.server 8000
```

Abra `http://localhost:8000/telas/3-aprovado/saude-e-exercicios/TreinosPlano/TreinosPlano.dc.html`. Parâmetros: `?state=<id>&theme=system|light|dark&size=compact|medium|expanded|large`. A aba **Saúde** das outras telas ainda aponta para o protótipo arquivado; daqui, "Iniciar treino" leva à execução, que leva ao resumo.

## Telas

| # | Tela | O que mostra | Estados | Requisitos |
|---|---|---|---|---|
| 1 | [TreinosPlano](3-aprovado/saude-e-exercicios/TreinosPlano/README.md) | Plano com dias (visão geral e detalhe do dia), seletor de membro, ações do exercício, séries e descanso, trocar, copiar para a família | 11 | RF-SAU-TREINO-001, -002, -005, -006, -008, -010 a -016 |
| 2 | [ExecucaoTreino](3-aprovado/saude-e-exercicios/ExecucaoTreino/README.md) | Execução guiada: barra por exercício, séries com valores sugeridos, descanso com ±15 s, superset, peso corporal, série por tempo (contagem regressiva e cronômetro), ações na hora, histórico, treino do dependente, retomada | 32 | RF-SAU-EXECUCAO-001 a -007, -009 a -013, -016 |
| 3 | [ResumoTreino](3-aprovado/saude-e-exercicios/ResumoTreino/README.md) | Treino concluído: duração, volume, séries, recordes, mapa muscular, séries por exercício, salvar ou descartar | 6 | RF-SAU-EXECUCAO-007 a -009; RF-SAU-EXERCICIO-006 |
| 4 | [BibliotecaExercicios](3-aprovado/saude-e-exercicios/BibliotecaExercicios/README.md) | Busca e filtros, escolher vários, trocar, criar exercício da família, detalhe com músculos, histórico com 1RM estimado e recordes | 7 | RF-SAU-EXERCICIO-001 a -006; RF-SAU-TREINO-003, -014 |
| 5 | [Objetivos](3-aprovado/saude-e-exercicios/Objetivos/README.md) | Lista de objetivos do membro com barra de andamento, criar em três passos (tipo, medida do catálogo ou desempenho livre, valores e prazo), alvo atingido com "concluir", editar, concluídos, arquivados, excluir, objetivos do dependente | 15 | RF-SAU-OBJETIVO-001, -002, -004 a -007 |
| 6 | [Progresso](3-aprovado/saude-e-exercicios/Progresso/README.md) | Medidas registradas, andamento do objetivo (partida, atual, alvo), gráfico com alvo, foco e tabela, registrar, editar e excluir registro, medida sem objetivo, dependente | 13 | RF-SAU-OBJETIVO-003; RF-SAU-PROGRESSO-001 a -006 |
| 7 | [AvaliacaoCorporal](3-aprovado/saude-e-exercicios/AvaliacaoCorporal/README.md) | Avaliação por protocolo (circunferências, 3 ou 7 dobras) com o "como medir" do catálogo, faixa válida, gordura corporal estimada só para adultos, dependente, excluir | 9 | RF-SAU-PROGRESSO-007, -008 |

Componentes de treinos (aprovados): [StepProgress](../design-system/componentes/3-aprovado/StepProgress/README.md), [SetRow](../design-system/componentes/3-aprovado/SetRow/README.md), [RestTimer](../design-system/componentes/3-aprovado/RestTimer/README.md), [MuscleMap](../design-system/componentes/3-aprovado/MuscleMap/README.md) e [StatGroup](../design-system/componentes/3-aprovado/StatGroup/README.md). Objetivos, progresso e avaliação (aprovadas na revisão r05, 2026-12-10) usam o componente novo [ProgressChart](../design-system/componentes/3-aprovado/ProgressChart/README.md) e o seletor de seção "Treinos · Objetivos · Medidas" (SegmentedControl) abaixo dos chips de membro. Fluxos: [01. Montar o plano](../fluxos/3-aprovado/saude-e-exercicios/01-montar-plano/README.md) e [02. Fazer um treino guiado](../fluxos/3-aprovado/saude-e-exercicios/02-fazer-treino-guiado/README.md).

## Direção visual

- **Calma, não cobrança.** O descanso usa `bg-brand` (sálvia escura), não verde-limão nem vermelho; recorde é rosé como acento afetivo, nunca botão; nada pisca.
- **Um toque por série.** Os valores sugeridos já vêm na série atual; "Registrar série" é a ação principal na ActionDock (`RNF-USAB-010`).
- **Família em primeiro plano.** Chips de membro no topo de Treinos, faixa `info` quando o responsável conduz o treino do dependente, cópia de plano entre membros.
- **Números legíveis.** Fraunces para o tempo do descanso e os números do resumo; `tabular-nums` em séries, cargas e repetições; unidade sempre escrita ("kg por halter").

## Rastreabilidade

| Requisito | Tela e estado |
|---|---|
| RF-SAU-TREINO-001 Abrir sem conexão | TreinosPlano `semConexao` (decidido em 2027-01-02, SAU-P-63) |
| RF-SAU-TREINO-010 Plano por estrutura (ciclo com folgas) | TreinosPlano `visaoGeral`, `vazio` |
| RF-SAU-TREINO-011 Alvo por série | TreinosPlano `dia`, `series` |
| RF-SAU-TREINO-012 Reordenar | TreinosPlano `dia` (alça de arrastar), `acoes` (mover) |
| RF-SAU-TREINO-013 Superset | TreinosPlano `dia`; ExecucaoTreino `superset` |
| RF-SAU-TREINO-014 Trocar | TreinosPlano `trocar`; BibliotecaExercicios `trocar`, `trocarJaNoTreino` (decidido em 2027-01-02, SAU-P-62) |
| RF-SAU-TREINO-015 Descanso e duração estimada | TreinosPlano `series`, `visaoGeral` |
| RF-SAU-TREINO-016 Copiar para outro membro | TreinosPlano `copiar`, `copiado` |
| RF-SAU-TREINO-008 Treinos do dependente | TreinosPlano `dependente` |
| RF-SAU-EXERCICIO-001 a -004 | BibliotecaExercicios `lista`, `buscaDeitada` (decidido em 2026-12-31, SAU-P-48), `filtro`, `vazio`, `criar`, `detalhe` |
| RF-SAU-EXERCICIO-003 C05 Exercício por tempo | BibliotecaExercicios `criarTempo` |
| RF-SAU-EXERCICIO-005 Histórico | BibliotecaExercicios `historico`; ExecucaoTreino `historico` |
| RF-SAU-EXERCICIO-006 Recordes | ExecucaoTreino `descanso`; ResumoTreino `resumo`; BibliotecaExercicios `historico` |
| RF-SAU-EXECUCAO-001 Iniciar | TreinosPlano (ActionDock); ExecucaoTreino `serie` |
| RF-SAU-EXECUCAO-002, -003 Registrar e ajustar séries | ExecucaoTreino `serie`, `descanso`, `pesoCorporal` |
| RF-SAU-EXECUCAO-004 Descanso | ExecucaoTreino `permissao`, `descanso`, `descansoFim`, `deitado` (decidido em 2026-12-31, SAU-P-47) |
| RF-SAU-EXECUCAO-005 Navegar, trocar, adicionar, pular | ExecucaoTreino `menu`, `trocarBuscaDeitada` (decidido em 2027-01-01, SAU-P-56), `trocarBuscaVazia` (decidido em 2027-01-01, SAU-P-59), `trocarBuscaJaNoTreino` (decidido em 2027-01-02, SAU-P-61) |
| RF-SAU-EXECUCAO-006 Notas | ExecucaoTreino `serie` (nota da última vez); ResumoTreino `resumo` |
| RF-SAU-EXECUCAO-007, -008 Resumo, salvar, descartar | ResumoTreino `resumo`, `variasMudancas` (decidido em 2026-12-31, SAU-P-43), `incompleto`, `descartar`, `salvo`, `semRecorde` |
| RF-SAU-EXECUCAO-009 Retomar | ExecucaoTreino `retomar`; TreinosPlano `emAndamento`; ResumoTreino `semRede` |
| RF-SAU-EXECUCAO-010 Dependente | ExecucaoTreino `dependente` |
| RF-SAU-EXECUCAO-016 Série por tempo (r35) | ExecucaoTreino `contagem`, `contagemPreparo`, `contagemCorrendo`, `contagemPausada`, `contagemFim`, `contagemLado`, `cronometro`, `cronometroCorrendo`, `cronometroAlvo`, `tempoSegundoPlano`; componente [SetTimer](../design-system/componentes/3-aprovado/SetTimer/README.md) |
| RF-SAU-OBJETIVO-001 Listar e ver | Objetivos `lista`, `vazio` |
| RF-SAU-OBJETIVO-002 Criar | Objetivos `criarTipo`, `criarMedida`, `criarValores`, `criado` |
| RF-SAU-OBJETIVO-003 Andamento | Progresso `objetivo`, `foco`, `tabela` |
| RF-SAU-OBJETIVO-004 Editar | Objetivos `acoes`, `editar`, `editarDescartar` (decidido em 2027-01-01, SAU-P-58) |
| RF-SAU-OBJETIVO-005 Concluir e arquivar | Objetivos `alvoAtingido`, `concluidos`, `arquivado` (decidido em 2026-12-31, SAU-P-51), `arquivados` |
| RF-SAU-OBJETIVO-006 Excluir | Objetivos `excluir`, `excluirSimples` |
| RF-SAU-OBJETIVO-007 Dependente | Objetivos `dependente`, `avisoDependente` |
| RF-SAU-PROGRESSO-001 Registrar | Progresso `registrar`, `registrado`, `erro` |
| RF-SAU-PROGRESSO-002 Histórico e gráfico | Progresso `objetivo`, `foco`, `tabela` |
| RF-SAU-PROGRESSO-003, -004 Editar e excluir registro | Progresso `registro`, `partida`, `excluir` |
| RF-SAU-PROGRESSO-005 Medida sem objetivo | Progresso `medidas`, `semObjetivo` |
| RF-SAU-PROGRESSO-006 Dependente | Progresso `dependente`, `dependenteConta` |
| RF-SAU-PROGRESSO-007 Avaliação corporal | AvaliacaoCorporal `protocolo`, `dobras3`, `erroFaixa`, `circunferencias`, `confirmar`, `dependente`, `excluir` |
| RF-SAU-PROGRESSO-008 Gordura estimada | AvaliacaoCorporal `perfil`, `resultado` |

## Decisões aplicadas (revisão r01, 2026-12-09)

| Ponto | Onde | Decisão |
|---|---|---|
| Dois modelos de plano: semanal ou por estrutura (ciclo com folgas) | TreinosPlano `visaoGeral`, `vazio` | `SAU-P-03`, `SAU-P-15` / PQ-124, PQ-240 |
| Superset: descanso no fim, com a soma dos descansos do grupo | TreinosPlano `dia`, ExecucaoTreino `superset` | revisão r01 do módulo |
| Registrar a série pelo check da linha e pela tecla de envio do teclado | ExecucaoTreino `serie` | revisão r01; regra no [Field](../design-system/componentes/3-aprovado/Field/README.md#envio-pelo-teclado) e no SetRow |
| Som do fim do descanso: três pulsos de aviso nos últimos 3 s e um sinal longo no fim (4 s), Clássico ou Grave conforme Preferências, canal separado da música | ExecucaoTreino `descanso`, `descansoFim` | `SAU-P-20` / PQ-245; [`sons`](../design-system/sons/README.md) |
| Execução guiada, biblioteca, 1RM, volume, recordes, cópia, retomada | todas | `SAU-P-16` a `SAU-P-24` |

## Ainda em aberto (design)

| Ponto | Onde | Pergunta |
|---|---|---|
| Papel de cor `muscle-secondary` | MuscleMap | novo token a criar antes de aprovar |
| Biblioteca no web: tela própria ou Sheet lateral | Fluxo 01 | decisão de design |
| Visão do plano semanal (dias da semana com folga) | TreinosPlano | o protótipo desenha só o plano por estrutura; o semanal reaproveita a mesma lista com os nomes dos dias |

## Fora destas telas (desta vez)

Frequência cardíaca e calorias de relógio (`SAU-P-13`), planos sugeridos pelo assistente (`SAU-P-14`, agora `RF-IA-PLANOS-001` no módulo 04), treinar junto num só aparelho (`SAU-P-23`), vídeos de execução, compartilhamento externo do resumo.
