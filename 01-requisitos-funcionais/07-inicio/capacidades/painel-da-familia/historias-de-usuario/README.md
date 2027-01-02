---
id: HU-INI-PAINEL
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-22
---

# historias-de-usuario

### RF-INI-PAINEL-001 — Painel de widgets em três formatos

**Como** membro adulto, **quero** ver o dia da família num painel de widgets, **para** saber num olhar o que já foi feito e o que falta, sem abrir cada módulo.

- Origem: feedback INI-02 (`BL-INI-LAYOUT-01`); pedido do responsável em 2026-12-20 ("widgets funcionais que liguem com os dados das telas", "3 padrões retangular, quadrado e circular", "inspiração na arte da landing page e no ícone do app"); ordem pedida na revisão r09 ("widgets com a visão de hoje em primeiro, gamificação em segundo e resumos da semana em terceiro").
- Regras: `RN-INI-PAINEL-001`, `RN-INI-PAINEL-002`, `RN-INI-PAINEL-011`; `RN-INI-RESUMO-009` (tocar abre o módulo dono).
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Ordem do painel
  Dado que "Guilherme" abre o Início numa família com cardápio, plano de treino e objetivos
  Então ele vê primeiro o Resumo do dia dele ("Restam 860 kcal")
  E depois a pilha de avisos
  E depois os widgets de hoje: Diário da família, Cardápio de hoje e Treino de hoje
  E depois os de gamificação: Dia completo e Sequência
  E depois os resumos da semana: Cardápio da semana, Semana de treinos e Objetivos
  E por fim os atalhos e o atalho do assistente

Cenário: Três formatos no celular e no foldable
  Dado que a área do painel tem menos de 600 dp (celular e foldable)
  Então os widgets ficam numa grade de 2 colunas
  E o widget retangular ocupa as 2 colunas, o quadrado ocupa 1 e o circular ocupa 1

Cenário: Mais colunas em telas maiores
  Dado que a área do painel tem 600 dp ou mais (tablet e web)
  Então a grade tem 4 colunas, com o retangular ocupando 2
  E com 900 dp ou mais a grade tem 6 colunas, sem mudar a ordem de leitura

Cenário: Widget leva ao módulo dono
  Quando "Guilherme" toca no widget Treino de hoje
  Então o app abre o plano de treino em Saúde e a navegação marca Saúde
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ordem do painel | and, ios, web | and, ios, web | and, ios, web | — |
| C02 Três formatos no celular e no foldable | — | and, ios, web | and, ios, web | — |
| C03 Mais colunas em telas maiores | — | and, ios, web | and, ios, web | — |
| C04 Widget leva ao módulo dono | — | — | — | and, ios, web |

### RF-INI-PAINEL-002 — Widget Diário da família

**Como** membro adulto, **quero** ver quanto cada membro já registrou no diário de alimentação hoje, **para** lembrar quem ainda não registrou e acompanhar a família.

- Origem: pedido do responsável em 2026-12-20 ("diário de alimentação" de todos os membros). Requisitos do dono: `RF-ALI-DIARIO-011`, `RF-ALI-DIARIO-014`, `RF-ALI-MACRO-007`.
- Regras: `RN-INI-PAINEL-003`, `RN-INI-PAINEL-010`.
- Formato: retangular.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Um anel por membro
  Dado que hoje "Guilherme" consumiu 1.240 de 2.100 kcal da meta
  E "Marina" consumiu 1.800 de 1.800 kcal
  E "Lia" não tem registros hoje
  Quando "Guilherme" abre o Início
  Então o widget Diário da família mostra um anel por membro com o avatar no centro
  E o anel de "Guilherme" está em 59%, o de "Marina" completo e o de "Lia" vazio

Cenário: Membro sem meta
  Dado que "Lia" não tem meta de calorias e registrou 2 refeições hoje
  Então o anel de "Lia" mostra "2 refeições" no lugar da porcentagem

Cenário: Tocar no membro abre o diário dele
  Quando "Guilherme" toca no anel de "Marina"
  Então o app abre o Diário de "Marina" no dia de hoje, em Alimentação

