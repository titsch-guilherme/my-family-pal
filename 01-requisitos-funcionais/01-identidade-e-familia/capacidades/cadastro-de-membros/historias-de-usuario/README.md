---
id: HU-IDF-MEMBRO
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
atualizado: 2026-12-07
---

# historias-de-usuario — cadastro-de-membros

## Dependente

### RF-IDF-MEMBRO-001 — Adicionar dependente

**Como** adulto da família (administrador ou membro), **quero** adicionar uma criança ou adolescente informando só o nome, **para** planejar refeições e acompanhar a saúde dele sem que ele precise de conta.

- Origem: pedido (iteração 3), protótipo `Convite.dc.html` (caixa marcada). Regras: `RN-IDF-MEMBRO-003`, `RN-IDF-CONVITE-002`. Fluxo: `FL-IDF-MEMBRO-01`.

```gherkin
Cenário: Adicionar dependente
  Dado que o administrador está no formulário "Adicionar membro"
  Quando ele digita "Lia", marca "É dependente" e toca em "Adicionar à família"
  Então o perfil "Lia" é criado imediatamente, sem convite e sem conta Google
  E o app abre o perfil da Lia (RF-IDF-MEMBRO-002)
  E "Lia" aparece na tela Família com o selo "Dependente" e a descrição "Menor de idade · gerenciado por você"

Cenário: Aviso ao marcar "É dependente" (proposto, decidido em 2026-12-07, PQ-051)
  Dado que o administrador está no formulário "Adicionar membro" (o mesmo formulário de RF-IDF-CONVITE-001)
  Quando ele marca "É dependente"
  Então o app mostra um aviso (disclaimer) sobre o tratamento de dados de dependentes e a responsabilidade do adulto, com link para a Política de Privacidade
  E o texto do aviso está a definir junto com os termos de uso e a política de privacidade

Cenário: Membro adulto adiciona dependente (revisto em 2026-12-13, DIV-015)
  Dado que o usuário é adulto ativo com papel Membro
  Quando ele toca em "Adicionar dependente", digita "Theo" e toca em "Adicionar à família"
  Então o perfil "Theo" é criado imediatamente, sem convite e sem conta Google
  E "Theo" aparece na tela Família com a descrição "Menor de idade · gerenciado por você" para todos os adultos

Cenário: Dependente sem permissão
  Dado que o usuário é dependente com conta vinculada
  Então ele não tem acesso a "Adicionar" (decidido em 2026-12-07, PQ-026)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Adicionar dependente | id-fam | web | and, ios, web | and, ios, web |
| C02 Aviso ao marcar "É dependente" (proposto, decidido em 2026-12-07, PQ-051) | — | and, web | and, ios, web | and, ios, web |
| C03 Membro adulto adiciona dependente (revisto em 2026-12-13, DIV-015) | id-fam, ios | and, web | — | and, ios, web |
| C04 Dependente sem permissão | id-fam | and, web | — | — |

### RF-IDF-MEMBRO-002 — Perfil do dependente

**Como** responsável, **quero** um perfil do dependente com atalhos para tudo o que gerencio, **para** cuidar dos dados dele num só lugar.

- Origem: protótipo `Dependente.dc.html`. Regras: `RN-IDF-MEMBRO-005`.

```gherkin
Cenário: Conteúdo do perfil
  Dado que o responsável abre o perfil de "Lia"
  Então vê avatar, nome, "Menor de idade · gerenciado por você" e o selo "Dependente"
  E vê o aviso "Você controla tudo": metas de macros, cardápio, treinos, objetivos e registros de progresso da Lia são editados por você, sem precisar da conta dela
  E vê atalhos para "Metas diárias de macros", "Objetivos e progresso" e "Treinos"
  E vê a seção "Conta Google (opcional)" com o estado do vínculo (RF-IDF-MEMBRO-004)
  E vê as ações "Editar nome" e "Remover da família"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conteúdo do perfil | id-fam | and, web | and, ios, web | and, ios, web |

### RF-IDF-MEMBRO-003 — Autonomia total do responsável sobre os dados do dependente

**Como** responsável, **quero** criar, alterar e excluir qualquer dado do dependente em qualquer módulo, **para** gerenciá-lo com total autonomia.

