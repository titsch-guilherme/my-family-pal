---
id: REV-INI-CORRECOES-MECANICAS
status: registro
deriva_de: [08-governanca/backlog/divergencias.md, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md]
afeta: [10-revisoes-de-requisitos/07-inicio/estado.json]
atualizado: 2026-12-24
---

# Correções mecânicas — 07-inicio

Itens aprovados que mudaram só para obedecer a algo já aprovado, sem escolha nova (`AGENTS.md`, seção 7, regra 21). A aprovação continuou valendo, sem rodada. O responsável lê esta lista depois e pode desfazer qualquer linha: basta dizer qual, e o item volta para uma rodada (`revisao_requisitos.py reabrir`).

As correções até 2026-12-24 estão na tabela abaixo. As novas ficam nesta pasta, um arquivo por correção, gravado pelo `revisao_requisitos.py recarimbar` (`DEC-1360`).

| Data | Item | Divergência | Regra que já decidia | O que mudou | Hash |
|---|---|---|---|---|---|
| 2026-12-23 | Artefato ART-TEXTOS | DIV-532, DIV-535, DIV-536 | DEC-810: os textos novos da r31 do 03 entram no catálogo nos PRs de código de cada capacidade | Entram 48 chaves de Treinos, só do web (biblioteca, registrar como feito, Novo treino e Criar plano), 7 delas sem desenho no protótipo (nota, recusas e falhas: DIV-532 e DIV-536). Em 26 chaves só o destino muda: 16 do DatePicker passam a valer também para Treinos no web, e 10 de Treinos deixam o web, que passa a mostrar "plano de treino" por extenso e "By structure" no lugar de "Rotation". Nenhuma chave que já existia mudou de texto. O `estado.json` já aceitava este conteúdo pelo recarimbo do PR 437 (DIV-513), que o juntou aos textos do backoffice sem descrevê-lo; esta linha o descreve | `85ea55f4` → `1ebc4632` |
| 2026-12-23 | Artefato ART-TEXTOS | DIV-340, DIV-341 | DEC-565: o iPhone mostra a mesma indicação do Android e do web, com o texto já aprovado | Dois textos da execução do treino (session.suggestKeepNewLoadWhy e session.setRemoved) passam a valer também para o iPhone; só o destino muda, nenhum texto mudou. O `estado.json` já aceitava este conteúdo pelo recarimbo do PR 437 (DIV-513), que o juntou aos textos do backoffice sem descrevê-lo; esta linha o descreve | `85ea55f4` → `1ebc4632` |
| 2026-12-23 | Artefato ART-TEXTOS | DIV-538 | DEC-810: os textos novos da r31 do 03 entram no catálogo nos PRs de código de cada capacidade | Um texto novo do web, workouts.placeRefused: no Novo treino, quando o serviço recusa o lugar no plano, o app avisa e o treino pode ser salvo como livre. Nenhum texto existente mudou. | `1ebc4632` → `fd9e1d08` |
| 2026-12-23 | Artefato ART-TEXTOS | DIV-1185 | DEC-003: valem o RF aprovado (ALIMENTO-019) e os textos da tela aprovada | Textos do "No cardápio" do alimento e da porção de um alimento no cardápio, só do web; nenhum texto existente mudou | `fd9e1d08` → `59aef99c` |
| 2026-12-24 | Artefato ART-TEXTOS | DIV-375 | DEC-319 (INI-P-25, r11 do 07): o painel substitui a tela Inicio no web; nenhum texto mudou, só os destinos, e saíram dois textos sem uso | — | `59aef99c` → `0d890cc4` |
| 2026-12-24 | Artefato ART-TEXTOS | DIV-1186 | DEC-003: valem a regra (RN-ALI-CARDAPIO-015) e a tela aprovadas | Textos de fechar e empilhar os avisos do cardápio, só do web; o singular "Mais 1 aviso" não está no protótipo; nenhum texto existente mudou | `0d890cc4` → `9be5f238` |
| 2026-12-24 | Artefato ART-TEXTOS | DIV-502 | DEC-003: o texto segue o requisito e o componente aprovados | Destino web:assistant em textos que o assistente reusa e dois textos só para o leitor de tela (assistant.said.*); nenhum texto existente mudou | `9be5f238` → `68573da8` |
| 2026-12-24 | Artefato ART-TEXTOS | DIV-1185 | DEC-1187: a frase de ajuda do No cardápio perde o artigo antes do nome do alimento | Um texto do web, foods.menuMealsHint em pt-BR: sai o artigo antes do nome do alimento; nenhum outro texto mudou | `68573da8` → `0e24e2cc` |
