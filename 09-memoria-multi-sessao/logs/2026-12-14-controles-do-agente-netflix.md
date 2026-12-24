---
status: ativo
resumo: "Controles de plataforma do assistente (ADR-0072)"
---
# 2026-12-14: Controles de plataforma do assistente (post da Netflix)

- Pedido: o que incorporar na `api-agente` a partir do post "Isolating, observing and controlling AI agents" (Netflix, dez/2026) e, depois, levar as sugestões para ADR, RF e RNF ([prompt](../../98-prompt/2026-12-14-020-controles-do-agente-netflix.md)).
- Conclusão da análise: o desenho já cobre identidade sem credencial no agente, catálogo fechado de ferramentas, executor que decide, auditoria central e kill switch por ferramenta. O post trata de agentes de desenvolvimento com shell e rede; bubblewrap e proxy MITM não se aplicam.
- Entrou como proposta (DEC-500, faixa DEC-500 a DEC-509):
  - [ADR-0072](../../03-arquitetura/01-sistema/02-decisoes-adr/0072-controles-de-plataforma-do-assistente.md): `actor.via=agent` verificável no `@mfp/service-kit` e gatilho novo para a opção B do ADR-0017; pausa por pessoa ou família; confirmação que só endurece sem deploy (perfil `agent-controls`); detecções de segurança; fadiga de confirmação; motivo nas saídas; dois critérios a mais para a PoC do ADR-0007.
  - RNF do agente: `RNF-AGENTE-SEG-016` a `-019`, `RNF-AGENTE-QUAL-005` e `-006`.
  - RF: `RF-IA-CONVERSA-018` (assistente pausado) com `RN-IA-CONVERSA-023`; `RF-BKO-USOIA-007` (pausar e retomar) e `-008` (confirmação a mais), com `RN-BKO-USOIA-009` e `-010` e as ferramentas MCP.
  - `SIN-IA-17` (detecções) e leitura de fadiga no `SIN-IA-03`; kill switch em `feature-toggles.md`; `PQ-349` (suspensão automática).
- Achado: o `@mfp/service-kit` declara `ActorType = 'assistant'`, mas nada o preenche fora da composição local e `X-Conversation-Id` não é lido; o ADR-0072 fixa que a origem vai em `actor.via`, com o tipo `user`.
- Não editados (aprovados): ADR-0017, ADR-0007 e `assistente-com-capacidades-do-usuario.md`; o ADR-0072 os complementa. As capacidades `conversacao` e `uso-do-assistente` mudaram e voltam à próxima rodada dos módulos 04 e 05 com os RFs novos.
- Rodadas 04 r07 (4 itens) e 05 r05 (6 itens) aprovadas pelo Guilherme em 2026-12-14 20:13 UTC ("ambos aprovados") e propagadas: ADR-0072, RF-IA-CONVERSA-018, RF-BKO-USOIA-007 e -008 `aprovado`. Os RNF novos não entram nas rodadas e seguem `proposto`.
- Pendente: textos novos no catálogo e o estado "pausado" no protótipo `Assistente`; telas do backoffice; contratos administrativos no catálogo (ADR-0061).