- Origem: pedido (iteração 3: "o membro principal deve conseguir gerenciar um membro dependent com total autonomia"). Regras: `RN-IDF-MEMBRO-004`, `RN-IDF-MEMBRO-005`.

```gherkin
Cenário: Editar dados do dependente em outro módulo
  Dado que "Guilherme" é responsável pela "Lia"
  Quando ele altera as metas de macros da Lia no módulo de alimentação
  Então a alteração é salva sem qualquer aprovação da Lia

Cenário: Autonomia mantida com conta vinculada
  Dado que a Lia tem conta Google vinculada
  Quando o responsável altera ou exclui um registro de progresso criado pela Lia
  Então a alteração é aceita

Cenário: Membro adulto também é responsável (revisto em 2026-12-13, DIV-015)
  Dado que "Marina" tem papel Membro
  Quando ela altera as metas da Lia
  Então a alteração é salva, porque todo adulto ativo é responsável pela Lia (RN-IDF-MEMBRO-004)

Cenário: Quem não é responsável
  Dado que "Theo" é dependente com conta vinculada
  Quando ele tenta alterar as metas da Lia
  Então a ação não está disponível
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Editar dados do dependente em outro módulo | agente, id-fam | — | — | — |
| C02 Autonomia mantida com conta vinculada | agente, id-fam | — | — | — |
| C03 Membro adulto também é responsável (revisto em 2026-12-13, DIV-015) | agente, id-fam | — | — | — |
| C04 Quem não é responsável | agente, id-fam | — | — | — |

### RF-IDF-MEMBRO-004 — Conta Google opcional do dependente

**Como** responsável, **quero** poder vincular uma conta Google ao perfil do dependente quando ele tiver uma, **para** que ele use o app com a própria conta sem perder minha gestão.

- Origem: pedido (iteração 3: "nesse caso o uso da conta google é opcional"), protótipo `Dependente.dc.html`. Regras: `RN-IDF-MEMBRO-001`, `RN-IDF-CONVITE-016`. Fluxo: `FL-IDF-CONVITE-05`.

```gherkin
Cenário: Perfil sem conta
  Dado que a Lia não tem conta vinculada
  Então a seção "Conta Google (opcional)" explica que, se ela tiver conta, um convite de vínculo permite que entre com a própria conta e que o responsável continua gerenciando
  E mostra o botão "Compartilhar convite de vínculo" (RF-IDF-CONVITE-014)

Cenário: Vínculo pendente
  Dado que um convite de vínculo foi compartilhado e não aceito
  Então a seção mostra "Vínculo pendente" com as ações "Compartilhar de novo" e "Cancelar"

Cenário: Conta vinculada
  Dado que a Lia aceitou o convite de vínculo
  Então a seção mostra o e-mail da conta vinculada e a ação "Desvincular" (RF-IDF-MEMBRO-006)
  E o selo continua "Dependente"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Perfil sem conta | — | and | and, ios | and, ios |
| C02 Vínculo pendente | ios | and | — | and, ios |
| C03 Conta vinculada | id-fam, ios | and | — | and, ios |

### RF-IDF-MEMBRO-005 — Uso do app pelo dependente com conta vinculada (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08)

**Como** dependente com conta vinculada, **quero** ver meus dados e o cardápio da família, registrar meu progresso e ajustar minhas metas, objetivos e treinos, **para** cuidar da minha própria rotina junto com meu responsável.

- Regras: `RN-IDF-MEMBRO-005`, `RN-IDF-MEMBRO-006`, `RN-IDF-MEMBRO-007`.
- Revisão r01 (2026-12-08): o dependente com conta vinculada passa a **poder alterar as próprias metas, objetivos e treinos** (antes só o responsável). O responsável continua com autonomia total sobre os mesmos dados (`RN-IDF-MEMBRO-005`): os dois podem alterar, a última alteração vale e o histórico guarda quem alterou. O que continua proibido ao dependente: dados de outros membros, ações de família (convidar, adicionar, remover, papéis, renomear, sair) e editar ou excluir registros de progresso já feitos (`RN-SAU-PROGRESSO-006`).

