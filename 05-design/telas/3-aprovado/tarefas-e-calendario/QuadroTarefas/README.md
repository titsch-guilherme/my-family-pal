---
id: TELA-TAR-QUADRO
status: aprovado
modulo: tarefas-e-calendario
componentes: [ActionDock, Avatar, Banner, Button, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, ProgressBar, SegmentedControl, Sheet, Skeleton, Snackbar, TabBar, TaskItem, TopBar, Widget]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Quadro de tarefas

Protótipo: [`QuadroTarefas.dc.html`](QuadroTarefas.dc.html) (abrir por um servidor local, ver [como abrir](../../../tarefas-e-calendario.md#como-abrir)). **Aprovado em 2026-12-24 (r04), com ajustes na r05.** Gerado por `05-design/_ferramentas/gerar_prototipos_tarefas.py`: o HTML não se edita à mão.

| | |
|---|---|
| Estados (`?state=`) | `hoje`, `membro`, `parteEscondida`, `vazio`, `marcada`, `livreFeita`, `quemFez`, `pega`, `jaPega`, `comemoracao`, `semMovimento`, `amanha`, `ontem`, `novoCiclo`, `semana`, `filtro`, `filtrado`, `busca`, `buscaVazia`, `acoes`, `acoesRotina`, `acoesUnica`, `acoesLivre`, `acoesPega`, `acoesPulada`, `acoesDia`, `pulada`, `excluir`, `excluirTudo`, `excluida`, `adicionar`, `menu`, `pedido`, `caixaCheia`, `naoExiste`, `semConexao`, `marcarSemConexao`, `carregando`, `dependente`, `dependenteAcoes` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`). Compact: um grupo embaixo do outro, com chips para ver um membro só; `medium`: duas colunas; `expanded` e `large`: os quatro membros lado a lado e a semana em tabela |
| Requisitos | RF-APP-DADOS-004, -006; RF-TAR-CHORE-002, -003, -005; RF-TAR-HABITO-001; RF-TAR-LEMBRETE-004; RF-TAR-QUADRO-001, -002, -003, -004, -005, -006, -007, -008, -009, -010; RF-TAR-ROTINA-002 |
| Componentes do design system | [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Skeleton](../../../../design-system/componentes/3-aprovado/Skeleton/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [TaskItem](../../../../design-system/componentes/3-aprovado/TaskItem/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [Widget](../../../../design-system/componentes/3-aprovado/Widget/README.md) |

O quadro abre no dia de hoje do aparelho. Em cima ficam as tarefas livres, para quem puder fazer; embaixo, um grupo por membro, com "1 de 6" e a barra de andamento. Dentro do grupo, a ordem é pendentes, as de hoje, as sem data e as rotinas por parte do dia.

A diferença entre os dois tipos aparece sem cobrança (`DEC-1241`, `DEC-1242`): a tarefa doméstica que passou do dia fica em "Pendentes", com "Desde seg., 7 de dez." em texto neutro; a rotina que passou em branco não aparece em lugar nenhum no dia seguinte. Em `novoCiclo`, a de terça-feira foi encerrada e há uma só "Levar o lixo". Vermelho e âmbar não são usados para tarefa não feita.

Marcar é um toque no círculo; tocar no texto abre as opções. Devolver uma tarefa pega e desfazer um pulo ficam no aviso, logo depois do toque, e também nas opções, enquanto valem. Ao concluir tudo do dia, o grupo do membro comemora uma vez, com pontos que caem; com movimento reduzido, só a mensagem. Não há comparação entre membros.

## Estado por requisito

| Estado | O que mostra | Requisito (cenário) |
|---|---|---|
| `hoje` | Hoje: livres e um grupo por membro, com a pendência primeiro | RF-TAR-QUADRO-001, RF-TAR-CHORE-002 |
| `membro` | Só o grupo de um membro | RF-TAR-QUADRO-001 (C03) |
| `parteEscondida` | Manhã escondida no grupo da Marina | RF-TAR-QUADRO-001 (C04) |
| `vazio` | Família sem tarefas | RF-TAR-QUADRO-001 (C07) |
| `marcada` | Marcar com um toque: “Treinar” | RF-TAR-QUADRO-005 |
| `livreFeita` | Livre marcada: conta para quem fez, e dá para trocar | RF-TAR-CHORE-005 |
| `quemFez` | Trocar quem fez a tarefa livre | RF-TAR-CHORE-005 |
| `pega` | “Pegar para mim”: a livre passa para o grupo | RF-TAR-CHORE-005 |
| `jaPega` | Alguém pegou antes | RF-TAR-CHORE-005 (C04) |
| `comemoracao` | Tudo feito hoje: comemoração | RF-TAR-QUADRO-010 |
| `semMovimento` | Tudo feito hoje, com movimento reduzido | RF-TAR-QUADRO-010 (C03) |
| `amanha` | Dia seguinte: só o previsto | RF-TAR-QUADRO-002 |
| `ontem` | Dia passado: o que foi feito, sem cobrança | RF-TAR-QUADRO-002, RF-TAR-ROTINA-002 |
| `novoCiclo` | Sexta-feira: o novo ciclo de “Levar o lixo” encerrou o de terça | RF-TAR-CHORE-003 (C02) |
| `semana` | Semana | RF-TAR-QUADRO-002 |
| `filtro` | Filtro | RF-TAR-QUADRO-003 |
| `filtrado` | Filtro ligado, com indicação | RF-TAR-QUADRO-003 (C03) |
| `busca` | Busca | RF-TAR-QUADRO-004 |
| `buscaVazia` | Busca sem resultado | RF-TAR-QUADRO-004 (C02) |
| `acoes` | Opções de uma tarefa que se repete | RF-TAR-QUADRO-006, RF-TAR-QUADRO-007, RF-TAR-QUADRO-008 |
| `acoesRotina` | Opções de uma rotina, com histórico | RF-TAR-HABITO-001 |
| `acoesUnica` | Opções de uma tarefa que não se repete: sem “Pular” | RF-TAR-QUADRO-006 (C03) |
| `acoesLivre` | Opções de uma tarefa livre | RF-TAR-CHORE-005 |
| `acoesPega` | Opções da livre que você pegou: “Devolver” no lugar de “Pegar para mim” | RF-TAR-CHORE-005, RN-TAR-CHORE-013 |
| `acoesPulada` | Opções de uma pulada: “Desfazer pulo” no lugar de “Pular desta vez” | RF-TAR-QUADRO-006 (C02) |
| `acoesDia` | Opções de uma tarefa feita: por quem conta e quem marcou | RF-TAR-QUADRO-005 |
| `pulada` | Pulada desta vez, com desfazer | RF-TAR-QUADRO-006 |
| `excluir` | Excluir: alcance | RF-TAR-QUADRO-008 |
| `excluirTudo` | Excluir tudo: diz o que será perdido | RF-TAR-QUADRO-008 |
| `excluida` | Excluída a partir de hoje | RF-TAR-QUADRO-008 |
| `adicionar` | Adicionar: rotina, tarefa doméstica ou da caixa | apoio |
| `menu` | Mais opções: estrelas, recompensas, caixa e lembretes | apoio |
| `pedido` | Aviso discreto de um pedido de recompensa | RN-TAR-ESTRELA-012 |
| `caixaCheia` | A caixa está cheia: a tarefa é criada, e o app volta ao quadro | FL-TAR-MODELO-01 |
| `naoExiste` | O lembrete era de uma tarefa que não existe mais | RF-TAR-LEMBRETE-004 |
| `semConexao` | Sem conexão: último quadro carregado | RF-APP-DADOS-004 |
| `marcarSemConexao` | Marcar sem conexão: nada muda | RF-TAR-QUADRO-005 (C05) |
| `carregando` | Carregando | RF-APP-DADOS-006 |
| `dependente` | O quadro do Theo, com conta própria | RF-TAR-QUADRO-009 |
| `dependenteAcoes` | Opções do Theo: sem criar, editar, pular nem excluir | RF-TAR-QUADRO-009 (C03) |

Visão do módulo e rastreabilidade: [`tarefas-e-calendario.md`](../../../tarefas-e-calendario.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
