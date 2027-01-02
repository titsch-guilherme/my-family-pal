---
id: MOD-INI
status: aprovado
aprovado_em: 2026-12-20   # revisão r10 (INI-01, INI-02); antes aprovado em 2026-12-10, r02
deriva_de: [00-visao/proposta-de-valor, 00-visao/roadmap, 00-visao/personas-e-jornadas, 01-requisitos-funcionais/00-compartilhado]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-31
---

# 07-inicio

## Visão do módulo

O Início é a primeira tela do app depois do login e o primeiro destino da navegação (`RN-APP-NAV-001`). Ele responde, num olhar, "o que a minha família tem hoje e o que precisa de mim": o próximo passo de quem está começando, o que espera uma decisão (ex.: cardápio em rascunho), a próxima refeição, o próximo treino e o atalho para o assistente. O Início **não tem dados próprios**: mostra e liga o que pertence aos outros módulos, que continuam donos das regras.

A partir da primeira rodada de feedbacks (INI-01 e INI-02, pedido do responsável em 2026-12-20), o Início é um **painel de widgets** da família: diário de alimentação, cardápio, treino do dia, treinos da semana e objetivos de todos os membros que o usuário pode ver, em três formatos (retangular, quadrado e circular) inspirados na arte da landing e no símbolo do app, com estados vazio, em andamento e feito, uma **sequência de dias completos** para incentivar o uso constante e um **guia por módulo** igual ao guia do cardápio (`SetupGuide`, PR 394).

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Início do adulto: resumo do dia de quem está usando, painel de widgets da família (diário, cardápio, treino do dia, dia completo, sequência, cardápio da semana, semana de treinos, objetivos), saudação, guia por módulo da família nova, pilha de avisos que pedem ação, próxima refeição, próximo treino, atalho do assistente, atalhos escolhidos pelo membro, estados de carregamento, erro e sem conexão, layout por tamanho de tela | Início do dependente com conta vinculada, que continua no módulo 01 (`RF-IDF-MEMBRO-005`, tela InicioDependente aprovada) |
| | Escolher e ordenar os widgets (só os atalhos são personalizáveis) (decidido em 2026-12-20, INI-P-15) |
| | Pontos, ranking ou comparação entre membros (decidido em 2026-12-20, INI-P-14) |
| | Widgets na tela inicial do sistema (Android e iOS) (decidido em 2026-12-20, INI-P-17) |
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
| [primeiros-passos](capacidades/primeiros-passos/README.md) | Próximos passos sugeridos para a família recém-criada; a partir de 2026-12-20, um guia por módulo (Família, Alimentação, Saúde) com o `SetupGuide` | `RF-INI-PASSOS-001` a `-004` |
| [resumo-do-dia](capacidades/resumo-do-dia/README.md) | Saudação, pilha de avisos que pedem ação, próxima refeição, próximo treino, atalho do assistente, módulos em breve, estados e layout | `RF-INI-RESUMO-001` a `-008` |
| [painel-da-familia](capacidades/painel-da-familia/README.md) | Resumo do dia de quem está usando e widgets da família em três formatos (hoje: diário, cardápio e treino; gamificação: dia completo e sequência; semana: cardápio da semana, treinos e objetivos) e estados vazio, em andamento e feito | `RF-INI-PAINEL-001` a `-012` |
| [atalhos](capacidades/atalhos/README.md) | Atalhos para destinos e seções escolhidos pelo membro, na mesma tela que ordena a navegação (APP-P-05) | `RF-INI-ATALHO-001` a `-003` |

## Estados e termos do módulo

