---
id: TELA-SAU-AVALIACAOCORPORAL
status: aprovado
modulo: saude-e-exercicios
componentes: [Button, IconButton, Banner, Field, Checkbox, ListItem, SegmentedControl, TopBar, TabBar, NavigationRail, ActionDock]
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 01-requisitos-funcionais/_artefatos/catalogo-de-medidas, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-10
---

# Avaliação corporal

Protótipo: [`AvaliacaoCorporal.dc.html`](AvaliacaoCorporal.dc.html) (abrir por um servidor local, ver [como abrir](../../../saude-e-exercicios.md#como-abrir)). **Aprovado** (2026-12-10). Ajustado na rodada r09 do módulo 03 (2026-12-12): avaliação de 8 dez (era 10 dez, depois de "hoje"); no resultado, a dobra abdominal não cita mais o objetivo inexistente "Abdômen definido"; no `dependente` (Escolher as medidas), o seletor das medidas da avaliação; aguarda reaprovação nessa rodada. Ajustado na rodada r11 do módulo 03 (2026-12-12, DIV-037 em diante): o protocolo escolhido mostra o check (caixa com o ícone, como o componente); gaveta (`large`) com as seções Treinos · Objetivos · Medidas abaixo de Saúde (RF-APP-NAV-007); véu das folhas sobre a TopBar (Sheet); aguarda reaprovação nessa rodada. Ajustado na rodada r12 do módulo 03 (2026-12-12, DIV-066 em diante): a data da avaliação usa o campo do DatePicker ("Hoje · 8 dez 2026"); aguarda reaprovação nessa rodada.

| | |
|---|---|
| Estados (`?state=`) | `protocolo`, `dobras3`, `erroFaixa`, `perfil` (revisto em 2026-12-13, DIV-012: sexo e data de nascimento do perfil de saúde, guardados; antes, idade só para o cálculo; **a reaprovar**), `confirmar`, `resultado`, `circunferencias`, `dependente`, `excluir` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): formulário em uma coluna em todos os tamanhos, com largura de leitura limitada; NavigationRail a partir de `medium` |
| Requisitos | RF-SAU-PROGRESSO-007, -008; RF-SAU-PROGRESSO-009 (circunferências na unidade do usuário); RF-APP-NAV-007 (seções na gaveta) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md) |

Avaliação em dois passos: o protocolo (circunferências, 3 dobras ou 7 dobras de Jackson e Pollock, do [catálogo de medidas](../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-medidas/README.md)) e os campos, cada um com o "como medir" do catálogo e a unidade escrita. Valor fora da faixa do catálogo mostra o erro no campo. A gordura corporal estimada (Jackson e Pollock com Siri) só aparece para adultos e é sempre rotulada "estimado", com a frase "É uma estimativa, não um diagnóstico" (`SAU-P-25`); se o perfil não tiver sexo e idade, a tela os pede só para o cálculo. Antes de salvar, uma confirmação mostra os valores. Circunferências dos membros pedem o lado (D/E). No dependente, a avaliação registra as medidas, sem gordura estimada. Excluir a avaliação remove todos os registros dela, com confirmação.

Visão do módulo, rastreabilidade e decisões aplicadas: [`saude-e-exercicios.md`](../../../saude-e-exercicios.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As perguntas que a tela desenha já foram decididas (`SAU-P-25`, catálogo ART-MEDIDAS da revisão r02); o selo "Decidido" da barra do protótipo cita cada uma.
