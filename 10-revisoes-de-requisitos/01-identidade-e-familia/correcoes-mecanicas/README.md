---
id: REV-IDF-CORRECOES-MECANICAS
status: registro
deriva_de: [08-governanca/backlog/divergencias.md, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md]
afeta: [10-revisoes-de-requisitos/01-identidade-e-familia/estado.json]
atualizado: 2026-12-23
---

# Correções mecânicas — 01-identidade-e-familia

Itens aprovados que mudaram só para obedecer a algo já aprovado, sem escolha nova (`AGENTS.md`, seção 7, regra 21). A aprovação continuou valendo, sem rodada. O responsável lê esta lista depois e pode desfazer qualquer linha: basta dizer qual, e o item volta para uma rodada (`revisao_requisitos.py reabrir`).

As correções até 2026-12-24 estão na tabela abaixo. As novas ficam nesta pasta, um arquivo por correção, gravado pelo `revisao_requisitos.py recarimbar` (`DEC-1360`).

| Data | Item | Divergência | Regra que já decidia | O que mudou | Hash |
|---|---|---|---|---|---|
| 2026-12-13 | Pergunta em aberto IDF-P-07 | DIV-015 | DEC-059: aplicar DIV-015 (PQ-214, qualquer adulto gerencia os dependentes), reaprovado no 01 na r11 | IDF-P-07 e IDF-P-08 passam a registrar a revisão de PQ-214 | `05b3c4a8` → `fa004b01` |
| 2026-12-13 | Pergunta em aberto IDF-P-08 | DIV-015 | DEC-059: aplicar DIV-015 (PQ-214, qualquer adulto gerencia os dependentes), reaprovado no 01 na r11 | IDF-P-07 e IDF-P-08 passam a registrar a revisão de PQ-214 | `17c79872` → `55c1123c` |
| 2026-12-13 | Artefato ART-DADOS-EXEMPLO | DIV-083 | DEC-122: dados de exemplo do 02 aprovados na r07 do 02 (DEC-061) | Dados de exemplo do 02 da r07 | `af941336` → `69e69199` |
| 2026-12-13 | Tela identidade-e-familia/Familia | DIV-150 | DEC-151: o merge junta duas versões aprovadas sem sobreposição | Merge da main no PR 72: Sobre o app (r13) + r14 e dependentes | `62d7cd2f` → `461fe61e` |
| 2026-12-13 | Tela identidade-e-familia/FamiliaAdaptativa | DIV-150 | DEC-151: o merge junta duas versões aprovadas sem sobreposição | Merge da main no PR 72: Sobre o app (r13) + r14 e dependentes | `30e086d9` → `f29d7d81` |
| 2026-12-13 | Tela identidade-e-familia/InicioDependente | DIV-150 | DEC-151: o merge junta duas versões aprovadas sem sobreposição | Merge da main no PR 72: Sobre o app (r13) + r14 e dependentes | `241e06e4` → `775ed4c2` |
| 2026-12-13 | Artefato ART-TEXTOS | DIV-150 | DEC-151: o merge junta duas versões aprovadas sem sobreposição | Merge da main no PR 72: Sobre o app (r13) + r14 e dependentes | `8327a821` → `d06f43a6` |
| 2026-12-13 | Artefato ART-DADOS-EXEMPLO | DIV-150 | DEC-151: o merge junta duas versões aprovadas sem sobreposição | Merge da main no PR 72: Sobre o app (r13) + r14 e dependentes | `69e69199` → `731b892c` |
| 2026-12-13 | Artefato ART-TEXTOS | DIV-151 | DEC-290: o merge da main só junta as chaves aprovadas na r16/r17 (login de teste) e na r18 (Sobre o app) | — | `13f97b8a` → `01f121e0` |
| 2026-12-14 | Artefato ART-TEXTOS | DIV-152 | DEC-334: só destinos novos em chaves já aprovadas | — | `0952bf9d` → `e9017f9c` |
| 2026-12-14 | Artefato ART-TEXTOS | DIV-152 | DEC-334: só destinos novos em chaves já aprovadas | menu.rangeSameMonth e menu.rangeTwoMonths ganham os destinos de receitas depois da aprovação da r26; textos iguais | `7aec572f` → `451a91a9` |
| 2026-12-18 | Componente Sheet (CSS dos protótipos) | DIV-333 | DEC-003: vale o componente aprovado | A alça da folha não encolhe quando o conteúdo bate no teto de 90% (`flex-shrink: 0`); muda só a renderização dos protótipos com folha cheia, como Preferencias · unidadesGranular | — |
| 2026-12-23 | Componente Snackbar | DIV-554 | DEC-1050: o aviso fica no centro da janela, na altura que cada protótipo pede | Posição do aviso na ficha e no mfp-snackbar-host alinhada aos protótipos | `40edabe7` → `4043294f` |
