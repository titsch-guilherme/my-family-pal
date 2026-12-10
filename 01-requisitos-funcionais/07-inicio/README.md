---
id: MOD-INI
status: rascunho
deriva_de: [00-visao/proposta-de-valor, 00-visao/roadmap, 00-visao/personas-e-jornadas, 01-requisitos-funcionais/00-compartilhado]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# 07-inicio

## Visão do módulo

O Início é a primeira tela do app depois do login e o primeiro destino da navegação (`RN-APP-NAV-001`). Ele responde, num olhar, "o que a minha família tem hoje e o que precisa de mim": o próximo passo de quem está começando, o que espera uma decisão (ex.: cardápio em rascunho), a próxima refeição, o próximo treino e o atalho para o assistente. O Início **não tem dados próprios**: mostra e liga o que pertence aos outros módulos, que continuam donos das regras.

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Início do adulto: saudação, primeiros passos da família nova, aviso que pede ação, próxima refeição, próximo treino, atalho do assistente, módulos "em breve", estados de carregamento e erro, layout por tamanho de tela | Início do dependente com conta vinculada, que continua no módulo 01 (`RF-IDF-MEMBRO-005`, tela InicioDependente aprovada) |
| | Personalizar o Início (escolher e ordenar cartões) |
| | Notificações e lembretes fora do app (`VIS-PQ-16`) |
| | Regras de cardápio, treino e convite (ficam nos módulos 01, 02 e 03; o Início só aponta) |

## Atores

| Ator | Quem é | O que faz neste módulo |
|---|---|---|
| Membro adulto | Administrador ou membro comum da família | Vê o resumo do dia e segue para a tela do módulo dono |
| Administrador de família nova | Quem acabou de criar a família (`RF-IDF-FAMILIA-001`) | Recebe os primeiros passos sugeridos |

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [primeiros-passos](capacidades/primeiros-passos/README.md) | Próximos passos sugeridos para a família recém-criada (adicionar membros, cadastrar receitas, falar com o assistente) | `RF-INI-PASSOS-001` a `-003` |
| [resumo-do-dia](capacidades/resumo-do-dia/README.md) | Saudação, aviso que pede ação, próxima refeição, próximo treino, atalho do assistente, módulos em breve, estados e layout | `RF-INI-RESUMO-001` a `-008` |

## Estados e termos do módulo

| Termo | Significado |
|---|---|
| Cartão | Bloco do Início que resume um item de outro módulo e leva à tela dele |
| Aviso que pede ação | Cartão em destaque para algo que espera uma decisão de quem está usando (ex.: cardápio em Rascunho) |
| Primeiros passos | Lista de sugestões para a família nova; some quando cada passo é feito ou dispensado |

## Dependências

- `00-compartilhado` → [navegação principal](../00-compartilhado/capacidades/navegacao-principal/README.md): o Início é o primeiro destino e a tela raiz dele.
- `01-identidade-e-familia`: destino após o login (`RF-IDF-AUTH-005`), família nova (`RF-IDF-FAMILIA-001`, que já diz que o Início sugere "Adicionar membros"), Início do dependente (`RF-IDF-MEMBRO-005`).
- `02-alimentacao`: cardápio de hoje (`RF-ALI-CARDAPIO-011`), estados Rascunho e Aprovado (`RN-ALI-CARDAPIO-002`), aprovar (`RF-ALI-CARDAPIO-005`).
- `03-saude-e-exercicios`: plano semanal e próximo treino (`RF-SAU-TREINO-006`, `RN-SAU-TREINO-005`).
- `04-assistente-ia`: atalho do Composer (`Composer --entry`, [`conversa-com-assistente`](../../05-design/conversa-com-assistente/README.md)).
- Design: protótipo inicial arquivado [`Main.dc.html`](../../05-design/_arquivo/0-prototipo-inicial/Main.dc.html); padrão de cartões da [InicioDependente](../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/README.md). Não há tela aprovada do Início do adulto.
- Jornada: `VIS-JOR-01`, etapa 5 ([personas e jornadas](../../00-visao/personas-e-jornadas/README.md)).

## Dados sensíveis

O Início mostra dados de saúde (próximo treino) e de dependentes quando o membro tem acesso a eles. Ele não amplia nenhuma permissão: cada cartão segue a regra de visibilidade do módulo dono e [`privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md). O Início mostra só os dados de **quem está usando o app** e da família como um todo (cardápio), nunca os de saúde de outro membro.

## Perguntas em aberto

| # | Pergunta | Sugestão registrada | Afeta |
|---|---|---|---|
| INI-P-01 | Quais são os primeiros passos e quando somem? | Três: adicionar membros, cadastrar a primeira receita, falar com o assistente (`VIS-JOR-01`). Cada um some quando é feito; a lista inteira pode ser dispensada e não volta | `RF-INI-PASSOS-001`, `RF-INI-PASSOS-002`, `RF-INI-PASSOS-003`; PQ-257 |
| INI-P-02 | Que avisos que pedem ação o Início mostra, e em que ordem, se houver mais de um? | Um por vez, nesta ordem: convite que falhou (administrador), cardápio da semana em Rascunho, semana sem cardápio. O protótipo só tem o do cardápio | `RF-INI-RESUMO-002`; PQ-258 |
| INI-P-03 | A próxima refeição mostra o horário? O cardápio hoje não tem horário de refeição | Mostra o nome da refeição (Café da manhã, Almoço, Jantar, Lanche) sem horário até o módulo 02 definir horários; a próxima é a primeira refeição de hoje que ainda não passou pela ordem do dia, e depois do jantar mostra o café de amanhã | `RF-INI-RESUMO-003`; PQ-259 |
| INI-P-04 | O Início mostra "Módulos da família" com os módulos futuros "em breve", como no protótipo? | Não mostra módulos futuros no app (o "em breve" fica na landing, PQ-236); os atalhos de Alimentação e Saúde já estão na navegação | `RF-INI-RESUMO-006`; PQ-260 |
| INI-P-05 | Sem conexão, o Início mostra o último conteúdo carregado? | Mostra o último resumo carregado com o aviso "Sem conexão, mostrando dados de {hora}"; cada cartão que falha mostra o próprio erro sem derrubar os outros | `RF-INI-RESUMO-007`; PQ-261 |
| INI-P-06 | O avatar no topo leva aonde? | Ao próprio perfil (em Família), em linha com APP-P-06 | `RF-INI-RESUMO-001`; PQ-262 |
