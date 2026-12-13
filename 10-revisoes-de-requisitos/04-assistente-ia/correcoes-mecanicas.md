---
id: REV-IA-CORRECOES-MECANICAS
status: registro
deriva_de: [08-governanca/backlog/divergencias.md, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md]
afeta: [10-revisoes-de-requisitos/04-assistente-ia/estado.json]
atualizado: 2026-12-13
---

# Correções mecânicas — 04-assistente-ia

Itens aprovados que mudaram só para obedecer a algo já aprovado, sem escolha nova (`AGENTS.md`, seção 7, regra 21). A aprovação continuou valendo, sem rodada. O responsável lê esta lista depois e pode desfazer qualquer linha: basta dizer qual, e o item volta para uma rodada (`revisao_requisitos.py reabrir`).

| Data | Item | Divergência | Regra que já decidia | O que mudou | Hash |
|---|---|---|---|---|---|
| 2026-12-13 | Tela assistente-ia/AcoesDoAssistente | DIV-088 | DEC-003: vale o RF aprovado | RF-IA-LIMITES-013 mudou só o rótulo da linha escrita pela ferramenta (observado em uso, ADR-0053); a tela não muda | `53c5f035` → `53c5f035` |
| 2026-12-13 | Artefato ART-TEXTOS | DIV-089 | DEC-122: textos do 03 (r13) e de dependentes do 01 (r11, r12, r15) já aprovados; nenhuma chave do 04 mudou | — | `d39e5cf5` → `a735f85b` |
