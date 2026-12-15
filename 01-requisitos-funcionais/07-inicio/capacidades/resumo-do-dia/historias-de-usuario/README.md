---
id: HU-INI-RESUMO
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# historias-de-usuario

### RF-INI-RESUMO-001 — Saudação com o nome e a data

**Como** membro, **quero** ser recebido pelo nome, com a saudação certa para a hora em que estou e a data de hoje, **para** saber que estou na minha família e no dia certo.

- Origem: protótipo `Main` ("Domingo, 6 de dezembro"; "Boa tarde, Guilherme"; avatar "G"); regra da saudação pelo horário local: revisão r02 (pedido do responsável em 2026-12-10); avatar: (decidido em 2026-12-10, INI-P-06).
- Regras: `RN-INI-RESUMO-001`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Bom dia
  Dado que são 7h no horário local do aparelho do Guilherme
  Quando ele abre o Início
  Então ele vê "Bom dia, Guilherme"

Cenário: Boa tarde
  Dado que são 12h no horário local do aparelho do Guilherme
  Quando ele abre o Início
  Então ele vê "Boa tarde, Guilherme"

Cenário: Boa noite
  Dado que são 18h no horário local do aparelho do Guilherme
  Quando ele abre o Início
  Então ele vê "Boa noite, Guilherme"

Cenário: Madrugada ainda é noite
  Dado que são 3h no horário local do aparelho do Guilherme
  Quando ele abre o Início
  Então ele vê "Boa noite, Guilherme"

Cenário: Vale o horário de onde o membro está
  Dado que o Guilherme viajou e o aparelho está no fuso de Lisboa, onde são 9h
  E em Nova York são 4h
  Quando ele abre o Início
  Então ele vê "Bom dia, Guilherme" e a data de hoje em Lisboa

Cenário: A saudação muda com o Início aberto
  Dado que o Guilherme está com o Início aberto às 11h59
  Quando o relógio local passa para 12h
  Então a saudação passa a "Boa tarde, Guilherme" sem ele precisar sair da tela

Cenário: Data por extenso no idioma do app
  Dado que o app está em pt-BR e hoje é domingo, 6 de dezembro
  Então o Início mostra "Domingo, 6 de dezembro"

Cenário: Avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06)
  Quando o Guilherme toca no avatar dele no topo do Início
  Então o app abre o próprio perfil em Família
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Bom dia | and, ios, web | and, ios, web | and, ios, web | — | depende da hora do aparelho, fora do E2E |
| C02 Boa tarde | and, ios, web | and, ios, web | and, ios, web | — | — |
| C03 Boa noite | and, ios, web | and, ios, web | and, ios, web | — | — |
| C04 Madrugada ainda é noite | and, ios, web | and, ios, web | and, ios, web | — | — |
| C05 Vale o horário de onde o membro está | and, ios, web | and, ios, web | and, ios, web | — | — |
| C06 A saudação muda com o Início aberto | — | and, ios, web | and, ios, web | — | — |
| C07 Data por extenso no idioma do app | — | and, ios, web | and, ios, web | and, ios, web | — |
| C08 Avatar leva ao próprio perfil (decidido em 2026-12-10, INI-P-06) | — | and, ios, web | — | and, ios, web | — |

### RF-INI-RESUMO-002 — Pilha de avisos que pedem ação

**Como** membro, **quero** ver em destaque o que está esperando uma decisão minha, um de cada vez, e poder passar para o próximo, **para** resolver sem procurar em cada área nem ver uma lista longa.

