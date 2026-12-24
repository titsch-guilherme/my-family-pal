---
id: REV-IA-CORRECOES-MECANICAS
status: registro
deriva_de: [08-governanca/backlog/divergencias.md, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md]
afeta: [10-revisoes-de-requisitos/04-assistente-ia/estado.json]
atualizado: 2026-12-24
---

# Correções mecânicas — 04-assistente-ia

Itens aprovados que mudaram só para obedecer a algo já aprovado, sem escolha nova (`AGENTS.md`, seção 7, regra 21). A aprovação continuou valendo, sem rodada. O responsável lê esta lista depois e pode desfazer qualquer linha: basta dizer qual, e o item volta para uma rodada (`revisao_requisitos.py reabrir`).

As correções até 2026-12-24 estão na tabela abaixo. As novas ficam nesta pasta, um arquivo por correção, gravado pelo `revisao_requisitos.py recarimbar` (`DEC-1360`).

| Data | Item | Divergência | Regra que já decidia | O que mudou | Hash |
|---|---|---|---|---|---|
| 2026-12-13 | Tela assistente-ia/AcoesDoAssistente | DIV-088 | DEC-003: vale o RF aprovado | RF-IA-LIMITES-013 mudou só o rótulo da linha escrita pela ferramenta (observado em uso, ADR-0053); a tela não muda | `53c5f035` → `53c5f035` |
| 2026-12-13 | Artefato ART-TEXTOS | DIV-089 | DEC-122: textos do 03 (r13) e de dependentes do 01 (r11, r12, r15) já aprovados; nenhuma chave do 04 mudou | — | `d39e5cf5` → `a735f85b` |
| 2026-12-14 | Artefato ART-DADOS-EXEMPLO | DIV-154 | DEC-435: RN-IA-LIMITES-007 e IA-P-19 já decidem o prazo do cartão pendente | 17 cartões pendentes dos dados de exemplo do 04 ganharam expiresAt (createdAt + 5 min na confirmação, + 30 min na proposta) | `731b892c` → `01ce53f4` |
| 2026-12-22 | Pergunta em aberto IA-P-30 | DIV-360 | DEC-054: a linha passou a registrar a decisão já aprovada na rodada | decisão do responsável registrada na própria linha da pergunta | `e0d386bd` → `ee7cdd1b` |
| 2026-12-22 | Pergunta em aberto IA-P-31 | DIV-360 | DEC-054: a linha passou a registrar a decisão já aprovada na rodada | decisão do responsável registrada na própria linha da pergunta | `9af204cd` → `1475ce47` |
| 2026-12-22 | Pergunta em aberto IA-P-32 | DIV-360 | DEC-054: a linha passou a registrar a decisão já aprovada na rodada | decisão do responsável registrada na própria linha da pergunta | `0d78b741` → `45ad2bec` |
| 2026-12-22 | Tela assistente-ia/HistoricoConversas | DIV-361 | DEC-944: a pessoa liberada vê a entrada Conectar outra IA em Conversas | estado vaziaComMcp: a entrada aparece também sem conversas guardadas | `ab8f8566` → `bc492838` |
| 2026-12-22 | Tela assistente-ia/ConexaoMcp | DIV-361 | DEC-944: tela aprovada, passou para 3-aprovado | só o caminho dos links entre as telas, porque a pasta mudou na aprovação | `610d2aa2` → `ffefb73b` |
| 2026-12-22 | Tela assistente-ia/ConexaoMcp | DIV-362 | DEC-944 e DEC-943: vale o RF-IA-MCP-001 aprovado | RF-IA-MCP-001 citado no README da tela, sem mudar o desenho | `ffefb73b` → `08c5e4ca` |
| 2026-12-22 | Artefato ART-DADOS-EXEMPLO | DIV-362 | DEC-943: vale o RF-IA-MCP-001 aprovado | operador da liberação do MCP nos dados de exemplo, nome já usado no cenário aprovado | `28f70454` → `58e4b226` |
| 2026-12-22 | Tela assistente-ia/ConexaoMcp | DIV-363 | DEC-944: telas aprovadas na r09, com os mesmos valores | dados do MCP no formato do contrato publicado, sem mudar o desenho | `08c5e4ca` → `554e6741` |
| 2026-12-22 | Artefato ART-DADOS-EXEMPLO | DIV-363 | DEC-944: telas aprovadas na r09, com os mesmos valores | dados do MCP no formato do contrato publicado, sem mudar o desenho | `3d0ae452` → `94493612` |
| 2026-12-22 | Pergunta em aberto IA-P-33 | DIV-365 | DEC-054: a linha passou a registrar a decisão já aprovada na rodada | sugestão trocada pela decisão da r11 | `d3bc6671` → `379ad52c` |
| 2026-12-22 | Pergunta em aberto IA-P-34 | DIV-365 | DEC-054: a linha passou a registrar a decisão já aprovada na rodada | sugestão trocada pela decisão da r11 | `88dd50ce` → `9d1f86f1` |
| 2026-12-22 | Tela assistente-ia/ConexaoMcp | DIV-366 | DEC-948: os cenários novos não aparecem nessas telas | telas conferidas contra o RF-IA-MCP-002 da r11, sem mudar o desenho | `554e6741` → `554e6741` |
| 2026-12-22 | Tela assistente-ia/HistoricoConversas | DIV-366 | DEC-948: os cenários novos não aparecem nessas telas | telas conferidas contra o RF-IA-MCP-002 da r11, sem mudar o desenho | `bc492838` → `bc492838` |
| 2026-12-22 | Pergunta em aberto IA-P-35 | DIV-367 | DEC-054: a linha passou a registrar a decisão já aprovada na rodada | sugestão trocada pela decisão da r12 | `dad2fb88` → `cccd7015` |
| 2026-12-23 | Artefato ART-DADOS-EXEMPLO | DIV-500 | DEC-1000: o administrador vê 4 sugestões (RN-IA-CONVERSA-007) | "Registrar meu peso" sai das sugestões iniciais do administrador | `aa1e453f` → `0e5f6a9e` |
| 2026-12-23 | Tela assistente-ia/Assistente | DIV-500 | DEC-1000: o administrador vê 4 sugestões (RN-IA-CONVERSA-007) | "Registrar meu peso" sai das sugestões iniciais do administrador | `4eeb0ef7` → `4291e92c` |
| 2026-12-24 | Tela assistente-ia/ConexaoMcp | DIV-501 | DEC-1050: aviso no centro da janela em qualquer largura; escolha do Guilherme no cartão da revisão do PR 471 (DEC-1003) | o aviso sai da esquerda do conteúdo e vai para o centro da janela em expanded e large, a 24 px de baixo | `b9562efc` → `5252676f` |
| 2026-12-24 | Tela assistente-ia/HistoricoConversas | DIV-501 | DEC-1050: aviso no centro da janela em qualquer largura; escolha do Guilherme no cartão da revisão do PR 471 (DEC-1003) | o aviso sai da esquerda do conteúdo e vai para o centro da janela em expanded e large, a 24 px de baixo | `94474f16` → `05bfe455` |
