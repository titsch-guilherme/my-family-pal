---
id: HU-APP-NAV
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# historias-de-usuario

Requisitos funcionais da navegação principal. Os nomes dos destinos aparecem em pt-BR (idioma de apresentação); em en-US eles vêm do catálogo de textos. Larguras de janela seguem as classes do ADR-0028: `compact` < 600, `medium` 600–839, `expanded` 840–1199, `large` 1200–1599, `xlarge` ≥ 1600.

### RF-APP-NAV-001 — Destinos principais e ordem padrão

**Como** membro, **quero** ter sempre à mão as áreas principais do app, numa ordem previsível, **para** ir a qualquer uma delas sem procurar.

- Origem: ADR-0028 (decisão 2); TabBar e NavigationRail aprovados em 2026-12-08; ordem configurável e "Mais": revisão r01 (decidido em 2026-12-10, APP-P-05), detalhada em `RF-APP-NAV-010`.
- Regras: `RN-APP-NAV-001`, `RN-APP-NAV-002`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Os cinco destinos de hoje, na ordem padrão
  Dado que o membro nunca mudou a ordem da navegação
  Quando ele está na tela raiz de qualquer destino
  Então a navegação mostra Início, Alimentação, Saúde, Assistente e Família, nessa ordem
  E cada destino tem ícone e rótulo escrito

Cenário: Mesma ordem em todas as plataformas e formas
  Dado que o membro usa o app no Android, no iOS ou no navegador
  Quando a navegação aparece como barra, rail ou gaveta
  Então os nomes e a ordem dos destinos são os mesmos

Cenário: Módulo que ainda não existe não aparece
  Dado que um módulo do roadmap ainda não foi lançado
  Então ele não aparece na navegação, nem como destino desativado

Cenário: Módulo novo entra no fim da ordem
  Dado que um módulo novo foi lançado e o app passou a ter seis destinos
  E o membro nunca mudou a ordem da navegação
  Então o módulo novo entra depois de Família
  E, na barra, ele aparece dentro de "Mais" (RF-APP-NAV-010)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Os cinco destinos de hoje, na ordem padrão | and, ios, web | — | and, ios, web | — | volta ao E2E quando o Assistente for lançado em dev |
| C02 Mesma ordem em todas as plataformas e formas | and, ios, web | — | and, ios, web | — | — |
| C03 Módulo que ainda não existe não aparece | and, ios, web | — | and, ios, web | and, ios | no web, volta ao E2E quando o Assistente for lançado em dev |
| C04 Módulo novo entra no fim da ordem | and, ios, web | — | — | — | — |

### RF-APP-NAV-002 — Forma da navegação pela largura da janela

**Como** membro que usa o app no celular, no foldable, no tablet ou no computador, **quero** que a navegação se ajuste ao espaço disponível, **para** ter mais área de conteúdo em telas grandes sem perder o acesso aos destinos.

- Origem: ADR-0028 (decisões 1, 2 e 5); `adaptatividade.md` §3.1.
- Regras: `RN-APP-NAV-003`, `RN-APP-NAV-004`.
- Fluxo: `FL-APP-NAV-02`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Celular em retrato
  Dado que a janela do app tem a largura compact
  Então a navegação é uma barra no rodapé

Cenário: Foldable aberto, tablet ou celular em paisagem
  Dado que a janela do app tem a largura medium ou expanded
  Então a navegação é um rail na lateral, com ícone sobre o rótulo

Cenário: Tela larga
  Dado que a janela do app tem a largura large ou xlarge
  Então a navegação é uma gaveta permanente na lateral, com o rótulo ao lado do ícone

Cenário: A largura decide, não o tipo de aparelho
  Dado que o app está num tablet em tela dividida com largura compact
  Então a navegação é a barra no rodapé, como no celular

Cenário: Mudar a largura não perde o lugar
  Dado que o membro está numa tela interna de Saúde com a barra no rodapé
  Quando ele desdobra o aparelho e a janela passa a ter a largura expanded
  Então a navegação vira rail
  E ele continua na mesma tela, com Saúde como destino atual e o que tinha digitado preservado
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Celular em retrato | and, ios, web | — | and, ios, web | — |
| C02 Foldable aberto, tablet ou celular em paisagem | and, ios, web | — | and, ios, web | — |
| C03 Tela larga | and, ios, web | — | and, ios, web | — |
| C04 A largura decide, não o tipo de aparelho | and, ios, web | — | and, ios, web | — |
| C05 Mudar a largura não perde o lugar | — | and, ios, web | — | — |

