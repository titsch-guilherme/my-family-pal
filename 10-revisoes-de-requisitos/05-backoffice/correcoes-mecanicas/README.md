---
id: REV-BKO-CORRECOES-MECANICAS
status: registro
deriva_de: [08-governanca/backlog/divergencias.md, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md]
afeta: [10-revisoes-de-requisitos/05-backoffice/estado.json]
atualizado: 2026-12-23
---

# Correções mecânicas — 05-backoffice

Itens aprovados que mudaram só para obedecer a algo já aprovado, sem escolha nova (`AGENTS.md`, seção 7, regra 21). A aprovação continuou valendo, sem rodada. O responsável lê esta lista depois e pode desfazer qualquer linha: basta dizer qual, e o item volta para uma rodada (`revisao_requisitos.py reabrir`).

As correções até 2026-12-24 estão na tabela abaixo. As novas ficam nesta pasta, um arquivo por correção, gravado pelo `revisao_requisitos.py recarimbar` (`DEC-1360`).

| Data | Item | Divergência | Regra que já decidia | O que mudou | Hash |
|---|---|---|---|---|---|
| 2026-12-23 | Tela backoffice/FichaFamilia | DIV-514 | DEC-054: correção mecânica; o app não guarda gênero e vale o texto do catálogo (DIV-017) | Textos sem gênero para pessoas em três telas do backoffice | `ab77f525` → `73493217` |
| 2026-12-23 | Tela backoffice/FichaUsuario | DIV-514 | DEC-054: correção mecânica; o app não guarda gênero e vale o texto do catálogo (DIV-017) | Textos sem gênero para pessoas em três telas do backoffice | `34996b39` → `3391510e` |
| 2026-12-23 | Tela backoffice/Operadores | DIV-514 | DEC-054: correção mecânica; o app não guarda gênero e vale o texto do catálogo (DIV-017) | Textos sem gênero para pessoas em três telas do backoffice | `a4ef80a1` → `67f51870` |
| 2026-12-23 | Artefato ART-TEXTOS | DIV-513 | DEC-054: correção mecânica; textos e dados vêm dos protótipos aprovados do 05 | Entraram os textos e os dados de exemplo do backoffice; nada de outro módulo mudou | `85ea55f4` → `55d1ecf8` |
| 2026-12-23 | Artefato ART-DADOS-EXEMPLO | DIV-513 | DEC-054: correção mecânica; textos e dados vêm dos protótipos aprovados do 05 | Entraram os textos e os dados de exemplo do backoffice; nada de outro módulo mudou | `aa1e453f` → `b56dcd88` |
| 2026-12-23 | Tela backoffice/UsoDoAssistente | DIV-515 | DEC-1011: o cenário cita o rótulo da tela aprovada; a tela e os fluxos não mudam | Os RFs passaram a citar o rótulo que a tela já tinha | `d5494f47` → `d5494f47` |
| 2026-12-23 | Fluxo backoffice/01-atender-suporte | DIV-515 | DEC-1011: o cenário cita o rótulo da tela aprovada; a tela e os fluxos não mudam | Os RFs passaram a citar o rótulo que a tela já tinha | `03634ee6` → `03634ee6` |
| 2026-12-23 | Fluxo backoffice/03-calibrar-assistente | DIV-515 | DEC-1011: o cenário cita o rótulo da tela aprovada; a tela e os fluxos não mudam | Os RFs passaram a citar o rótulo que a tela já tinha | `63e21bbd` → `63e21bbd` |
| 2026-12-23 | Artefato ART-TEXTOS | DIV-513 | DEC-054: correção mecânica; textos e dados vêm dos protótipos aprovados do 05 | Junção com a main: textos e dados do backoffice somados aos do assistente e dos outros módulos | `55d1ecf8` → `ba41e217` |
| 2026-12-23 | Artefato ART-DADOS-EXEMPLO | DIV-513 | DEC-054: correção mecânica; textos e dados vêm dos protótipos aprovados do 05 | Junção com a main: textos e dados do backoffice somados aos do assistente e dos outros módulos | `0e5f6a9e` → `8dea3f23` |
| 2026-12-23 | Artefato ART-TEXTOS | DIV-513 | DEC-054: correção mecânica; nenhum texto mudou | Junção com a main (PR 384): dois textos do treino passam a ser usados também no iPhone; nenhum texto mudou | `ba41e217` → `1ebc4632` |