| Termo | Significado |
|---|---|
| Cartão | Bloco do Início que resume um item de outro módulo e leva à tela dele |
| Widget | Cartão do painel com formato fixo (retangular, quadrado ou circular) que mostra o dado de um módulo dono e tem os estados vazio, em andamento e feito |
| Dia completo | Dia em que o membro registrou as refeições e fez o treino do plano (`RN-INI-PAINEL-008`) |
| Sequência | Dias completos seguidos de quem está usando (`RN-INI-PAINEL-009`) |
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
- Design do painel: componente [Widget](../../05-design/design-system/componentes/3-aprovado/Widget/README.md) (novo) e tela [InicioPainel](../../05-design/telas/3-aprovado/inicio/InicioPainel/README.md), que substitui a tela [Inicio](../../05-design/telas/3-aprovado/inicio/Inicio/README.md) em cada plataforma quando o painel entrar nela; referência visual `mfp-brand-art` (landing e login) e o símbolo do app (ADR-0080).
- Design anterior: protótipo inicial arquivado [`Main.dc.html`](../../05-design/_arquivo/0-prototipo-inicial/Main.dc.html); padrão de cartões da [InicioDependente](../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/README.md).
- Jornada: `VIS-JOR-01`, etapa 5 ([personas e jornadas](../../00-visao/personas-e-jornadas/README.md)).

## Dados sensíveis