Cenário: Leitor de tela lê o estado de cada membro
  Então o anel de "Guilherme" é lido como "Guilherme, 1.240 de 2.100 calorias"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Um anel por membro | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C02 Membro sem meta | and, ios, web | — | and, ios, web | — |
| C03 Tocar no membro abre o diário dele | — | — | — | and, ios, web |
| C04 Leitor de tela lê o estado de cada membro | — | and, ios, web | — | — |

### RF-INI-PAINEL-003 — Widget Cardápio de hoje

**Como** membro adulto, **quero** ver as refeições do cardápio de hoje e qual é a próxima, **para** saber o que a família vai comer.

- Origem: pedido do responsável em 2026-12-20 ("cardápio"); substitui o cartão de `RF-INI-RESUMO-003`, cujas regras continuam (`RN-INI-RESUMO-003`).
- Regras: `RN-INI-PAINEL-004`; `RN-INI-RESUMO-003`.
- Formato: retangular.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Próxima refeição em destaque
  Dado que são 19h30 e o cardápio de hoje tem café da manhã, almoço, lanche da tarde e jantar
  Quando "Guilherme" abre o Início
  Então o widget Cardápio de hoje destaca "Jantar · Salada de grão-de-bico"
  E mostra as refeições anteriores do dia como passadas

Cenário: Cardápio em rascunho
  Dado que o cardápio da semana está em Rascunho
  Então o widget mostra o selo "Rascunho"

Cenário: Semana sem cardápio
  Dado que a semana atual não tem cardápio
  Então o widget fica no estado vazio "Sem cardápio esta semana" com a ação "Gerar cardápio"

Cenário: Tocar abre o cardápio de hoje
  Dado que a semana atual tem cardápio
  Quando "Guilherme" toca no widget Cardápio de hoje
  Então o app abre a tela "Hoje" do Cardápio e a navegação marca Alimentação
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Próxima refeição em destaque | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C02 Cardápio em rascunho | and, ios, web | — | and, ios, web | — |
| C03 Semana sem cardápio | and, ios, web | — | and, ios, web | and, ios, web |
| C04 Tocar abre o cardápio de hoje | — | and, ios, web | — | web |

### RF-INI-PAINEL-004 — Widget Treino de hoje

**Como** membro adulto, **quero** ver quem da família tem treino hoje e se já treinou, **para** me organizar e incentivar quem falta.

- Origem: pedido do responsável em 2026-12-20 ("treino"). Requisitos do dono: `RF-SAU-TREINO-006`, `RF-SAU-TREINO-010`, `RF-SAU-TREINO-009`, `RF-SAU-EXECUCAO-015`.
- Regras: `RN-INI-PAINEL-005`, `RN-INI-PAINEL-010`; `RN-INI-RESUMO-004` (cálculo do próximo treino).
- Formato: retangular (revisão r09: o grupo de hoje fica com três retangulares; o membro vê o nome de cada um ao lado da situação).
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Treino do dia por membro
  Dado que hoje "Guilherme" tem "Treino A — Peito e tríceps" às 18h e ainda não treinou
  E "Marina" tem "Treino B — Costas" e já concluiu
  E "Lia" está em dia de folga
  Então o widget Treino de hoje mostra "1 de 2 feitos"
  E a lista mostra "Guilherme · 18:00", "Marina · feito" e "Lia · folga"

Cenário: Treino em andamento
  Dado que "Guilherme" está com a sessão do "Treino A" em andamento
  Então o widget mostra "Em andamento" com a ação "Voltar ao treino"

Cenário: Ninguém tem plano
  Dado que nenhum membro tem plano de treino
  Então o widget fica no estado vazio "Nenhum plano de treino" com a ação "Criar plano"

Cenário: Plano por estrutura no dia do treino
  Dado que o plano de "Guilherme" é por estrutura, com o ciclo "Treino A, Treino B, folga"
  E ele fez o "Treino A" ontem
  Então hoje o treino dele é o "Treino B", sem horário, e a lista mostra "Guilherme · hoje"

