---
id: HU-IDF-SOBRE
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-25
---

# historias-de-usuario — sobre-o-app

Tela: `05-design/telas/3-aprovado/identidade-e-familia/SobreApp/` (estados `inicio`, `faq`, `licencas`, `licencaDetalhe`, `semConexao`). O link fica nas telas aprovadas `Familia`, `FamiliaAdaptativa` e `InicioDependente`. Os textos entre aspas são as chaves do grupo `about` do catálogo de textos, mostradas em pt-BR.

### RF-IDF-SOBRE-001 — Link "Sobre o app" na tela Família

**Como** membro da família, **quero** um caminho fixo para as informações do app, **para** achar ajuda, termos e licenças sem procurar em vários lugares.

- Origem: pedido do responsável (2026-12-13, "dentro da tela de família, vamos add um link 'Sobre o app'"). Regras: `RN-IDF-SOBRE-001`. Fluxo: `FL-IDF-SOBRE-01`.
- Telas: `Familia` (estados `admin`, `membro`), `FamiliaAdaptativa` (coluna da lista), `InicioDependente` (estado `familia`).
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Link visto por qualquer membro
  Dado que a pessoa é administradora, membro adulto ou dependente com conta vinculada
  Quando ela abre a tela Família
  Então vê, depois da lista de membros, o item "Sobre o app" com a descrição "Perguntas frequentes, termos e licenças"
  E o item não depende do papel nem da lista de membros

Cenário: Abrir a tela Sobre o app
  Dado que a pessoa está na tela Família
  Quando ela toca em "Sobre o app"
  Então abre a tela Sobre o app (RF-IDF-SOBRE-002)
  E voltar leva de novo à tela Família

Cenário: Telas grandes
  Dado que a tela Família está no tablet ou no web, com lista e detalhe lado a lado
  Então o item "Sobre o app" fica no fim da coluna da lista
  E, ao ser tocado, a tela Sobre o app ocupa o lugar do detalhe, com a lista ainda visível

Cenário: Carregando ou sem conexão
  Dado que a lista de membros ainda está carregando ou o aparelho está sem conexão
  Então o item "Sobre o app" continua visível e funciona
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Link visto por qualquer membro | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Abrir a tela Sobre o app | — | — | and, ios, web | and, ios, web |
| C03 Telas grandes | — | — | and, ios, web | — |
| C04 Carregando ou sem conexão | — | and, ios, web | and, ios, web | — |

### RF-IDF-SOBRE-002 — Tela Sobre o app

**Como** membro da família, **quero** uma tela que reúna o que é do app, **para** consultar ajuda, termos, licenças e a versão instalada num só lugar.

- Origem: pedido do responsável (2026-12-13). Regras: `RN-IDF-SOBRE-001`, `RN-IDF-SOBRE-002`, `RN-IDF-SOBRE-008`. Fluxo: `FL-IDF-SOBRE-01`.
- Tela: `SobreApp`, estado `inicio`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Conteúdo da tela
  Quando a pessoa abre a tela Sobre o app
  Então vê o título "Sobre o app", o logotipo e o nome My Family Pal
  E vê a versão instalada no formato "Versão {versão} ({build})"
  E vê, nesta ordem, os itens "Perguntas frequentes", "Termos de Uso", "Política de Privacidade" e "Licenças e atribuições"

Cenário: Versão no web-app
  Dado que a pessoa usa o web-app
  Então a versão mostrada é a do build publicado do web-app

Cenário: Idioma
  Então todos os textos da tela seguem o idioma do app (en-US ou pt-BR), vindos do catálogo de textos

Cenário: Sem conexão
  Dado que o aparelho está sem conexão
  Então a tela abre normalmente
  E "Perguntas frequentes" e "Licenças e atribuições" funcionam, porque o conteúdo vem com o app
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conteúdo da tela | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Versão no web-app | web | — | — | web |
| C03 Idioma | and, ios, web | — | and, ios, web | — |
| C04 Sem conexão | — | and, ios, web | and, ios, web | — |

### RF-IDF-SOBRE-003 — Termos de Uso e Política de Privacidade a partir do app

