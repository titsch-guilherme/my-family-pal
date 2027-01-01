---
id: TELAS-TAR
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/design-system, 05-design/design-system/componentes]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# Telas de tarefas e calendário

Protótipos navegáveis do módulo [`08-tarefas-e-calendario`](../../01-requisitos-funcionais/08-tarefas-e-calendario/README.md), desenhados em 2026-12-24 a pedido do responsável, depois da aprovação dos requisitos (`DEC-1248`). O protótipo não cria requisitos: cada estado cita o RF e o cenário que mostra. O aplicativo de calendário familiar usado como referência no pedido serviu só para o comportamento; nome, marca e visual não foram copiados.

## Como abrir

```sh
cd 05-design                      # a partir da raiz do repositório
python3 -I -m http.server 8000
```

Abra `http://localhost:8000/telas/3-aprovado/tarefas-e-calendario/QuadroTarefas/QuadroTarefas.dc.html`. Parâmetros: `?state=<id>&theme=system|light|dark&size=compact|medium|expanded|large`. As telas se ligam entre si e levam o tema e o tamanho escolhidos.

As onze telas são geradas; o HTML não se edita à mão:

```sh
python3 -I 05-design/_ferramentas/gerar_prototipos_tarefas.py              # gera
python3 -I 05-design/_ferramentas/gerar_prototipos_tarefas.py --verificar  # confere se estão em dia
```

## Telas

| # | Tela | O que mostra | Estados | Requisitos |
|---|---|---|---|---|
| 1 | [QuadroTarefas](3-aprovado/tarefas-e-calendario/QuadroTarefas/README.md) | Dia e semana de cada membro, tarefas livres, marcar, pular, editar, excluir, filtrar, buscar e comemorar | 37 | RF-TAR-CHORE-002, -003, -005; RF-TAR-HABITO-001; RF-TAR-LEMBRETE-004; RF-TAR-QUADRO-001, -002, -003, -004, -005, -006, -007, -008, -009, -010; RF-TAR-ROTINA-002 |
| 2 | [FormularioTarefa](3-aprovado/tarefas-e-calendario/FormularioTarefa/README.md) | Criar e editar rotina e tarefa doméstica: de quem é, quando, repetição, revezamento, estrelas, duração e modelo | 24 | RF-TAR-CHORE-001, -004, -005, -006, -007; RF-TAR-ESTRELA-001; RF-TAR-HABITO-003; RF-TAR-MODELO-001, -002; RF-TAR-QUADRO-007; RF-TAR-ROTINA-001, -003 |
| 3 | [CaixaTarefas](3-aprovado/tarefas-e-calendario/CaixaTarefas/README.md) | Modelos da família para criar de novo, com mudar e excluir | 7 | RF-TAR-MODELO-001, -002, -003 |
| 4 | [Estrelas](3-aprovado/tarefas-e-calendario/Estrelas/README.md) | Saldo e histórico de um membro, reservadas, ajuste à mão | 8 | RF-TAR-ESTRELA-002, -003, -006 |
| 5 | [Recompensas](3-aprovado/tarefas-e-calendario/Recompensas/README.md) | Recompensas da família, resgate por adulto, pedido do dependente e resposta | 16 | RF-TAR-ESTRELA-004, -005 |
| 6 | [Habito](3-aprovado/tarefas-e-calendario/Habito/README.md) | Histórico do mês, sequência, recorde e recomeço de uma rotina | 8 | RF-TAR-HABITO-001, -002 |
| 7 | [Cronometro](3-aprovado/tarefas-e-calendario/Cronometro/README.md) | Contagem até o fim ou para a frente, pausa, fim e marcar | 7 | RF-TAR-HABITO-003, -004 |
| 8 | [Calendario](3-aprovado/tarefas-e-calendario/Calendario/README.md) | Agenda, semana e mês, detalhe, exclusão, filtro, camadas, busca e calendário do dependente | 26 | RF-TAR-AGENDA-003, -004, -005; RF-TAR-CALENDARIO-001, -003, -004, -005, -006, -007; RF-TAR-LEMBRETE-004 |
| 9 | [FormularioEvento](3-aprovado/tarefas-e-calendario/FormularioEvento/README.md) | Criar e editar evento: dia, hora, repetição, participantes, lembretes e conflito | 11 | RF-TAR-CALENDARIO-002, -003; RF-TAR-LEMBRETE-003 |
| 10 | [AgendasConectadas](3-aprovado/tarefas-e-calendario/AgendasConectadas/README.md) | Conta do Google, agendas por link, dono e detalhe de cada uma, reconectar e desconectar | 20 | RF-TAR-AGENDA-001, -002, -003, -004, -005, -006 |
| 11 | [Lembretes](3-aprovado/tarefas-e-calendario/Lembretes/README.md) | Oferta no momento certo, permissão, preferências e a notificação na tela de bloqueio | 10 | RF-TAR-LEMBRETE-001, -002, -003, -004, -005 |