### RF-APP-NAV-003 — Trocar de destino sem perder o lugar

**Como** membro, **quero** voltar a um destino e encontrá-lo como deixei, **para** alternar entre áreas (ex.: cardápio e assistente) sem refazer o caminho.

- Origem: TabBar ("a troca preserva o destino ativo e o estado de cada destino: pilha de navegação, rolagem, rascunhos"); tocar no destino ativo: (decidido em 2026-12-10, APP-P-01).
- Regras: `RN-APP-NAV-004`, `RN-APP-NAV-005`.
- Fluxo: `FL-APP-NAV-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Voltar a um destino retoma onde parou
  Dado que o membro abriu uma receita em Alimentação e rolou até o modo de preparo
  Quando ele vai ao Assistente e depois toca em Alimentação
  Então ele volta à mesma receita, na mesma posição de rolagem

Cenário: Rascunho não se perde ao trocar de destino
  Dado que o membro começou a escrever uma mensagem no Assistente
  Quando ele vai a Família e volta ao Assistente
  Então o texto que ele escreveu continua no campo

Cenário: Tocar no destino atual volta à raiz (decidido em 2026-12-10, APP-P-01)
  Dado que o membro está numa tela interna de Família
  Quando ele toca em Família na navegação
  Então ele volta à tela raiz de Família

Cenário: Tocar no destino atual já na raiz rola ao topo (decidido em 2026-12-10, APP-P-01)
  Dado que o membro está na tela raiz do Início, rolada para baixo
  Quando ele toca em Início na navegação
  Então a tela rola até o topo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Voltar a um destino retoma onde parou | and, ios | web | — | web | não se aplica à tela de telefone: a barra some nas telas internas; o teste cobre a tela larga (tablet e iPad) |
| C02 Rascunho não se perde ao trocar de destino | and, ios | web | — | web | não se aplica à tela de telefone (ver C01) |
| C03 Tocar no destino atual volta à raiz (decidido em 2026-12-10, APP-P-01) | and, ios | web | — | web | não se aplica à tela de telefone (ver C01) |
| C04 Tocar no destino atual já na raiz rola ao topo (decidido em 2026-12-10, APP-P-01) | — | and, ios, web | — | — | — |

### RF-APP-NAV-004 — Destino atual visível e anunciado

**Como** membro, inclusive quem usa leitor de tela, teclado ou fonte grande, **quero** saber em que destino estou e conseguir usar a navegação, **para** me orientar no app.

- Origem: estados e acessibilidade da TabBar e da NavigationRail (aprovados).
- Regras: `RN-APP-NAV-012`.
- RNF: `RNF-USAB-001`, `RNF-USAB-004`, `RNF-USAB-005`, `RNF-USAB-006`, `RNF-USAB-008`, `RNF-USAB-009`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Destino atual destacado
  Dado que o membro está em Saúde
  Então o item Saúde aparece destacado com a cor do módulo de saúde
  E o rótulo do item atual fica em negrito, para não depender só da cor

Cenário: Leitor de tela
  Dado que o membro usa TalkBack, VoiceOver ou um leitor de tela no navegador
  Quando ele chega à navegação
  Então ela é anunciada como "Navegação principal"
  E o destino atual é anunciado como selecionado ou página atual

Cenário: Teclado no navegador
  Dado que o membro usa o web-app só com o teclado
  Quando ele percorre a navegação com Tab
  Então cada destino recebe foco visível e abre com Enter

Cenário: Fonte grande
  Dado que o sistema está com a maior escala de fonte
  Então os rótulos da barra continuam legíveis em uma linha, sem ficar menores que 12 pt
  E no iOS segurar um item mostra o rótulo ampliado
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Destino atual destacado | — | — | and, ios, web | — |
| C02 Leitor de tela | — | and, ios, web | — | — |
| C03 Teclado no navegador | — | web | — | web |
| C04 Fonte grande | — | ios | and, ios, web | — |

### RF-APP-NAV-005 — Onde a navegação aparece e onde some

**Como** membro, **quero** que a navegação apareça quando faz sentido trocar de área e saia do caminho quando estou concentrado numa tarefa, **para** não sair sem querer de um formulário ou de um treino.

- Origem: protótipos aprovados do módulo 01 (Login, Termos, CriarFamilia, AceitarConvite sem navegação; Convite, Dependente, PerfilAdulto, MembroPendente sem barra no celular e com rail a partir do foldable); TreinoGuiado do módulo 03 ("tela cheia de tarefa no celular, sem TabBar, para não sair sem querer"); [`plataformas.md`](../../../../../05-design/design-system/plataformas.md) (a barra some com o teclado).
- Regras: `RN-APP-NAV-006`.
- Fluxo: `FL-APP-NAV-03`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Telas de entrada sem navegação
  Dado que o membro está na introdução, no login, nos termos, em criar família ou em aceitar convite
  Então nenhuma navegação principal aparece

Cenário: Telas raiz com navegação
  Dado que o membro está na tela raiz de um destino
  Então a navegação principal aparece

Cenário: Tela interna no celular
  Dado que a janela tem a largura compact
  Quando o membro abre uma tela interna, como um formulário, um perfil ou o treino em andamento
  Então a barra no rodapé some
  E a tela mostra "Voltar" no topo

Cenário: Tela interna em tela larga
  Dado que a janela tem a largura medium ou maior
  Quando o membro abre uma tela interna
  Então o rail ou a gaveta continuam visíveis

Cenário: Teclado aberto
  Dado que o membro está numa tela raiz com a barra no rodapé
  Quando o teclado abre
  Então a barra fica escondida enquanto o teclado está aberto
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Telas de entrada sem navegação | — | — | and, ios, web | and, ios, web |
| C02 Telas raiz com navegação | — | — | and, ios, web | and, ios, web |
| C03 Tela interna no celular | — | — | and, ios, web | and, ios, web |
| C04 Tela interna em tela larga | — | — | and, ios, web | — |
| C05 Teclado aberto | — | and, ios | — | — |

### RF-APP-NAV-006 — Selo de atenção num destino

**Como** administrador, **quero** ver na navegação quando algo num destino falhou e precisa de mim, **para** resolver sem ter de entrar em cada área para conferir.

- Origem: TabBar, variante "com selo" (exemplo: convite que falhou em Família).
- Regras: `RN-APP-NAV-007`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Falha que exige ação
  Dado que um convite da família falhou e o administrador precisa reenviá-lo
  Então o destino Família mostra um selo com o número de itens a resolver
  E o leitor de tela anuncia "Família, 1 convite falhou"

Cenário: Novidade comum não leva selo
  Dado que um membro atualizou o cardápio da semana
  Então o destino Alimentação não mostra selo

Cenário: Selo some quando resolvido
  Dado que o destino Família mostra um selo de convite que falhou
  Quando o administrador reenvia ou cancela esse convite
  Então o selo some
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Falha que exige ação | and, ios, web | and, ios, web | and, ios, web | — |
| C02 Novidade comum não leva selo | and, ios, web | — | and, ios, web | — |
| C03 Selo some quando resolvido | — | and, ios, web | — | — |

### RF-APP-NAV-007 — Seções dentro de um destino, com voltar entre seções

**Como** membro, **quero** alternar entre as partes de uma área (ex.: Treinos, Objetivos e Medidas em Saúde) no topo da tela e voltar pela seção anterior, **para** não precisar de mais destinos na navegação principal nem me perder ao voltar.

- Origem: telas de Saúde do módulo 03 (TreinosPlano, Objetivos, Progresso e AvaliacaoCorporal, com o seletor "Treinos · Objetivos · Medidas"; PR 14, em revisão em 2026-12-10); subseções na gaveta: `adaptatividade.md` §3.1; Alimentação: (decidido em 2026-12-10, APP-P-03); voltar entre seções: revisão r01 (feedback do responsável em 2026-12-10).
- Regras: `RN-APP-NAV-008`, `RN-APP-NAV-011`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Seções de Saúde
  Dado que o membro toca em Saúde
  Então a tela raiz mostra o seletor de seção "Treinos · Objetivos · Medidas"
  E abre em Treinos

Cenário: O membro escolhido acompanha a troca de seção
  Dado que o administrador está em Treinos com o Theo selecionado
  Quando ele troca para Objetivos
  Então Objetivos abre com o Theo selecionado

Cenário: Seção lembrada ao voltar ao destino
  Dado que o membro estava em Saúde, na seção Medidas
  Quando ele vai ao Início e volta a Saúde
  Então Saúde abre em Medidas

Cenário: Seções na gaveta
  Dado que a janela tem a largura large ou xlarge
  Então a gaveta pode listar as seções abaixo do destino atual
  E tocar numa seção abre o destino nessa seção

Cenário: Seções de Alimentação (decidido em 2026-12-10, APP-P-03; Diário decidido em 2026-12-12, ALI-P-35)
  Dado que o membro toca em Alimentação
  Então a tela raiz mostra o seletor de seção "Cardápio · Diário · Receitas · Alimentos"
  E abre em Cardápio

Cenário: Voltar do Android leva à seção anterior
  Dado que o membro abriu Saúde em Treinos, trocou para Objetivos e depois para Medidas
  Quando ele usa o voltar do Android
  Então Saúde mostra Objetivos
  E, no voltar seguinte, mostra Treinos

Cenário: Voltar do navegador leva à seção anterior
  Dado que no web-app o membro abriu /app/workouts e depois trocou para /app/goals
  Quando ele usa o voltar do navegador
  Então o web-app mostra Saúde na seção Treinos, em /app/workouts

Cenário: Na primeira seção aberta, vale o voltar da navegação principal
  Dado que o membro abriu Saúde em Treinos, trocou para Objetivos e voltou a Treinos pelo voltar
  Quando ele usa o voltar do Android de novo
  Então vale a regra da navegação principal: o app vai ao Início (RF-APP-NAV-009)

Cenário: Trocar de seção pelo seletor também empilha
  Dado que o membro está em Objetivos, depois de abrir Saúde em Treinos
  Quando ele toca em Treinos no seletor
  E usa o voltar do Android
  Então Saúde mostra Objetivos
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Seções de Saúde | — | — | and, ios, web | and, ios, web | — |
| C02 O membro escolhido acompanha a troca de seção | — | and, ios, web | — | and, ios, web | — |
| C03 Seção lembrada ao voltar ao destino | — | and, ios, web | — | and, ios, web | — |
| C04 Seções na gaveta | — | and, ios, web | and, ios, web | — | — |
| C05 Seções de Alimentação (decidido em 2026-12-10, APP-P-03; Diário decidido em 2026-12-12, ALI-P-35) | and, ios, web | — | and, ios, web | and, ios, web | — |
| C06 Voltar do Android leva à seção anterior | — | and | — | and | — |
| C07 Voltar do navegador leva à seção anterior | — | web | — | web | — |
| C08 Na primeira seção aberta, vale o voltar da navegação principal | and | and | — | and | — |
| C09 Trocar de seção pelo seletor também empilha | — | and | — | and | — |

### RF-APP-NAV-008 — Mesma navegação para o dependente

**Como** dependente com conta vinculada, **quero** a mesma navegação dos adultos, **para** usar o app do mesmo jeito, vendo só o que posso ver.

- Origem: tela InicioDependente (aprovada; estado `familia`: aba Família só leitura); `RF-IDF-MEMBRO-005`.
- Regras: `RN-APP-NAV-009`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Mesmos destinos
  Dado que a Lia entrou com a conta vinculada de dependente
  Então a navegação mostra os mesmos cinco destinos, na mesma ordem

Cenário: O conteúdo segue as permissões do módulo
  Dado que a Lia está com a conta vinculada de dependente
  Quando ela toca em Família
  Então ela vê só os nomes dos membros e nenhuma ação de família (RF-IDF-MEMBRO-005)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Mesmos destinos | and, ios, web | — | and, ios, web | and, ios, web |
| C02 O conteúdo segue as permissões do módulo | and, ios, web | — | and, ios, web | and, ios, web |

### RF-APP-NAV-009 — Endereços no navegador e "voltar"

**Como** membro, **quero** que cada destino e seção tenha um endereço próprio no navegador e que o "voltar" leve aonde eu espero, **para** recarregar, guardar um link ou voltar sem perder o caminho.

- Origem: contrato de rotas de `@mfp/web-navigation` (`routes.ts`); endereços dos destinos: (decidido em 2026-12-10, APP-P-04); "voltar" do Android: (decidido em 2026-12-10, APP-P-02).
- Regras: `RN-APP-NAV-010`, `RN-APP-NAV-011`.
- Fluxo: `FL-APP-NAV-03`.
- Componentes: app-android, web-app.

**Critérios de aceite**

```gherkin
Cenário: Endereço de cada destino (decidido em 2026-12-10, APP-P-04)
  Dado que o membro está no web-app
  Quando ele toca em Início, Alimentação, Saúde, Assistente ou Família
  Então o endereço passa a ser /app/home, /app/menu, /app/workouts, /app/assistant ou /app/family, respectivamente

