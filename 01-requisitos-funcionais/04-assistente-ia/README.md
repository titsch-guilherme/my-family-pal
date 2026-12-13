---
id: MOD-IA
status: rascunho
deriva_de: [00-visao/proposta-de-valor, 98-prompt/2026-12-07-001-initial-review.md, 98-prompt/2026-12-13-003-modulo-04-assistente.md, 01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/02-alimentacao, 01-requisitos-funcionais/03-saude-e-exercicios]
afeta: [api-agente, app-android, app-ios, web-app, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-13
---

# 04-assistente-ia

> **Módulo retomado em 2026-12-13** a pedido do responsável (`98-prompt/2026-12-13-003-modulo-04-assistente.md`). A revisão estava adiada desde 2026-12-07 (`ADI-004`). As decisões que dependem do modelo de linguagem (`ADR-0024`, `ADI-001`, `ADI-002`, `ADI-013`) voltam para decisão na rodada de revisão deste módulo.

Assistente de IA presente no app, capaz de operar por conversa todas as funcionalidades disponíveis na interface (premissa AI Native, invariante 5 do `AGENTS.md`).

## Visão do módulo

A pessoa pede em linguagem natural ("monta o cardápio da semana sem peixe", "convida o Pedro", "registra 28 kg para a Lia") e o assistente executa usando as mesmas funcionalidades das telas. O princípio central (pedido, item 4.1.2): **o assistente age com as capacidades do usuário autenticado no chat, nunca mais do que ele poderia fazer pela interface.** As ferramentas que o assistente enxerga dependem do papel do usuário; ações em nome de um dependente só são feitas pelo responsável; ações destrutivas ou sensíveis pedem confirmação; tudo o que o assistente executa é auditado.

O módulo tem duas partes com naturezas diferentes, e a qualidade trata cada uma do seu jeito:

| Parte | O que é | Como se prova |
|---|---|---|
| **Determinística** | Tudo o que o sistema faz sem depender da interpretação do modelo: telas, estados da conversa, cartões, confirmação por botão, prazos, filtro de ferramentas, autorização no serviço, auditoria, limites de uso | Testes comuns (unidade, componente, contrato, captura de tela) com o modelo substituído por respostas gravadas. Entra no portão G0 e na auditoria de desenvolvimento |
| **Comportamento do modelo** | O que depende de o modelo entender o pedido: escolher a ferramenta e os parâmetros, perguntar o que falta, recusar, não inventar, resistir a instruções escondidas, montar uma proposta de plano | [Avaliação do assistente](../../06-qualidade/avaliacao-do-assistente/README.md): conjuntos de casos, várias execuções por caso e limiares estatísticos. Contexto próprio, fora do G0 |

Cada história marca, na linha "Avaliação do assistente", os cenários da segunda parte. Essa linha é gerada a partir dos casos de avaliação.

Ponto de acesso: a aba **Assistente** nos apps e no web-app. O serviço do assistente é exposto em `my-family-pal.com/agent` (detalhes em `03-arquitetura/02-por-componente/api-agente`).

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Conversa em texto, com resposta em tempo real e cartões de resultado | Assistente que inicia conversas ou lembretes por conta própria (`IA-P-07`) |
| Execução de ações por ferramentas que espelham os commands e queries do sistema | Acesso direto a dados, fora das ferramentas |
| Filtro de ferramentas por papel e por relação com o membro-alvo | Qualquer privilégio acima do usuário do chat ("modo administrador") |
| Confirmação simples e reforçada; auditoria; tela "Ações do assistente" | Uso do assistente pelo backoffice (`IA-P-12`) |
| Propostas revisáveis: plano de treino, refeição descrita, receita a partir de foto ou texto | Envio de mensagens, e-mails ou SMS pelo assistente |
| Cardápio da semana com pedidos ("sem peixe", "sopa na quarta") | Diagnóstico, prescrição ou aconselhamento clínico (`RF-IA-LIMITES-014`) |
| Ações que dependem do dispositivo por botão (compartilhar convite, ler código de barras, escolher foto) | Conversa por voz própria do app (vale o ditado do teclado do sistema, `IA-P-08`) |
| Histórico privado por usuário, com exclusão | Registro alimentar por foto do prato (backlog) |

## Atores

| Ator | Papel no módulo |
|---|---|
| Usuário do chat | Qualquer membro conectado: administrador, membro adulto e dependente com conta vinculada, com as mesmas restrições da interface (decidido em 2026-12-07, PQ-026). Define a identidade e as permissões de tudo o que o assistente faz |
| Responsável | Adulto que responde pelo dependente, como o módulo dono do dado define: todo adulto no módulo 02 (`RN-ALI-DIARIO-008`, revisão r01); os administradores nos módulos 01 e 03 (`RN-IDF-MEMBRO-004`), até o alinhamento registrado na `DIV-015`. O assistente não tem regra própria: vale a do serviço |
| Assistente | Agente de IA que interpreta o pedido e chama ferramentas em nome do usuário do chat |
| Serviço de destino | Serviço que executa a ação e faz a autorização final (ver `03-arquitetura`) |

Papéis e matriz de permissões: `01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio` (`RN-IDF-MEMBRO-012`).

Nos exemplos, as pessoas são as dos [dados de exemplo](../_artefatos/dados-de-exemplo/README.md): **Guilherme** (administrador), **Marina** (membro adulto) e **Lia** (dependente com conta vinculada nos cenários em que ela conversa).

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [conversacao](capacidades/conversacao/README.md) | Acesso, conversa em tempo real, identidade, referência a membros, cartões de resultado, sugestões, falhas, histórico, ações de dispositivo, limite de uso e falta de conexão | `RF-IA-CONVERSA-001` a `RF-IA-CONVERSA-013` |
| [catalogo-de-ferramentas](capacidades/catalogo-de-ferramentas/README.md) | Regras do catálogo e lista de ferramentas por módulo | `RF-IA-FERRAMENTAS-001` a `RF-IA-FERRAMENTAS-006` |
| [confirmacoes-e-limites](capacidades/confirmacoes-e-limites/README.md) | Agir com as capacidades do usuário, autorização, confirmação, dependentes, auditoria, injeção de instruções, tela de ações e limites em temas de saúde | `RF-IA-LIMITES-001` a `RF-IA-LIMITES-014` |
| [planos-de-treino](capacidades/planos-de-treino/README.md) | Sugerir e montar planos de treino a pedido, com revisão e salvamento por botão (decidido em 2026-12-09, `SAU-P-14`) | `RF-IA-PLANOS-001` |
| [registro-alimentar](capacidades/registro-alimentar/README.md) | Registrar no diário alimentar o que a pessoa conta que comeu, com cartão de proposta (`ADI-013`, `IA-P-14`) | `RF-IA-REGISTRO-001` |
| [cardapio-por-pedido](capacidades/cardapio-por-pedido/README.md) | Gerar o cardápio da semana com pedidos pontuais (volta do backlog `BL-ALI-CARDAPIO-01`, `IA-P-15`) | `RF-IA-CARDAPIO-001` |
| [receita-por-foto-ou-texto](capacidades/receita-por-foto-ou-texto/README.md) | Criar uma receita a partir de uma foto ou de um texto colado, com revisão antes de salvar (volta do backlog `BL-ALI-RECEITA-01`, `IA-P-16`) | `RF-IA-RECEITA-001` |

## Dependências

- Matriz de permissões e modelo do membro: `01-requisitos-funcionais/01-identidade-e-familia`.
- Módulos operados: `01-requisitos-funcionais/01-identidade-e-familia`, `01-requisitos-funcionais/02-alimentacao`, `01-requisitos-funcionais/03-saude-e-exercicios`, `01-requisitos-funcionais/07-inicio` (atalho para o assistente).
- RNF: `02-requisitos-nao-funcionais/02-por-componente/api-agente` (segurança, custo, desempenho, privacidade, avaliação), `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`, `02-requisitos-nao-funcionais/01-sistema/observabilidade`.
- Arquitetura: `03-arquitetura/02-por-componente/api-agente`, ADR-0007, ADR-0017, ADR-0024 e ADR-0056 a ADR-0055; contratos em `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md`.
- Design: `05-design/conversa-com-assistente` (princípios), `05-design/telas/assistente-ia.md` (telas).
- Qualidade: `06-qualidade/avaliacao-do-assistente` (comportamento do modelo), `06-qualidade/estrategia-de-testes` (parte determinística).

## Dados sensíveis

O assistente lê e escreve **dados de saúde** (peso, medidas, metas, treinos, diário alimentar, restrições) e **dados de dependentes**. Retenção de conversas, minimização no registro de auditoria, fotos enviadas e uso de dados pelo provedor do modelo seguem `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` e `RNF-AGENTE-PRIV-001` a `-003`.

## Perguntas em aberto

| # | Pergunta | Sugestão registrada | Afeta |
|---|---|---|---|
| IA-P-01 | O histórico de conversa é guardado? Por quanto tempo e quem vê? | **Decidido em 2026-12-07 (PQ-039):** guardado por usuário, visível só para ele, com opção de apagar; retenção de 90 dias (`RNF-PRIV-007`) | `RF-IA-CONVERSA-009` |
| IA-P-02 | A confirmação pode ser dada por texto ("sim") ou só por botão? | **Decidido em 2026-12-07 (PQ-040):** só por botão na interface, para não depender da interpretação do modelo | `RF-IA-LIMITES-005` |
| IA-P-03 | Dependente com conta vinculada usa o assistente? | **Decidido em 2026-12-07 (PQ-026):** sim, com as mesmas restrições da interface | `RF-IA-CONVERSA-001`, `RF-IA-LIMITES-006` |
| IA-P-04 | A partir de quantas alterações um pedido vira "em lote" e exige confirmação? | **Decidido em 2026-12-07 (PQ-041):** mais de 5 alterações em um pedido pedem confirmação simples com a lista | `RF-IA-LIMITES-011` |
| IA-P-05 | Ações que excluem a família inteira ou apagam dados em massa podem ser feitas pelo assistente? | **Decidido em 2026-12-07 (PQ-041):** não; só pela interface. O assistente explica e indica a tela | `RF-IA-LIMITES-004` |
| IA-P-06 | O assistente pode ler dados de saúde de outro adulto? | **Decidido em 2026-12-07 (PQ-028 e PQ-144):** sim; entre adultos não há restrição (dependente só pelo responsável) | `RF-IA-LIMITES-007` |
| IA-P-07 | O assistente pode iniciar conversas (lembretes, avisos)? | Fora desta fase | escopo |
| IA-P-08 | Entradas por voz, foto e código de barras? | Código de barras pelo leitor do app, aberto por botão do assistente. Foto só para criar receita (`RF-IA-RECEITA-001`), escolhida por botão. Voz: sem recurso próprio; vale o ditado do teclado do sistema | `RF-IA-CONVERSA-010`, `RF-IA-RECEITA-001` |
| IA-P-09 | Em que idiomas o assistente conversa na primeira fase? | **Parcialmente decidido em 2026-12-07 (PQ-147):** o app é multi-idioma desde o início (en-US e pt-BR); o assistente responde no idioma do app (a confirmar) | `RF-IA-CONVERSA-002` |
| IA-P-10 | Por quanto tempo uma confirmação pendente vale? | **Decidido em 2026-12-07 (PQ-040):** até 5 minutos ou até o usuário enviar outro pedido | `RF-IA-LIMITES-005` |
| IA-P-11 | Quem vê o registro de ações do assistente? | O usuário vê as ações feitas em seu nome; o responsável vê também as ações feitas sobre os dependentes dele, por qualquer pessoa. A lista fica na tela "Ações do assistente", com 90 dias. O backoffice vê conforme `05-backoffice/capacidades/monitoramento-do-assistente` | `RF-IA-LIMITES-008`, `RF-IA-LIMITES-013` |
| IA-P-12 | Operadores do backoffice usam o assistente? | Não; o assistente é só do app da família | escopo |
| IA-P-13 | Como o assistente sugere planos de treino: só a pedido, com quais dados, e com que limites (cargas, dor e lesão, dependentes)? (vem de `SAU-P-14`, 2026-12-09) | Só a pedido; usa o pedido, os treinos, o histórico e a biblioteca; proposta revisável salva só com "Salvar plano"; sem carga sem histórico; com dor ou lesão, não monta e orienta procurar profissional; aviso de que não substitui profissional | `RF-IA-PLANOS-001` |
| IA-P-14 | O registro de refeição por descrição livre entra na primeira versão do assistente? (era `ALI-P-33`, `ADI-013`) | Sim. Só itens do catálogo, nunca valores estimados pelo modelo; nada é registrado antes do toque em "Registrar" | `RF-IA-REGISTRO-001` |
| IA-P-15 | O assistente gera o cardápio da semana com pedidos pontuais? (volta de `BL-ALI-CARDAPIO-01`) | Sim, com quatro tipos de pedido (excluir uma categoria de alimentos, excluir um alimento, fixar uma receita num dia e limitar o tempo de preparo). Pedido que não cabe nesses tipos, como "mais leve", o assistente diz que não sabe aplicar. O serviço continua gerando; o assistente só traduz o pedido. Exige um campo novo e opcional no contrato `GenerateWeeklyMenu` do módulo 02 (mudança aditiva), aplicado só depois desta aprovação | `RF-IA-CARDAPIO-001` |
| IA-P-16 | O assistente cria receita a partir de foto ou de texto colado? (volta de `BL-ALI-RECEITA-01`) | Sim, para texto colado e para foto de receita escrita (livro, caderno, embalagem). A foto é processada e descartada, não fica guardada (`ADR-0055`). Link de site não entra. Nada é salvo antes do toque em "Salvar receita" | `RF-IA-RECEITA-001` |
| IA-P-17 | O que a pessoa vê quando a família atinge o teto mensal de uso do assistente (`RNF-CUSTOS-006`, PQ-038)? | O assistente fica indisponível para a família até o primeiro dia do mês seguinte, com aviso claro e a data. As telas continuam funcionando. Sem cobrança extra nesta fase | `RF-IA-CONVERSA-012` |
| IA-P-18 | Como o assistente responde a temas de saúde (sintomas, dietas restritivas, remédios, emergência)? | Não dá diagnóstico, prescrição nem meta clínica. Dá informação geral, orienta procurar profissional e, em sinal de emergência, mostra o aviso de procurar atendimento. Não monta plano nem meta agressiva para dependente | `RF-IA-LIMITES-014` |
| IA-P-19 | Por quanto tempo uma proposta (plano, refeição, receita) pode ser salva? | 30 minutos, ou até outro pedido que não seja ajuste da proposta. Ajustar refaz a proposta e o prazo. Salvar confere as permissões de novo | `RF-IA-PLANOS-001`, `RF-IA-REGISTRO-001`, `RF-IA-RECEITA-001` |
