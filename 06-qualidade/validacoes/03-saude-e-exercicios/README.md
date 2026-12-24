---
id: VAL-MOD-SAU
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 06-qualidade/validacoes/README.md]
afeta: [06-qualidade/rastreabilidade/README.md]
atualizado: 2026-12-24
---

# Validações — 03-saude-e-exercicios

Índice **gerado** por `validacao.py indice` (não edite à mão). Um registro por RF, na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).

Registros: 53 de 57 RFs; a revalidar: 48.

### `execucao-de-treino`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-SAU-EXECUCAO-001 | Iniciar sessão guiada | em andamento ⚠ revalidar (18 artefato(s)) | 29/31 | E16 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-EXECUCAO-001.md](execucao-de-treino/RF-SAU-EXECUCAO-001.md) |
| RF-SAU-EXECUCAO-002 | Registrar série | em andamento ⚠ revalidar (2 artefato(s)) | 64/64 | E24 2026-12-23 `51b7816` Local (swift test, macOS): passou | [RF-SAU-EXECUCAO-002.md](execucao-de-treino/RF-SAU-EXECUCAO-002.md) |
| RF-SAU-EXECUCAO-003 | Ajustar séries durante a sessão | automatizado ⚠ revalidar (2 artefato(s)) | 18/18 | E20 2026-12-23 `51b7816` Local (swift test, macOS): passou | [RF-SAU-EXECUCAO-003.md](execucao-de-treino/RF-SAU-EXECUCAO-003.md) |
| RF-SAU-EXECUCAO-004 | Timer de descanso | em andamento ⚠ revalidar (2 artefato(s)) | 74/76 | E22 2026-12-23 `51b7816` Local (swift test, macOS): passou | [RF-SAU-EXECUCAO-004.md](execucao-de-treino/RF-SAU-EXECUCAO-004.md) |
| RF-SAU-EXECUCAO-005 | Navegar, trocar, adicionar e pular exercícios durante a sessão | em andamento ⚠ revalidar (2 artefato(s)) | 47/47 | E22 2026-12-23 `51b7816` Local (swift test, macOS): passou | [RF-SAU-EXECUCAO-005.md](execucao-de-treino/RF-SAU-EXECUCAO-005.md) |
| RF-SAU-EXECUCAO-006 | Anotações da sessão | automatizado ⚠ revalidar (11 artefato(s)) | 10/10 | E10 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-EXECUCAO-006.md](execucao-de-treino/RF-SAU-EXECUCAO-006.md) |
| RF-SAU-EXECUCAO-007 | Resumo do treino concluído | em andamento ⚠ revalidar (3 artefato(s)) | 35/36 | E19 2026-12-23 `51b7816` Local (swift test, macOS): passou | [RF-SAU-EXECUCAO-007.md](execucao-de-treino/RF-SAU-EXECUCAO-007.md) |
| RF-SAU-EXECUCAO-008 | Salvar ou descartar a sessão e atualizar o treino | em andamento ⚠ revalidar (14 artefato(s)) | 32/33 | E15 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-EXECUCAO-008.md](execucao-de-treino/RF-SAU-EXECUCAO-008.md) |
| RF-SAU-EXECUCAO-009 | Retomar sessão interrompida | automatizado ⚠ revalidar (18 artefato(s)) | 24/24 | E17 2026-12-18 `cab09b0` Local (Vitest): passou | [RF-SAU-EXECUCAO-009.md](execucao-de-treino/RF-SAU-EXECUCAO-009.md) |
| RF-SAU-EXECUCAO-010 | Sessão guiada de um dependente | automatizado ⚠ revalidar (11 artefato(s)) | 15/15 | E10 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-EXECUCAO-010.md](execucao-de-treino/RF-SAU-EXECUCAO-010.md) |
| RF-SAU-EXECUCAO-011 | Pausar e retomar o treino | em andamento | 18/18 | E10 2026-12-23 `51b7816` Local (swift test, macOS): passou | [RF-SAU-EXECUCAO-011.md](execucao-de-treino/RF-SAU-EXECUCAO-011.md) |
| RF-SAU-EXECUCAO-012 | Indicação de aumentar, manter ou diminuir a carga | em andamento | 26/26 | E8 2026-12-23 `51b7816` Local (swift test, macOS): passou | [RF-SAU-EXECUCAO-012.md](execucao-de-treino/RF-SAU-EXECUCAO-012.md) |
| RF-SAU-EXECUCAO-013 | Carga na unidade do usuário | em andamento | 33/33 | E4 2026-12-23 `51b7816` Local (swift test, macOS): passou | [RF-SAU-EXECUCAO-013.md](execucao-de-treino/RF-SAU-EXECUCAO-013.md) |
| RF-SAU-EXECUCAO-015 | Treino em andamento à vista nas telas principais | não iniciado | — | — | — |
| RF-SAU-EXECUCAO-016 | Marcar a série por tempo com cronômetro ou contagem regressiva | não iniciado | — | — | — |