O Início mostra dados de saúde (próximo treino) e de dependentes quando o membro tem acesso a eles. Ele não amplia nenhuma permissão: cada cartão segue a regra de visibilidade do módulo dono e [`privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md). Até 2026-12-20 o Início mostrava só os dados de **quem está usando o app** e da família como um todo (cardápio). O painel passa a mostrar os dados de todos os membros que o usuário já pode ver nos módulos donos: adultos veem os dados uns dos outros (PQ-028, PQ-144) e os dependentes aparecem para os adultos (decidido em 2026-12-20, INI-P-12). O painel não amplia permissão nenhuma.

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
| INI-P-08 | Como se chama a refeição de 22h01 a 4h, e ela entra no cardápio? O cardápio hoje tem só café da manhã, almoço, lanche e jantar (`RN-ALI-CARDAPIO-003`) | **Decidido em 2026-12-10 (r02):** "Lanche da noite" em pt-BR e "Late-night snack" em en-US; entra como quinta refeição opcional do cardápio (`RN-ALI-CARDAPIO-003`); sem ela no cardápio do dia, o Início mostra o café da manhã de amanhã. | `RF-INI-RESUMO-003`, `RN-ALI-CARDAPIO-003`; PQ-266 |
| INI-P-09 | Quais são os atalhos padrão do Início e quantos cabem? | **Decidido em 2026-12-10 (r02): aceita a sugestão.** Até quatro atalhos; podem ser destinos ou seções (ex.: Receitas, Medidas); padrão: os destinos que estão em "Mais"; sem "Mais" (cinco destinos ou menos), a área de atalhos só aparece quando o membro escolhe algum | `RF-INI-ATALHO-001` a `-003`; PQ-267 |
| INI-P-10 | O passo "Falar com o assistente" (`RN-INI-PASSOS-002`) é feito quando há uma conversa do membro (`QRY-ListConversations`), mas o `api-agente` ainda não serve essa consulta. O que fazer até ele existir? | O passo aparece e fica **não feito** até a consulta existir; o membro pode dispensar a área. Sem o destino Assistente no ambiente, o passo nem aparece (`RN-INI-RESUMO-006`). (decidido em 2026-12-14, INI-P-10) | `RF-INI-PASSOS-002`; PQ-347 |
| INI-P-11 | De 0h até 4h a janela é a do lanche da noite (`RN-INI-RESUMO-003`). Vale o lanche da noite **de ontem** (a noite que começou às 22h01) ou o de hoje? | O de ontem: a noite continua até as 4h; se ele não estiver no cardápio, a próxima é o café da manhã de hoje. (decidido em 2026-12-14, INI-P-11) | `RF-INI-RESUMO-003`; PQ-348 |
| INI-P-12 | O painel mostra diário, treino e objetivos de **todos os membros**? Hoje `RN-INI-RESUMO-004` diz que o Início nunca mostra treino, objetivo ou medida de outro membro (PQ-415) | Sim, os membros que o usuário já pode ver nos módulos donos: adultos veem os dados uns dos outros (PQ-028, PQ-144) e os dependentes aparecem para os adultos; convidados que não entraram ficam de fora. A última frase de `RN-INI-RESUMO-004` sai (decidido em 2026-12-20, INI-P-12) | `RF-INI-PAINEL-010`, `RN-INI-PAINEL-010`, `RN-INI-RESUMO-004`; PQ-415 |
| INI-P-13 | O que conta como **dia completo** de um membro? (PQ-416) | Registrou no diário as refeições do cardápio do dia (sem cardápio, pelo menos 3) e fez o treino do plano de hoje; dia de folga e membro sem plano contam só o diário. Horário local de quem está usando (decidido em 2026-12-20, INI-P-13) | `RF-INI-PAINEL-007`, `RN-INI-PAINEL-008`; PQ-416 |
| INI-P-14 | Como é a **gamificação**? (PQ-417) | Sequência de dias completos de quem está usando, com recorde, e "Família: N de 7 dias" em que todos os adultos completaram; comemoração "Dia completo!" uma vez por dia. Sem pontos, ranking nem comparação entre membros, para não criar competição com os dependentes. Conquistas e medalhas ficam para depois (decidido em 2026-12-20, INI-P-14) | `RF-INI-PAINEL-007`, `-008`, `RN-INI-PAINEL-009`; PQ-417 |
| INI-P-15 | O membro escolhe, esconde ou reordena os widgets? (PQ-418) | Não nesta fase: ordem fixa (`RN-INI-PAINEL-002`); só os atalhos são personalizáveis. Reavaliar depois do uso (decidido em 2026-12-20, INI-P-15) | `RN-INI-PAINEL-002`; PQ-418 |
| INI-P-16 | O guia por módulo do Início **substitui** a lista de primeiros passos, e que outras telas ganham o próprio guia de primeiro uso, como o cardápio? (PQ-419) | Substitui (`RN-INI-PASSOS-001` vira o guia por módulo). Ganham guia próprio, com o `SetupGuide`, nos módulos donos e em rodadas deles: Diário (02: primeira refeição, favoritos), Treinos (03: primeiro treino, plano), Objetivos (03: primeiro objetivo, primeiro progresso) e Família (01: adicionar membros, perfil de saúde dos dependentes) (decidido em 2026-12-20, INI-P-16) | `RF-INI-PASSOS-004`; módulos 01, 02, 03; PQ-419 |
| INI-P-17 | "Widgets" também na **tela inicial do sistema** (Android e iOS), fora do app? (PQ-420) | Não nesta fase; os formatos do painel já servem de base. Entra no backlog como `BL-INI-WIDGET-SO-01` (decidido em 2026-12-20, INI-P-17) | `RF-INI-PAINEL-001`; PQ-420 |
| INI-P-18 | O plano **por estrutura** (o modelo padrão) tem dias livres. Quando "hoje" é dia de treino nele? (PQ-426) | Folgas do ciclo contam em dias: hoje pede treino quando os dias desde a última sessão passam das folgas sugeridas; sem sessão, o primeiro treino é hoje; o treino pendente continua sendo o do dia até ser feito (decidido em 2026-12-23, INI-P-18) | `RF-INI-PAINEL-004`, `-007`, `RN-INI-PAINEL-005`; PQ-426 |
| INI-P-19 | A sequência olha dias passados. O que vale quando o plano mudou depois, ou quando o registro é feito com atraso? (PQ-427) | Cada dia vale pelo cardápio e pelo plano em vigor nele; a saúde passa a guardar a vigência do plano a partir do lançamento (antes disso, o plano atual); registro atrasado conta (decidido em 2026-12-23, INI-P-19) | `RF-INI-PAINEL-008`, `RN-INI-PAINEL-009`; PQ-427 |
| INI-P-20 | Com as consultas de hoje, abrir o Início faria dezenas de chamadas (por membro e por dia). Criamos consultas próprias? (PQ-428) | Sim, duas agregadas, uma por serviço dono: `QRY-GetHomeNutritionSummary` (Alimentação) e `QRY-GetHomeHealthSummary` (Saúde), com até 92 dias por chamada; o app junta as duas partes (decidido em 2026-12-23, INI-P-20) | `RN-INI-PAINEL-011`, todos os widgets; PQ-428 |
| INI-P-21 | Onde fica guardado o **recorde** da sequência? (PQ-429) | Nas preferências do membro (`homeBestStreak`), igual em todos os aparelhos; entre dois valores fica o maior. A comemoração do dia fica só no aparelho (decidido em 2026-12-23, INI-P-21) | `RF-INI-PAINEL-008`, `RN-INI-PAINEL-009`; PQ-429 |
| INI-P-22 | O treino que outro membro está fazendo agora aparece como "Em andamento"? (PQ-430) | Só se foi aberto no web ou pelo assistente. No celular a sessão vive no aparelho (ADR-0038): para os outros, aparece quando é concluída (decidido em 2026-12-23, INI-P-22) | `RF-INI-PAINEL-004`, `RN-INI-PAINEL-005`; PQ-430 |
| INI-P-23 | Tocar em "Semana de treinos" abriria um histórico de treinos, tela que não existe. Para onde leva? (PQ-431) | Abre Treinos em Saúde; a tela de histórico entra no backlog (`BL-SAU-HISTORICO-01`) (decidido em 2026-12-23, INI-P-23) | `RF-INI-PAINEL-005`, `RN-INI-PAINEL-006`; PQ-431 |
| INI-P-24 | Dia completo e Sequência dependem de Alimentação e de Saúde. O que mostram quando uma falha ou está escondida? (PQ-432) | Se uma falha, mostram erro com "Tentar de novo", nunca zero; com Saúde escondida no ambiente, contam só o diário (decidido em 2026-12-23, INI-P-24) | `RF-INI-PAINEL-007`, `-008`, `RN-INI-PAINEL-008`, `-009`, `-011`; PQ-432 |
| INI-P-25 | O que acontece com os requisitos do Início atual que o painel contradiz (`RF-INI-PASSOS-001` e `-002`, `RF-INI-RESUMO-003`, `-004` e `-008`)? (PQ-433) | Valem até o painel entrar em cada plataforma e ficam obsoletos nela a partir daí; as janelas de refeição de `RN-INI-RESUMO-003` continuam valendo dentro do painel (decidido em 2026-12-23, INI-P-25) | `RF-INI-PASSOS-001`, `-002`, `RF-INI-RESUMO-003`, `-004`, `-008`; PQ-433 |
| INI-P-26 | A tela de exemplo mostrava "4 de 9 receitas", mas o guia do cardápio pede 2 + 3 + 2. Qual é o total? (PQ-434) | 7, a soma dos mínimos do guia do cardápio: "4 de 7 receitas" (decidido em 2026-12-23, INI-P-26) | `RF-INI-PASSOS-004`, `RN-INI-PASSOS-005`; PQ-434 |
| INI-P-27 | Com a letra do celular em 200% ou mais, os textos de alguns widgets do painel são cortados. Como o widget muda para caber? (PQ-2380) | Só com letra de acessibilidade, e sem mudar nada na letra comum: cada widget ocupa a linha inteira; o circular vira retangular, com o anel ao lado do texto; as refeições de "Cardápio de hoje" ficam uma embaixo da outra; o widget vazio não mostra a arte do canto (decidido em 2026-12-31, INI-P-27, `DEC-2388`) | Componente Widget, `RN-INI-PAINEL-001`; `DIV-2393`, `DIV-2635`; PQ-2380 |
| INI-P-28 | O que o widget "Cardápio de hoje" abre: a tela "Hoje" do Cardápio ou a semana, no dia de hoje? (PQ-2850) | A tela "Hoje", nas três plataformas, como já era no Android. De "Hoje", a seta de voltar leva à semana. O widget vazio segue abrindo o Cardápio, para gerar (decidido em 2027-01-02, INI-P-28, `DEC-2706`) | `RN-INI-PAINEL-004`, `RF-INI-PAINEL-003`, `RF-ALI-CARDAPIO-011`; PQ-2850 |
