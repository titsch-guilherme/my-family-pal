---
id: HU-ONB-MODULOS
status: aprovado
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# historias-de-usuario

### RF-ONB-MODULOS-001 — Ver a apresentação na primeira abertura

**Como** pessoa que acabou de instalar o app, **quero** conhecer cada módulo num fluxo curto e animado, **para** saber o que o app faz antes de começar.

- Origem: pedido de 2026-12-24 (`DEC-1370`); momento: (decidido em 2026-12-24, ONB-P-01).
- Regras: `RN-ONB-MODULOS-001`, `-003`, `-004`.
- Fluxo: `FL-ONB-MODULOS-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Primeira abertura depois de criar a família
  Dado que Guilherme instalou o app, entrou e acabou de criar a família
  Quando o app chega ao Início
  Então a apresentação abre por cima dele, na página de boas-vindas
  E depois dela há uma página para cada módulo disponível, na ordem do artefato

Cenário: Quem entra por convite
  Dado que Jessica aceitou o convite num aparelho que nunca mostrou a apresentação
  Quando o app chega ao Início pela primeira vez
  Então ela vê a mesma apresentação
  E nada aparece entre o convite e a entrada na família

Cenário: Antes de entrar na conta
  Dado que o app acabou de ser instalado e ninguém entrou
  Quando a pessoa abre o app
  Então ela vê a tela de introdução, sem a apresentação

Cenário: Só módulos disponíveis
  Dado que Tarefas e calendário ainda não foi liberado
  Quando a apresentação abre
  Então não há página de Tarefas e calendário nem aviso de "em breve"

Cenário: Sem conexão
  Dado que o aparelho está sem conexão e o Início mostra os dados guardados
  Quando há apresentação pendente
  Então ela abre completa, com textos e animações
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Primeira abertura depois de criar a família | and, ios, web | — | and, ios, web | and, ios, web |
| C02 Quem entra por convite | — | and, ios, web | — | and, ios, web |
| C03 Antes de entrar na conta | — | and, ios, web | — | and, ios, web |
| C04 Só módulos disponíveis | and, ios, web | — | — | — |
| C05 Sem conexão | — | and, ios, web | — | — |

### RF-ONB-MODULOS-002 — Avançar e voltar entre as páginas

**Como** pessoa que está vendo a apresentação, **quero** avançar e voltar no meu ritmo, **para** ler o que me interessa.

- Origem: pedido de 2026-12-24 ("fazer um fluxo").
- Regras: `RN-ONB-MODULOS-005`.
- Fluxo: `FL-ONB-MODULOS-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Avançar
  Dado que a pessoa está na página Família
  Quando ela toca em "Continuar" ou desliza para a próxima
  Então vê a página seguinte
  E o progresso mostra a nova posição, como "3 de 6"

Cenário: Voltar
  Dado que a pessoa está na terceira página
  Quando ela toca em voltar, desliza para trás ou usa o voltar do sistema
  Então vê a segunda página

Cenário: Voltar na primeira página
  Dado que a pessoa está na primeira página
  Então não há botão de voltar
  E o voltar do sistema sai do app no Android, sem marcar nada como visto

Cenário: Terminar
  Dado que a pessoa está na última página
  Quando ela toca em "Começar"
  Então a apresentação fecha e o Início aparece

Cenário: Nada avança sozinho
  Dado que a animação de uma página terminou
  Então a página continua aberta até a pessoa agir
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Avançar | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Voltar | — | and, ios, web | — | and, ios, web |
| C03 Voltar na primeira página | — | and | and, ios, web | — |
| C04 Terminar | — | and, ios, web | and, ios, web | and, ios, web |
| C05 Nada avança sozinho | — | and, ios, web | — | — |

### RF-ONB-MODULOS-003 — Pular a apresentação

**Como** pessoa que já conhece o app, **quero** pular a apresentação a qualquer momento, **para** ir direto ao que vim fazer.

- Origem: `VIS-JOR-01` ("pedir mais do que o necessário afasta"); efeito: (decidido em 2026-12-24, ONB-P-02).
- Regras: `RN-ONB-MODULOS-006`, `RN-ONB-REGISTRO-002`.
- Fluxo: `FL-ONB-MODULOS-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Pular na primeira página
  Dado que a pessoa está na página de boas-vindas
  Quando ela toca em "Pular"
  Então o Início aparece, sem confirmação

Cenário: Pular não traz de volta
  Dado que a pessoa pulou a apresentação na segunda página
  Quando ela fecha e abre o app de novo
  Então a apresentação não aparece

Cenário: Última página
  Dado que a pessoa está na última página
  Então "Pular" não aparece, porque "Começar" já fecha
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Pular na primeira página | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Pular não traz de volta | and, ios, web | — | — | and, ios, web |
| C03 Última página | — | — | and, ios, web | — |

### RF-ONB-MODULOS-004 — Ver a animação de cada módulo

**Como** pessoa que está vendo a apresentação, **quero** uma animação que mostre a ideia de cada módulo, **para** entender sem precisar ler muito.

- Origem: pedido de 2026-12-24 ("animações para introduzir cada um dos módulos").
- Regras: `RN-ONB-MODULOS-007`.
- Fluxo: `FL-ONB-MODULOS-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Uma cena por módulo
  Quando a pessoa passa de Família para Alimentação
  Então os blocos da marca saem da cena da família e formam a cena da refeição
  E a cena termina parada, sem repetir