### `exercicios`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-SAU-EXERCICIO-001 | Buscar e filtrar exercícios da biblioteca | automatizado ⚠ revalidar (1 artefato(s)) | 45/45 | E16 2026-12-23 `67d4207` Local Linux (nuvem): Vitest (serviço: command-side 241, query-side 100; web-app: workouts 285, goals 115, ui-web 92), teclado e capturas no Chromium: passou | [RF-SAU-EXERCICIO-001.md](exercicios/RF-SAU-EXERCICIO-001.md) |
| RF-SAU-EXERCICIO-002 | Ver exercício | em andamento ⚠ revalidar (8 artefato(s)) | 16/16 | E12 2026-12-19 `2ef6602` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test e snapshots no simulador (iOS), Maestro e E2E contra dev (Android e iOS): passou | [RF-SAU-EXERCICIO-002.md](exercicios/RF-SAU-EXERCICIO-002.md) |
| RF-SAU-EXERCICIO-003 | Criar exercício personalizado da família | em andamento ⚠ revalidar (5 artefato(s)) | 24/24 | E11 2026-12-23 `67d4207` Local Linux (nuvem): Vitest (serviço: command-side 241, query-side 100; web-app: workouts 285, goals 115, ui-web 92), teclado e capturas no Chromium: passou | [RF-SAU-EXERCICIO-003.md](exercicios/RF-SAU-EXERCICIO-003.md) |
| RF-SAU-EXERCICIO-004 | Editar e excluir exercício personalizado | automatizado ⚠ revalidar (7 artefato(s)) | 15/15 | E10 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-EXERCICIO-004.md](exercicios/RF-SAU-EXERCICIO-004.md) |
| RF-SAU-EXERCICIO-005 | Ver o histórico do exercício de um membro (cargas, 1RM estimado, gráfico) | automatizado ⚠ revalidar (13 artefato(s)) | 16/16 | E11 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-EXERCICIO-005.md](exercicios/RF-SAU-EXERCICIO-005.md) |
| RF-SAU-EXERCICIO-006 | Recordes pessoais por exercício | automatizado ⚠ revalidar (11 artefato(s)) | 17/17 | E12 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-EXERCICIO-006.md](exercicios/RF-SAU-EXERCICIO-006.md) |
| RF-SAU-EXERCICIO-007 | Vídeo de execução do exercício (link do YouTube da família) | não iniciado | — | — | — |