Componentes novos: [TaskItem](../design-system/componentes/3-aprovado/TaskItem/README.md), [EventItem](../design-system/componentes/3-aprovado/EventItem/README.md) e [MonthGrid](../design-system/componentes/3-aprovado/MonthGrid/README.md).

Fluxos: [01. O dia da família](../fluxos/3-aprovado/tarefas-e-calendario/01-o-dia-da-familia/README.md), [02. Criar e mudar uma tarefa](../fluxos/3-aprovado/tarefas-e-calendario/02-criar-e-mudar-uma-tarefa/README.md), [03. Estrelas e recompensas](../fluxos/3-aprovado/tarefas-e-calendario/03-estrelas-e-recompensas/README.md), [04. O calendário da família](../fluxos/3-aprovado/tarefas-e-calendario/04-o-calendario/README.md), [05. Conectar agendas e receber lembretes](../fluxos/3-aprovado/tarefas-e-calendario/05-agendas-e-lembretes/README.md).

## Direção visual

- **Calma, não cobrança.** Pendência é texto neutro ("Desde seg., 7 de dez."). Vermelho só para excluir e erro de campo; âmbar só para o que pede ação de verdade, como reconectar uma agenda.
- **Um toque para marcar.** O círculo tem 48 px de área; o texto da tarefa abre as opções.
- **Cada pessoa tem a sua cor, com o nome junto.** Os tons são os dos avatares e valem no quadro e no calendário. A família toda fica neutra.
- **Rosé só para estrelas e comemoração.** Nenhum botão usa rosé.
- **Sem comparação.** Um saldo de estrelas por vez, sem ranking.

## O que o desenho supõe

- **Navegação.** Tarefas e Calendário aparecem como dois destinos (`DEC-1243`). No celular ficam atrás de "Mais" na ordem padrão, e cada membro pode trazê-los para a barra (`RF-APP-NAV-010`). Os destinos entram no módulo `00-compartilhado` numa rodada própria.
- **Caixa de marcar no lugar de chave.** O design system ainda não tem o componente de chave (Switch); as preferências usam Checkbox.
- **Textos.** Os textos das telas ainda não estão no catálogo de textos (pt-BR e en-US); entram antes da implementação.
- **Tela de bloqueio.** A notificação é desenhada pelo sistema; o protótipo mostra só o conteúdo.

## Rastreabilidade

