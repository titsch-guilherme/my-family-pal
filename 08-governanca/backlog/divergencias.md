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

Achadas no pré-voo de 2026-12-11 ([relatório](../atas-e-decisoes/2026-12-11-prontidao-modulo-03.md)). Decididas em 2026-12-12 na [rodada de decisões do módulo 03](../atas-e-decisoes/2026-12-11-decisoes-modulo-03/revisao.html).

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
| DIV-011 | texto | RF-SAU-OBJETIVO-002: tipo de objetivo "Outro" | Objetivos: "Desempenho" | 2026-12-12, catálogo de textos | aberta | a decidir | — |
| DIV-012 | texto | RF-SAU-OBJETIVO-002: nome sugerido "Reduzir a cintura para 86 cm" | Objetivos: "Cintura em 88 cm" | 2026-12-12, catálogo de textos | aberta | a decidir | — |
| DIV-013 | texto | RF-SAU-EXECUCAO-009: "Não sincronizada" (a sessão) | ExecucaoTreino/ResumoTreino: "Não sincronizado" (o treino) | 2026-12-12, catálogo de textos | aberta | a decidir | — |
| DIV-014 | texto | RF-SAU-OBJETIVO-005: "Você atingiu o objetivo" | Objetivos: "Você chegou a {valor}!" | 2026-12-12, catálogo de textos | aberta | a decidir | — |
| DIV-015 | texto | RF-SAU-PROGRESSO-001: "Salvar registro" | Progresso: "Salvar" | 2026-12-12, catálogo de textos | aberta | a decidir | — |
| DIV-016 | texto | RF-SAU-EXERCICIO-005: "Ver histórico" | BibliotecaExercicios (detalhe): "Ver histórico e recordes" | 2026-12-12, catálogo de textos | aberta | a decidir | — |

## Histórico: módulo 01

As três divergências da rodada final do módulo 01 foram achadas antes deste registro existir. Ficam aqui para referência, já decididas.

| ID | Tipo | Ponta A | Ponta B | Estado | Decisão |
|---|---|---|---|---|---|
| DIV-H01 | plataforma | ConviteWeb, `afeta: [app-android, app-ios, web-app]` | A tela é uma página da landing; não existe versão nativa | decidida | DEC-019 |
| DIV-H02 | irmãos | InicioDependente no módulo 01 | Estados com conteúdo dos módulos 02, 03 e 07 | decidida | DEC-020 |
| DIV-H03 | texto | RF-IDF-CONVITE-011: "Ir para o início do app" | ConviteWeb: "Conhecer o My Family Pal" | decidida | rodada r09 do RF-IDF-CONVITE-011 |