**Como** usuário, **quero** reler os Termos de Uso e a Política de Privacidade quando quiser, **para** saber o que aceitei e quais são os meus direitos.

- Origem: pedido do responsável (2026-12-13); `RNF-PRIV-011` ("links na landing, nos apps e no fluxo de login"); páginas e endereços em `RF-LND-LEGAL-001`, `-002`, `-003` e `-005`; versão aceita em `RF-IDF-AUTH-011`. Regras: `RN-IDF-SOBRE-003`, `RN-IDF-SOBRE-004`. Fluxo: `FL-IDF-SOBRE-02`.
- Tela: `SobreApp`, estados `inicio` e `semConexao`.
- Componentes: app-android, app-ios, web-app; servico-identidade-familia (versão e data do aceite, já registradas por `RN-IDF-AUTH-011`).

**Critérios de aceite**

```gherkin
Cenário: Versão aceita visível
  Dado que a pessoa aceitou a versão 1 dos Termos de Uso em 10 de dezembro de 2026
  Quando ela abre a tela Sobre o app
  Então o item "Termos de Uso" mostra "Versão 1 · aceita em 10/12/2026", com a data no formato do idioma
  E o item "Política de Privacidade" mostra a versão e a data aceitas da política

Cenário: Abrir os Termos de Uso
  Dado que a pessoa está na tela Sobre o app no ambiente de prod, com o app em pt-BR
  Quando ela toca em "Termos de Uso"
  Então abre https://my-family-pal.com/pt-br/terms/ no navegador do sistema dentro do app (aba do navegador nos apps, nova aba no web-app)
  E fechar o navegador volta à tela Sobre o app

Cenário: Abrir a Política de Privacidade no idioma primário
  Dado que o app está em en-US no ambiente de dev
  Quando a pessoa toca em "Política de Privacidade"
  Então abre https://dev.my-family-pal.com/privacy/

Cenário: Mesmo ambiente
  Então os dois links apontam para o domínio do ambiente em que o app está (my-family-pal.com em prod, dev.my-family-pal.com em dev)
  E nunca para outro ambiente

Cenário: Sem conexão
  Dado que o aparelho está sem conexão
  Quando a pessoa toca em "Termos de Uso" ou "Política de Privacidade"
  Então o app não abre o navegador
  E mostra o aviso de ação indisponível sem conexão (RF-APP-DADOS-004)

Cenário: Nova versão ainda não aceita
  Dado que existe uma versão nova dos Termos de Uso que a pessoa ainda não aceitou
  Então o pedido de aceite de RF-IDF-AUTH-011 aparece antes de qualquer tela do app
  E a tela Sobre o app só mostra versões já aceitas
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Versão aceita visível | — | and, ios, web, id-fam | and, ios, web | and, ios, web | — |
| C02 Abrir os Termos de Uso | — | — | and, ios, web | and, ios, web | — |
| C03 Abrir a Política de Privacidade no idioma primário | and, ios, web | — | — | web | nos celulares, pede o aparelho em inglês; a jornada roda em português |
| C04 Mesmo ambiente | and, ios, web | — | — | and, ios, web | — |
| C05 Sem conexão | — | and, ios, web | and, ios, web | — | — |
| C06 Nova versão ainda não aceita | — | and, ios, web | and, ios, web | — | — |

### RF-IDF-SOBRE-004 — Licenças de código aberto

**Como** usuário (e como equipe do produto, para cumprir as licenças), **quero** ver os componentes de código aberto que o app usa e a licença de cada um, **para** saber de onde vem o software e ler os termos que acompanham cada componente.

- Origem: pedido do responsável (2026-12-13, "licenças opensource usadas"); `BL-IDF-LIC-01`; ADR-0029 (licença OFL das fontes "exibida em Licenças"). Regras: `RN-IDF-SOBRE-005`, `RN-IDF-SOBRE-008`. Fluxo: `FL-IDF-SOBRE-03`.
- Tela: `SobreApp`, estados `licencas` e `licencaDetalhe`.
- Componentes: app-android, app-ios, web-app (cada um com a própria lista, gerada no build).

**Critérios de aceite**

```gherkin
Cenário: Lista de bibliotecas
  Quando a pessoa toca em "Licenças e atribuições"
  Então vê a seção "Bibliotecas de código aberto" com a explicação "Componentes de terceiros incluídos nesta versão do app, com a licença de cada um."
  E cada item mostra o nome do componente, a versão e o identificador da licença (ex.: "Apache-2.0", "MIT", "OFL-1.1")
  E os itens estão em ordem alfabética

