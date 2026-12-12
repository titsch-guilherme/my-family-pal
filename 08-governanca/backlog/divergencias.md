---
id: GOV-DIVERGENCIAS
status: proposto
deriva_de: [08-governanca/atas-e-decisoes/2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md, 08-governanca/atas-e-decisoes/2026-12-11-prontidao-modulo-03.md, .claude/skills/sincronizar-prototipo/SKILL.md]
afeta: [08-governanca/backlog, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md, 01-requisitos-funcionais, 05-design, 01-requisitos-funcionais/_artefatos/catalogo-de-textos]
atualizado: 2026-12-12
---

# Registro de divergências

Este é o registro mestre das **divergências entre artefatos já aprovados**: o requisito (história, cenário, regra), o protótipo (tela, estado, fluxo), o catálogo de textos, a configuração da auditoria e o código. Cada divergência recebe um ID `DIV-NNN` no momento em que é achada, seja pelo `auditoria_dev.py pre-voo`, pela `/sincronizar-prototipo`, por uma auditoria, por uma thread de plataforma ou numa revisão. Ela fica aqui até a correção ser feita **na casa do artefato**.

Origem: achado L3 da [revisão do vai e volta](../atas-e-decisoes/2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md). Três divergências do módulo 01 apareceram no fim, uma por vez, e não havia um lugar para cadastrá-las quando foram achadas.

## O que entra e o que não entra

| Entra | Não entra |
|---|---|
| Dois artefatos aprovados dizem coisas diferentes: o texto do RF contra o do protótipo, o cenário sem estado na tela, a tela mais antiga que o RF, a tela cobrada numa plataforma onde não existe, o texto do protótipo fora do catálogo, os protótipos irmãos que se contradizem | Pergunta sem resposta em nenhum artefato: vai para [`perguntas-em-aberto.md`](perguntas-em-aberto.md) (`PQ-NNN`) |
| Diferença entre o código e o protótipo que só se resolve mudando o protótipo ou o RF | Ajuste de código para seguir o protótipo: é trabalho normal da spec |
| | Decisão adiada de propósito: vai para [`decisoes-adiadas.md`](../../09-memoria-multi-sessao/decisoes-adiadas.md) (`ADI-NNN`) |

## Ciclo de vida

`aberta` → `decidida` (o responsável escolheu o lado; vira `DEC-NNN` no [registro de decisões](../atas-e-decisoes/decisoes-de-implementacao.md)) → `corrigida` (a mudança foi feita na casa do artefato e reaprovada na rodada indicada) → `fechada` (o pré-voo ou a auditoria não acusa mais).

Também existe o estado `aceita`: a divergência fica como está, por decisão (`DEC-NNN`), e a configuração da auditoria registra a exceção (`telas_por_plataforma`, `adiamentos` ou `excecoes_aderencia`).

Regras:

- **Uma linha por divergência**, com as duas pontas citadas pelo caminho ou pelo ID. Não copie o conteúdo.
- O **lado padrão** segue a DEC-003: quando o RF aprovado é mais novo que o protótipo aprovado, quem muda é o protótipo. Mudar o RF pede decisão.
- A correção é feita na casa do artefato (protótipo, RF, catálogo ou configuração), nunca só aqui nem só no código (`AGENTS.md`, seção 4, "Fluxo de retorno").
- Quem acha uma divergência a cadastra no mesmo turno. Antes de implementar um módulo, todas as divergências `aberta` dele vão para o lote único de decisões do pré-voo (`AGENTS.md`, regra 19).

## Colunas

| Coluna | Conteúdo |
|---|---|
| ID | `DIV-NNN`, sequencial no projeto |
| Módulo | Pasta de `01-requisitos-funcionais` |
| Tipo | `texto`, `estado ausente`, `tela desatualizada`, `plataforma`, `catálogo`, `irmãos` ou `código` |
| Ponta A / Ponta B | Os dois artefatos que divergem (RF, tela e estado, chave do catálogo, configuração) |
| Achada em | Data e fonte (`pre-voo`, auditoria, thread) |
| Estado | `aberta`, `decidida`, `corrigida`, `fechada` ou `aceita` |
| Decisão | `DEC-NNN`, ou o item da rodada de decisões enquanto não houver DEC |
| Correção | Rodada de reaprovação ou PR que corrigiu |

## Módulo 03 — saúde e exercícios

