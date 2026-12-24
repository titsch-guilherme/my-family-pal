---
id: REV-APP-CORRECOES-MECANICAS
status: registro
deriva_de: [08-governanca/backlog/divergencias.md, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md]
afeta: [10-revisoes-de-requisitos/00-compartilhado/estado.json]
atualizado: 2026-12-24
---

# Correções mecânicas — 00-compartilhado

Itens aprovados que mudaram só para obedecer a algo já aprovado, sem escolha nova (`AGENTS.md`, seção 7, regra 21). A aprovação continuou valendo, sem rodada. O responsável lê esta lista depois e pode desfazer qualquer linha: basta dizer qual, e o item volta para uma rodada (`revisao_requisitos.py reabrir`).

| Data | Item | Divergência | Regra que já decidia | O que mudou | Hash |
|---|---|---|---|---|---|
| 2026-12-12 | Artefato ART-TEXTOS | DIV-013 | DEC-054: o catálogo ganhou só as chaves do módulo 02, tiradas das telas aprovadas; nenhum texto deste módulo mudou | 322 chaves novas do módulo 02 (grupos nutrition, addFood, foods, diary, targets, restrictions, recipes, menu); nenhuma chave existente alterada | `fe4b6a2f` → `f1802975` |
| 2026-12-14 | Artefato ART-TEXTOS | DIV-152 | DEC-334: só destinos novos em chaves já aprovadas | menu.rangeSameMonth e menu.rangeTwoMonths ganham os destinos de receitas (web, android, ios); textos iguais | `0952bf9d` → `e9017f9c` |
| 2026-12-14 | Artefato ART-TEXTOS | DIV-153 | DEC-290 e DEC-334: união mecânica de duas versões aprovadas | Merge da main no PR 134: o catálogo junta a r26 do 01 e a r10 do 00 / rodadas do 07, sem chave nova nem valor diferente | `451a91a9` → `e2027342` |
| 2026-12-16 | Artefato ART-TEXTOS | DIV-157 | DEC-575: textos da pergunta de descarte aprovados; TecladoEFolhas aprovado na r14 | três textos sheet.* e "Pular" do descanso em uma linha | `19f43b12` → `8998e08e` |
| 2026-12-16 | Artefato ART-TEXTOS | DIV-157 | DEC-575: textos da folha já aprovados; Pular vem do TecladoEFolhas aprovado na r14 | Destino do iOS em quatro textos já aprovados (sheet.* e Pular); textos iguais | `8998e08e` → `12704c01` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-159 | DEC-635: pergunta de descarte aprovada na r15; textos e dados do módulo 03 aprovados nas r22 a r25 | sheet.discardTitle com o texto aprovado; chaves e dados de exemplo do módulo 03; nenhum outro texto do 00 mudou | `8998e08e` → `fcb73343` |
| 2026-12-17 | Artefato ART-DADOS-EXEMPLO | DIV-159 | DEC-635: pergunta de descarte aprovada na r15; textos e dados do módulo 03 aprovados nas r22 a r25 | sheet.discardTitle com o texto aprovado; chaves e dados de exemplo do módulo 03; nenhum outro texto do 00 mudou | `c47e7459` → `c52561f6` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-157 | DEC-575 e DEC-635: textos da folha e Pular já aprovados (r14 e r15) | Destino do Android em quatro textos já aprovados (sheet.* e Pular), refeito sobre a main; textos iguais | `fcb73343` → `4bd3a7fe` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-157 | DEC-575 e DEC-635: só destino novo em texto já aprovado | 'Navegação principal' (shell.mainNavigation) ganha o destino do Android, para o leitor de tela (RF-APP-NAV-004 C02); texto igual | `4bd3a7fe` → `5acb9f8a` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-157, DIV-167 | DEC-565, DEC-575 e DEC-635: junção dos textos já aprovados dos PRs 282 e 265 | Junção dos destinos e textos já aprovados no catálogo (PR 282 com a main do PR 265) | `5acb9f8a` → `da2d5f00` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-168 | DEC-003: texto já aprovado, só destino novo | common.network também no plano de treino do Android, quando a nova ordem não é salva (achado 6 da revisão do PR 282) | `da2d5f00` → `72cce8f6` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-157, DIV-167 | DEC-565, DEC-575 e DEC-635: junção dos textos já aprovados dos PRs 264 e 265 | Junção dos destinos e textos já aprovados no catálogo (PR 264 com a main do PR 265) | `5acb9f8a` → `abeb51a9` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-157, DIV-167, DIV-168 | DEC-003, DEC-565, DEC-575 e DEC-635: junção dos textos já aprovados dos PRs 264, 265 e 282 | Junção do catálogo dos PRs 264 e 282; nenhum texto muda | `abeb51a9` → `72cce8f6` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-172 | DEC-003: o texto já estava aprovado e só ganhou destino no web | common.retry (Tentar de novo) também vai para treinos e objetivos do web; nenhum texto mudou | `abeb51a9` → `dbf5b237` |
| 2026-12-18 | Tela compartilhado/NavegacaoPrincipal | DIV-331 | DEC-761: Personalizar navegação fica dentro de Preferências (IDF-P-25 da r27, Preferencias aprovado na r28) | Estado perfilPreferencias passa a mostrar a tela Preferências (Idioma, Unidades, Personalizar navegação) como no protótipo do 01 | `43a54089` → `2660f4a6` |
| 2026-12-18 | Tela compartilhado/NavegacaoPrincipal | DIV-331 | DEC-761: as telas do 01 aprovadas na r27/r28 valem nos protótipos que as repetem | telaInterna com a zona de perigo do PerfilAdulto e dependente com a entrada Preferências do InicioDependente | `2660f4a6` → `716e1995` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-157 | DEC-575: textos da folha já aprovados; Pular vem do TecladoEFolhas aprovado na r14 | Destino do iOS em quatro textos já aprovados (sheet.* e Pular), de novo sobre a main; textos iguais | `fcb73343` → `09994950` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-157 | DEC-632: Próximo vem do TecladoEFolhas (treinoTecladoIphone) aprovado na r15 | Chave keyboard.next (Próximo), só no iOS; nenhum texto existente mudou | `09994950` → `a3b1cbd5` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-157 | DEC-575, DEC-635 e DEC-632: textos da folha, Pular e Próximo já aprovados (r14 e r15) | Destino do iOS em quatro textos já aprovados e a chave keyboard.next (Próximo), refeito sobre a main com o PR 265; nenhum texto existente mudou | `5acb9f8a` → `fda7e6e5` |
| 2026-12-17 | Artefato ART-TEXTOS | DIV-157 | DEC-575, DEC-635 e DEC-632: textos da folha, Pular e Próximo já aprovados (r14 e r15) | Destino do iOS em quatro textos já aprovados e a chave keyboard.next (Próximo), de novo sobre a main com os PRs 264 e 265; nenhum texto existente mudou | `abeb51a9` → `d9d98416` |
| 2026-12-19 | Tela compartilhado/NavegacaoPrincipal | DIV-335 | DEC-526 (2): o Diário é a primeira aba da Alimentação | NavegacaoPrincipal com o Diário primeiro (DEC-526) | `716e1995` → `80f0209a` |
| 2026-12-22 | Artefato ART-DADOS-EXEMPLO | DIV-370 | DEC-315: painel do Início aprovado na r11 do 07 | Dados de exemplo do painel do Início (07-inicio.json) no artefato de todos os módulos; nenhum dado de outro módulo mudou | `94493612` → `aa1e453f` |
| 2026-12-24 | Artefato ART-DADOS-EXEMPLO | DIV-1371 | DEC-054: correção mecânica; o módulo 09 foi aprovado na r01 (DEC-1373) | Dados de exemplo do onboarding (09-onboarding.json, sem respostas) no artefato de todos os módulos; nenhum dado de outro módulo mudou | `5945e523` → `db936a4e` |