Cenário: Plano por estrutura no dia de folga
  Dado o mesmo ciclo "Treino A, Treino B, folga"
  E "Guilherme" fez o "Treino B" ontem
  Então hoje a lista mostra "Guilherme · folga"
  E amanhã o treino dele é o "Treino A", que continua sendo o do dia até ele treinar

Cenário: Treino de outro membro em andamento no celular dele
  Dado que "Marina" começou o "Treino B" das 18h no celular dela e ainda não concluiu
  Quando "Guilherme" abre o Início
  Então a lista mostra "Marina · 18:00"
  E passa a mostrar "Marina · feito" depois que ela salva o treino
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Treino do dia por membro | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C02 Treino em andamento | and, ios, web | — | and, ios, web | — |
| C03 Ninguém tem plano | and, ios, web | — | and, ios, web | and, ios, web |
| C04 Plano por estrutura no dia do treino | and, ios, web | — | — | — |
| C05 Plano por estrutura no dia de folga | and, ios, web | — | — | — |
| C06 Treino de outro membro em andamento no celular dele | and, ios, web | — | — | — |

### RF-INI-PAINEL-005 — Widget Semana de treinos

**Como** membro adulto, **quero** ver os treinos que a família já fez nesta semana, **para** acompanhar a constância sem abrir o histórico de cada um.

- Origem: pedido do responsável em 2026-12-20 ("log de execuções de treino"). Requisitos do dono: `RF-SAU-EXECUCAO-007`, `RF-SAU-TREINO-007`.
- Regras: `RN-INI-PAINEL-006`, `RN-INI-PAINEL-010`.
- Formato: quadrado.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Pontos da semana
  Dado que é terça-feira e a semana começa na segunda
  E "Guilherme" treinou na segunda e "Marina" na segunda e na terça
  Então o widget Semana de treinos mostra "3 treinos" e uma fileira de 7 dias
  E segunda e terça aparecem preenchidas, com a cor de cada membro que treinou

Cenário: Tocar abre os treinos
  Quando "Guilherme" toca no widget Semana de treinos
  Então o app abre Treinos em Saúde e a navegação marca Saúde

Cenário: Semana sem treinos
  Dado que ninguém treinou nesta semana
  Então o widget mostra "Nenhum treino nesta semana" com os 7 dias vazios
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Pontos da semana | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C02 Tocar abre os treinos | — | — | — | and, ios, web |
| C03 Semana sem treinos | and, ios, web | — | and, ios, web | — |

### RF-INI-PAINEL-006 — Widget Objetivos

**Como** membro adulto, **quero** ver o andamento dos objetivos ativos da família, **para** me manter motivado e perceber quando alguém está perto de chegar lá.

- Origem: pedido do responsável em 2026-12-20 ("objetivos"). Requisito do dono: `RF-SAU-OBJETIVO-003`.
- Regras: `RN-INI-PAINEL-007`, `RN-INI-PAINEL-010`.
- Formato: circular.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Andamento do objetivo em anel
  Dado que "Guilherme" tem o objetivo "Chegar a 80 kg" em 60%
  Quando "Guilherme" abre o Início
  Então o widget Objetivos mostra um anel em 60% com "Chegar a 80 kg"

Cenário: Vários objetivos na família
  Dado que "Marina" também tem um objetivo ativo em 35%
  Então o widget mostra o objetivo de quem está usando e "+1" para os outros
  E tocar no widget abre a lista de objetivos em Saúde

Cenário: Sem objetivo
  Dado que ninguém tem objetivo ativo
  Então o widget fica no estado vazio "Criar objetivo"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Andamento do objetivo em anel | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C02 Vários objetivos na família | and, ios, web | — | and, ios, web | — |
| C03 Sem objetivo | and, ios, web | — | and, ios, web | — |

### RF-INI-PAINEL-007 — Dia completo de cada membro

**Como** membro adulto, **quero** saber quando o meu dia e o de cada membro estão completos, **para** ter um objetivo diário simples e me sentir recompensado ao cumprir.

