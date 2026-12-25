---
id: TELA-BKO-FICHAFAMILIA
status: aprovado
modulo: backoffice
componentes: [Button, InlineConfirm, DataTable, Field, Card, Badge, Banner, Sheet, ProgressBar, Snackbar, NavigationRail, Avatar]
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-13
---

# 4. Ficha da família

Protótipo: [`FichaFamilia.dc.html`](FichaFamilia.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Membros, situação, dados de cada membro por módulo (com os sensíveis ocultos até serem revelados com motivo), uso do assistente no mês e as ações de um clique sobre a família e os membros.

| | |
|---|---|
| Estados (`?state=`) | `ficha`, `motivo` (diálogo que abre a ficha: tipo e texto do motivo), `semAdministrador` (o único administrador está bloqueado), `membro`, `revelar` (diálogo com o tipo e o texto do motivo), `revelado` (30 minutos), `dependente` (Lia, com a marca de dado de dependente; sem conta, não tem o botão da ficha do usuário), `bloquearFamilia`, `bloqueada`, `promover`, `promovida`, `cancelarConvite`, `remover` (perigo com passkey), `excecaoTeto` (diálogo da exceção de teto), `comExcecao`, `leitura`, `pausarAssistente` (diálogo: quem, até quando, motivo e passkey; vindo de um alerta, a pessoa já chega escolhida), `assistentePausado`, `pausaPessoa` (só Guilherme, sem data final), `retomarAssistente` (diálogo com passkey), `pausaSuporte` (vê a pausa e o motivo, sem botões), `excecaoSemData`, `removerExcecao` (diálogo com motivo e passkey), `excecaoRemovida`, `duasPausas` (só pessoas pausadas: ainda dá para pausar mais alguém), `retomarQuem` (diálogo que escolhe quem retomar) |
| Linha do tempo | Cartão com o filtro por tipo; cada evento diz o fato, quando e quem fez, e as ações da equipe trazem o motivo |
| Dados do membro | Uma tabela com módulo, dado e valor. Cardápio, receitas e alimentos da família aparecem direto; metas, restrições, diário, treinos, objetivo, medida e avaliações dizem "Dado de saúde escondido" até a revelação com motivo |
| Tamanhos de tela | `large` (1440): navegação expandida com o nome do operador e duas colunas; `expanded` (1024): rail estreito e uma coluna. `compact` (390) e `medium` (673): o painel não tem layout próprio para celular (é usado só no computador); mostra o aviso "Tela estreita", o rail estreito, uma coluna, e as tabelas rolam na horizontal |
| Requisitos | RF-BKO-VISAO-003, RF-BKO-VISAO-004, RF-BKO-VISAO-005, RF-BKO-VISAO-006, RF-BKO-ACAO-002, RF-BKO-ACAO-004, RF-BKO-ACAO-005, RF-BKO-ACAO-006, RF-BKO-ACAO-009, RF-BKO-USOIA-003, RF-BKO-USOIA-005, RF-BKO-USOIA-007 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [InlineConfirm](../../../../design-system/componentes/3-aprovado/InlineConfirm/README.md), [DataTable](../../../../design-system/componentes/3-aprovado/DataTable/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`backoffice.md`](../../../backoffice.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
