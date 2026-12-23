---
status: ativo
---
# 2026-12-20: Rodadas r09 e r10 do 07 (painel de widgets e guia por módulo)

- Pedido: INI-01 e INI-02 da primeira rodada de feedbacks. O Início vira um painel de widgets da família em três formatos (retangular, quadrado e circular), com estados vazio, em andamento e feito, gamificação e guia por módulo no padrão do SetupGuide do PR 394.
- r09: capacidade nova `painel-da-familia` (RF-INI-PAINEL-001 a -010), RF-INI-PASSOS-004, componente Widget, tela InicioPainel, perguntas INI-P-12 a -17 (PQ-415 a PQ-420). Guilherme aprovou a direção às 13:01 UTC e pediu três ajustes: o EnergySummaryCompact de quem está usando como primeiro item; a ordem hoje, depois gamificação, depois resumos da semana; e um widget de cardápio da semana.
- r10: ajustes aplicados (RF-INI-PAINEL-011 e -012, widget Dia completo, Treino de hoje retangular). Guilherme aprovou às 13:09 UTC ("r10 aprovado"). O decisoes.json foi montado pela thread a partir dessa mensagem, com os 38 itens aprovados, e propagado: Widget e InicioPainel em `3-aprovado`, módulo e capacidades aprovados, perguntas registradas como decididas.
- Na mesma mensagem ele pediu o `BL-INI-AVISO-01` (avisos de atividade da família no Início), que está no backlog com rodada própria depois do painel.
- Próximo: implementar o painel por capacidade (serviço e web, depois Android e iPhone), com os builds pesados combinados com o coordenador. A tela antiga `Inicio` sai quando o painel estiver nas três plataformas.