- Origem: pedido do responsável em 2026-12-20 ("gameficar o app e dar incentivo ao uso consistente"); definição (decidido em 2026-12-20, INI-P-13).
- Regras: `RN-INI-PAINEL-008`.
- Formato: circular (widget Dia completo, grupo de gamificação, pedido na revisão r09).
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Dia completo
  Dado que "Marina" registrou as 4 refeições do cardápio de hoje no diário
  E concluiu o treino do plano de hoje
  Então o dia de "Marina" fica completo
  E o anel dela no Diário da família ganha o visto de dia completo

Cenário: Dia de folga conta
  Dado que hoje é dia de folga no plano de "Lia"
  E "Lia" registrou as refeições do dia
  Então o dia de "Lia" fica completo

Cenário: Widget Dia completo mostra o que falta
  Dado que são 19:30 e "Guilherme" registrou café, almoço e lanche do cardápio de hoje
  E ainda não fez o "Treino A" das 18h
  Então o widget Dia completo mostra "3 de 5" no anel
  E o texto "Falta o jantar e o treino"

Cenário: Comemoração uma vez por dia
  Dado que o dia de "Guilherme" acabou de ficar completo
  Quando "Guilherme" volta ao Início
  Então ele vê a comemoração "Dia completo!" uma única vez nesse dia
  E com o sistema em "reduzir movimento" a comemoração aparece sem animação

Cenário: Um dos módulos não responde
  Dado que os dados de Saúde não carregaram
  Então o widget Dia completo mostra "Não foi possível carregar o dia completo" com "Tentar de novo"
  E a comemoração não aparece

Cenário: Saúde escondida no ambiente
  Dado que o destino Saúde não está disponível no ambiente
  E "Guilherme" registrou as 4 refeições do cardápio de hoje
  Então o dia de "Guilherme" fica completo, contando só o diário
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Dia completo | and, ios, web | — | and, ios, web | and, ios, web |
| C02 Dia de folga conta | and, ios, web | — | — | — |
| C03 Widget Dia completo mostra o que falta | and, ios, web | and, ios, web | and, ios, web | — |
| C04 Comemoração uma vez por dia | and, ios, web | and, ios, web | and, ios, web | — |
| C05 Um dos módulos não responde | and, ios, web | and, ios, web | and, ios, web | — |
| C06 Saúde escondida no ambiente | and, ios, web | — | — | — |

### RF-INI-PAINEL-008 — Sequência de dias completos

**Como** membro adulto, **quero** ver há quantos dias seguidos eu completo o dia e quantos dias a família completou na semana, **para** manter o hábito.

- Origem: pedido do responsável em 2026-12-20 (gamificação); regras (decidido em 2026-12-20, INI-P-14).
- Regras: `RN-INI-PAINEL-009`.
- Formato: circular.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Sequência em andamento
  Dado que "Guilherme" completou os últimos 6 dias e hoje ainda não completou
  Então o widget Sequência mostra "6 dias" e "Complete hoje para chegar a 7"

Cenário: Sequência cresce no dia feito
  Dado que "Guilherme" completou hoje
  Então o widget mostra "7 dias" com a chama acesa

Cenário: Dia perdido zera a sequência
  Dado que ontem "Guilherme" não completou o dia
  Então o widget mostra "0 dias" e o recorde dele, "Recorde: 12 dias"

Cenário: A semana da família
  Então o widget mostra também quantos dias da semana todos os adultos completaram, "Família: 2 de 7 dias"

Cenário: Registro atrasado refaz a sequência
  Dado que "Guilherme" completou os 5 dias anteriores a ontem e esqueceu de registrar o jantar de ontem
  Quando ele registra o jantar no dia de ontem do diário
  Então ontem fica completo e o widget mostra "6 dias"

Cenário: Mudar o plano não muda os dias passados
  Dado que quarta-feira era folga no plano de "Guilherme" e o dia ficou completo
  Quando ele muda o plano e passa a treinar às quartas
  Então a quarta-feira passada continua completa

Cenário: O recorde é o maior entre os aparelhos
  Dado que o recorde de "Guilherme" é de 12 dias no celular
  E o web guardou depois um recorde de 9 dias
  Então os dois mostram "Recorde: 12 dias"

