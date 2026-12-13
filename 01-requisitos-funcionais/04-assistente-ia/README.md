---
id: MOD-IA
status: rascunho
deriva_de: [00-visao/proposta-de-valor, 98-prompt/2026-12-07-001-initial-review.md, 01-requisitos-funcionais/01-identidade-e-familia]
afeta: [api-agente, app-android, app-ios, web-app, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-09
---

# 04-assistente-ia

> **Revisão do módulo adiada pelo responsável em 2026-12-07; revisitar perto da implementação — ver `09-memoria-multi-sessao/decisoes-adiadas.md`.** As decisões das perguntas em aberto (PQ) tomadas em 2026-12-07 foram aplicadas mesmo assim.

Assistente de IA presente no app, capaz de operar por conversa todas as funcionalidades disponíveis na interface (premissa AI Native, invariante 5 do `AGENTS.md`).

## Visão do módulo

O usuário pede em linguagem natural ("monta o cardápio da semana sem peixe", "convida o Pedro", "registra 54,2 kg para o Pedro") e o assistente executa usando as mesmas funcionalidades das telas. O princípio central (pedido, item 4.1.2): **o assistente age com as capacidades do usuário autenticado no chat, nunca mais do que ele poderia fazer pela interface.** As ferramentas que o assistente enxerga dependem do papel do usuário; ações em nome de um dependente só são feitas pelo responsável; ações destrutivas ou sensíveis pedem confirmação; tudo o que o assistente executa é auditado.

Ponto de acesso: a aba **Assistente** nos apps e no web-app. O serviço do assistente é exposto em `my-family-pal.com/agent` (detalhes em `03-arquitetura/02-por-componente/api-agente`).

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Conversa em texto, com respostas e cartões de resultado | Assistente que inicia conversas ou lembretes por conta própria [sugestão IA-P-07] |
| Execução de ações por ferramentas que espelham os commands e queries do sistema | Acesso direto a dados, fora das ferramentas |
| Filtro de ferramentas por papel e por relação com o membro-alvo | Qualquer privilégio acima do usuário do chat ("modo administrador") |
| Confirmação simples e reforçada; auditoria | Uso do assistente pelo backoffice [sugestão IA-P-12] |
| Ações que dependem do dispositivo por botão (compartilhar convite, ler código de barras) | Envio de mensagens, e-mails ou SMS pelo assistente |

## Atores

| Ator | Papel no módulo |
|---|---|
| Usuário do chat | Qualquer membro conectado (administrador, membro adulto e dependente com conta vinculada, com as mesmas restrições da interface (decidido em 2026-12-07, PQ-026)). Define a identidade e as permissões de tudo o que o assistente faz |
| Responsável | Administrador que gerencia um dependente; único que o assistente atende em ações sobre o dependente |
| Assistente | Agente de IA que interpreta o pedido e chama ferramentas em nome do usuário do chat |
| Serviço de destino | Serviço que executa a ação e faz a autorização final (ver `03-arquitetura`) |

Papéis e matriz de permissões: `01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio` (`RN-IDF-MEMBRO-012`).

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [conversacao](capacidades/conversacao/README.md) | Acesso, conversa, identidade, referência a membros, cartões de resultado, sugestões, erros, histórico, ações de dispositivo | `RF-IA-CONVERSA-001` a `RF-IA-CONVERSA-010` |
| [catalogo-de-ferramentas](capacidades/catalogo-de-ferramentas/README.md) | Regras do catálogo e lista de ferramentas por módulo (identidade completo; alimentação e saúde como placeholders) | `RF-IA-FERRAMENTAS-001` a `RF-IA-FERRAMENTAS-006` |
| [confirmacoes-e-limites](capacidades/confirmacoes-e-limites/README.md) | Agir com as capacidades do usuário, autorização, confirmação, dependentes, auditoria, injeção de instruções | `RF-IA-LIMITES-001` a `RF-IA-LIMITES-012` |
| [planos-de-treino](capacidades/planos-de-treino/README.md) | Sugerir e montar planos de treino a pedido, com revisão e confirmação (decidido em 2026-12-09, `SAU-P-14`) | `RF-IA-PLANOS-001` |
| [registro-alimentar](capacidades/registro-alimentar/README.md) | Registrar no diário alimentar o que a pessoa conta que comeu, com cartão de confirmação (proposto em 2026-12-12, referência Lifesum; (adiado, ALI-P-33, `ADI-013`)) | `RF-IA-REGISTRO-001` |

## Dependências

- Matriz de permissões e modelo do membro: `01-requisitos-funcionais/01-identidade-e-familia`.
- Módulos operados: `01-requisitos-funcionais/01-identidade-e-familia`, `01-requisitos-funcionais/02-alimentacao`, `01-requisitos-funcionais/03-saude-e-exercicios`.
- RNF: `02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente`, `02-requisitos-nao-funcionais/01-sistema/seguranca`, `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`, `02-requisitos-nao-funcionais/01-sistema/observabilidade` (auditoria), `02-requisitos-nao-funcionais/01-sistema/desempenho` (tempo de resposta).
- Arquitetura: `03-arquitetura/02-por-componente/api-agente`, `03-arquitetura/01-sistema/05-seguranca-e-autenticacao` (como a identidade do usuário chega aos serviços), `03-arquitetura/01-sistema/03-cqrs-e-eventos` (contratos).
- Design: `05-design/conversa-com-assistente`, `05-design/_arquivo/0-prototipo-inicial/Assistente.dc.html`.

## Dados sensíveis

O assistente lê e escreve **dados de saúde** (peso, medidas, metas, treinos) e **dados de dependentes**. Retenção de conversas, minimização no registro de auditoria e uso de dados por provedores de modelo seguem `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Perguntas em aberto

| # | Pergunta | Sugestão registrada | Afeta |
|---|---|---|---|
| IA-P-01 | O histórico de conversa é guardado? Por quanto tempo e quem vê? | **Decidido em 2026-12-07 (PQ-039):** Guardado por usuário, visível só para ele, com opção de apagar; retenção padrão de 90 dias proposta em `RNF-PRIV-007` (a validar pelo responsável) | `RF-IA-CONVERSA-009` |
| IA-P-02 | A confirmação pode ser dada por texto ("sim") ou só por botão? | **Decidido em 2026-12-07 (PQ-040):** Só por botão na interface, para não depender da interpretação do modelo | `RF-IA-LIMITES-005` |
| IA-P-03 | Dependente com conta vinculada usa o assistente? | **Decidido em 2026-12-07 (PQ-026):** Sim, com as mesmas restrições da interface (PQ-026) | `RF-IA-CONVERSA-001`, `RF-IA-LIMITES-006` |
| IA-P-04 | A partir de quantas alterações um pedido vira "em lote" e exige confirmação? | **Decidido em 2026-12-07 (PQ-041):** Mais de 5 alterações em um pedido → confirmação simples com a lista | `RF-IA-LIMITES-011` |
| IA-P-05 | Ações que excluem a família inteira ou apagam dados em massa podem ser feitas pelo assistente? | **Decidido em 2026-12-07 (PQ-041):** Não; só pela interface. O assistente explica e indica a tela | `RF-IA-LIMITES-004` |
| IA-P-06 | O assistente pode ler dados de saúde de outro adulto? | **Decidido em 2026-12-07 (PQ-028 e PQ-144):** sim; entre adultos não há restrição (dependente só pelo responsável) | `RF-IA-LIMITES-007` |
| IA-P-07 | O assistente pode iniciar conversas (lembretes, avisos)? | Fora desta fase | escopo |
| IA-P-08 | Entradas por voz, foto e código de barras? | Código de barras pelo leitor do app, acionado por botão do assistente; voz e foto a decidir | `RF-IA-CONVERSA-010` |
| IA-P-09 | Em que idiomas o assistente conversa na primeira fase? | **Parcialmente decidido em 2026-12-07 (PQ-147):** o app é multi-idioma desde o início (en-US e pt-BR); o assistente segue o idioma do app (a confirmar); ver `02-requisitos-nao-funcionais/01-sistema/internacionalizacao` | `RF-IA-CONVERSA-002` |
| IA-P-10 | Por quanto tempo uma confirmação pendente vale? | **Decidido em 2026-12-07 (PQ-040):** Até 5 minutos ou até o usuário enviar outro pedido | `RF-IA-LIMITES-005` |
| IA-P-11 | Quem vê o registro de ações do assistente? | O usuário vê as ações feitas em seu nome; responsáveis veem ações sobre seus dependentes; o backoffice vê conforme `05-backoffice/capacidades/monitoramento-do-assistente` | `RF-IA-LIMITES-008` |
| IA-P-12 | Operadores do backoffice usam o assistente? | Não; o assistente é só do app da família | escopo |
| IA-P-13 | Como o assistente sugere planos de treino: só a pedido, com quais dados, e com que limites (cargas, dor e lesão, dependentes)? (vem de `SAU-P-14`, 2026-12-09) | Só a pedido; usa o pedido, os treinos, o histórico e a biblioteca; proposta revisável salva só com "Salvar plano"; sem carga sem histórico; com dor ou lesão, não monta e orienta procurar profissional; aviso de que não substitui profissional | `RF-IA-PLANOS-001` |
