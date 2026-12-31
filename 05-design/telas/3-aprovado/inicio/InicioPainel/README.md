---
id: TELA-INI-PAINEL
status: aprovado
modulo: inicio
componentes: [Widget, EnergySummaryCompact, SetupGuide, SegmentedControl, Button, Badge, Avatar, Card, Banner, Composer, TopBar, IconButton, TabBar, NavigationRail]
deriva_de: [01-requisitos-funcionais/07-inicio, 05-design/telas/3-aprovado/inicio/Inicio, 04-identidade-visual]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-31
aprovado_em: 2026-12-20
---

# Início (painel da família)

Protótipo: [`InicioPainel.dc.html`](InicioPainel.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Proposta de redesenho do Início (INI-01 e INI-02 da primeira rodada de feedbacks): no lugar dos cartões "Próxima refeição" e "Próximo treino", um painel de widgets em três formatos (retangular, quadrado e circular) que resume o dia de todos os membros e liga cada widget à tela de onde vêm os dados. Os formatos e a arte dos estados vazios vêm dos quatro blocos do símbolo da marca e da landing (ADR-0080): o bloco redondo vira o widget circular, os blocos retos viram o quadrado e o retangular. Substitui a tela [Início](../Inicio/README.md) em cada plataforma quando o painel entrar nela; a pilha de avisos, a saudação, o atalho do assistente e os estados de erro seguem os mesmos requisitos dela. **Revisão r09 (2026-12-20):** o responsável aprovou a direção e pediu três ajustes, aplicados aqui: o resumo do dia de quem está usando (EnergySummaryCompact) como primeiro item; os widgets em três grupos, nesta ordem: **hoje** (Diário da família, Cardápio de hoje e Treino de hoje, os três retangulares), **gamificação** (Dia completo e Sequência, circulares) e **semana** (Cardápio da semana, retangular, Semana de treinos, quadrado, e Objetivos, circular); e o widget novo Cardápio da semana. Dados de exemplo canônicos: terça-feira, 8 de dezembro; Guilherme (administrador), Marina (adulta) e Lia (dependente); o convite da Ana não foi entregue.

| | |
|---|---|
| Estados (`?state=`) | `vazio`, `guiaAlimentacao`, `guiaSaude`, `andamento`, `acimaDaMeta`, `treinoEmAndamento`, `feito`, `sequenciaZerada`, `erroSaude`, `semConexao`, `carregando` |
| Tamanhos de tela | `compact` (TabBar, grade de 2 colunas), `medium` (NavigationRail, grade de 2 colunas), `expanded` e `large` (grade de 4 colunas na largura da área; 6 colunas de 900 px em diante); a ordem de leitura não muda |
| Letra grande (`?font=200`) | Só nos apps, com letra de acessibilidade (`DEC-2388`): cada widget na linha inteira, círculos como cartão com o anel ao lado do texto, refeições uma embaixo da outra e widgets vazios sem a arte. O protótipo aumenta só a letra dos widgets; no aparelho cresce a da tela inteira |
| Requisitos | RF-INI-PAINEL-001 a RF-INI-PAINEL-012; RF-INI-PASSOS-004; RF-INI-RESUMO-001, -002, -005, -006, -007 |
| Componentes do design system | [Widget](../../../../design-system/componentes/3-aprovado/Widget/README.md), [EnergySummaryCompact](../../../../design-system/componentes/3-aprovado/EnergySummaryCompact/README.md), [SetupGuide](../../../../design-system/componentes/3-aprovado/SetupGuide/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [SessionBar](../../../../design-system/componentes/3-aprovado/SessionBar/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Composer](../../../../design-system/componentes/3-aprovado/Composer/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md) |
| Classes usadas | `mfp-energy-summary-compact` (primeiro item, dentro de um link para o diário), `mfp-widget-plan` (Cardápio da semana), `mfp-widget-area`, `mfp-widget-grid`, `mfp-widget--rect`, `--square`, `--circle`, `--empty`, `--done`, `--streak`, `mfp-widget__ring` (anel por membro), `mfp-widget-week`, `mfp-widget-celebrate`, `mfp-setup-guide`, `mfp-segmented`, `mfp-card--brand` (pilha de avisos) |

## Estado por requisito

| Estado | O que mostra | Requisitos |
|---|---|---|
| `vazio` | 9:00, família nova: sem meta de calorias, o resumo do dia não aparece; "Primeiros passos" na aba Família ("Adicionar membros", "Falar com o assistente"); todos os widgets vazios com a arte dos blocos e a ação que os enche ("Criar objetivo", "Registrar refeição", "Gerar cardápio", "Criar plano"); Dia completo "0 de 3" e "Registre 3 refeições"; Sequência "0 dias", "Complete o primeiro dia"; Cardápio da semana vazio | RF-INI-PAINEL-003 (C03), -004 (C03), -005 (C03), -006 (C03), -009 (C01), -011 (C04), -012 (C04); RF-INI-PASSOS-004 (C01) |
| `guiaAlimentacao` | Guia na aba Alimentação: "1 de 4 passos feitos", com as mesmas contagens do guia do Cardápio (PR 394), "4 de 7 receitas"; com a primeira refeição registrada, o Diário já mostra os anéis | RF-INI-PASSOS-004 (C02, C06) |
| `guiaSaude` | Guia na aba Saúde com treino e plano feitos ("2 de 4 passos feitos"), os passos feitos descem; "Treino de hoje" já mostra o horário de Guilherme | RF-INI-PASSOS-004 (C03) |
| `andamento` | 19:30: resumo do dia "Restam 860 kcal", "1.240 de 2.100 kcal" e as barras C, P e G; pilha de avisos com o convite no topo; Dia completo "3 de 5" e "Falta o jantar e o treino"; Cardápio da semana "7 a 13 de dezembro · 7 de 28 refeições registradas", um ponto por refeição e "Amanhã · Almoço Escondidinho de abóbora · Jantar Sopa de lentilha"; Sequência "6 dias" e "Família: 1 de 7"; Objetivos "60%", "Chegar a 80 kg", "+1 da família"; Diário com um anel por membro (Guilherme 59%, Marina com o visto de meta atingida, Lia "2 refeições"); Cardápio com "Rascunho" e o jantar em destaque; "1 de 2 feitos" (Lia de folga); Semana "3 treinos" com um ponto por membro | RF-INI-PAINEL-001 (C01), -002 a -008, -009 (C02), -010, -011 (C01, C03), -012 (C01, C02, C03); RF-INI-RESUMO-002 |
| `acimaDaMeta` | 21:30: Guilherme registrou 2.250 de 2.100 kcal: "Acima +150 kcal", anel completo, sem vermelho; Dia completo "4 de 5", "Falta o treino" | RF-INI-PAINEL-011 (C02) |
| `treinoEmAndamento` | 18:20: "Treino de hoje · Em andamento" e "Voltar ao treino"; acima da navegação, o cartão "Puxar 1 · 12:04 · Exercício 3 de 7 · Continuar" (`SessionBar`, DIV-1343) | RF-INI-PAINEL-004 (C02) |
| `feito` | 21:30: todos completaram o dia; faixa de comemoração "Dia completo!" com a arte da marca; vistos nos widgets; Dia completo "5 de 5", "Completo"; Sequência "7 dias", "Hoje completo", "Família: 2 de 7" | RF-INI-PAINEL-007, -008, -009 (C03) |
| `sequenciaZerada` | Ontem não foi completo: Sequência "0 dias" e "Recorde: 12 dias", sem mensagem de culpa | RF-INI-PAINEL-008 (C03) |
| `erroSaude` | O serviço de saúde não responde: Treino de hoje, Semana de treinos, Objetivos, Dia completo e Sequência dão lugar a "Não foi possível carregar" com "Tentar de novo"; os de Alimentação continuam | RF-INI-RESUMO-007 (C01); RF-INI-PAINEL-007 (C05), -008 (C08) |
| `semConexao` | "Sem conexão, mostrando dados de 18:42" e os widgets com os dados guardados | RF-INI-RESUMO-007 (C02) |
| `carregando` | Primeira abertura: um espaço reservado do tamanho de cada formato | RF-INI-RESUMO-007 (C05) |

## Leituras do requisito (para confirmar na revisão)

- **Membros visíveis (INI-P-12).** O Diário e o Treino de hoje mostram os outros adultos e os dependentes, como já decidido para a saúde (PQ-028, PQ-144). Muda a última frase de `RN-INI-RESUMO-004`.
- **Dia completo e sequência (INI-P-13, INI-P-14).** Dia completo = refeições do cardápio registradas (3 sem cardápio) e o treino planejado feito; dia de folga conta só o diário. A sequência é de quem está usando, com o recorde e a semana da família; sem pontos nem ranking.
- **Ordem fixa (INI-P-15).** O membro não reordena nem esconde widgets nesta versão.
- **Guias das outras features (INI-P-16).** O guia por módulo no Início cobre Família, Alimentação e Saúde; o guia dentro de Diário, Treinos e Objetivos, igual ao do Cardápio, entra nas rodadas dos módulos donos.
- **Resumo do dia tocável.** O EnergySummaryCompact aprovado não é tocável no Adicionar alimento; no Início ele fica dentro de um link para o diário de quem está usando, sem mudar o componente.
- **Objetivos no grupo da semana.** Objetivos não é do dia nem gamificação; fica com os resumos da semana, por ser andamento acumulado.
- **Treino de hoje retangular.** Para o grupo de hoje ficar com três retangulares e os nomes dos membros caberem ao lado da situação.
- **Widgets do sistema (INI-P-17).** Widgets na tela inicial do Android e do iPhone ficam fora desta versão.

**Revisão r11 (2026-12-22, a aprovar):** estado `acimaDaMeta` novo; `vazio` e `guiaSaude` sem o resumo do dia (sem meta); "4 de 7 receitas"; o Diário mostra a primeira refeição em `guiaAlimentacao`; Dia completo e Sequência com erro em `erroSaude`; "Família: {n} de 7 dias".

## Critério para aprovar

- O componente [Widget](../../../../design-system/componentes/3-aprovado/Widget/README.md) aprovado na mesma rodada.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As leituras acima foram aceitas ou corrigidas.