Cenário: Falha não quebra a sequência
  Dado que os dados de Saúde não carregaram
  Então o widget mostra "Não foi possível carregar a sequência" com "Tentar de novo", e não "0 dias"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Sequência em andamento | and, ios, web | — | and, ios, web | — |
| C02 Sequência cresce no dia feito | and, ios, web | — | and, ios, web | and, ios, web |
| C03 Dia perdido zera a sequência | and, ios, web | — | and, ios, web | — |
| C04 A semana da família | and, ios, web | — | and, ios, web | — |
| C05 Registro atrasado refaz a sequência | and, ios, web | — | — | — |
| C06 Mudar o plano não muda os dias passados | and, ios, web | — | — | — |
| C07 O recorde é o maior entre os aparelhos | and, ios, web | — | — | — |
| C08 Falha não quebra a sequência | and, ios, web | and, ios, web | and, ios, web | — |

### RF-INI-PAINEL-009 — Estados vazio, em andamento e feito

**Como** membro adulto, **quero** que cada widget mostre claramente se não há nada ainda, se o dia está em andamento ou se já está feito, **para** saber o que fazer em seguida.

- Origem: pedido do responsável em 2026-12-20 ("estado inicial em que tudo está vazio", "itens em progresso", "realizados no dia").
- Regras: `RN-INI-PAINEL-011`, `RN-INI-PAINEL-012`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Tudo vazio na família nova
  Dado que "Guilherme" acabou de criar a família
  Quando ele abre o Início
  Então cada widget aparece no estado vazio, com a arte da marca e uma ação que leva ao primeiro passo do módulo
  E acima dos widgets aparece o guia por módulo (RF-INI-PASSOS-004)

Cenário: Em andamento
  Dado que a família tem cardápio e plano, e o dia ainda não terminou
  Então os widgets mostram o progresso parcial (anéis e contagens) e a próxima ação

Cenário: Feito no dia
  Dado que todos os adultos completaram o dia
  Então os widgets mostram o estado feito, com o visto e a cor de sucesso
  E o widget Sequência mostra a chama acesa
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Tudo vazio na família nova | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C02 Em andamento | and, ios, web | and, ios, web | and, ios, web | — |
| C03 Feito no dia | and, ios, web | and, ios, web | and, ios, web | — |

### RF-INI-PAINEL-010 — Dados de todos os membros que o usuário pode ver

**Como** membro adulto, **quero** que o painel mostre todos os membros cujos dados eu posso ver no app, **para** ter a visão da família inteira num lugar só.

- Origem: pedido do responsável em 2026-12-20 ("visibilidade de todos os membros e da família como um todo"); (decidido em 2026-12-20, INI-P-12). Base: adultos veem os dados uns dos outros (decidido em 2026-12-07, PQ-028 e PQ-144; `SAU-P-01`, `RF-ALI-MACRO-007`).
- Regras: `RN-INI-PAINEL-010`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Adultos e dependentes
  Dado que a família tem os adultos "Guilherme" e "Marina" e a dependente "Lia"
  Quando "Guilherme" abre o Início
  Então os widgets do Diário, do Treino de hoje e da Semana de treinos mostram os três

Cenário: Membro que ainda não entrou
  Dado que "Ana" foi convidada e ainda não aceitou
  Então "Ana" não aparece nos widgets

Cenário: Quem está usando vem primeiro
  Então nos widgets por membro "Guilherme" vem primeiro, e os outros na ordem da tela Família
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Adultos e dependentes | and, ios, web | — | and, ios, web | and, ios, web |
| C02 Membro que ainda não entrou | and, ios, web | — | — | — |
| C03 Quem está usando vem primeiro | and, ios, web | — | — | — |

### RF-INI-PAINEL-011 — Resumo do dia de quem está usando

**Como** membro adulto, **quero** ver logo no topo do Início quanto ainda posso comer hoje e como estão os meus macros, **para** decidir a próxima refeição sem abrir o diário.

