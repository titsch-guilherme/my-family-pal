---
id: REV-SAU-CORRECOES-MECANICAS
status: registro
deriva_de: [08-governanca/backlog/divergencias.md, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md]
afeta: [10-revisoes-de-requisitos/03-saude-e-exercicios/estado.json]
atualizado: 2026-12-24
---

# Correções mecânicas — 03-saude-e-exercicios

Itens aprovados que mudaram só para obedecer a algo já aprovado, sem escolha nova (`AGENTS.md`, seção 7, regra 21). A aprovação continuou valendo, sem rodada. O responsável lê esta lista depois e pode desfazer qualquer linha: basta dizer qual, e o item volta para uma rodada (`revisao_requisitos.py reabrir`).

| Data | Item | Divergência | Regra que já decidia | O que mudou | Hash |
|---|---|---|---|---|---|
| 2026-12-13 | Artefato ART-TEXTOS | DIV-083 | DEC-122: mudanças do catálogo e dos dados de exemplo já decididas (PR 62, r07 do 02 e DEC-061, RN-SAU-PROGRESSO-010, r13 do 03) | Catálogo com chaves do 01 da main, assessment.errorUnder18 e sem assessment.age/ageUnit; dados de exemplo do 02 da r07 | `0c97799e` → `f9dafa35` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-167 | DEC-565 (item k), DEC-575 e DEC-635: textos já decididos pelo responsável | Um texto do treino e os textos da r15 do módulo 00, vindos da main | `fcb73343` → `47f78f3e` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-168 | DEC-565: textos do treino já decididos; o mesmo texto aprovado passou a existir também no Android | workouts.timeOf ganhou o destino Android; nenhum texto mudou | `47f78f3e` → `727b725c` |
| 2026-12-17 | Tela saude-e-exercicios/BibliotecaExercicios | DIV-169 | DEC-641: tela em inglês aprovada pelo responsável | Estado ingles (busca com o aparelho em inglês), aprovado por Guilherme em 2026-12-17 18:08 UTC; os outros estados não mudam | `e66aab34` → `17035746` |
| 2026-12-17 | Tela saude-e-exercicios/TreinosPlano | DIV-171 | DEC-642: três desenhos de treino aprovados pelo responsável | Estados arrastar, historicoMembro e primeiraVez, aprovados por Guilherme em 2026-12-17 21:02 UTC; os outros estados não mudam | `08eaf45a` → `b6970de6` |
| 2026-12-17 | Tela saude-e-exercicios/BibliotecaExercicios | DIV-171 | DEC-642: três desenhos de treino aprovados pelo responsável | Estados arrastar, historicoMembro e primeiraVez, aprovados por Guilherme em 2026-12-17 21:02 UTC; os outros estados não mudam | `17035746` → `6186bb39` |
| 2026-12-17 | Tela saude-e-exercicios/ExecucaoTreino | DIV-171 | DEC-642: três desenhos de treino aprovados pelo responsável | Estados arrastar, historicoMembro e primeiraVez, aprovados por Guilherme em 2026-12-17 21:02 UTC; os outros estados não mudam | `a8eae146` → `312d0c84` |
| 2026-12-18 | Tela saude-e-exercicios/Objetivos | DIV-170 | DEC-643: estados outroAdulto e dependenteProprio desenhados e aprovados pelo Guilherme em 2026-12-17; o aviso de saúde é do responsável | — | `2e5e69d4` → `3f3266cf` |
| 2026-12-18 | Tela saude-e-exercicios/BibliotecaExercicios | DIV-234 | DEC-646: o catálogo de exercícios de 2026-12-19 aprovado na r27 | Linhas dos estados lista, ingles, filtro e trocar da BibliotecaExercicios seguem o catálogo novo | `1a1d8ab3` → `e447aa18` |
| 2026-12-18 | Tela saude-e-exercicios/TreinosPlano | DIV-235 | DEC-646: o catálogo de exercícios de 2026-12-19 aprovado na r27 | Sugestões e buscas dos estados de troca e de adicionar na hora seguem o catálogo novo | `b6970de6` → `19936987` |
| 2026-12-18 | Tela saude-e-exercicios/ExecucaoTreino | DIV-235 | DEC-646: o catálogo de exercícios de 2026-12-19 aprovado na r27 | Sugestões e buscas dos estados de troca e de adicionar na hora seguem o catálogo novo | `312d0c84` → `29f12d11` |
| 2026-12-19 | Tela saude-e-exercicios/BibliotecaExercicios | DIV-234, DIV-235 | DEC-646: o catálogo de exercícios de 2026-12-19 aprovado na r27 | Merge da main na r31 (PR 381): as telas aprovadas na r31 recebem as linhas do catálogo novo que a main já tinha (DIV-234 e DIV-235); nenhum estado da r31 muda | `3a488a8c` → `0e99faf8` |
| 2026-12-19 | Tela saude-e-exercicios/TreinosPlano | DIV-234, DIV-235 | DEC-646: o catálogo de exercícios de 2026-12-19 aprovado na r27 | Merge da main na r31 (PR 381): as telas aprovadas na r31 recebem as linhas do catálogo novo que a main já tinha (DIV-234 e DIV-235); nenhum estado da r31 muda | `10ded26e` → `b08667f0` |
| 2026-12-20 | Tela saude-e-exercicios/BibliotecaExercicios | DIV-345 | DEC-054: as duas mudanças já foram aprovadas, na r28 (unidades) e na r31 (Treinos); o merge só as junta | Merge da main no PR 375: a linha de requisitos das unidades (r28) junto com as mudanças da r31; nenhum estado muda | `4c52150e` → `ce079c51` |
| 2026-12-20 | Tela saude-e-exercicios/Objetivos | DIV-345 | DEC-054: as duas mudanças já foram aprovadas, na r28 (unidades) e na r31 (Treinos); o merge só as junta | Merge da main no PR 375: a linha de requisitos das unidades (r28) junto com as mudanças da r31; nenhum estado muda | `3e59e6f3` → `ef6feba9` |
| 2026-12-20 | Tela saude-e-exercicios/TreinosPlano | DIV-345 | DEC-054: as duas mudanças já foram aprovadas, na r28 (unidades) e na r31 (Treinos); o merge só as junta | Merge da main no PR 375: a linha de requisitos das unidades (r28) junto com as mudanças da r31; nenhum estado muda | `02fe7525` → `6f5c63e8` |
| 2026-12-20 | Tela saude-e-exercicios/ExecucaoTreino | DIV-345 | DEC-054: as duas mudanças já foram aprovadas, na r28 (unidades) e na correção DIV-235 (DEC-646); o merge só as junta | Merge da main no PR 375: as unidades da r28 junto com as linhas do catálogo novo (DIV-235); nenhum estado muda | `a5a528c3` → `287139c1` |
| 2026-12-23 | Tela saude-e-exercicios/TreinosPlano | DIV-530 | DEC-054: rodada r33 do 03 (2026-12-20), 3 de 3 decididos pelo responsável; o protótipo segue o RF aprovado | Troca de modelo de volta em acoesPlano, treinos dos planos guardados em Treinos livres e aviso de semPlano acima da TabBar; os outros estados não mudam | `6f5c63e8` → `f4f18a38` |
| 2026-12-23 | Tela saude-e-exercicios/TreinosPlano | DIV-531 | DEC-003: valem a regra (RN-SAU-TREINO-010) e o componente aprovados | Registro rápido: o próximo dia pula a folga (Dia 5), a duração é a estimada do treino (62 min) e a data usa o DatePicker | `f4f18a38` → `caa361d9` |
| 2026-12-23 | Tela saude-e-exercicios/BibliotecaExercicios | DIV-534 | DEC-003: valem os RFs aprovados (EXERCICIO-001 C07 e EXERCICIO-003 C04) | A dica do atalho deixa de ocupar a altura da tela: os filtros escolhidos e a lista voltam a aparecer; o conteúdo não muda | `ce079c51` → `4daa60d8` |
| 2026-12-23 | Tela saude-e-exercicios/TreinosPlano | DIV-533 | DEC-003: valem os cenários aprovados de RF-SAU-TREINO-003, -006 e -010 | Novo treino: botão "Usar um treino que já existe" e o estado novoTreinoSemPlano; os outros estados não mudam | `caa361d9` → `ae9fbef8` |
| 2026-12-23 | Pergunta em aberto SAU-P-30 | DIV-1150 | DEC-054: a linha passou a registrar a decisão já aprovada na rodada (DEC-1150 e DEC-1151) | sugestão trocada pela decisão da r34 | `72f58702` → `3503d516` |
| 2026-12-23 | Pergunta em aberto SAU-P-31 | DIV-1150 | DEC-054: a linha passou a registrar a decisão já aprovada na rodada (DEC-1150 e DEC-1151) | sugestão trocada pela decisão da r34 | `b58a04c0` → `88d752d4` |
| 2026-12-23 | Artefato ART-TEXTOS | DIV-340, DIV-341 | DEC-054: dois textos já aprovados ganharam o destino iOS no PR 384; nenhum texto mudou | merge da main (PR 384): destino ios:workouts em session.suggestKeepNewLoadWhy e session.setRemoved | `ab27610d` → `18eb75da` |
| 2026-12-24 | Artefato ART-TEXTOS | DIV-1151 | DEC-054: o merge junta textos já aprovados, os da r34 do 03 e os da main | merge da main no PR 443: os 14 textos dos padrões de série somados aos da main; nenhum texto novo | `18eb75da` → `a62b8d30` |