### `objetivos`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-SAU-OBJETIVO-001 | Listar e ver os objetivos do membro | automatizado ⚠ revalidar (6 artefato(s)) | 16/16 | E15 2026-12-18 `7f6c61b` Local macOS: JVM (Gradle) e Vitest: passou | [RF-SAU-OBJETIVO-001.md](objetivos/RF-SAU-OBJETIVO-001.md) |
| RF-SAU-OBJETIVO-002 | Criar objetivo | automatizado ⚠ revalidar (7 artefato(s)) | 25/25 | E14 2026-12-18 `7f6c61b` Local macOS: JVM (Gradle) e Vitest: passou | [RF-SAU-OBJETIVO-002.md](objetivos/RF-SAU-OBJETIVO-002.md) |
| RF-SAU-OBJETIVO-003 | Ver andamento do objetivo | automatizado ⚠ revalidar (5 artefato(s)) | 18/18 | E15 2026-12-18 `c4272c1` Local macOS: swift test e xcodebuild (simulador), Maestro contra dev: passou | [RF-SAU-OBJETIVO-003.md](objetivos/RF-SAU-OBJETIVO-003.md) |
| RF-SAU-OBJETIVO-004 | Editar objetivo | automatizado ⚠ revalidar (6 artefato(s)) | 10/10 | E14 2026-12-18 `7f6c61b` Local macOS: JVM (Gradle) e Vitest: passou | [RF-SAU-OBJETIVO-004.md](objetivos/RF-SAU-OBJETIVO-004.md) |
| RF-SAU-OBJETIVO-005 | Concluir e arquivar objetivo | automatizado ⚠ revalidar (5 artefato(s)) | 18/18 | E16 2026-12-18 `da9ac7a` Local macOS: xcodebuild e swift test (simulador), Maestro contra dev, Vitest: passou | [RF-SAU-OBJETIVO-005.md](objetivos/RF-SAU-OBJETIVO-005.md) |
| RF-SAU-OBJETIVO-006 | Excluir objetivo | automatizado ⚠ revalidar (5 artefato(s)) | 10/10 | E14 2026-12-18 `7f6c61b` Local macOS: JVM (Gradle) e Vitest: passou | [RF-SAU-OBJETIVO-006.md](objetivos/RF-SAU-OBJETIVO-006.md) |
| RF-SAU-OBJETIVO-007 | Gerenciar os objetivos de um dependente | automatizado ⚠ revalidar (8 artefato(s)) | 16/16 | E15 2026-12-18 `7f6c61b` Local macOS: JVM (Gradle) e Vitest: passou | [RF-SAU-OBJETIVO-007.md](objetivos/RF-SAU-OBJETIVO-007.md) |

