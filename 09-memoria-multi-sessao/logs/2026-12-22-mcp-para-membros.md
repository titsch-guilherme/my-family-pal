---
status: ativo
---
# 2026-12-22: MCP para membros (módulos 04 e 05)

- Pedido: MCP também para membros, liberado membro a membro ([prompt](../../98-prompt/2026-12-22-001-mcp-para-membros.md)). Antes, MCP era só do backoffice.
- Decisões do responsável: DEC-940 (operador libera, um a um), DEC-941 (consultar e alterar), DEC-942 (prévia e confirmação; reforçada só no app) e DEC-943 (só adultos).
- Criados: [ADR-0084](../../03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md) (aprovado depois, na r08), a capacidade `acesso-por-mcp` no 04 (`RF-IA-MCP-001` a `-008`), a `acesso-mcp-de-membros` no 05 (`RF-BKO-MCPMEM-001` a `-003`) e o componente `mcp-membros` (RNF, arquitetura e ficha). A abreviação do componente nos casos de teste é `mcp-mem`.
- Achado: o Cognito aceita CIMD desde 2026-11-19. O ADR-0062 dizia que não havia suporte; ele não foi alterado.
- Correção de passagem: as linhas DEC-651 e DEC-652 estavam sem as colunas "Situação" e "Vida", e o `decisoes.py indice` quebrava. O texto das decisões não mudou.
- Aprovação: Guilherme, 2026-12-22 18:50 UTC ("ambos aprovados"): r08 do 04 (24 itens, com as perguntas PQ-421 a PQ-423 pela recomendação) e r06 do 05 (10 itens). O trabalho passou da MMB para o MacBook Air, na branch `claude/project-thread-ckq6ew`.
- As respostas da PQ-422 (a pausa também para o MCP) e da PQ-423 (prévia a partir da 6ª alteração em 5 minutos) ainda não estão nas regras nem nos cenários. Entram com as telas, na próxima rodada, porque mudar o texto aprovado pede reaprovação.
- Telas desenhadas no MacBook Air, em revisão nas rodadas r09 do 04 (14 itens) e r07 do 05 (8 itens): `ConexaoMcp` (nova), `HistoricoConversas` (entrada "Conectar outra IA"), `AcoesDoAssistente` ("pelo Claude"), `FichaUsuario` (cartão "Acesso ao MCP") e `UsoDoAssistente` (aba "Acesso ao MCP"). As escolhas do desenho estão em "pontos a confirmar" em `assistente-ia.md` e `backoffice.md`.
- PQ-422 e PQ-423 agora estão nas regras (`RN-IA-MCP-001` e `-006`, `RN-BKO-USOIA-009`) e em dois cenários novos (`RF-IA-MCP-001` C07 e `RF-IA-MCP-005` C07), com o código `assistant_paused`.
- `ListMyAssistantActions` ganhou o campo opcional `client` (nome do app de IA). O `navigation_map.py` passou a aceitar tela em `2-em-revisao`.
- Aprovação das telas: Guilherme, 2026-12-22 20:55 UTC ("ambos as revisoes aprovadas"), r09 do 04 (14 itens) e r07 do 05 (8 itens); os lugares e o nome viraram a DEC-944. Depois, só correção mecânica (DIV-361): a entrada também aparece sem conversas guardadas.
- Portão `pronto` do 04: tudo do MCP passa (DIV-362: "Rafa" nos dados de exemplo e RF-IA-MCP-001 na tela). Continua não pronto só por `RF-IA-CONVERSA-018` (assistente pausado, da r07), que nunca teve estado desenhado no `Assistente`.
- Assistente pausado desenhado (`pausado` e `pausado-sem-data`), com os textos do requisito aprovado e `paused`/`pausedUntil` em `QRY-GetAssistantStart`. Rodada r10 do 04, com 3 itens (tela, textos e dados de exemplo), aprovada pelo Guilherme em 2026-12-22 21:08 UTC ("r10 aprovado", DEC-945).
- Contratos do acesso, como propostos no ADR-0084: do membro, `QRY-GetMyMcpAccess`, `CMD-AcceptMcpNotice`, `CMD-WithdrawMcpNotice` e `CMD-DisconnectMcpClient`; do operador, `QRY-AdminListMemberMcpAccess`, `CMD-AdminGrantMemberMcpAccess` (passkey) e `CMD-AdminRevokeMemberMcpAccess` (sem passkey), gerados por `admin_contracts.py`. Cinco eventos. O histórico de um membro vem na mesma lista, com `memberId`. Teste em `codigo/contratos/tests/member-mcp-access.test.ts`.
- Portão `pronto` do 04 volta a passar: exemplo de `GetMyMcpAccess` no formato do contrato (DIV-363), com `respostas_de_outros_servicos` aceito pelo `auditoria_dev.py`.
- PR 404 na `main` em 2026-12-22 21:34 UTC (bb19b313f). Das pendências da revisão: `mcp-mem` entrou no `especificacao.py` (8 specs de `mcp-membros`), PQ-422 e PQ-423 já estavam nas regras e nos cenários (r09 e r07) e os contratos foram publicados. A nota nos ADRs 0052 e 0062 não foi feita: ADR aprovado não se edita, e o índice de ADRs já registra a relação.
- Dono dos clientes conectados: `servico-identidade-familia`, porque o app só fala com `/api` e a retirada desconecta na mesma gravação. O contrato interno de conferência, conexão e último uso sai com o código do servidor.
- Pacote do 04: 45 mudanças classificadas (DEC-944, DEC-945, DIV-363) e quatro textos comuns com destinos novos vindos da `main` (DIV-364).
- Portão de código: não passa neste PR, e não é para passar. Ele cobra teste, registro de validação e captura dos RFs que os contratos citam, e as telas e o servidor ainda não têm código. O PR declara isso, sem exceção registrada; quem revisa decide se vale N/A, como em PR sem código de produto.
- Falta: prova de conceito do login (PQ-424) e validação jurídica (PQ-421). O desenho draw.io do contexto não ganhou o componente.