Achadas no pré-voo de 2026-12-11 ([relatório](../atas-e-decisoes/2026-12-11-prontidao-modulo-03.md)); DIV-011 em diante, no catálogo de textos e na sincronização dos protótipos de 2026-12-12 (rodada r09). DIV-001 a DIV-010 decididas em 2026-12-12 na [rodada de decisões do módulo 03](../atas-e-decisoes/2026-12-11-decisoes-modulo-03/revisao.html).

| ID | Tipo | Ponta A | Ponta B | Achada em | Estado | Decisão | Correção |
|---|---|---|---|---|---|---|---|
| DIV-001 | tela desatualizada | RF-SAU-EXECUCAO-004, segundo plano (aprovado na r03) | Tela ExecucaoTreino e fluxo 02-fazer-treino-guiado (aprovados na r02), sem o estado | 2026-12-11, pre-voo e auditar | fechada | DEC-024 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-002 | texto | RF-SAU-EXERCICIO-001 e -004: "exercício personalizado", "Duplicar como personalizado" | BibliotecaExercicios: "exercício da família", sem "Duplicar"; RF-SAU-EXERCICIO-003 usa "Da família" | 2026-12-11, pre-voo | fechada | DEC-025 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-003 | estado ausente | RF-SAU-TREINO-001 e -003: "Nenhum treino ainda", "Novo treino" | TreinosPlano: só "Criar plano", sem estado vazio | 2026-12-11, pre-voo | fechada | DEC-025 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-004 | estado ausente | RF-SAU-EXECUCAO-001: "Treino livre", "Continuar a sessão", "Descartar e começar outra" | ExecucaoTreino: sem treino livre; estado `retomar` com outro texto | 2026-12-11, pre-voo | fechada | DEC-025 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-005 | estado ausente | RF-SAU-PROGRESSO-002: "Registre mais valores para ver a evolução" | Progresso: sem o estado | 2026-12-11, pre-voo | fechada | DEC-025 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-006 | texto | RF-SAU-TREINO-010: "Ciclo de 8 dias · 6 treinos, 2 folgas", "Folga sugerida" | TreinosPlano: ciclo sem o resumo | 2026-12-11, pre-voo | fechada | DEC-025 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-007 | texto | RF-SAU-TREINO-011 e -013: "Aplicar às séries seguintes", "Desfazer superset" | TreinosPlano: "Aplicar" e "Desfazer" com outro texto | 2026-12-11, pre-voo | fechada | DEC-025 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-008 | catálogo | Cenários do módulo 03 (132 frases) | Catálogo de textos: nenhuma chave do módulo, nem pt-BR nem en-US | 2026-12-11, pre-voo | fechada | sem decisão (mecânico) | commit e9bd5576 na branch `claude/project-thread-22hh4j` (458 textos novos, en-US e pt-BR; pré-voo: 38 frases restantes, todas dados de exemplo ou de outro catálogo) |
| DIV-009 | plataforma | RFs do 03 × Android, iOS e web (153 itens) | Sem configuração nem roteiro de captura do 03 | 2026-12-11, pre-voo | fechada | DEC-026 | `config.json` e `roteiro-de-captura.json` em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios` (75 itens; pre-voo: 0 telas sem roteiro) |
| DIV-010 | texto | READMEs de BibliotecaExercicios, ExecucaoTreino e ResumoTreino: "Rascunho" | Status `aprovado` das mesmas telas | 2026-12-11, leitura | fechada | sem decisão (mecânico) | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-011 | texto | RF-SAU-OBJETIVO-002: tipo de objetivo "Outro" | Objetivos: "Desempenho" | 2026-12-12, catálogo de textos | corrigida | regra 1 (DEC-003): vale o RF; item de decisão na r09 (sugestão: manter "Desempenho" no RF) | Objetivos usa "Outro"; `goals.typePerformance` = "Outro"/"Other"; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-012 | texto | RF-SAU-OBJETIVO-002: nome sugerido "Reduzir a cintura para 86 cm" | Objetivos: "Cintura em 88 cm" | 2026-12-12, catálogo de textos | corrigida | regra 1 (DEC-003): vale o RF | Objetivos: "Reduzir a cintura para 86 cm"; `goals.defaultNameMeasure` = "Reduzir {measure} para {value}" e `goals.defaultNameMeasureIncrease` novo; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-013 | texto | RF-SAU-EXECUCAO-009: "Não sincronizada" (a sessão) | ExecucaoTreino/ResumoTreino: "Não sincronizado" (o treino) | 2026-12-12, catálogo de textos | corrigida | regra 1 (DEC-003): vale o RF | ExecucaoTreino/ResumoTreino: "Não sincronizada" (`session.notSynced`); `summary.offline` fala da sessão; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-014 | texto | RF-SAU-OBJETIVO-005: "Você atingiu o objetivo" | Objetivos: "Você chegou a {valor}!" | 2026-12-12, catálogo de textos | corrigida | regra 1 (DEC-003): vale o RF; item de decisão na r09 (sugestão fraca: "Você chegou a {valor}!") | Objetivos `alvoAtingido`: "Você atingiu o objetivo" (`goals.reached`); `goals.reachedTitle` fica no catálogo; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-015 | texto | RF-SAU-PROGRESSO-001: "Salvar registro" | Progresso: "Salvar" | 2026-12-12, catálogo de textos | corrigida | regra 1 (DEC-003): vale o RF | Progresso `registrar` e `erro`: "Salvar registro" (`progress.saveEntry`); rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-016 | texto | RF-SAU-EXERCICIO-005: "Ver histórico" | BibliotecaExercicios (detalhe): "Ver histórico e recordes" | 2026-12-12, catálogo de textos | corrigida | regra 1 (DEC-003): vale o RF | BibliotecaExercicios `detalhe`: "Ver histórico"; `exercises.viewHistoryRecords` = "Ver histórico"/"View history"; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-017 | texto | Catálogo de textos: formas sem gênero ("Mesa flexora saiu do Dia 3.", "Pulado: {nome}", "Troca só de hoje", "Registro salvo", "Adulto · substitui o plano ativo, que fica guardado") | TreinosPlano, ExecucaoTreino, ResumoTreino, Progresso: formas com gênero ("removida", "Adulta", "dela") | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 2 (o app não guarda gênero): vale o catálogo | protótipos com o texto do catálogo; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-018 | dados de exemplo | ART-EXERCICIOS (nomes, equipamento e músculos) | Protótipos: "Remada baixa sentado", "Abdominal infra", "Agachamento no hack", "Afundo com halteres", "Posteriores" | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 3: vale o catálogo de exercícios | nomes do catálogo ("Remada baixa no cabo", "Abdominal supra", "Agachamento goblet", "Avanço com halteres", "Posteriores de coxa"); "Encolhimento com halteres" entra no catálogo; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-019 | dados de exemplo | RF-SAU-EXECUCAO-002 C01 e -007 C04: Pullover com halteres em par (carga por halter) | ART-EXERCICIOS: Pullover com halter único | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 1 (DEC-003); item de decisão na r09 | ART-EXERCICIOS: Pullover com `dumbbell_pair` e passos para dois halteres; BibliotecaExercicios `detalhe` com peito e costas em destaque; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-020 | dados de exemplo | "Hoje" é 8 de dezembro nos protótipos | Progresso, Objetivos, AvaliacaoCorporal e BibliotecaExercicios `historico`: registros de 9 e 10 dez | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 3 | datas até 8 dez; histórico do Pullover termina em 2/12 com recordes que fecham; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-021 | irmãos | BibliotecaExercicios: busca "remada", filtros Costas + Halteres, troca pelos mesmos músculos | Mesma lista nos três estados, sem bater com a busca ou o filtro | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 3 | listas próprias de `lista`, `filtro` e `trocar`; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-022 | irmãos | RF-SAU-EXECUCAO-001 C01: o próximo treino vem depois do último feito (Empurrar 1, ontem) | TreinosPlano: próximo = Dia 3, Pernas 1; dias do Theo iguais aos do Guilherme; séries 140/150/150 × 12/12/10 contra o alvo 3 × 12 · 150 kg | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 3 | próximo = Dia 2, Puxar 1; Theo com "Corpo todo A/B"; folha de séries com o alvo; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-023 | irmãos | ExecucaoTreino (21 séries, Pullover 14 kg por halter, troca por Remada baixa no cabo) | ResumoTreino: totais, mapa sem tríceps, `semRede` antes de salvar, 1RM da última vez | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 3 | totais 21 séries · 6.748 kg · 58 min; tríceps no mapa; `semRede` depois de salvar; `incompleto` 18 de 21; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-024 | irmãos | Objetivos (cintura 88 cm, 10 dez) | Progresso (cintura com outros números) | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 3 | "Reduzir a cintura para 86 cm" com partida 90,5 cm em 3 dez nas duas telas; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-025 | estado ausente | RF-SAU-OBJETIVO-007: responsável edita, conclui, arquiva e exclui o objetivo do dependente | Progresso `dependente`: sem "Mais ações" | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 4 | Progresso: botão "Mais ações" e estado novo `acoesDependente`; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-026 | estado ausente | RF-SAU-OBJETIVO-003: prazo com os dias que faltam | Progresso: prazo sem "faltam N dias" | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 4 | "faltam 113 dias"; `goals.daysLeft`/`daysLeftOne` nas três plataformas; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-027 | estado ausente | RF-SAU-PROGRESSO-001: nota opcional no registro | Progresso `erro`: sem o campo Nota | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 4 | campo Nota na folha do estado `erro`; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-028 | texto | RF-SAU-EXERCICIO-003 C02: escolher um exercício para a troca (escolha única) | BibliotecaExercicios `trocar`: caixas de seleção | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 4 | botões de opção e o botão "Trocar"; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-029 | estado ausente | RF-SAU-PROGRESSO-007 C03: protocolo personalizado escolhe as medidas | AvaliacaoCorporal `dependente`: sem o seletor | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 4 | seletor "Medidas da avaliação" (`assessment.measuresLabel` novo); rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-030 | irmãos | RN-SAU-PROGRESSO-002: o dependente vê só a si mesmo | Progresso `dependenteConta`: chips de outros membros | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 4 | só o chip do Theo; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-031 | design system | Sheet aprovado: cabeçalho com botão Fechar; Snackbar: Fechar só quando não se fecha sozinha | Protótipos do 03: folhas sem Fechar; plataformas: Snackbar simples com Fechar | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 5 | Fechar em todas as folhas dos protótipos do 03; as plataformas tiram o Fechar das Snackbars que se fecham sozinhas; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-032 | estado ausente | RF-SAU-TREINO-002 a -006, -010, -016 (formulário do treino, plano semanal com horário, criar plano, copiar de alguém, excluir treino) | TreinosPlano: sem esses estados (as plataformas montaram a partir do RF) | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 6 | TreinosPlano: estados `acoesTreino`, `editarTreino`, `excluirTreino`, `planoSemanal`, `criarPlano`, `copiarDe`; itens novos no roteiro de captura; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-033 | estado ausente | RF-SAU-EXECUCAO-005 C02 e C03 (trocar e adicionar na hora); RN-SAU-EXECUCAO-006 (salvar treino livre como treino novo) | ExecucaoTreino e ResumoTreino: sem as folhas e sem o estado | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 6 | ExecucaoTreino `trocarNaHora` e `adicionarNaHora`; ResumoTreino `livre`; itens novos no roteiro; rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-034 | plataforma | Roteiro de captura do 03: rotas web previstas sob `health/...` | Rotas reais do web-app | 2026-12-12, sincronizar-prototipo (r09) | corrigida | regra 6 | roteiro com as rotas do web-app (rota + `?state=`); rodada r09 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09`), aguarda reaprovação |
| DIV-035 | plataforma | ExecucaoTreino `segundoPlano` (Live Activity no iOS, notificação fixa no Android; DEC-026) | Web sem o estado; captura só como evidência nas plataformas mobile | 2026-12-12, sincronizar-prototipo (r09) | aberta | a decidir pelo responsável (item de decisão na r09; sugestão: `so_evidencia`) | — |
| DIV-036 | design system | Fonte do design system (DM Sans) | app-android com outra fonte | 2026-12-12, sincronizar-prototipo (r09) | aberta | a decidir pelo responsável (item de decisão na r09; sugestão: empacotar DM Sans no Android) | — |

## Histórico: módulo 01

As três divergências da rodada final do módulo 01 foram achadas antes deste registro existir. Ficam aqui para referência, já decididas.

| ID | Tipo | Ponta A | Ponta B | Estado | Decisão |
|---|---|---|---|---|---|
| DIV-H01 | plataforma | ConviteWeb, `afeta: [app-android, app-ios, web-app]` | A tela é uma página da landing; não existe versão nativa | decidida | DEC-019 |
| DIV-H02 | irmãos | InicioDependente no módulo 01 | Estados com conteúdo dos módulos 02, 03 e 07 | decidida | DEC-020 |
| DIV-H03 | texto | RF-IDF-CONVITE-011: "Ir para o início do app" | ConviteWeb: "Conhecer o My Family Pal" | decidida | rodada r09 do RF-IDF-CONVITE-011 |