| Requisito | Tela e estado |
|---|---|
| RF-TAR-AGENDA-001 Conectar uma conta do Google | AgendasConectadas `google`, `googleCancelado`, `escolher` |
| RF-TAR-AGENDA-002 Assinar uma agenda por link | AgendasConectadas `link`, `linkIcloud`, `linkOutlook`, `linkInvalido`, `linkRecusado` |
| RF-TAR-AGENDA-003 Escolher agendas, donos e o que mostrar | Calendario `ocupado`; AgendasConectadas `lista`, `agenda`, `agendaLink`, `outroAdulto` |
| RF-TAR-AGENDA-004 Manter as agendas atualizadas | Calendario `atualizado`; AgendasConectadas `lista` |
| RF-TAR-AGENDA-005 Avisar e reconectar quando a conexão cai | Calendario `conexaoComProblema`; AgendasConectadas `problema`, `linkParado` |
| RF-TAR-AGENDA-006 Desconectar uma agenda ou conta | AgendasConectadas `desconectar`, `agendaLink`, `tirarLink` |
| RF-TAR-CALENDARIO-001 Ver o calendário da família | Calendario `mes`, `mesDia`, `semana`, `agenda` |
| RF-TAR-CALENDARIO-002 Criar um evento | FormularioEvento `novo`, `preenchido`, `diaInteiro`, `repetir`, `repetirMes`, `fimAntes`, `conflito` |
| RF-TAR-CALENDARIO-003 Editar e excluir um evento | Calendario `detalheConectada`, `excluir`; FormularioEvento `editar`, `alcance` |
| RF-TAR-CALENDARIO-004 Filtrar o calendário | Calendario `filtro`, `filtrado` |
| RF-TAR-CALENDARIO-005 Buscar no calendário | Calendario `busca`, `buscaVazia` |
| RF-TAR-CALENDARIO-006 Ver no calendário o que vem de outros módulos | Calendario `filtro`, `camadas`, `camadaFalhou` |
| RF-TAR-CALENDARIO-007 O calendário do dependente com conta | Calendario `dependente`, `dependenteEvento` |
| RF-TAR-CHORE-001 Criar uma tarefa doméstica | FormularioTarefa `domestica`, `semData`, `repetirData`, `repetirMes`, `repetirMesDia`, `domesticaErros` |
| RF-TAR-CHORE-002 Tarefa doméstica fica pendente até ser feita | QuadroTarefas `hoje` |
| RF-TAR-CHORE-003 O novo ciclo encerra a pendência anterior | QuadroTarefas `novoCiclo` |
| RF-TAR-CHORE-004 Repetir a partir da conclusão | FormularioTarefa `repetirConclusao` |
| RF-TAR-CHORE-005 Deixar livre para quem puder fazer | QuadroTarefas `livreFeita`, `quemFez`, `pega`, `jaPega`, `acoesLivre`, `acoesPega`; FormularioTarefa `livre` |
| RF-TAR-CHORE-006 Dar a tarefa a mais de um membro | FormularioTarefa `cadaUm` |
| RF-TAR-CHORE-007 Revezar entre membros | FormularioTarefa `revezar` |
| RF-TAR-ESTRELA-001 Dar estrelas a uma tarefa | FormularioTarefa `mais` |
| RF-TAR-ESTRELA-002 Ganhar estrelas ao concluir | Estrelas `negativo` |
| RF-TAR-ESTRELA-003 Ver as estrelas de um membro | Estrelas `saldo`, `dependente` |
| RF-TAR-ESTRELA-004 Cadastrar recompensas | Recompensas `lista`, `nova`, `novaErros`, `excluir` |
| RF-TAR-ESTRELA-005 Resgatar uma recompensa | Recompensas `lista`, `resgatar`, `saldoMudou`, `pedidos`, `dependente` |
| RF-TAR-ESTRELA-006 Ajustar estrelas à mão | Estrelas `ajustar`, `ajustado` |
| RF-TAR-HABITO-001 Ver o histórico de um hábito | QuadroTarefas `acoesRotina`; Habito `mes`, `naoPrevistos` |
| RF-TAR-HABITO-002 Sequência e recorde | Habito `mes`, `hojePorFazer`, `recomeco` |
| RF-TAR-HABITO-003 Dar uma duração à tarefa | FormularioTarefa `mais`; Cronometro `semDuracao` |
| RF-TAR-HABITO-004 Usar o cronômetro | Cronometro `pronto`, `contando`, `pausado`, `fim`, `semMovimento` |
| RF-TAR-LEMBRETE-001 Ligar os lembretes no aparelho | Lembretes `oferta`, `negado` |
| RF-TAR-LEMBRETE-002 Lembrar de uma tarefa doméstica com hora | Lembretes `notificacaoTarefa` |
| RF-TAR-LEMBRETE-003 Lembrar de um evento | FormularioEvento `lembretes`; Lembretes `notificacaoEvento` |
| RF-TAR-LEMBRETE-004 Abrir o item pelo lembrete | QuadroTarefas `naoExiste`; Calendario `naoExiste`; Lembretes `esconder`, `notificacaoEscondida` |
| RF-TAR-LEMBRETE-005 Escolher quais lembretes receber | Lembretes `preferencias`, `semTarefas` |
| RF-TAR-MODELO-001 Guardar uma tarefa na caixa de tarefas | FormularioTarefa `modeloRepetido`; CaixaTarefas `guardada` |
| RF-TAR-MODELO-002 Criar uma tarefa a partir da caixa | FormularioTarefa `doModelo`; CaixaTarefas `lista`, `vazia` |
| RF-TAR-MODELO-003 Mudar e excluir modelos | CaixaTarefas `acoes`, `editar`, `excluir` |
| RF-TAR-QUADRO-001 Ver o dia de cada membro | QuadroTarefas `hoje`, `membro`, `parteEscondida`, `vazio` |
| RF-TAR-QUADRO-002 Navegar entre dias e ver a semana | QuadroTarefas `amanha`, `ontem`, `semana` |
| RF-TAR-QUADRO-003 Filtrar o quadro | QuadroTarefas `filtro`, `filtrado` |
| RF-TAR-QUADRO-004 Buscar uma tarefa | QuadroTarefas `busca`, `buscaVazia` |
| RF-TAR-QUADRO-005 Marcar e desmarcar como feita | QuadroTarefas `marcada`, `acoesDia`, `marcarSemConexao` |
| RF-TAR-QUADRO-006 Pular uma vez | QuadroTarefas `acoes`, `acoesUnica`, `pulada`, `acoesPulada` |
| RF-TAR-QUADRO-007 Editar uma tarefa | QuadroTarefas `acoes`; FormularioTarefa `editar`, `alcance`, `alcanceMembros`, `excluidaPorOutro` |
| RF-TAR-QUADRO-008 Excluir uma tarefa | QuadroTarefas `acoes`, `excluir`, `excluirTudo`, `excluida` |
| RF-TAR-QUADRO-009 O quadro do dependente com conta | QuadroTarefas `dependente`, `dependenteAcoes` |
| RF-TAR-QUADRO-010 Comemorar ao concluir todas as tarefas | QuadroTarefas `comemoracao`, `semMovimento` |
| RF-TAR-ROTINA-001 Criar uma rotina | FormularioTarefa `rotina`, `rotinaPreenchida`, `rotinaErros` |
| RF-TAR-ROTINA-002 Rotina não feita passa em branco | QuadroTarefas `ontem` |
| RF-TAR-ROTINA-003 A mesma rotina para vários membros | FormularioTarefa `rotinaPreenchida` |