- Origem: pedido do responsável na revisão r09 em 2026-12-20 ("adicione também o EnergySummaryCompact na tela com a visão do membro autenticado e deixe ele como primeiro item da tela").
- Regras: `RN-INI-PAINEL-013`; resumo compacto do diário (`RF-ALI-DIARIO-014`).
- Componente do design system: [EnergySummaryCompact](../../../../../05-design/design-system/componentes/3-aprovado/EnergySummaryCompact/README.md) (aprovado).
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Resumo do dia no topo
  Dado que a meta de "Guilherme" é 2.100 kcal e ele já registrou 1.240 kcal hoje
  Quando "Guilherme" abre o Início
  Então o primeiro item abaixo da saudação é o resumo "Restam 860 kcal" e "1.240 de 2.100 kcal"
  E as barras de carboidrato, proteína e gordura mostram o consumido contra a meta de cada macro

Cenário: Acima da meta
  Dado que "Guilherme" registrou 2.250 kcal hoje com meta de 2.100 kcal
  Então o resumo mostra "Acima +150 kcal" com o anel completo, sem vermelho

Cenário: Só os dados de quem está usando
  Dado que "Marina" já atingiu a meta dela hoje
  Quando "Guilherme" abre o Início
  Então o resumo do topo mostra só os números de "Guilherme"

Cenário: Sem meta
  Dado que "Guilherme" ainda não tem meta de calorias
  Então o resumo do dia não aparece
  E o passo "Meta de cada adulto" do guia por módulo continua disponível

Cenário: Tocar abre o diário
  Quando "Guilherme" toca no resumo do dia
  Então o app abre o diário dele no dia de hoje
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Resumo do dia no topo | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C02 Acima da meta | and, ios, web | — | and, ios, web | — |
| C03 Só os dados de quem está usando | and, ios, web | and, ios, web | — | — |
| C04 Sem meta | and, ios, web | and, ios, web | and, ios, web | — |
| C05 Tocar abre o diário | — | — | — | and, ios, web |

### RF-INI-PAINEL-012 — Widget Cardápio da semana

**Como** membro adulto, **quero** ver o cardápio da semana inteira num widget, com o que já foi registrado e o que vem pela frente, **para** acompanhar a alimentação da semana sem abrir o cardápio.

- Origem: pedido do responsável na revisão r09 em 2026-12-20 ("adicione um widget de alimentação semanal com a visão do cardápio"). Requisitos do dono: `RF-ALI-CARDAPIO-011`, `RF-ALI-DIARIO-001`.
- Regras: `RN-INI-PAINEL-014`.
- Formato: retangular.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Semana do cardápio
  Dado que a semana de 7 a 13 de dezembro tem cardápio com 4 refeições por dia
  E hoje é terça-feira, 8 de dezembro, às 19:30
  E "Guilherme" registrou as 4 refeições de segunda e café, almoço e lanche de terça
  Então o widget Cardápio da semana mostra "7 a 13 de dezembro" e "7 de 28 refeições registradas"
  E cada dia de segunda a domingo tem um ponto por refeição do cardápio, cheio quando registrada e vazado quando só planejada
  E a terça aparece destacada como hoje

Cenário: Próximo dia
  Dado o cardápio da mesma semana
  Então o widget mostra "Amanhã · Almoço Escondidinho de abóbora · Jantar Sopa de lentilha"

Cenário: Cardápio em rascunho
  Dado que o cardápio da semana ainda é um rascunho
  Então o widget mostra o selo "Rascunho"

Cenário: Semana sem cardápio
  Dado que a semana atual não tem cardápio
  Então o widget fica vazio com "Sem cardápio esta semana" e a ação "Gerar cardápio"

Cenário: Tocar abre o cardápio da semana
  Quando "Guilherme" toca no widget Cardápio da semana
  Então o app abre o Cardápio na semana atual e a navegação marca Alimentação
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Semana do cardápio | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C02 Próximo dia | and, ios, web | — | and, ios, web | — |
| C03 Cardápio em rascunho | — | and, ios, web | and, ios, web | — |
| C04 Semana sem cardápio | and, ios, web | — | and, ios, web | — |
| C05 Tocar abre o cardápio da semana | — | — | — | and, ios, web |