```gherkin
Cenário: O que o dependente vê
  Dado que a Lia entrou com a conta vinculada
  Então ela vê o Início, o cardápio da família, as próprias metas, objetivos, treinos e progresso
  E não vê dados de saúde de outros membros

Cenário: O que o dependente faz
  Dado que a Lia entrou com a conta vinculada
  Então ela pode registrar o próprio progresso
  E pode alterar metas, objetivos ou treinos
  E as alterações valem só para o próprio perfil e ficam no histórico com ela como autora
  E não pode convidar, adicionar, remover membros nem sair da família

Cenário: Responsável e dependente alteram o mesmo dado
  Dado que a Lia alterou a própria meta de macros
  Quando o responsável abre o perfil da Lia
  Então ele vê a meta atual, quem fez a última alteração e quando
  E pode alterá-la de novo (autonomia total, RN-IDF-MEMBRO-005)

Cenário: Dependente não altera dados de outros membros
  Dado que a Lia entrou com a conta vinculada
  Então ela não vê nem altera metas, objetivos ou treinos de outros membros
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 O que o dependente vê | agente, id-fam, ios | web | web | and, ios, web |
| C02 O que o dependente faz | agente, id-fam | and, web | — | and, ios, web |
| C03 Responsável e dependente alteram o mesmo dado | agente, id-fam | — | — | and, ios, web |
| C04 Dependente não altera dados de outros membros | agente, id-fam | web | — | and, ios, web |

### RF-IDF-MEMBRO-006 — Desvincular conta Google do dependente (decidido em 2026-12-08, PQ-027)

**Como** responsável, **quero** desvincular a conta Google do dependente, **para** retirar o acesso dele ao app quando eu julgar necessário.

- Regras: `RN-IDF-MEMBRO-008`. Fluxo: `FL-IDF-MEMBRO-03`.

```gherkin
Cenário: Desvincular
  Dado que a Lia tem conta vinculada
  Quando o responsável escolhe "Desvincular" e confirma
  Então a conta da Lia perde o acesso na próxima requisição
  E o perfil e os dados da Lia continuam na família, gerenciados pelo responsável
  E a seção volta a "Sem conta", com a opção de novo convite de vínculo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Desvincular | id-fam, ios | web | — | and, ios, web |

### RF-IDF-MEMBRO-007 — Converter perfil de dependente em adulto (decidido em 2026-12-08, PQ-027)

**Como** responsável, **quero** converter o perfil do dependente em adulto quando ele atingir a maioridade, **para** que ele passe a controlar os próprios dados.

- Regras: `RN-IDF-MEMBRO-009`. Fluxo: `FL-IDF-MEMBRO-03`.

```gherkin
Cenário: Converter com conta vinculada
  Dado que a Lia tem conta vinculada
  Quando o responsável escolhe "Converter em perfil adulto" e confirma na confirmação reforçada
  Então a Lia passa a adulta "Ativa" com papel Membro
  E passa a controlar os próprios dados, com as permissões de membro adulto
  E o responsável deixa de ter autonomia sobre os dados dela

Cenário: Sem conta vinculada
  Dado que a Lia não tem conta vinculada
  Então a opção de converter não está disponível
  E o app explica que é preciso vincular uma conta antes

Cenário: Sem transição automática
  Dado que o app não guarda data de nascimento
  Então nenhum perfil de dependente é convertido automaticamente
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Converter com conta vinculada | id-fam, ios | web | — | and, ios, web |
| C02 Sem conta vinculada | id-fam | web | and, ios, web | — |
| C03 Sem transição automática | id-fam | — | — | — |

## Perfil e permissões

### RF-IDF-MEMBRO-008 — Perfil de membro adulto

**Como** membro, **quero** ver o perfil de um adulto da família, **para** saber o papel dele e, como administrador, gerenciá-lo.

- Regras: `RN-IDF-MEMBRO-011`, `RN-IDF-MEMBRO-012`, `RN-IDF-MEMBRO-014` (zona de perigo, acrescentada na r27 pelo pedido `BL-IDF-PERFIL-01`).

```gherkin
Cenário: Administrador abre perfil de adulto
  Dado que o administrador abre o perfil de "Marina"
  Então vê avatar, nome, papel e status
  E, como adulto, pode ver e editar as informações dele nos módulos de alimentação e saúde (metas, treinos, objetivos, progresso, medidas), sem pedir permissão (decidido em 2026-12-07, PQ-028 e PQ-144)
  E vê a ação "Tornar administrador" ou "Remover papel de administrador"
  E vê "Remover da família" na zona de perigo, no fim da tela

