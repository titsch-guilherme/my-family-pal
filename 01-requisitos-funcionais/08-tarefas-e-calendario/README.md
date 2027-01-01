---
id: MOD-TAR
status: aprovado
aprovado_em: 2026-12-24   # revisão holística (r03)
deriva_de: [98-prompt/2026-12-24-001-tarefas-e-calendario.md, DEC-1240, DEC-1241, DEC-1242, 00-visao/proposta-de-valor, 00-visao/roadmap, 00-visao/personas-e-jornadas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, servico-notificacoes, api-agente]
atualizado: 2026-12-31
---

# 08-tarefas-e-calendario

## Visão do módulo

O módulo reúne o que a família precisa fazer e onde precisa estar. Separa dois tipos de tarefa que se comportam de forma diferente: a **rotina**, um hábito que não acumula nem cobra, e a **tarefa doméstica**, que fica pendente até ser feita ou até começar um novo ciclo. O **calendário** junta os compromissos da casa com as agendas que cada adulto já usa. O resultado esperado é que a organização da casa saia da cabeça de uma pessoa e fique à vista de todos (`VIS-PRI-07`, `VIS-FASE-3`).

O pedido do responsável (2026-12-24) usou como referência de comportamento um aplicativo de calendário familiar. Daqui saem só as ideias de uso; nome, marca e visual não são copiados.

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Quadro de tarefas por membro, em dia e semana, com progresso e comemoração ao concluir o dia | Ranking ou comparação entre membros (decidido em 2026-12-24, TAR-P-21) |
| Rotinas e tarefas domésticas, com repetição, revezamento e tarefas livres | Guardar o tempo gasto em cada tarefa (decidido em 2026-12-24, TAR-P-24) |
| Estrelas por tarefa, saldo e recompensas da família (`DEC-1247`) | Dinheiro, mesada ou compra dentro do app |
| Histórico, sequência e recorde de cada rotina, e cronômetro (`DEC-1247`) | Medalhas e níveis |
| Caixa de tarefas com modelos | Listas de compras, fotos, recados |
| Eventos da família em agenda, semana e mês | Escrever na agenda de fora; conectar iCloud e Outlook por conta (decidido em 2026-12-24, TAR-P-10) |
| Agenda do Google por conexão e outras por link, só leitura | Notificação no web e por e-mail (decidido em 2026-12-24, TAR-P-13) |
| Lembretes no celular e no tablet | Widget de tarefas no Início e na tela inicial do sistema (rodada do módulo 07) |

## Atores

| Ator | Quem é | O que faz neste módulo |
|---|---|---|
| Membro adulto | Administrador ou membro comum da família | Cria, edita e marca tarefas e eventos de todos; conecta as próprias agendas |
| Dependente com conta vinculada | Ex.: adolescente com conta própria | Vê e marca as próprias tarefas e as livres; vê os próprios eventos e os da família toda |
| Dependente sem conta | Ex.: criança pequena | Tem tarefas e eventos no próprio nome; um adulto marca por ele |

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [quadro-de-tarefas](capacidades/quadro-de-tarefas/README.md) | O dia e a semana de cada membro, com progresso; marcar, pular, editar, excluir, filtrar e buscar | `RF-TAR-QUADRO-001` a `-010` |
| [rotinas](capacidades/rotinas/README.md) | Hábitos por parte do dia, que não acumulam nem geram cobrança | `RF-TAR-ROTINA-001` a `-003` |
| [tarefas-domesticas](capacidades/tarefas-domesticas/README.md) | O que precisa ser feito, com pendência até ser feito ou até o novo ciclo; livre, para vários ou em revezamento | `RF-TAR-CHORE-001` a `-007` |
| [caixa-de-tarefas](capacidades/caixa-de-tarefas/README.md) | Modelos de tarefas para criar de novo em poucos toques | `RF-TAR-MODELO-001` a `-003` |
| [estrelas-e-recompensas](capacidades/estrelas-e-recompensas/README.md) | Estrelas por tarefa, saldo por membro e recompensas criadas pela família | `RF-TAR-ESTRELA-001` a `-006` |
| [habitos-e-cronometro](capacidades/habitos-e-cronometro/README.md) | Histórico, sequência e recorde de cada rotina; duração e cronômetro | `RF-TAR-HABITO-001` a `-004` |
| [calendario-da-familia](capacidades/calendario-da-familia/README.md) | Eventos da família em agenda, semana e mês, com camadas de outros módulos | `RF-TAR-CALENDARIO-001` a `-007` |
| [agendas-externas](capacidades/agendas-externas/README.md) | Google e links de agenda, só leitura, com escolha do que a família vê | `RF-TAR-AGENDA-001` a `-006` |
| [lembretes](capacidades/lembretes/README.md) | Notificações de tarefas domésticas com hora e de eventos | `RF-TAR-LEMBRETE-001` a `-005` |