Cenário: Recarregar mantém o lugar
  Dado que o membro está em https://{domínio do ambiente}/app/goals
  Quando ele recarrega a página
  Então ele continua em Saúde, na seção Objetivos

Cenário: Voltar e avançar do navegador
  Dado que o membro foi de Família para Saúde no web-app
  Quando ele usa o voltar do navegador
  Então ele volta a Família

Cenário: Voltar do Android numa tela interna
  Dado que o membro está numa tela interna de Família no Android
  Quando ele usa o gesto ou o botão voltar
  Então ele volta à tela anterior dentro de Família

Cenário: Voltar do Android na raiz de um destino (decidido em 2026-12-10, APP-P-02)
  Dado que o membro está na tela raiz de Saúde no Android
  Quando ele usa o voltar
  Então ele vai ao Início
  E, no Início, o voltar seguinte fecha o app
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Endereço de cada destino (decidido em 2026-12-10, APP-P-04) | web | — | — | web |
| C02 Recarregar mantém o lugar | — | web | — | web |
| C03 Voltar e avançar do navegador | — | — | — | web |
| C04 Voltar do Android numa tela interna | — | and | — | and |
| C05 Voltar do Android na raiz de um destino (decidido em 2026-12-10, APP-P-02) | — | and | — | and |

### RF-APP-NAV-010 — Ordem dos destinos configurável e item "Mais"

