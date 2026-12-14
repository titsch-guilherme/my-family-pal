---
id: MOD-INI
status: aprovado
aprovado_em: 2026-12-10   # revisão r02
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
| Início do adulto: saudação, primeiros passos da família nova, pilha de avisos que pedem ação, próxima refeição, próximo treino, atalho do assistente, atalhos escolhidos pelo membro, estados de carregamento, erro e sem conexão, layout por tamanho de tela | Início do dependente com conta vinculada, que continua no módulo 01 (`RF-IDF-MEMBRO-005`, tela InicioDependente aprovada) |
| | Escolher e ordenar os cartões do resumo (só os atalhos são personalizáveis) |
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
| [primeiros-passos](capacidades/primeiros-passos/README.md) | Próximos passos sugeridos para a família recém-criada (adicionar membros, cadastrar receita, cadastrar treino, falar com o assistente) | `RF-INI-PASSOS-001` a `-003` |
| [resumo-do-dia](capacidades/resumo-do-dia/README.md) | Saudação, pilha de avisos que pedem ação, próxima refeição, próximo treino, atalho do assistente, módulos em breve, estados e layout | `RF-INI-RESUMO-001` a `-008` |
| [atalhos](capacidades/atalhos/README.md) | Atalhos para destinos e seções escolhidos pelo membro, na mesma tela que ordena a navegação (APP-P-05) | `RF-INI-ATALHO-001` a `-003` |

## Estados e termos do módulo

| Termo | Significado |
|---|---|
| Cartão | Bloco do Início que resume um item de outro módulo e leva à tela dele |
| Aviso que pede ação | Cartão em destaque para algo que espera uma decisão de quem está usando (ex.: cardápio em Rascunho). Os avisos formam uma **pilha**: aparece o do topo, e dispensar ou resolver mostra o próximo |
| Atalho | Botão do Início que abre um destino ou uma seção escolhida pelo membro |
| Janela de refeição | Faixa de horário local que define qual refeição é a "próxima" (`RN-INI-RESUMO-003`) |
| Primeiros passos | Lista de sugestões para a família nova; some quando cada passo é feito ou dispensado |

## Dependências

- `00-compartilhado` → [navegação principal](../00-compartilhado/capacidades/navegacao-principal/README.md): o Início é o primeiro destino (fixo) e a tela raiz dele; "Personalizar navegação" também escolhe os atalhos do Início (`RF-APP-NAV-010`).
- [ADR-0042](../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md): offline first para exibir dados, online first para ações (decidido na r01, INI-P-05).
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
| INI-P-01 | Quais são os primeiros passos e quando somem? | **Decidido em 2026-12-10 (r01):** aceita, com mais um passo: "Cadastrar o primeiro treino". Quatro passos: adicionar membros, cadastrar a primeira receita, cadastrar o primeiro treino, falar com o assistente; cada um some quando é feito; a lista pode ser dispensada. | `RF-INI-PASSOS-001`, `RF-INI-PASSOS-002`, `RF-INI-PASSOS-003`; PQ-257 |
| INI-P-02 | Que avisos que pedem ação o Início mostra, e em que ordem, se houver mais de um? | **Decidido em 2026-12-10 (r01):** os avisos formam uma **pilha**: aparece o do topo; o membro pode dispensar e ver o próximo, e resolver um aviso também mostra o próximo. Ordem da pilha: convite que falhou (administrador), cardápio em Rascunho, semana sem cardápio. | `RF-INI-RESUMO-002`; PQ-258 |
| INI-P-03 | A próxima refeição mostra o horário? O cardápio hoje não tem horário de refeição | **Decidido em 2026-12-10 (r01):** janelas pelo horário local: café da manhã até 11h; almoço até 14h; lanche da tarde até 17h; jantar até 22h; de 22h01 até 4h, lanche da noite (nome decidido na r02, INI-P-08). A próxima refeição é a da janela atual; se ela não estiver no cardápio, a seguinte que estiver. | `RF-INI-RESUMO-003`; PQ-259 |
| INI-P-04 | O Início mostra "Módulos da família" com os módulos futuros "em breve", como no protótipo? | **Decidido em 2026-12-10 (r01): aceita a sugestão.** Sem módulos "em breve" no app. | `RF-INI-RESUMO-006`; PQ-260 |
| INI-P-05 | Sem conexão, o Início mostra o último conteúdo carregado? | **Decidido em 2026-12-10 (r01):** aceita, e vira regra do app: **offline first para exibir** informações do usuário e **online first para executar ações**; sem conexão a experiência degrada, mas o app continua usável. Registrado no [ADR-0042](../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (proposto). | `RF-INI-RESUMO-007`; PQ-261 |
| INI-P-06 | O avatar no topo leva aonde? | **Decidido em 2026-12-10 (r01): aceita a sugestão.** O avatar leva ao próprio perfil, em Família. | `RF-INI-RESUMO-001`; PQ-262 |
| INI-P-07 | Um aviso dispensado volta? Quando? | **Decidido em 2026-12-10 (r02): aceita a sugestão.** Não volta enquanto o mesmo item continuar pendente; um item novo (outro convite que falhou, um novo rascunho de cardápio) entra na pilha mesmo que um aviso do mesmo tipo tenha sido dispensado; a dispensa vale para o membro, em todos os aparelhos dele | `RF-INI-RESUMO-002`; PQ-265 |
| INI-P-08 | Como se chama a refeição de 22h01 a 4h, e ela entra no cardápio? O cardápio hoje tem só café da manhã, almoço, lanche e jantar (`RN-ALI-CARDAPIO-003`) | **Decidido em 2026-12-10 (r02):** "Lanche da noite" em pt-BR e "Late-night snack" em en-US; entra como quinta refeição opcional do cardápio (`RN-ALI-CARDAPIO-003`); sem ela no cardápio do dia, o Início mostra o café da manhã de amanhã. "Ceia" em pt-BR e "Late-night snack" em en-US; entra como quinta refeição opcional do cardápio (decisão do módulo 02, ALI); até lá, na janela da ceia o Início mostra o café da manhã de amanhã | `RF-INI-RESUMO-003`, `RN-ALI-CARDAPIO-003`; PQ-266 |
| INI-P-09 | Quais são os atalhos padrão do Início e quantos cabem? | **Decidido em 2026-12-10 (r02): aceita a sugestão.** Até quatro atalhos; podem ser destinos ou seções (ex.: Receitas, Medidas); padrão: os destinos que estão em "Mais"; sem "Mais" (cinco destinos ou menos), a área de atalhos só aparece quando o membro escolhe algum | `RF-INI-ATALHO-001` a `-003`; PQ-267 |
| INI-P-10 | O passo "Falar com o assistente" (`RN-INI-PASSOS-002`) é feito quando há uma conversa do membro (`QRY-ListConversations`), mas o `api-agente` ainda não serve essa consulta. O que fazer até ele existir? | O passo aparece e fica **não feito** até a consulta existir; o membro pode dispensar a área. Sem o destino Assistente no ambiente, o passo nem aparece (`RN-INI-RESUMO-006`). (decidido em 2026-12-14, INI-P-10) | `RF-INI-PASSOS-002`; PQ-341 |
| INI-P-11 | De 0h até 4h a janela é a do lanche da noite (`RN-INI-RESUMO-003`). Vale o lanche da noite **de ontem** (a noite que começou às 22h01) ou o de hoje? | O de ontem: a noite continua até as 4h; se ele não estiver no cardápio, a próxima é o café da manhã de hoje. (decidido em 2026-12-14, INI-P-11) | `RF-INI-RESUMO-003`; PQ-342 |