Cenário: Fontes e ícones empacotados
  Então a lista inclui as fontes DM Sans e Fraunces (OFL-1.1) e os ícones Lucide (ISC)

Cenário: Texto completo da licença
  Quando a pessoa toca em um componente
  Então vê o texto completo da licença daquele componente, com o aviso de copyright quando a licença exigir
  E voltar leva de novo à lista

Cenário: Lista fiel ao que foi instalado
  Dado que uma versão nova do app acrescentou ou removeu uma dependência
  Então a lista dessa versão mostra exatamente os componentes de terceiros incluídos no build
  E ninguém mantém a lista à mão

Cenário: Sem conexão
  Dado que o aparelho está sem conexão
  Então a lista e os textos completos das licenças abrem normalmente
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Lista de bibliotecas | — | and, ios, web | and, ios, web | and, ios, web | — |
| C02 Fontes e ícones empacotados | — | — | and, ios, web | and, ios, web | — |
| C03 Texto completo da licença | — | — | and, ios, web | and, ios, web | — |
| C04 Lista fiel ao que foi instalado | and, ios, web | — | — | — | teste da geração da lista no build |
| C05 Sem conexão | — | and, ios, web | and, ios, web | — | — |

### RF-IDF-SOBRE-005 — Atribuições de dados e conteúdo

**Como** usuário, **quero** saber de onde vêm os dados nutricionais do catálogo, **para** confiar na informação; **como** equipe do produto, **quero** cumprir as atribuições exigidas pelas fontes.

- Origem: pedido do responsável (2026-12-13, "eg open food database"); `BL-IDF-LIC-01`; ADR-0046 (atribuição "Fonte: Open Food Facts (ODbL)" no detalhe do alimento e na área de licenças); `RN-ALI-ALIMENTO-012`, `RN-ALI-ALIMENTO-019`; cópia aberta dos dados (decidido em 2026-12-24, ALI-P-55; `RN-ALI-ALIMENTO-022` g) e a frequência dela (decidido em 2026-12-25, IDF-P-39). Regras: `RN-IDF-SOBRE-006`, `RN-IDF-SOBRE-009`. Fluxo: `FL-IDF-SOBRE-03`.
- Tela: `SobreApp`, estado `licencas`.
- Componentes: app-android, app-ios, web-app; servico-alimentacao (o arquivo da cópia aberta).

**Critérios de aceite**