**Como** membro, **quero** escolher a ordem dos destinos e deixar os que uso menos em "Mais", **para** ter à mão as áreas que mais uso quando o app tiver mais módulos do que cabem na barra.

- Origem: revisão r01 (decidido em 2026-12-10, APP-P-05: "configuração de ordenação na barra de navegação com item '... Mais', ligada à customização de atalhos do Início"); onde configurar e Início fixo: (decidido em 2026-12-10, APP-P-07); rail e gaveta: (decidido em 2026-12-10, APP-P-08).
- Regras: `RN-APP-NAV-002`, `RN-APP-NAV-013`.
- Fluxo: `FL-APP-NAV-04`.
- Ligado a: atalhos do Início (`RF-INI-ATALHO-001` a `-003`, módulo `07-inicio`).
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Reordenar os destinos (decidido em 2026-12-10, APP-P-07)
  Dado que o membro abre "Personalizar navegação"
  Quando ele arrasta Assistente para a segunda posição e salva
  Então a navegação mostra Início, Assistente, Alimentação, Saúde e Família
  E a mesma ordem aparece nos outros aparelhos em que ele entrar

Cenário: Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07)
  Dado que o membro está em "Personalizar navegação"
  Então o Início aparece na primeira posição, sem a opção de mover

Cenário: Mais de cinco destinos na barra
  Dado que o app tem sete destinos e a janela tem a largura compact
  Então a barra mostra os quatro primeiros destinos da ordem do membro e o item "Mais"
  E tocar em "Mais" lista os outros destinos, na ordem do membro, e a opção "Personalizar navegação"