Cenário: Movimento reduzido
  Dado que o sistema está com a opção de reduzir movimento ligada
  Quando uma página abre
  Então a cena aparece pronta, sem animação
  E o texto e as ações são os mesmos

Cenário: Trocar de página no meio da animação
  Dado que a cena ainda está se formando
  Quando a pessoa toca em "Continuar"
  Então a próxima página abre na hora, sem esperar a animação

Cenário: Tema e idioma
  Dado que o app está no tema escuro e em inglês
  Então as cenas usam as cores do tema escuro
  E nenhum texto faz parte do desenho
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Uma cena por módulo | — | and, ios, web | and, ios, web | — |
| C02 Movimento reduzido | — | and, ios, web | and, ios, web | — |
| C03 Trocar de página no meio da animação | — | and, ios, web | — | — |
| C04 Tema e idioma | — | — | and, ios, web | — |

### RF-ONB-MODULOS-005 — Usar em qualquer tela e com leitor de tela

**Como** pessoa que usa letra grande, leitor de tela ou uma tela maior, **quero** a apresentação completa do meu jeito, **para** não perder nada.

- Origem: `RNF-USAB-005`, `RNF-USAB-006`, `RNF-USAB-007`.
- Regras: `RN-ONB-MODULOS-008`.
- Fluxo: `FL-ONB-MODULOS-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Leitor de tela
  Dado que o leitor de tela está ligado
  Quando uma página abre
  Então o foco vai para o título, e a cena é ignorada por ser decorativa
  E a posição é lida como "Página 3 de 6"

Cenário: Letra grande
  Dado que a letra do sistema está no maior tamanho
  Então o texto rola e as ações continuam visíveis no rodapé

Cenário: Tela larga
  Dado que a janela tem a largura expanded ou maior
  Então a cena fica ao lado do texto e das ações

Cenário: Teclado no navegador
  Dado que a pessoa usa o teclado no web
  Então ela percorre, volta, pula e termina sem o mouse
  E o foco não sai da apresentação enquanto ela está aberta
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Leitor de tela | — | and, ios, web | — | — |
| C02 Letra grande | — | — | and, ios | — |
| C03 Tela larga | — | — | and, ios, web | — |
| C04 Teclado no navegador | — | web | — | web |

### RF-ONB-MODULOS-006 — Ver a apresentação de novo (decidido em 2026-12-24, ONB-P-09)

**Como** membro, **quero** abrir a apresentação quando quiser, **para** relembrar ou mostrar o app a alguém.

- Origem: (decidido em 2026-12-24, ONB-P-09).
- Regras: `RN-ONB-MODULOS-009`.
- Fluxo: `FL-ONB-MODULOS-02`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Rever pelo Sobre o app
  Dado que a pessoa já viu a apresentação
  Quando ela toca em "Conhecer o app" na tela Sobre o app
  Então a apresentação abre com todos os módulos disponíveis
  E, ao terminar ou pular, ela volta à tela Sobre o app

Cenário: Rever marca como visto
  Dado que Alimentação tem uma novidade que a pessoa ainda não viu
  Quando ela revê a apresentação até o fim
  Então essa novidade não aparece sozinha depois
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Rever pelo Sobre o app | — | and, ios, web | — | and, ios, web |
| C02 Rever marca como visto | and, ios, web | — | — | — |

### RF-ONB-MODULOS-007 — Não interromper o que a pessoa foi fazer

**Como** membro que abriu o app para uma coisa específica, **quero** chegar direto a ela, **para** não ter de passar por uma apresentação antes.

- Origem: `VIS-JOR-02`; `RN-SAU-EXECUCAO-010`.
- Regras: `RN-ONB-MODULOS-002`.
- Fluxo: `FL-ONB-MODULOS-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Aberto por um link
  Dado que há apresentação pendente
  Quando a pessoa abre o app por um link que leva a uma receita
  Então ela vê a receita
  E a apresentação aparece quando ela chega ao Início

Cenário: Treino em andamento
  Dado que há um treino em andamento e uma novidade pendente
  Quando a pessoa abre o app
  Então a novidade não aparece
  E aparece na próxima abertura sem treino em andamento

Cenário: Uma vez por abertura
  Dado que a pessoa terminou ou pulou a apresentação
  Quando ela sai do Início e volta na mesma abertura
  Então nada aparece
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Aberto por um link | — | and, ios, web | — | — |
| C02 Treino em andamento | — | and, ios, web | — | — |
| C03 Uma vez por abertura | and, ios, web | — | — | — |
