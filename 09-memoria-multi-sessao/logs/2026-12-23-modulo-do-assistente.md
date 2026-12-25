---
status: ativo
resumo: "Código do módulo 04: base do `api-agente`, início e histórico de conversas"
---
# 2026-12-23: código do módulo 04 (assistente)

- Pedido: começar o módulo do assistente pelo próprio assistente; itens de outros módulos que dependem dele ficam para depois ([prompt](../../98-prompt/2026-12-23-001-modulo-do-assistente.md)). O código do MCP para membros está fora deste trabalho.
- Portão `pronto` do 04: passa, com o pacote carimbado.
- Ordem dos PRs: (1) base do serviço, início e histórico; (2) conversa com streaming, modelo e ferramentas; (3) confirmações, lote e desfazer; (4) registro de ações e pausa; (5) infraestrutura em dev; (6) telas no web. Depois, propostas, foto, ditado e modo treino. Android e iOS ficam para o MacBook Air, depois do web (DEC-055).
- PR 1: pacote `@mfp/api-agente` com `RF-IA-CONVERSA-001`, `-006` e `-009` no componente `api-agente` e workflow `ci-api-agente`. O processo no `pnpm local:up` entra com as telas do web; até lá, o serviço roda à parte. Nada vai para a AWS neste PR.
- `GetAssistantStart` responde `unavailable` até a conversa existir.
- Para a infraestrutura: a tabela precisa nascer com o índice local `byUpdatedAt`; o pool ainda não emite o escopo `mfp-agent/chat`; excluir a conta ainda não apaga o histórico (`RN-IDF-AUTH-010`), e isso entra antes de o assistente ser ligado.
- DIV-500: a regra permite 4 sugestões e o protótipo mostra 5 ao administrador. Decidido 4 (DEC-1000); o protótipo e os dados de exemplo foram corrigidos num PR à parte, como correção mecânica.
- PR 2: conversa em tempo real (`CMD-SendMessage`, `CMD-StopResponse`), 28 ferramentas de consulta geradas dos contratos, limites do ADR-0063, cota por pessoa, teto por família e adaptador do Bedrock. `GetConversation` passa a respeitar o máximo de 200 mensagens. Sem ações: o assistente diz que ainda não faz.
- DEC-1001: o modelo roda só dentro dos Estados Unidos (três regiões).
- Para a infraestrutura, além do que está acima: a SCP `region-allowlist` está na raiz da organização e bloqueia a chamada ao modelo em `us-east-2` e `us-west-2`; mudar a SCP alcança `prod` e pede o ok do responsável. As conversas ainda não têm `ttl` (a leitura esconde o que venceu): o prazo é contado da última mensagem, e as mensagens antigas precisam acompanhar.
- Ficou para depois: resumo do que passa das 20 últimas mensagens, foto, opções, modo treino e cartões de consulta.
- Faixas desta thread: DEC-1000 a 1009, DIV-500 a 509, PQ-600 a 604.
- 2026-12-24, r14 aprovada pelo responsável (cartão na thread, 11:35 UTC): o C01 do RF-IA-FERRAMENTAS-004 segue a RN-IDF-MEMBRO-003 (DIV-015), e a CAP-IA-FERRAMENTAS ganha `ask_to_choose` e as ferramentas que os outros módulos já tinham acrescentado. A auditoria dos protótipos foi refeita, e o `pronto` do 04 passa.