Cenário: Cinco destinos ou menos
  Dado que o app tem cinco destinos
  Então a barra mostra os cinco e não mostra "Mais"

Cenário: Destino atual dentro de "Mais"
  Dado que o membro abriu Calendário pelo "Mais"
  Então o item "Mais" aparece como atual na barra
  E a tela do Calendário mostra o nome do destino no topo

Cenário: Gaveta mostra todos (decidido em 2026-12-10, APP-P-08)
  Dado que o app tem sete destinos e a janela tem a largura large
  Então a gaveta lista os sete destinos na ordem do membro, sem "Mais"

Cenário: Restaurar a ordem padrão
  Dado que o membro mudou a ordem da navegação
  Quando ele toca em "Restaurar padrão" e confirma
  Então a navegação volta à ordem padrão (RN-APP-NAV-001)

Cenário: A ordem é de cada membro
  Dado que o Guilherme pôs Assistente em segundo lugar
  Quando a Jessica entra no app
  Então a navegação dela continua na ordem que ela escolheu ou na ordem padrão
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | and, ios, web | and, ios, web | — | and, ios, web |
| C02 Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07) | — | — | and, ios, web | — |
| C03 Mais de cinco destinos na barra | and, ios, web | and, ios, web | — | — |
| C04 Cinco destinos ou menos | — | — | and, ios, web | and, ios, web |
| C05 Destino atual dentro de "Mais" | — | and, ios, web | and, ios, web | — |
| C06 Gaveta mostra todos (decidido em 2026-12-10, APP-P-08) | and, ios, web | and, ios, web | — | — |
| C07 Restaurar a ordem padrão | and, ios, web | — | — | and, ios, web |
| C08 A ordem é de cada membro | and, ios, web | — | — | and, ios, web |