Cenário: Usuário abre o próprio perfil
  Dado que o usuário abre o próprio perfil
  Então vê nome, e-mail da conta, papel e as ações "Editar nome" e "Sair da conta" (decidido em 2026-12-07, PQ-030; `RF-IDF-AUTH-010`)
  E vê o item "Preferências", que abre a tela Preferências com "Idioma", "Unidades" e "Personalizar navegação" (RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012, RF-APP-NAV-010; IDF-P-25)
  E vê "Sair da família" e "Excluir conta" na zona de perigo, no fim da tela

Cenário: Zona de perigo separa as ações que apagam ou tiram o acesso
  Dado que o perfil mostra pelo menos uma ação destrutiva
  Então essas ações ficam juntas numa seção "Zona de perigo", depois de todas as outras seções
  E a seção tem o título na cor de perigo e, abaixo de cada ação, uma linha que diz o que ela apaga ou tira
  E a confirmação de cada ação continua a mesma (diálogo simples ou reforçado)

Cenário: Perfil sem ação destrutiva não mostra a zona
  Dado que um Membro abre o perfil de outro adulto
  Então a tela não mostra a seção "Zona de perigo"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Administrador abre perfil de adulto | id-fam | web | and, ios, web | and, ios, web |
| C02 Usuário abre o próprio perfil | id-fam | web | and, ios, web | and, ios, web |
| C03 Zona de perigo separa as ações que apagam ou tiram o acesso | — | and, ios, web | and, ios, web | and, ios, web |
| C04 Perfil sem ação destrutiva não mostra a zona | — | and, ios, web | and, ios, web | — |

### RF-IDF-MEMBRO-009 — Editar nome de exibição

**Como** membro, **quero** ajustar o nome com que apareço na família, **para** corrigir o nome digitado no convite. **Como** responsável, quero editar o nome do dependente.

- Regras: `RN-IDF-MEMBRO-010`. Fluxo: `FL-IDF-MEMBRO-04`.

```gherkin
Cenário: Adulto edita o próprio nome
  Dado que "Pedro" entrou pelo convite com o nome "Pedro"
  Quando ele altera o próprio nome para "Pedro Henrique"
  Então o novo nome aparece para toda a família

Cenário: Administrador não edita nome de outro adulto ativo
  Dado que o administrador abre o perfil de "Marina", adulta ativa
  Então não há opção de editar o nome de Marina

Cenário: Administrador corrige nome de pendente
  Dado que "Pedro" está "Pendente"
  Quando o administrador corrige o nome para "Pedro H."
  Então a tela de aceite passa a mostrar "Você aparecerá como Pedro H."
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Adulto edita o próprio nome | id-fam | web | — | and, ios, web |
| C02 Administrador não edita nome de outro adulto ativo | id-fam | and, web | — | — |
| C03 Administrador corrige nome de pendente | — | and, web | and, ios, web | and, ios, web |

### RF-IDF-MEMBRO-010 — Ações conforme papel, em todos os canais

**Como** membro, **quero** ver só as ações que posso fazer, e ter a mesma regra no assistente, **para** não tentar algo que vai falhar e para que ninguém faça pelo assistente o que não poderia fazer pela tela.

- Origem: pedido (item 4.1.2: o assistente executa ações com as capacidades do usuário). Regras: `RN-IDF-MEMBRO-012`, `RN-IDF-MEMBRO-013`.

```gherkin
Cenário: Interface esconde ações não permitidas
  Dado que o usuário tem papel Membro
  Então nenhuma tela mostra ações que a matriz de permissões não concede a ele

Cenário: Servidor recusa mesmo sem a interface
  Dado que uma requisição pede uma ação não permitida ao usuário (por qualquer canal)
  Então a ação é recusada e nada é alterado

Cenário: Mesma regra no assistente
  Dado que o usuário pede ao assistente uma ação que a matriz não concede a ele
  Então o assistente não executa a ação e explica o motivo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Interface esconde ações não permitidas | agente, id-fam | ios | — | and, ios, web | — |