## Estados e termos do módulo

| Termo | Significado |
|---|---|
| Tarefa (`Task`) | Nome comum aos dois tipos: rotina e tarefa doméstica |
| Rotina (`Routine`) | Hábito que se repete numa parte do dia. Não feita, passa em branco (`DEC-1241`) |
| Tarefa doméstica (`Chore`) | O que precisa ser feito, uma vez ou com repetição. Fica pendente até ser feita ou até o novo ciclo (`DEC-1242`) |
| Livre | Tarefa doméstica sem dono: quem puder faz |
| Ocorrência | Uma tarefa num dia (e, na rotina, numa parte do dia), para um membro |
| Ciclo | Período entre uma data da repetição e a seguinte |
| Pendente | Ocorrência de tarefa doméstica que passou do dia e continua aberta |
| Caixa de tarefas | Modelos guardados pela família |
| Estrela | Reconhecimento por uma tarefa feita; troca por recompensas da família |
| Recompensa (`Reward`) | O que a família combina trocar por estrelas |
| Sequência | Quantas vezes seguidas uma rotina prevista foi feita |
| Agenda conectada | Agenda de fora que o app lê, por conta ou por link |
| Camada | Itens de outro módulo mostrados no calendário |

O que muda entre os dois tipos:

| | Rotina | Tarefa doméstica |
|---|---|---|
| Quando | Partes do dia | Data e hora, ou sem data |
| Não foi feita | Passa em branco | Fica pendente |
| Próxima repetição | Volta por fazer, sem acumular | Encerra a pendência anterior e volta por fazer |
| Lembrete | Nunca | Na hora marcada |
| Sem dono | Não | Pode ser livre |
| No calendário | Nunca | Como camada, se tiver data |

## Dependências

- `01-identidade-e-familia`: membros, papéis e dependentes.
- `00-compartilhado`: navegação com os destinos novos (`RF-APP-NAV-001`, `RF-APP-NAV-010`) e atualização de dados (`RF-APP-DADOS-001` a `-005`).
- `02-alimentacao` e `03-saude-e-exercicios`: camadas do calendário.
- `04-assistente-ia`: ferramentas novas no [catálogo](../04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md).
- Janelas das partes do dia: `RN-INI-RESUMO-003`, as mesmas do cardápio.
- `07-inicio`: um widget de tarefas de hoje, em rodada própria. O Início continua sem pontos nem ranking (INI-P-14); as estrelas ficam só neste módulo.
- ADRs propostos: [ADR-0086](../../03-arquitetura/01-sistema/02-decisoes-adr/0086-servico-de-tarefas-e-calendario.md) (serviço), [ADR-0087](../../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) (recorrência), [ADR-0088](../../03-arquitetura/01-sistema/02-decisoes-adr/0088-agendas-externas-somente-leitura.md) (agendas de fora), [ADR-0089](../../03-arquitetura/01-sistema/02-decisoes-adr/0089-lembretes-e-notificacoes-como-recurso-comum.md) (lembretes), [ADR-0090](../../03-arquitetura/01-sistema/02-decisoes-adr/0090-estrelas-como-extrato-e-habitos-na-leitura.md) (estrelas e hábitos).
- Design: nenhuma tela desenhada ainda.

## Dados sensíveis

