---
id: TELA-IA-ASSISTENTE
status: aprovado
modulo: assistente-ia
componentes: [ChatBubble, ConfirmCard, ProposalCard, ViewCard, WorkoutCoach, StepProgress, RestTimer, StatGroup, Checkbox, Composer, Chip, Banner, Badge, Button, IconButton, Avatar, EmptyState, TopBar, TabBar, NavigationRail]
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 05-design/telas/assistente-ia.md, 05-design/conversa-com-assistente, 01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-13
---

# Assistente

Protótipo: [`Assistente.dc.html`](Assistente.dc.html) (abrir por um servidor local, ver [como abrir](../../../assistente-ia.md#como-abrir)). Aprovado na rodada r13 do módulo 04; a r16 acrescenta os dois estados do web-app (`foto-embalagem-web` e `microfone-negado-web`).

O arquivo é **gerado**: não edite o HTML. As conversas vêm dos [dados de exemplo](../../../../../01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json), no formato do contrato, e os rótulos vêm do catálogo de textos. Para mudar, edite a fonte e rode `python3 -I 05-design/_ferramentas/gerar_prototipos_assistente.py`.

| | |
|---|---|
| Estados (`?state=`) | `inicio`, `inicio-membro`, `inicio-dependente`, `pensando`, `respondendo`, `interrompida`, `resultado`, `desfeito`, `escolha`, `confirmacao`, `reforcada`, `confirmada`, `cancelada`, `expirada`, `lote`, `so-na-tela`, `sem-permissao`, `convite`, `leitor`, `erro`, `falha-parcial`, `nao-enviada`, `sem-conexao`, `limite`, `pausado`, `pausado-sem-data`, `muitos-pedidos`, `indisponivel`, `longa`, `saude`, `acoes-do-dia`, `plano`, `ajustar`, `plano-ajustado`, `plano-salvo`, `plano-dependente`, `plano-expirado`, `plano-descartado`, `plano-falha`, `plano-recusado`, `refeicao`, `refeicao-marcas`, `refeicao-dependente`, `refeicao-registrada`, `refeicao-falha`, `planejado`, `receita-foto`, `receita`, `receita-pronta`, `receita-salva`, `foto-ilegivel`, `foto-recusada`, `cardapio`, `cardapio-avisos`, `cardapio-recusado`, `retomada`, `cartao-dia`, `cartao-dia-vazio`, `cartao-dia-dependente`, `cartao-cardapio`, `cartao-medida`, `treino-hoje`, `foto-anexada`, `foto-prato`, `foto-embalagem`, `foto-embalagem-web`, `foto-equipamento`, `foto-saude`, `ditando`, `microfone-negado`, `microfone-negado-web`, `avaliada`, `nao-ajudou`, `limite-tentativas`, `proposta-nao-fechou`, `treino-em-andamento`, `treino-sem-plano`, `treino-inicio`, `treino-serie`, `treino-descanso`, `treino-serie-voz`, `treino-serie-desfeita`, `treino-desatualizado`, `treino-fora-do-limite`, `treino-duvida`, `treino-dor`, `treino-quanto-falta`, `treino-troca`, `treino-recolhido`, `treino-ultima`, `treino-confirmar-fim`, `treino-descartar`, `treino-concluido`, `treino-nao-sincronizado`, `treino-sem-conexao`, `treino-parado`, `treino-recolhido-saida`, `treino-dependente` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): uma coluna em todos os tamanhos, na largura de leitura; NavigationRail a partir de `medium` |
| Requisitos | RF-IA-CONVERSA-001, -004 a -006, -008 a -018; RF-IA-LIMITES-001, -004, -005, -010, -011, -013, -014, -015; RF-IA-TREINO-001 a -008; RF-IA-PLANOS-001; RF-IA-REGISTRO-001; RF-IA-RECEITA-001; RF-IA-CARDAPIO-001; propostas IA-P-20 a IA-P-25 |
| Componentes do design system | [ChatBubble](../../../../design-system/componentes/3-aprovado/ChatBubble/README.md), [ConfirmCard](../../../../design-system/componentes/3-aprovado/ConfirmCard/README.md), [ProposalCard](../../../../design-system/componentes/3-aprovado/ProposalCard/README.md), [ViewCard](../../../../design-system/componentes/3-aprovado/ViewCard/README.md), [WorkoutCoach](../../../../design-system/componentes/3-aprovado/WorkoutCoach/README.md), [StepProgress](../../../../design-system/componentes/3-aprovado/StepProgress/README.md), [RestTimer](../../../../design-system/componentes/3-aprovado/RestTimer/README.md), [StatGroup](../../../../design-system/componentes/3-aprovado/StatGroup/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [Composer](../../../../design-system/componentes/3-aprovado/Composer/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md) |

A conversa com o assistente. Tudo o que não é texto do assistente é um **cartão montado pelo sistema** (ADR-0056): resultado, confirmação, proposta, escolha, botão de ação do aparelho e aviso. A linha "Em nome de" no campo de mensagem e em cada cartão de confirmação mostra com que identidade o assistente age.

O campo de mensagem fica fixo no rodapé, acima da TabBar. Os botões de foto e de ditado aparecem na plataforma que já os tem; a opção "Campo" do protótipo (`?campo=texto`) mostra a tela sem eles, que é a do web-app enquanto RF-IA-CONVERSA-014 e -015 não entram nele. Enquanto a resposta chega, o botão de enviar vira "Parar". As sugestões iniciais só aparecem na conversa vazia e mudam com o papel.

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
- `pausado`: Assistente pausado pela equipe, com data para voltar (RF-IA-CONVERSA-018). As conversas anteriores continuam no histórico.
- `pausado-sem-data`: Assistente pausado pela equipe, sem data, com o contato (RF-IA-CONVERSA-018).
- `muitos-pedidos`: Muitos pedidos em pouco tempo (RF-IA-CONVERSA-012).
- `indisponivel`: Assistente indisponível (RF-IA-CONVERSA-012).
- `longa`: Mensagem longa demais (RF-IA-CONVERSA-012). O campo cresce com o texto até 144 px e depois rola.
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
- `cartao-dia`: Cartão: resumo do dia (RF-IA-CONVERSA-016).
- `cartao-dia-vazio`: Cartão: dia sem registros (RF-IA-CONVERSA-016).
- `cartao-dia-dependente`: Cartão: dia da Lia (RF-IA-CONVERSA-016).
- `cartao-cardapio`: Cartão: cardápio da semana (RF-IA-CONVERSA-016).
- `cartao-medida`: Cartão: evolução do peso (RF-IA-CONVERSA-016).
- `treino-hoje`: Cartão: treino de hoje, com Começar treino (RF-IA-CONVERSA-016, RF-IA-TREINO-001).
- `foto-anexada`: Foto anexada, antes de enviar (RF-IA-CONVERSA-014).
- `foto-prato`: Foto do prato vira proposta de registro (RF-IA-CONVERSA-014).
- `foto-embalagem`: Foto de embalagem, nos apps (RF-IA-CONVERSA-014).
- `foto-embalagem-web`: Foto de embalagem no web-app: sem "Abrir leitor", sugere buscar o alimento pelo nome (RF-IA-CONVERSA-014; RF-IA-CONVERSA-010, C03).
- `foto-equipamento`: Foto de um aparelho da academia (RF-IA-CONVERSA-014).
- `foto-saude`: Foto de saúde: sem avaliação (RF-IA-CONVERSA-014, RF-IA-LIMITES-014).
- `ditando`: Ditado por voz: ouvindo (RF-IA-CONVERSA-015).
- `microfone-negado`: Microfone sem permissão, nos apps (RF-IA-CONVERSA-015).
- `microfone-negado-web`: Microfone sem permissão no web-app: só a orientação, porque uma página não abre as configurações do navegador (RF-IA-CONVERSA-015).
- `avaliada`: Resposta avaliada: ajudou (RF-IA-CONVERSA-017).
- `nao-ajudou`: Não ajudou: motivo e envio da conversa (RF-IA-CONVERSA-017).
- `limite-tentativas`: Limite de tentativas atingido (RF-IA-LIMITES-015).
- `proposta-nao-fechou`: Proposta que não fechou (RF-IA-LIMITES-015).
- `treino-em-andamento`: Treino em andamento: continuar com o assistente (RF-IA-TREINO-001).
- `treino-sem-plano`: Começar sem plano ativo (RF-IA-TREINO-001).
- `treino-inicio`: Modo treino: primeira série, peso do corpo (RF-IA-TREINO-001, -002).
- `treino-serie`: Modo treino: série a registrar (RF-IA-TREINO-002, -003).
- `treino-descanso`: Modo treino: descanso (RF-IA-TREINO-004).
- `treino-serie-voz`: Modo treino: série registrada por voz, com Desfazer (RF-IA-TREINO-003).
- `treino-serie-desfeita`: Modo treino: série desfeita (RF-IA-TREINO-003).
- `treino-desatualizado`: Modo treino: o treino mudou enquanto o assistente respondia (RF-IA-TREINO-003).
- `treino-fora-do-limite`: Modo treino: carga fora do limite (RF-IA-TREINO-003).
- `treino-duvida`: Modo treino: guia do exercício (RF-IA-TREINO-005).
- `treino-dor`: Modo treino: dor durante o treino (RF-IA-TREINO-005).
- `treino-quanto-falta`: Modo treino: quanto falta (RF-IA-TREINO-006).
- `treino-troca`: Modo treino: troca de exercício na tela do treino (RF-IA-TREINO-006).
- `treino-recolhido`: Modo treino: painel recolhido com o teclado aberto (RF-IA-TREINO-002).
- `treino-ultima`: Modo treino: todas as séries feitas (RF-IA-TREINO-007).
- `treino-confirmar-fim`: Modo treino: concluir com séries por fazer (RF-IA-TREINO-007).
- `treino-descartar`: Modo treino: descartar o treino (RF-IA-TREINO-007).
- `treino-concluido`: Treino concluído: cartão de resumo (RF-IA-TREINO-007).
- `treino-nao-sincronizado`: Treino concluído sem conexão (RF-IA-TREINO-007, -008).
- `treino-sem-conexao`: Modo treino sem conexão (RF-IA-TREINO-008). Nos apps a sessão vive no aparelho e o painel continua; no web-app ela vive no serviço, e o painel espera a internet: "Registrar série" fica desligado e "Sem conexão. Não consigo registrar agora." ocupa o lugar de "Como fazer" e "Pular" (`RN-IA-TREINO-014`). A opção "Sessão do treino" do protótipo (`?sessao=servico`) mostra a versão do web.
- `treino-parado`: Treino parado há mais de 6 horas (RF-IA-TREINO-008).
- `treino-recolhido-saida`: Saiu do modo treino: voltar ao treino (RF-IA-TREINO-001).
- `treino-dependente`: Modo treino: treino da Lia (RF-IA-TREINO-002).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (o ProposalCard é novo e vai na mesma rodada).
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As perguntas que a tela desenha foram decididas na rodada.