| C02 Servidor recusa mesmo sem a interface | agente, id-fam | and, ios | — | web | nos celulares, pede dois aparelhos ao mesmo tempo |
| C03 Mesma regra no assistente | agente, id-fam | — | — | and, ios, web | — |


## Preferências do usuário

Acrescentadas na rodada r27 (2026-12-18), pelos pedidos `BL-IDF-IDIOMA-01` e `BL-IDF-UNIDADES-01` da primeira rodada de feedbacks (CFG-01 e CFG-02). As preferências são da **conta** de quem usa o app, guardadas no servidor (ADR-0070 e ADR-0082), e valem para tudo o que essa pessoa vê, inclusive os dados de outros membros. Ficam na tela **Preferências**, junto com "Personalizar navegação": o adulto a abre pelo próprio perfil, e o dependente com conta vinculada, pela aba Família (IDF-P-25 e IDF-P-28, revistas na r27). O assistente faz o mesmo que a tela, a pedido (IDF-P-29, `UA-IDF-MEMBRO`).

### RF-IDF-MEMBRO-011 — Idioma do app escolhido pelo usuário

**Como** usuário, **quero** escolher o idioma do app independente do idioma do aparelho, **para** usar o app em português num celular em inglês, ou o contrário.

- Origem: pedido do responsável (`BL-IDF-IDIOMA-01`, CFG-02). Regras: `RN-IDF-MEMBRO-015`, `RN-IDF-MEMBRO-016`. ADR-0082 (campo `language`). RNF: `RNF-I18N-001`, `RNF-I18N-003`, `RNF-I18N-005`.

```gherkin
Cenário: Padrão é o idioma do sistema
  Dado que o usuário nunca escolheu um idioma
  Então o app aparece no idioma do aparelho (ou do navegador), se for en-US ou pt-BR
  E em en-US se o idioma do aparelho for outro

Cenário: Escolher o idioma no Android e no web
  Dado que o usuário está no Android ou no web-app
  Quando ele abre "Seu perfil > Preferências > Idioma" e escolhe "Português (Brasil)"
  Então o app passa a mostrar os textos, as datas e os números em pt-BR, sem sair da tela
  E a escolha é guardada na conta

Cenário: Escolher o idioma no iPhone
  Dado que o usuário está no iPhone
  Quando ele toca em "Seu perfil > Preferências > Idioma"
  Então o app abre os Ajustes do sistema na página do My Family Pal, onde o idioma do app é escolhido
  E, de volta ao app, ele aparece no idioma escolhido lá

Cenário: Escolha vale nos outros aparelhos que não têm escolha própria
  Dado que o usuário escolheu "Português (Brasil)" no web-app
  Quando ele entra no Android, num aparelho em que nunca escolheu idioma
  Então o Android passa a usar pt-BR

Cenário: Voltar ao idioma do sistema
  Dado que o usuário tinha escolhido um idioma
  Quando ele escolhe "Idioma do sistema"
  Então o app volta a seguir o idioma do aparelho ou do navegador

Cenário: Assistente responde no idioma escolhido
  Dado que o usuário escolheu "Português (Brasil)"
  Quando ele escreve ao assistente sem indicar idioma
  Então o assistente responde em pt-BR (RNF-I18N-005)

Cenário: Dependente com conta vinculada escolhe o próprio idioma
  Dado que a Lia é dependente com conta vinculada
  Quando ela abre "Família > Preferências > Idioma" e escolhe "English (US)"
  Então o app dela passa a aparecer em en-US
  E a tela Preferências não mostra nenhuma ação de família

Cenário: Assistente muda o idioma a pedido
  Dado que o usuário está no Android ou no web-app
  Quando ele pede ao assistente "muda o idioma do app para inglês"
  Então o assistente muda o idioma da conta para en-US e o app passa a aparecer em en-US
  E, no iPhone, o assistente oferece o atalho para os Ajustes do sistema, como a tela faz
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Padrão é o idioma do sistema | and, ios, web | — | — | — | — |
| C02 Escolher o idioma no Android e no web | id-fam, and, web | and, web | and, web | and, web | — |
| C03 Escolher o idioma no iPhone | ios | ios | ios | — | os Ajustes do sistema ficam fora do app: o E2E não alcança |
| C04 Escolha vale nos outros aparelhos que não têm escolha própria | id-fam, and, web | — | — | and, web | duas plataformas com a mesma conta de teste |
| C05 Voltar ao idioma do sistema | and, web | and, web | — | — | — |
| C06 Assistente responde no idioma escolhido | agente | — | — | — | sinal `SIN-IA-12` na telemetria |
| C07 Dependente com conta vinculada escolhe o próprio idioma | id-fam, and, ios, web | and, ios, web | and, ios, web | and, web | no iPhone, o idioma é dos Ajustes (C03) |
| C08 Assistente muda o idioma a pedido | id-fam, agente | — | — | web | — |

### RF-IDF-MEMBRO-012 — Unidades de medida do usuário

**Como** usuário, **quero** escolher em que unidades vejo e registro pesos, medidas, cargas e alimentos, **para** usar as unidades a que estou acostumado em cada coisa. Exemplo do responsável: mora nos EUA e é brasileiro; mede o corpo em cm e o peso em kg, mas registra as cargas da academia em lb.

- Origem: pedido do responsável (`BL-IDF-UNIDADES-01`, CFG-01; PQ-147, PQ-206). Regras: `RN-IDF-MEMBRO-017`, `RN-IDF-MEMBRO-018`, `RN-IDF-MEMBRO-019`. ADR-0082 (campo `units`). RNF: `RNF-I18N-008`.

```gherkin
Cenário: Padrão segue o idioma
  Dado que o usuário nunca escolheu unidades
  Então ele vê o sistema Imperial (EUA) se o idioma do app for en-US
  E o sistema Internacional se o idioma do app for pt-BR