Eventos podem revelar consultas, escola e trabalho, e tarefas, estrelas e hábitos de dependentes são dados de crianças. Valem [`privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), em especial `RNF-PRIV-003`, `RNF-PRIV-018` (agendas de fora) e `RNF-PRIV-019` (notificações). Títulos, notas e links nunca vão para logs, métricas ou eventos de domínio.

## Perguntas em aberto

| # | Pergunta | Sugestão registrada | Afeta |
|---|---|---|---|
| TAR-P-01 | A família vê um módulo só ou dois? O pedido junta tarefas e calendário | Um módulo, com dois destinos na navegação: **Tarefas** e **Calendário**, no fim da ordem atual. O item "Mais" (`RF-APP-NAV-010`) já resolve quando não couberem (decidido em 2026-12-24, TAR-P-01) | todo o módulo; `RF-APP-NAV-001`; PQ-1240 |
| TAR-P-02 | Uma rotina pode ser de mais de uma parte do dia? | Sim. Cada parte tem a própria marcação ("Colocar ração" de manhã e à noite) (decidido em 2026-12-24, TAR-P-02) | `RF-TAR-ROTINA-001`, `RN-TAR-ROTINA-003`; PQ-1241 |
| TAR-P-03 | Dá para corrigir a marcação de um dia passado? | Sim, dos últimos 7 dias, abrindo o dia. A rotina corrigida conta naquele dia e não mexe em hoje (decidido em 2026-12-24, TAR-P-03) | `RF-TAR-QUADRO-005`, `RN-TAR-QUADRO-011`; PQ-1242 |
| TAR-P-04 | Em que fuso o dia vira para a família? Hoje a família não tem fuso guardado no app | **Decidido em 2026-12-24 (r01):** não há fuso da família. Instantes são guardados em UTC; a tarefa pertence a uma data, sem horário; "hoje" é definido pelo cliente, que busca os itens da data dele. Manhã, tarde e noite usam as janelas já definidas para o cardápio (`RN-INI-RESUMO-003`) | `RN-TAR-QUADRO-004`, `RN-TAR-CHORE-009`, `RN-TAR-QUADRO-002`, `RN-TAR-CALENDARIO-003`; ADR-0087; PQ-1243 |
| TAR-P-05 | Uma tarefa doméstica dada a vários membros é uma só ou uma para cada? | Uma para cada. Para "qualquer um faz", existe a tarefa livre (decidido em 2026-12-24, TAR-P-05) | `RF-TAR-CHORE-006`, `RN-TAR-CHORE-014`; PQ-1244 |
| TAR-P-06 | O revezamento entre membros entra já na primeira versão? | Sim. Já estava previsto no roadmap e sustenta "quem organiza não carrega tudo sozinho". A vez passa mesmo sem fazer (decidido em 2026-12-24, TAR-P-06) | `RF-TAR-CHORE-007`, `RN-TAR-CHORE-015`; PQ-1245 |
| TAR-P-07 | Como a pendência aparece sem virar cobrança? | No topo do grupo, com "Desde seg., 21 de dez.", em tom neutro, contando no progresso de hoje e sem aviso repetido (decidido em 2026-12-24, TAR-P-07) | `RF-TAR-CHORE-002`, `RN-TAR-CHORE-006`, `RN-TAR-CHORE-007`, `RN-TAR-QUADRO-003`; PQ-1246 |
| TAR-P-08 | Dá para fazer uma tarefa antes da data? | Sim, só a próxima. Ela não reaparece no dia previsto (decidido em 2026-12-24, TAR-P-08) | `RN-TAR-CHORE-010`; PQ-1247 |
| TAR-P-09 | O que o dependente com conta pode fazer? | Ver o próprio grupo, as livres e os eventos dele e da família toda; marcar as próprias e as livres. Não cria, edita, pula nem exclui (decidido em 2026-12-24, TAR-P-09) | `RF-TAR-QUADRO-009`, `RF-TAR-CALENDARIO-007`, `RN-TAR-MODELO-004`; PQ-1248 |
| TAR-P-10 | Quais agendas de fora entram, e em que sentido? | Google por conexão e as demais (iCloud, Outlook, escola, time, feriados) por link, **só leitura**. Escrever de volta e conectar iCloud ou Outlook por conta ficam para depois (decidido em 2026-12-24, TAR-P-10) | `CAP-TAR-AGENDA`; VIS-PQ-05; ADR-0088; PQ-1249 |
| TAR-P-11 | O que a família vê de uma agenda conectada? | Quem conectou escolhe agenda por agenda: "Tudo" ou "Só ocupado". Tudo começa desligado, e só quem conectou muda (decidido em 2026-12-24, TAR-P-11) | `RF-TAR-AGENDA-003`, `RN-TAR-AGENDA-006` a `-008`; PQ-1250 |
| TAR-P-12 | O assistente pode ler eventos das agendas conectadas? | Sim, para responder a quem pergunta, com o detalhe escolhido. No acesso por MCP eles ficam de fora até conferir as regras de uso de dados do Google com terceiros (decidido em 2026-12-24, TAR-P-12) | `uso-via-assistente` de `CAP-TAR-CALENDARIO`; `RNF-PRIV-018`; PQ-1251 |
| TAR-P-13 | Lembrete é um módulo ou um recurso comum? | Um recurso comum, com serviço próprio de notificações que os outros módulos podem usar depois (medicação, treino). Só celular e tablet nesta fase, sem web (decidido em 2026-12-24, TAR-P-13) | `CAP-TAR-LEMBRETE`; VIS-PQ-16; ADR-0089; PQ-1252 |
| TAR-P-14 | O título aparece na tela bloqueada? | Sim, só o título e a hora, com a opção "Esconder detalhes nos lembretes" (decidido em 2026-12-24, TAR-P-14) | `RN-TAR-LEMBRETE-008`, `RNF-PRIV-019`; PQ-1253 |
| TAR-P-15 | O calendário mostra refeições, treinos e tarefas domésticas? | Sim, como camadas que a pessoa liga, desligadas no começo. Rotinas não entram (decidido em 2026-12-24, TAR-P-15) | `RF-TAR-CALENDARIO-006`, `RN-TAR-CALENDARIO-010`; PQ-1254 |
| TAR-P-16 | Entram estrelas, recompensas, acompanhamento de hábito e cronômetro, vistos na referência? | **Decidido em 2026-12-24:** entram estrelas, recompensas, acompanhamento de hábito e cronômetro, além da comemoração (`DEC-1245`, `DEC-1247`). Como funcionam está em TAR-P-20 a TAR-P-24 | escopo do módulo; PQ-1255 |
| TAR-P-17 | Por quanto tempo guardar o histórico de tarefas e eventos? | 12 meses de marcações; tarefas e eventos ficam até serem excluídos (decidido em 2026-12-24, TAR-P-17) | `RN-TAR-QUADRO-005`; `RNF-PRIV-006`; PQ-1256 |
| TAR-P-18 | O que acontece com as tarefas de quem sai da família? | As rotinas dele terminam; as tarefas domésticas só dele viram livres; ele sai dos revezamentos; os eventos ficam, sem ele. O histórico dele é apagado junto com os dados (decidido em 2026-12-24, TAR-P-18) | `RN-TAR-CHORE-015`; `RF-IDF-MEMBRO-*`; PQ-1257 |
| TAR-P-19 | Uma tarefa ou evento que se repete com hora marcada muda de hora no horário de verão? Só com UTC, "toda terça às 18h" viraria 19h ou 17h | Não muda. O horário fica em UTC, e a regra de repetição guarda também o fuso do aparelho de quem criou, usado só para calcular as próximas vezes (decidido em 2026-12-24, TAR-P-19) | `RN-TAR-LEMBRETE-005`, `RN-TAR-CALENDARIO-005`; ADR-0087; PQ-1258 |
| TAR-P-20 | Como se ganham e se perdem estrelas? | Um adulto dá de 0 a 10 estrelas a uma tarefa, e o padrão é 0. Elas entram ao concluir e saem só ao desmarcar. Não fazer nunca tira estrelas, e elas não vencem (decidido em 2026-12-24, TAR-P-20) | `RN-TAR-ESTRELA-001` a `-006`; PQ-1259 |
| TAR-P-21 | Os membros podem ser comparados pelas estrelas? | Não. Cada um vê o próprio saldo, e os adultos veem todos na ordem da família, sem ranking. A INI-P-14 continua valendo nessa parte e no Início (decidido em 2026-12-24, TAR-P-21) | `RN-TAR-ESTRELA-007`; INI-P-14; PQ-1260 |
| TAR-P-22 | Quem cria recompensas, quem resgata e quem corrige? | Adultos criam, resgatam e ajustam o saldo com motivo. O dependente com conta pede, e um adulto aceita ou recusa, sem notificação no aparelho nesta fase (decidido em 2026-12-24, TAR-P-22) | `RN-TAR-ESTRELA-008` a `-013`; PQ-1261 |
| TAR-P-23 | Como contar a sequência de um hábito sem virar cobrança? | Só para rotinas, contando os dias previstos feitos em seguida. Dia pulado não interrompe, e o app não avisa quando a sequência termina (decidido em 2026-12-24, TAR-P-23) | `RN-TAR-HABITO-003` a `-005`; `DEC-1241`; PQ-1262 |
| TAR-P-24 | O cronômetro guarda o tempo ou marca a tarefa sozinho? | Não. Ele fica só no aparelho, conta a partir de uma duração opcional (1 a 180 minutos) e, no fim, oferece marcar (decidido em 2026-12-24, TAR-P-24) | `RN-TAR-HABITO-007` a `-010`; PQ-1263 |
| TAR-P-25 | Uma tarefa editada em "esta e as próximas" fica dividida em partes. O que "Excluir tudo" e "Esta e as próximas" apagam nela? | "Excluir tudo" apaga todas as partes, com o histórico, como a tela já promete. "Esta e as próximas" encerra também as partes que vêm depois. Hoje o serviço mexe só na parte aberta, e as outras continuam (decidido em 2026-12-31, TAR-P-25) | `RN-TAR-QUADRO-016`, `RF-TAR-QUADRO-008`; PQ-1269 |
| TAR-P-26 | O modelo da caixa guarda a data em que a repetição termina? | Não. O modelo não guarda datas, e quem cria a tarefa escolhe o fim. O app já faz assim; falta o serviço recusar o fim quando o pedido vem do assistente (decidido em 2026-12-31, TAR-P-26) | `RN-TAR-MODELO-001`; PQ-1270 |
| TAR-P-27 | Num modelo que se repete todo mês, em que dia cai a tarefa? Hoje o app guarda o dia de hoje sem mostrar | **Decidido em 2026-12-31 (r08), com outra resposta:** sempre na mesma semana e no mesmo dia da semana do mês: primeira, segunda, terceira, penúltima ou última terça-feira, por exemplo. Essa forma já vem escolhida pela data, e a pessoa pode trocar para o número do dia ("todo dia 10") (`DEC-1262`, TAR-P-27) | `RN-TAR-MODELO-001`, `RF-TAR-MODELO-003`; PQ-1271 |
| TAR-P-28 | O que o app diz quando alguém marca a tarefa enquanto outra pessoa edita "só esta"? Hoje aparece como falha de conexão | "Esta tarefa já foi marcada. Nada foi salvo." ("This task was already marked. Nothing was saved.") (decidido em 2026-12-31, TAR-P-28) | `RF-TAR-QUADRO-007`, `RN-TAR-QUADRO-017`; PQ-1272 |
| TAR-P-29 | No calendário que abre no campo de data opcional, como a pessoa volta a ficar sem data? | Com um botão no pé do calendário: "Sem data" na data da tarefa e "Sem fim" em "Termina em". O web já faz assim; o componente DatePicker ganha esse botão (decidido em 2026-12-31, TAR-P-29) | `RF-TAR-CHORE-001`; DatePicker; PQ-1273 |
| TAR-P-30 | Por quanto tempo a produção guarda o arquivo de eventos da família, usado para refazer dados de um serviço novo? O documento de dados diz 30 dias e a produção guarda 365 | 365 dias, como já está em produção, para poder refazer dados antigos se algo falhar. Substitui os 30 dias aceitos antes na r08 (`DEC-1263`) (decidido em 2026-12-31, TAR-P-30) | Privacidade; `03-arquitetura/01-sistema/04-dados`; PQ-1274 |
| TAR-P-31 | Os 24 textos curtos que o app ganhou em 2026-12-24 (PR 588) podem ficar como estão? | Sim: "{rule} às {time}"; "{first} a {last}"; "faltam"; "Cronômetro contando"; "Falta 1 minuto"; "Dia {day}, feito em parte"; "Ajustar"; "Quantidade"; "Do cardápio"; "Do plano de cada um"; "Os treinos não carregaram. Os eventos estão completos."; "Sem lembrete"; "Escolha a hora de início."; "às {time}"; "{day} às {time}"; "Carregando as agendas conectadas"; "Conectando a conta"; "Dê um nome para a agenda."; "Esta agenda é grande demais para o app."; "Este link não respondeu. Confira o endereço e tente de novo."; "A família já tem 5 contas conectadas. Desconecte uma para conectar outra."; "Esta é outra conta do Google. Escolha a mesma conta para reconectar."; "A autorização venceu. Comece a conexão de novo."; "Esta agenda não está mais conectada." (decidido em 2026-12-31, TAR-P-31) | Catálogo de textos; PQ-1275 |
| TAR-P-32 | Os textos novos da repetição mensal, em português e em inglês, podem ser estes? | Sim: "Pela semana" ("By week"); "Pelo número do dia" ("By day number"); "Primeira", "Segunda", "Terceira", "Penúltima", "Última" ("First", "Second", "Third", "Second to last", "Last"); "Dia do mês" ("Day of the month"); "Num mês sem esse dia, vale o último." ("In a month without that day, the last one counts."); "toda última terça-feira do mês" ("every last Tuesday of the month"); "a cada 2 meses, na última terça-feira" ("every 2 months, on the last Tuesday"); no sábado e no domingo, "todo último domingo do mês" ("every last Sunday of the month") e "a cada 2 meses, no último domingo" ("every 2 months, on the last Sunday"); e, só para o leitor de tela, "Em que dia do mês" ("Which day of the month") e "Qual vez no mês" ("Which time in the month") (decidido em 2027-01-01, TAR-P-32) | Catálogo de textos; `RN-TAR-CHORE-016`; PQ-1278 |
| TAR-P-33 | Quando alguém liga uma agenda do Google, com que detalhe ela começa? Hoje começa em "Tudo", e a família vê os títulos até a pessoa mudar | Em "Só ocupado". Uma agenda pessoal pode ter consulta e trabalho, e quem ligou passa para "Tudo" com um toque. A agenda por link, como a da escola, continua em "Tudo" (decidido em 2027-01-01, TAR-P-33) | `RN-TAR-AGENDA-006`; tela AgendasConectadas; PQ-1279 |
| TAR-P-34 | No web, onde o fim do cronômetro avisa? Hoje só avisa dentro de Tarefas; quem está em Alimentação não vê | Em qualquer tela do app, com a página aberta: o aviso aparece por cima da tela em que a pessoa está (decidido em 2027-01-01, TAR-P-34) | `RN-TAR-HABITO-009`; PQ-2690 |
| TAR-P-35 | Estes textos novos, em português e em inglês, podem ficar assim? | Sim. Lembrete de tarefa livre: "Para todos os adultos" ("For all adults") e "Avisamos no celular às {time}, para todos os adultos. Dá para mudar depois em Lembretes." ("We notify all adults on their phones at {time}. You can change it later in Reminders."). Recusas ao salvar: "Um evento que se repete dura no máximo um ano." ("A repeating event lasts one year at most."); "Muitas mudanças de uma vez só neste evento. Mude este e os próximos." ("Too many one-time changes in this event. Change this and the following ones."); "Muitas mudanças de uma vez só nesta tarefa. Mude esta e as próximas." ("Too many one-time changes in this task. Change this and the following ones."). E os dois que entraram pela `DEC-1265`, na ausência do responsável: "Os membros desta recompensa mudaram. Confira antes de continuar." ("The members of this reward changed. Check it before you go on."); "Privacidade" ("Privacy") (decidido em 2027-01-01, TAR-P-35) | Catálogo de textos; `RN-TAR-LEMBRETE-006`; `DEC-1265`; PQ-2691 |
| TAR-P-36 | Quando a pessoa sai da conta com o cronômetro contando, o que acontece com ele? Hoje, no web, ele continua, e quem entra depois no mesmo navegador vê o aviso com o nome da tarefa | **[sugestão]** O cronômetro para e some do aparelho, sem avisar o fim, no celular e no web. A tarefa não muda: continua por fazer, e a pessoa pode começar outra contagem quando voltar | `RN-TAR-HABITO-009`, `RF-TAR-HABITO-004` C07; PQ-2692 |