### `progresso`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-SAU-PROGRESSO-001 | Registrar progresso em um objetivo | automatizado ⚠ revalidar (7 artefato(s)) | 25/25 | E14 2026-12-18 `7f6c61b` Local macOS: JVM (Gradle) e Vitest: passou | [RF-SAU-PROGRESSO-001.md](progresso/RF-SAU-PROGRESSO-001.md) |
| RF-SAU-PROGRESSO-002 | Ver histórico e gráfico de progresso | automatizado ⚠ revalidar (6 artefato(s)) | 15/15 | E14 2026-12-18 `7f6c61b` Local macOS: JVM (Gradle) e Vitest: passou | [RF-SAU-PROGRESSO-002.md](progresso/RF-SAU-PROGRESSO-002.md) |
| RF-SAU-PROGRESSO-003 | Editar registro | automatizado ⚠ revalidar (6 artefato(s)) | 10/10 | E14 2026-12-18 `7f6c61b` Local macOS: JVM (Gradle) e Vitest: passou | [RF-SAU-PROGRESSO-003.md](progresso/RF-SAU-PROGRESSO-003.md) |
| RF-SAU-PROGRESSO-004 | Excluir registro | automatizado ⚠ revalidar (5 artefato(s)) | 10/10 | E14 2026-12-18 `7f6c61b` Local macOS: JVM (Gradle) e Vitest: passou | [RF-SAU-PROGRESSO-004.md](progresso/RF-SAU-PROGRESSO-004.md) |
| RF-SAU-PROGRESSO-005 | Registrar medida sem objetivo | automatizado ⚠ revalidar (6 artefato(s)) | 15/15 | E14 2026-12-18 `7f6c61b` Local macOS: JVM (Gradle) e Vitest: passou | [RF-SAU-PROGRESSO-005.md](progresso/RF-SAU-PROGRESSO-005.md) |
| RF-SAU-PROGRESSO-006 | Registrar progresso de um dependente e do próprio dependente com conta | automatizado ⚠ revalidar (5 artefato(s)) | 20/20 | E15 2026-12-18 `7f6c61b` Local macOS: JVM (Gradle) e Vitest: passou | [RF-SAU-PROGRESSO-006.md](progresso/RF-SAU-PROGRESSO-006.md) |
| RF-SAU-PROGRESSO-007 | Registrar uma avaliação corporal (várias medidas na mesma data; 3 ou 7 dobras, circunferências) | automatizado ⚠ revalidar (4 artefato(s)) | 30/30 | E15 2026-12-18 `7f6c61b` Local macOS: JVM (Gradle) e Vitest: passou | [RF-SAU-PROGRESSO-007.md](progresso/RF-SAU-PROGRESSO-007.md) |
| RF-SAU-PROGRESSO-008 | Gordura corporal estimada pelas dobras | automatizado ⚠ revalidar (3 artefato(s)) | 25/25 | E15 2026-12-18 `7f6c61b` Local macOS: JVM (Gradle) e Vitest: passou | [RF-SAU-PROGRESSO-008.md](progresso/RF-SAU-PROGRESSO-008.md) |
| RF-SAU-PROGRESSO-009 | Peso e medidas na unidade do usuário | em andamento | 28/28 | E2 2026-12-19 `39aa33f` Local (Vitest): passou | [RF-SAU-PROGRESSO-009.md](progresso/RF-SAU-PROGRESSO-009.md) |