```gherkin
Cenário: Seção de dados acima das bibliotecas
  Quando a pessoa abre "Licenças e atribuições"
  Então vê primeiro a seção "Dados e conteúdo" e depois "Bibliotecas de código aberto"

Cenário: Open Food Facts
  Então a seção "Dados e conteúdo" tem o item "Open Food Facts"
  E o texto diz que parte do catálogo de alimentos vem do Open Food Facts, disponível sob a Open Database License (ODbL), e que os conteúdos individuais estão sob a Database Contents License
  E o item tem os links "Ver a fonte" (openfoodfacts.org) e "Ver a licença" (texto da ODbL)

Cenário: USDA FoodData Central
  Então a seção "Dados e conteúdo" tem o item "USDA FoodData Central"
  E o texto diz que alimentos genéricos e produtos de marca dos EUA vêm do USDA FoodData Central, de domínio público (CC0 1.0)
  E o item tem os links "Ver a fonte" e "Ver a licença"

Cenário: Links externos
  Quando a pessoa toca em "Ver a fonte" ou "Ver a licença"
  Então a página abre no navegador do sistema dentro do app (nova aba no web-app)
  E, sem conexão, o app mostra o aviso de ação indisponível sem conexão (RF-APP-DADOS-004)

Cenário: Nova fonte de dados
  Dado que o catálogo passou a ter itens de uma fonte nova (ex.: TACO no Brasil)
  Então a fonte ganha um item na seção "Dados e conteúdo" antes de os itens chegarem a prod

Cenário: Baixar a cópia aberta
  Então o item "Open Food Facts" diz "A cópia que usamos, com as nossas adaptações, está aberta para baixar, sob a mesma licença. É um arquivo grande."
  E tem também o link "Baixar os dados"
  Quando a pessoa toca em "Baixar os dados"
  Então o navegador do sistema baixa o arquivo, sem pedir conta nem cadastro
  E, sem conexão, o app mostra o aviso de ação indisponível sem conexão (RF-APP-DADOS-004)

Cenário: A cópia aberta acompanha o catálogo
  Dado que há uma versão nova dos produtos do Open Food Facts para chegar a prod
  Quando o arquivo público ainda não tem essa versão
  Então a versão nova não chega a prod
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Seção de dados acima das bibliotecas | — | — | and, ios, web | and, ios, web |
| C02 Open Food Facts | — | — | and, ios, web | and, ios, web |
| C03 USDA FoodData Central | — | — | and, ios, web | and, ios, web |
| C04 Links externos | — | and, ios, web | and, ios, web | — |
| C05 Nova fonte de dados | and, ios, web | — | — | — |
| C06 Baixar a cópia aberta | — | and, ios, web | and, ios, web | and, ios, web |
| C07 A cópia aberta acompanha o catálogo | ali | — | — | — |

### RF-IDF-SOBRE-006 — Perguntas frequentes sobre as funcionalidades

**Como** membro da família, **quero** respostas curtas sobre como usar cada parte do app, **para** resolver dúvidas comuns sem precisar pedir ajuda.

- Origem: pedido do responsável (2026-12-13, "um FAQ sobre as funcionalidades"). Regras: `RN-IDF-SOBRE-007`, `RN-IDF-SOBRE-008`. Fluxo: `FL-IDF-SOBRE-04`. Fim da lista: **(decidido em 2026-12-13, IDF-P-19)**. Fonte do conteúdo: **(decidido em 2026-12-13, IDF-P-20)**.
- Tela: `SobreApp`, estado `faq`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Perguntas agrupadas por assunto
  Quando a pessoa toca em "Perguntas frequentes"
  Então vê as perguntas agrupadas em "Família e convites", "Alimentação", "Saúde e treinos", "Assistente" e "Conta e privacidade"
  E cada pergunta aparece fechada, com a resposta escondida

Cenário: Abrir uma resposta
  Quando a pessoa toca numa pergunta
  Então a resposta aparece logo abaixo dela
  E tocar de novo esconde a resposta
  E várias respostas podem ficar abertas ao mesmo tempo
  E o leitor de tela anuncia a pergunta como recolhida ou expandida

Cenário: Só o que existe na versão
  Dado que um módulo ainda não está disponível nesta versão do app (ex.: desligado por feature toggle)
  Então as perguntas sobre ele não aparecem

Cenário: Idioma e sem conexão
  Então perguntas e respostas seguem o idioma do app e vêm do catálogo de textos
  E abrem sem conexão

Cenário: Não encontrou a resposta (decidido em 2026-12-13, IDF-P-19)
  Dado que a pessoa chegou ao fim da lista
  Então vê "Não encontrou o que procurava?" com o botão "Pergunte ao assistente", que abre o Assistente
  E vê o contato "Escreva para support@my-family-pal.com", que abre o app de e-mail
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Perguntas agrupadas por assunto | — | — | and, ios, web | and, ios, web | — |
| C02 Abrir uma resposta | — | and, ios, web | and, ios, web | and, ios, web | — |
| C03 Só o que existe na versão | and, ios, web | — | — | — | — |
| C04 Idioma e sem conexão | — | and, ios, web | — | — | — |
| C05 Não encontrou a resposta (decidido em 2026-12-13, IDF-P-19) | — | web | and, ios, web | web | no Android e no iPhone, volta ao E2E quando o Assistente for lançado neles em dev |