Cenário: Modo simples
  Dado que o usuário abre "Seu perfil > Preferências > Unidades"
  Quando ele escolhe "Internacional (kg, cm, g)"
  Então todos os grupos passam a usar kg, cm e g/ml
  E a escolha é guardada na conta e vale em todos os aparelhos

Cenário: Modo granular
  Dado que o usuário está em "Unidades"
  Quando ele escolhe "Personalizar por tipo de medida"
  E escolhe kg para "Peso corporal", cm para "Medidas do corpo", lb para "Carga dos treinos" e g para "Alimentos"
  Então cada tela do app mostra e recebe os valores na unidade do grupo dela
  E a tela de Unidades mostra "Personalizado" no lugar do sistema escolhido

Cenário: Mudar a unidade não muda o valor guardado
  Dado que o usuário registrou uma carga de 20 kg
  Quando ele passa "Carga dos treinos" para lb
  Então a carga aparece como 44,1 lb
  E o valor guardado continua 20 kg

Cenário: Ida e volta sem perda
  Dado que o usuário usa lb na carga dos treinos
  Quando ele registra 45 lb
  Então o app guarda o valor em kg com duas casas
  E a mesma série volta a aparecer como 45 lb

Cenário: Unidade vale para os dados de outros membros
  Dado que o usuário usa lb no peso corporal
  Quando ele abre o progresso da Marina, que usa kg
  Então ele vê o peso da Marina em lb

Cenário: Assistente muda as unidades a pedido
  Dado que o usuário usa o sistema Internacional
  Quando ele pede ao assistente "quero ver as cargas em libras"
  Então o assistente passa só "Carga dos treinos" para lb e diz o que mudou
  E a tela Unidades passa a mostrar "Personalizado"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Padrão segue o idioma | and, ios, web | — | — | — | — |
| C02 Modo simples | id-fam, and, ios, web | and, ios, web | and, ios, web | and, ios, web | — |
| C03 Modo granular | and, ios, web | and, ios, web | and, ios, web | and, ios, web | — |
| C04 Mudar a unidade não muda o valor guardado | and, ios, web | — | — | and, ios, web | a carga só aparece em lb depois da conversão no módulo 03 |
| C05 Ida e volta sem perda | and, ios, web | — | — | — | — |
| C06 Unidade vale para os dados de outros membros | and, ios, web | — | — | — | — |
| C07 Assistente muda as unidades a pedido | id-fam, agente | — | — | web | — |