### `treinos`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-SAU-TREINO-001 | Listar os treinos do membro | automatizado ⚠ revalidar (8 artefato(s)) | 15/15 | E9 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-TREINO-001.md](treinos/RF-SAU-TREINO-001.md) |
| RF-SAU-TREINO-002 | Ver treino | automatizado ⚠ revalidar (9 artefato(s)) | 5/5 | E9 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-TREINO-002.md](treinos/RF-SAU-TREINO-002.md) |
| RF-SAU-TREINO-003 | Criar treino | automatizado ⚠ revalidar (3 artefato(s)) | 47/47 | E14 2026-12-23 `463103d` Local Linux (nuvem): Vitest (web-app: workouts 304, goals 116, ui-web 92), teclado 16 e capturas no Chromium: passou | [RF-SAU-TREINO-003.md](treinos/RF-SAU-TREINO-003.md) |
| RF-SAU-TREINO-004 | Editar treino | automatizado ⚠ revalidar (8 artefato(s)) | 6/6 | E9 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-TREINO-004.md](treinos/RF-SAU-TREINO-004.md) |
| RF-SAU-TREINO-005 | Excluir treino | automatizado ⚠ revalidar (7 artefato(s)) | 6/6 | E9 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-TREINO-005.md](treinos/RF-SAU-TREINO-005.md) |
| RF-SAU-TREINO-006 | Plano semanal de treinos | automatizado ⚠ revalidar (9 artefato(s)) | 23/23 | E9 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-TREINO-006.md](treinos/RF-SAU-TREINO-006.md) |
| RF-SAU-TREINO-007 | Registrar sessão de treino realizada | automatizado ⚠ revalidar (2 artefato(s)) | 28/28 | E12 2026-12-23 `7b18ad1` Local Linux (Vitest; capturas no Chromium): passou | [RF-SAU-TREINO-007.md](treinos/RF-SAU-TREINO-007.md) |
| RF-SAU-TREINO-008 | Gerenciar os treinos de um dependente | automatizado ⚠ revalidar (10 artefato(s)) | 15/15 | E10 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-TREINO-008.md](treinos/RF-SAU-TREINO-008.md) |
| RF-SAU-TREINO-009 | Adulto vê e edita os treinos de outro adulto (sem delegação) | automatizado | 1/1 | E1 2026-12-12 `23ebc0c` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android): passou | [RF-SAU-TREINO-009.md](treinos/RF-SAU-TREINO-009.md) |
| RF-SAU-TREINO-010 | Plano de treino por estrutura (ciclo com folgas) | automatizado ⚠ revalidar (1 artefato(s)) | 45/45 | E11 2026-12-23 `4a103ff` Local Linux (nuvem): Vitest (serviço: command-side 245, query-side 100; web-app: workouts 301, goals 116, ui-web 92), teclado e capturas no Chromium: passou | [RF-SAU-TREINO-010.md](treinos/RF-SAU-TREINO-010.md) |
| RF-SAU-TREINO-011 | Alvo por série (repetições e carga diferentes em cada série) | automatizado ⚠ revalidar (11 artefato(s)) | 15/15 | E10 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-TREINO-011.md](treinos/RF-SAU-TREINO-011.md) |
| RF-SAU-TREINO-012 | Reordenar exercícios do treino | automatizado ⚠ revalidar (4 artefato(s)) | 20/20 | E13 2026-12-20 `a2956f5` Local macOS: swift test (iOS: core 114, workouts 182, goals 104) e snapshots no simulador (88); Vitest (web-app: workouts 275, goals 115) e teclado (16): passou | [RF-SAU-TREINO-012.md](treinos/RF-SAU-TREINO-012.md) |
| RF-SAU-TREINO-013 | Agrupar exercícios em superset | automatizado ⚠ revalidar (9 artefato(s)) | 15/15 | E9 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-TREINO-013.md](treinos/RF-SAU-TREINO-013.md) |
| RF-SAU-TREINO-014 | Trocar um exercício do treino por outro equivalente | automatizado ⚠ revalidar (11 artefato(s)) | 13/13 | E13 2026-12-19 `9af3705` Local macOS: Gradle JVM (Android, 753 testes) e Vitest (web-app: treinos 248, objetivos 105, ui-web 90): passou | [RF-SAU-TREINO-014.md](treinos/RF-SAU-TREINO-014.md) |
| RF-SAU-TREINO-015 | Descanso por exercício e duração estimada do treino | automatizado ⚠ revalidar (6 artefato(s)) | 12/12 | E13 2026-12-20 `a2956f5` Local macOS: swift test (iOS: core 114, workouts 182, goals 104) e snapshots no simulador (88); Vitest (web-app: workouts 275, goals 115) e teclado (16): passou | [RF-SAU-TREINO-015.md](treinos/RF-SAU-TREINO-015.md) |
| RF-SAU-TREINO-016 | Copiar treino ou plano para outro membro da família | automatizado ⚠ revalidar (7 artefato(s)) | 21/21 | E10 2026-12-17 `b78968c` Local (JVM, Gradle): passou | [RF-SAU-TREINO-016.md](treinos/RF-SAU-TREINO-016.md) |
| RF-SAU-TREINO-017 | Tirar um treino do plano de treino | em andamento ⚠ revalidar (2 artefato(s)) | 9/9 | E2 2026-12-20 `5fea750` Local (Vitest; capturas no Chromium): passou | [RF-SAU-TREINO-017.md](treinos/RF-SAU-TREINO-017.md) |
| RF-SAU-TREINO-018 | Planos de treino da família: arquivar, escolher e excluir | em andamento ⚠ revalidar (3 artefato(s)) | 19/19 | E3 2026-12-19 `4c6e14b` Local (Vitest): passou | [RF-SAU-TREINO-018.md](treinos/RF-SAU-TREINO-018.md) |
| RF-SAU-TREINO-019 | Padrões de série do membro | não iniciado | — | — | — |
