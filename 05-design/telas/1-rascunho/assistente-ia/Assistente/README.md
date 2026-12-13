---
id: TELA-IA-ASSISTENTE
status: rascunho
modulo: assistente-ia
componentes: [ChatBubble, ConfirmCard, ProposalCard, Composer, Chip, Banner, Badge, Button, IconButton, Avatar, EmptyState, TopBar, TabBar, NavigationRail]
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 05-design/telas/assistente-ia.md, 05-design/conversa-com-assistente, 01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# Assistente

Protótipo: [`Assistente.dc.html`](Assistente.dc.html) (abrir por um servidor local, ver [como abrir](../../../assistente-ia.md#como-abrir)). **Rascunho**: aguarda a revisão do responsável (rodada r01 do módulo 04).

O arquivo é **gerado**: não edite o HTML. As conversas vêm dos [dados de exemplo](../../../../../01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json), no formato do contrato, e os rótulos vêm do catálogo de textos. Para mudar, edite a fonte e rode `python3 -I 05-design/_ferramentas/gerar_prototipos_assistente.py`.

| | |
|---|---|
| Estados (`?state=`) | `inicio`, `inicio-membro`, `inicio-dependente`, `pensando`, `respondendo`, `interrompida`, `resultado`, `desfeito`, `escolha`, `confirmacao`, `reforcada`, `confirmada`, `cancelada`, `expirada`, `lote`, `so-na-tela`, `sem-permissao`, `convite`, `leitor`, `erro`, `falha-parcial`, `nao-enviada`, `sem-conexao`, `limite`, `muitos-pedidos`, `indisponivel`, `longa`, `saude`, `acoes-do-dia`, `plano`, `ajustar`, `plano-ajustado`, `plano-salvo`, `plano-dependente`, `plano-expirado`, `plano-descartado`, `plano-falha`, `plano-recusado`, `refeicao`, `refeicao-marcas`, `refeicao-dependente`, `refeicao-registrada`, `refeicao-falha`, `planejado`, `receita-foto`, `receita`, `receita-pronta`, `receita-salva`, `foto-ilegivel`, `foto-recusada`, `cardapio`, `cardapio-avisos`, `cardapio-recusado`, `retomada` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): uma coluna em todos os tamanhos, na largura de leitura; NavigationRail a partir de `medium` |
| Requisitos | RF-IA-CONVERSA-001, -004, -005, -006, -008, -009, -010, -011, -012, -013; RF-IA-LIMITES-001, -004, -005, -010, -011, -013, -014; RF-IA-PLANOS-001; RF-IA-REGISTRO-001; RF-IA-RECEITA-001; RF-IA-CARDAPIO-001; propostas IA-P-08, IA-P-13 a IA-P-19 |
| Componentes do design system | [ChatBubble](../../../../design-system/componentes/3-aprovado/ChatBubble/README.md), [ConfirmCard](../../../../design-system/componentes/3-aprovado/ConfirmCard/README.md), [ProposalCard](../../../../design-system/componentes/1-rascunho/ProposalCard/README.md), [Composer](../../../../design-system/componentes/3-aprovado/Composer/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md) |

A conversa com o assistente. Tudo o que não é texto do assistente é um **cartão montado pelo sistema** (ADR-0056): resultado, confirmação, proposta, escolha, botão de ação do aparelho e aviso. A linha "Em nome de" no campo de mensagem e em cada cartão de confirmação mostra com que identidade o assistente age.

O campo de mensagem fica fixo no rodapé, acima da TabBar. Enquanto a resposta chega, o botão de enviar vira "Parar". As sugestões iniciais só aparecem na conversa vazia e mudam com o papel.

## Estados

- `inicio`: Início, administrador (RF-IA-CONVERSA-001, -006).
- `inicio-membro`: Início, membro (RF-IA-CONVERSA-006).
- `inicio-dependente`: Início, dependente com conta (RF-IA-CONVERSA-006).
- `pensando`: Pedido enviado: pensando (RF-IA-CONVERSA-011).
- `respondendo`: Resposta chegando, com Parar (RF-IA-CONVERSA-011).
- `interrompida`: Resposta interrompida (RF-IA-CONVERSA-011, -013).
- `resultado`: Cartão de resultado com Abrir e Desfazer (RF-IA-CONVERSA-005).
- `desfeito`: Registro desfeito (RF-IA-CONVERSA-005).
- `escolha`: Escolha por botões (RF-IA-CONVERSA-004, RF-IA-REGISTRO-001).
- `confirmacao`: Confirmação simples (RF-IA-LIMITES-004, -005).
- `reforcada`: Confirmação reforçada (RF-IA-LIMITES-004).
- `confirmada`: Confirmada, com resultado (RF-IA-LIMITES-005).
- `cancelada`: Cancelada (RF-IA-LIMITES-005).
- `expirada`: Confirmação expirada (RF-IA-LIMITES-005).
- `lote`: Pedido em lote (RF-IA-LIMITES-011).
- `so-na-tela`: Ação que só existe na tela (RF-IA-LIMITES-004).
- `sem-permissao`: Permissão mudou antes de confirmar (RF-IA-LIMITES-010).
- `convite`: Compartilhar convite (RF-IA-CONVERSA-010).
- `leitor`: Abrir o leitor de código de barras (RF-IA-CONVERSA-010).
- `erro`: Falha ao executar (RF-IA-CONVERSA-008).
- `falha-parcial`: Falha parcial (RF-IA-CONVERSA-008, RF-IA-LIMITES-011).
- `nao-enviada`: Mensagem não enviada (RF-IA-CONVERSA-013).
- `sem-conexao`: Sem conexão (RF-IA-CONVERSA-013).
- `limite`: Limite do mês atingido (RF-IA-CONVERSA-012).
- `muitos-pedidos`: Muitos pedidos em pouco tempo (RF-IA-CONVERSA-012).
- `indisponivel`: Assistente indisponível (RF-IA-CONVERSA-012).
- `longa`: Mensagem longa demais (RF-IA-CONVERSA-012).
- `saude`: Aviso de emergência (RF-IA-LIMITES-014).
- `acoes-do-dia`: O que você fez por mim hoje (RF-IA-LIMITES-013).
- `plano`: Proposta de plano de treino (RF-IA-PLANOS-001).
- `ajustar`: Ajustar a proposta (RF-IA-PLANOS-001).
- `plano-ajustado`: Proposta substituída por outra (RF-IA-PLANOS-001).
- `plano-salvo`: Plano salvo (RF-IA-PLANOS-001).
- `plano-dependente`: Plano para a Lia (RF-IA-PLANOS-001).
- `plano-expirado`: Proposta expirada (RF-IA-PLANOS-001).
- `plano-descartado`: Proposta descartada (RF-IA-PLANOS-001).
- `plano-falha`: Falha ao salvar o plano (RF-IA-PLANOS-001).
- `plano-recusado`: Dor ou lesão: sem plano (RF-IA-PLANOS-001, RF-IA-LIMITES-014).
- `refeicao`: Proposta de refeição (RF-IA-REGISTRO-001).
- `refeicao-marcas`: Medida padrão e item não encontrado (RF-IA-REGISTRO-001).
- `refeicao-dependente`: Refeição da Lia, com aviso de restrição (RF-IA-REGISTRO-001).
- `refeicao-registrada`: Refeição registrada (RF-IA-REGISTRO-001).
- `refeicao-falha`: Falha ao registrar (RF-IA-REGISTRO-001).
- `planejado`: Comi o planejado (RF-IA-REGISTRO-001).
- `receita-foto`: Escolher a foto da receita (RF-IA-RECEITA-001).
- `receita`: Proposta de receita com ingredientes a resolver (RF-IA-RECEITA-001).
- `receita-pronta`: Proposta de receita pronta para salvar (RF-IA-RECEITA-001).
- `receita-salva`: Receita salva (RF-IA-RECEITA-001).
- `foto-ilegivel`: Foto sem receita legível (RF-IA-RECEITA-001).
- `foto-recusada`: Arquivo não aceito (RF-IA-RECEITA-001).
- `cardapio`: Cardápio com pedidos (RF-IA-CARDAPIO-001).
- `cardapio-avisos`: Pedido que não pôde ser atendido (RF-IA-CARDAPIO-001).
- `cardapio-recusado`: Pedido que o app não sabe aplicar (RF-IA-CARDAPIO-001).
- `retomada`: Conversa retomada do histórico (RF-IA-CONVERSA-009).

Visão do módulo, rastreabilidade e perguntas que a tela desenha: [`assistente-ia.md`](../../../assistente-ia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (o ProposalCard é novo e vai na mesma rodada).
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As perguntas que a tela desenha foram decididas na rodada.