- Origem: protótipo `Main` ("Semana de 7 a 13 de dezembro · O rascunho do cardápio está pronto para você revisar · Revisar cardápio"); pilha com dispensar e próximo: revisão r01 (decidido em 2026-12-10, INI-P-02); aviso dispensado: (decidido em 2026-12-10, INI-P-07).
- Regras: `RN-INI-RESUMO-002`, `RN-INI-RESUMO-010`; estados do cardápio: `RN-ALI-CARDAPIO-002`.
- Fluxo: `FL-INI-RESUMO-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Cardápio da semana em rascunho
  Dado que o cardápio da semana de 7 a 13 de dezembro está em Rascunho
  E não há outro aviso para o Guilherme
  Então o Início mostra "O rascunho do cardápio está pronto para você revisar" com a ação "Revisar cardápio"
  E "Revisar cardápio" abre o cardápio dessa semana em Alimentação

Cenário: Pilha com mais de um aviso
  Dado que o Guilherme é administrador, um convite falhou e o cardápio está em Rascunho
  Então o Início mostra o aviso do convite que falhou no topo da pilha
  E indica que há mais um aviso

Cenário: Dispensar mostra o próximo
  Dado que o topo da pilha é o aviso do convite que falhou
  Quando o Guilherme dispensa esse aviso
  Então o Início mostra o aviso do cardápio em Rascunho

Cenário: Resolver mostra o próximo
  Dado que o topo da pilha é o aviso do convite que falhou
  Quando o Guilherme reenvia o convite e volta ao Início
  Então o Início mostra o aviso do cardápio em Rascunho

Cenário: Aviso dispensado não volta enquanto o item for o mesmo (decidido em 2026-12-10, INI-P-07)
  Dado que o Guilherme dispensou o aviso do cardápio em Rascunho
  Quando ele abre o Início no dia seguinte, com o mesmo rascunho
  Então o aviso do cardápio não aparece
  E, se um cardápio novo for gerado, o aviso volta para o novo rascunho

Cenário: Nada pendente
  Dado que não há nada esperando decisão de quem está usando
  Então o Início não mostra a pilha de avisos
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Cardápio da semana em rascunho | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Pilha com mais de um aviso | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Dispensar mostra o próximo | — | and, ios, web | and, ios, web | and, ios, web |
| C04 Resolver mostra o próximo | — | and, ios, web | and, ios, web | and, ios, web |
| C05 Aviso dispensado não volta enquanto o item for o mesmo (decidido em 2026-12-10, INI-P-07) | — | and, ios, web | and, ios, web | — |
| C06 Nada pendente | — | and, ios, web | and, ios, web | and, ios, web |

### RF-INI-RESUMO-003 — Próxima refeição da família

**Como** membro, **quero** ver a refeição da hora pelo cardápio, **para** saber o que preparar sem abrir a semana.

- Origem: protótipo `Main` ("Próxima refeição · Jantar 19:30 · Frango ao curry com arroz integral"); consulta de hoje: `RF-ALI-CARDAPIO-011`; janelas de horário: revisão r01 (decidido em 2026-12-10, INI-P-03); lanche da noite: (decidido em 2026-12-10, INI-P-08).
- Regras: `RN-INI-RESUMO-003`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Refeição da janela atual
  Dado que são 13h no fuso do aparelho
  E o almoço de hoje no cardápio é "Arroz, feijão e frango grelhado"
  Então o Início mostra "Próxima refeição · Almoço" e "Arroz, feijão e frango grelhado"
  E tocar no cartão abre essa refeição no cardápio, em Alimentação

Cenário: Troca de janela
  Dado que são 14h01 no fuso do aparelho
  E o cardápio de hoje tem lanche da tarde e jantar
  Então o Início mostra "Próxima refeição · Lanche da tarde"

Cenário: Jantar até as 22h
  Dado que são 19h30
  E o jantar de hoje é "Frango ao curry com arroz integral"
  Então o Início mostra "Próxima refeição · Jantar" e "Frango ao curry com arroz integral"

Cenário: Refeição da janela que não está no cardápio
  Dado que são 15h e o cardápio de hoje não tem lanche
  Então o Início mostra o jantar de hoje

Cenário: Janela da noite (decidido em 2026-12-10, INI-P-08)
  Dado que são 23h e o cardápio de hoje não tem lanche da noite
  Então o Início mostra o café da manhã de amanhã

Cenário: Lanche da noite no cardápio (decidido em 2026-12-10, INI-P-08)
  Dado que são 23h e o cardápio de hoje tem lanche da noite com "Iogurte com granola"
  Então o Início mostra "Próxima refeição · Lanche da noite" e "Iogurte com granola"

Cenário: Cardápio ainda em rascunho
  Dado que o cardápio da semana está em Rascunho
  Então o cartão da próxima refeição mostra o selo "Rascunho" (RF-ALI-CARDAPIO-011)

Cenário: Semana sem cardápio
  Dado que a semana atual não tem cardápio
  Então o cartão da próxima refeição não aparece
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Refeição da janela atual | and, ios, web | and, ios, web | and, ios, web | — | — |
| C02 Troca de janela | and, ios, web | and, ios, web | and, ios, web | — | — |
| C03 Jantar até as 22h | and, ios, web | and, ios, web | and, ios, web | — | depende da hora do aparelho, fora do E2E |
| C04 Refeição da janela que não está no cardápio | and, ios, web | and, ios, web | and, ios, web | — | — |
| C05 Janela da noite (decidido em 2026-12-10, INI-P-08) | and, ios, web | and, ios, web | and, ios, web | — | — |
| C06 Lanche da noite no cardápio (decidido em 2026-12-10, INI-P-08) | and, ios, web | and, ios, web | and, ios, web | — | — |
| C07 Cardápio ainda em rascunho | — | and, ios, web | and, ios, web | and, ios, web | — |
| C08 Semana sem cardápio | — | and, ios, web | and, ios, web | and, ios, web | — |

### RF-INI-RESUMO-004 — Próximo treino de quem está usando

**Como** membro com plano de treino, **quero** ver meu próximo treino, **para** me organizar para ele.

- Origem: protótipo `Main` ("Próximo treino · Amanhã 18:00 · Treino A — Peito e tríceps"); plano semanal e próximo treino: `RF-SAU-TREINO-006`, `RN-SAU-TREINO-005` (módulo 03).
- Regras: `RN-INI-RESUMO-004`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Próximo treino
  Dado que o plano do Guilherme tem o "Treino A — Peito e tríceps" amanhã às 18:00
  Então o Início mostra "Próximo treino · Amanhã 18:00" e "Treino A — Peito e tríceps"
  E tocar no cartão abre o treino em Saúde, na seção Treinos

Cenário: Sem plano de treino
  Dado que o Guilherme não tem plano de treino
  Então o cartão de próximo treino não aparece

Cenário: Só o próprio treino
  Dado que a Jessica tem plano de treino e o Guilherme não
  Quando o Guilherme abre o Início
  Então ele não vê o treino da Jessica no Início
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Próximo treino | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Sem plano de treino | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Só o próprio treino | — | and, ios, web | and, ios, web | and, ios, web |

### RF-INI-RESUMO-005 — Atalho para o assistente

**Como** membro, **quero** pedir algo ao assistente direto do Início, **para** não ter de trocar de destino antes de começar.

- Origem: protótipo `Main` ("Peça algo ao assistente…"); Composer `--entry` ([`conversa-com-assistente`](../../../../../05-design/conversa-com-assistente/README.md), linha "Início").
- Regras: `RN-INI-RESUMO-005`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Abrir o assistente pelo Início
  Quando o Guilherme toca em "Peça algo ao assistente…" no Início
  Então o app abre o destino Assistente com o foco no campo de mensagem
  E a navegação marca Assistente como destino atual
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Abrir o assistente pelo Início | — | and, ios, web | and, ios, web | and, ios, web |

### RF-INI-RESUMO-006 — Sem módulos "em breve" no app (decidido em 2026-12-10, INI-P-04)

**Como** membro, **quero** que o Início mostre só o que eu posso usar, **para** não tocar em algo que ainda não existe.

- Origem: protótipo `Main` (seção "Módulos da família", com "Compras · Em breve" e "Agenda · Em breve"); a landing mostra os módulos futuros como "em breve" (PQ-236); a navegação não mostra módulo que não existe (`RN-APP-NAV-002`); proposta: (decidido em 2026-12-10, INI-P-04).
- Regras: `RN-INI-RESUMO-006`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Módulos futuros não aparecem
  Dado que calendário e tarefas ainda não foram lançados
  Então o Início não mostra cartões nem atalhos para eles
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Módulos futuros não aparecem | — | and, ios, web | and, ios, web | and, ios, web |

### RF-INI-RESUMO-007 — Carregamento, erro e sem conexão (decidido em 2026-12-10, INI-P-05)

**Como** membro, **quero** que o Início continue útil quando uma parte falha ou estou sem conexão, **para** não ficar com a tela vazia.

- Origem: (decidido em 2026-12-10, INI-P-05); padrão do app: [ADR-0042](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (offline first para exibir, online first para ações); mensagens claras: `RNF-USAB-011`.
- Regras: `RN-INI-RESUMO-007`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Um cartão falha, os outros continuam
  Dado que o serviço de saúde não responde
  Quando o Guilherme abre o Início
  Então a saudação, o aviso e a próxima refeição aparecem normalmente
  E o lugar do próximo treino mostra "Não foi possível carregar o treino" com "Tentar de novo"

Cenário: Sem conexão
  Dado que o Guilherme já abriu o Início antes neste aparelho
  E está sem conexão
  Quando ele abre o Início
  Então vê o último resumo carregado com o aviso "Sem conexão, mostrando dados de {hora}"

Cenário: Abrir já mostra o que estava guardado
  Dado que o Guilherme abriu o Início ontem neste aparelho
  Quando ele abre o app de novo, com conexão
  Então o Início aparece na hora com o resumo guardado
  E os cartões são atualizados quando os dados novos chegam

Cenário: Ação sem conexão
  Dado que o Guilherme está sem conexão
  Quando ele toca em "Dispensar" num aviso
  Então o aviso some neste aparelho e a dispensa é enviada quando a conexão voltar
  E ações que mudam dados da família, como aprovar o cardápio, ficam indisponíveis com a mensagem "Sem conexão. Tente quando estiver online"

Cenário: Carregando pela primeira vez
  Dado que o Guilherme nunca abriu o Início neste aparelho
  Quando o Início ainda está buscando os cartões
  Então cada cartão mostra um espaço reservado, sem pular de lugar quando o conteúdo chega
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Um cartão falha, os outros continuam | — | and, ios, web | and, ios, web | — |
| C02 Sem conexão | — | and, ios, web | and, ios, web | — |
| C03 Abrir já mostra o que estava guardado | — | and, ios, web | and, ios, web | and, ios, web |
| C04 Ação sem conexão | — | and, ios, web | and, ios, web | — |
| C05 Carregando pela primeira vez | — | and, ios, web | and, ios, web | — |

### RF-INI-RESUMO-008 — Layout por tamanho de tela

**Como** membro que usa o app no celular, no tablet ou no computador, **quero** que o Início aproveite o espaço da tela, **para** ver mais de uma vez.

- Origem: ADR-0028; padrão aprovado da InicioDependente ("cartões em duas colunas a partir do tablet").
- Regras: `RN-INI-RESUMO-008`.
- RNF: `RNF-USAB-007`, `RNF-COMPAT-004`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Celular
  Dado que a janela tem a largura compact
  Então os cartões ficam em uma coluna, na ordem: saudação, primeiros passos, avisos, próxima refeição, próximo treino, atalhos, atalho do assistente

Cenário: Tablet e computador
  Dado que a janela tem a largura expanded ou maior
  Então os cartões ficam em duas colunas, mantendo a mesma ordem de leitura
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Celular | — | and, ios, web | and, ios, web | — |
| C02 Tablet e computador | — | and, ios, web | and, ios, web | — |

