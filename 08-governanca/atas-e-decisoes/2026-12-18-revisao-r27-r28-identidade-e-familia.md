---
id: GOV-ATA-2026-12-18-REV-IDF-R27-R28
status: rascunho
deriva_de: [10-revisoes-de-requisitos/01-identidade-e-familia/revisoes/2026-12-17-r27/decisoes.json, 10-revisoes-de-requisitos/01-identidade-e-familia/revisoes/2026-12-17-r28/decisoes.json]
afeta: [01-requisitos-funcionais/01-identidade-e-familia, 03-arquitetura/01-sistema/02-decisoes-adr, 05-design, 08-governanca/backlog]
atualizado: 2026-12-18
---

# Ata das revisões r27 e r28 de `01-identidade-e-familia` (2026-12-18)

Pedidos da primeira rodada de feedbacks: zona de perigo no perfil (`BL-IDF-PERFIL-01`, CFG-03), idioma do app (`BL-IDF-IDIOMA-01`, CFG-02) e unidades de medida (`BL-IDF-UNIDADES-01`, CFG-01).

- **r27:** o responsável exportou as decisões em 2026-12-18 02:59 UTC. Aprovou 6 itens e rejeitou 4 com orientação; outros 10 ficaram para a r28.
- **r28:** ele aprovou a rodada inteira na thread ("r28 aprovado", 03:12 UTC). Como não exportou um arquivo, o `decisoes.json` da r28 foi montado a partir do `itens.json`, com todos os itens aprovados.
- **Propagação:** feita com a confirmação dele ("sim pode", 03:13 UTC).

| Item | Rodada | Decisão | Efeito |
|---|---|---|---|
| IDF-P-25 (PQ-395, responde PQ-208 e PQ-211) | r27 rejeitada, r28 aprovada | Pedido do responsável: "mova personalizar navegação para dentro da tela de preferencias tambem" | Nova tela **Preferências** com Idioma, Unidades e Personalizar navegação. O próprio perfil mostra só o item que abre essa tela |
| IDF-P-26 (PQ-396) | r27 | Aceita | No iPhone, "Idioma" abre os Ajustes do sistema |
| IDF-P-27 (PQ-397) | r27 | Aceita | Quatro grupos de unidades: peso corporal, medidas do corpo, carga dos treinos e alimentos |
| IDF-P-28 (PQ-398) | r27 rejeitada, r28 aprovada | Pedido do responsável: "vamos adicionar a tela para o dependente alterar as preferencias, sem poder alterar a familia" | O dependente com conta vinculada abre Preferências pela aba Família e não vê nenhuma ação de família (matriz da `RN-IDF-MEMBRO-012`, `RF-IDF-MEMBRO-011` C07) |
| IDF-P-29 (PQ-399) e ADR-0082 | r27 rejeitados, r28 aprovados | Pedido do responsável: "tudo feito na app pode ser feito pelo assistente" | Novas ferramentas `update_my_preferences` e `get_my_preferences`. O ADR-0082 §4 substitui o §5 do ADR-0070. Os módulos 00 e 07 atualizam os próprios "uso via assistente" nas próximas rodadas |
| IDF-P-30 (PQ-206) | r27 | Aceita | O padrão de unidades segue o idioma até a pessoa escolher |
| IDF-P-31 (PQ-400) | r27 | Aceita | "Remover da família" fica na zona de perigo |
| IDF-P-32 (PQ-401) | r28 | Aceita | Excluir conta, Trocar senha e Sair da conta ficam só na tela |
| ADR-0043, componente Card (variante Perigo) | r27 | Aprovados | — |
| RF-IDF-MEMBRO-008, -011, -012, os casos de teste deles, CAP-IDF-MEMBRO e catálogo de textos | r28 | Aprovados | RF-011 e RF-012 passam a `aprovado` |
| Telas PerfilAdulto, FamiliaAdaptativa, InicioDependente e Preferências | r28 | Aprovadas | A tela Preferências passa para `3-aprovado` |
