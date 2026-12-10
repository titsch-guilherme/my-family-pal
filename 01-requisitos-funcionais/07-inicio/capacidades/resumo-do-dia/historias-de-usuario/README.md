---
id: HU-INI-RESUMO
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# historias-de-usuario

### RF-INI-RESUMO-001 — Saudação com o nome e a data

**Como** membro, **quero** ser recebido pelo nome, com a data de hoje, **para** saber que estou na minha família e no dia certo.

- Origem: protótipo `Main` ("Domingo, 6 de dezembro"; "Boa tarde, Guilherme"; avatar "G"); destino do avatar: [sugestão INI-P-06].
- Regras: `RN-INI-RESUMO-001`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Saudação pela hora do dia
  Dado que o Guilherme abre o Início às 15h no fuso do aparelho
  Então ele vê "Boa tarde, Guilherme" e a data de hoje por extenso no idioma do app

Cenário: Avatar leva ao próprio perfil [sugestão INI-P-06]
  Quando o Guilherme toca no avatar dele no topo do Início
  Então o app abre o próprio perfil em Família
```

### RF-INI-RESUMO-002 — Aviso que pede ação [sugestão INI-P-02]

**Como** membro, **quero** ver em destaque o que está esperando uma decisão minha, **para** resolver sem procurar em cada área.

- Origem: protótipo `Main` ("Semana de 7 a 13 de dezembro · O rascunho do cardápio está pronto para você revisar · Revisar cardápio"); outros avisos e ordem: [sugestão INI-P-02].
- Regras: `RN-INI-RESUMO-002`; estados do cardápio: `RN-ALI-CARDAPIO-002`.
- Fluxo: `FL-INI-RESUMO-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Cardápio da semana em rascunho
  Dado que o cardápio da semana de 7 a 13 de dezembro está em Rascunho
  Então o Início mostra "O rascunho do cardápio está pronto para você revisar" com a ação "Revisar cardápio"
  E "Revisar cardápio" abre o cardápio dessa semana em Alimentação

Cenário: O aviso some quando resolvido
  Dado que o Início mostra o aviso do cardápio em Rascunho
  Quando alguém da família aprova o cardápio
  Então, na próxima vez que o Início é mostrado, o aviso não aparece

Cenário: Um aviso por vez [sugestão INI-P-02]
  Dado que o Guilherme é administrador, um convite falhou e o cardápio está em Rascunho
  Então o Início mostra só o aviso do convite que falhou
  E, depois de resolvido, mostra o do cardápio

Cenário: Nada pendente
  Dado que não há nada esperando decisão de quem está usando
  Então o Início não mostra aviso
```

### RF-INI-RESUMO-003 — Próxima refeição da família [sugestão INI-P-03]

**Como** membro, **quero** ver a próxima refeição do cardápio, **para** saber o que preparar sem abrir a semana.

- Origem: protótipo `Main` ("Próxima refeição · Jantar 19:30 · Frango ao curry com arroz integral"); consulta de hoje: `RF-ALI-CARDAPIO-011`; horário e regra de "próxima": [sugestão INI-P-03].
- Regras: `RN-INI-RESUMO-003`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Próxima refeição de hoje
  Dado que o cardápio da semana tem jantar hoje com "Frango ao curry com arroz integral"
  E o almoço de hoje já passou
  Então o Início mostra "Próxima refeição · Jantar" e "Frango ao curry com arroz integral"
  E tocar no cartão abre essa refeição no cardápio, em Alimentação

Cenário: Cardápio ainda em rascunho
  Dado que o cardápio da semana está em Rascunho
  Então o cartão da próxima refeição mostra o selo "Rascunho" (RF-ALI-CARDAPIO-011)

Cenário: Depois da última refeição do dia
  Dado que já passou o jantar de hoje
  Então o cartão mostra a primeira refeição de amanhã

Cenário: Semana sem cardápio
  Dado que a semana atual não tem cardápio
  Então o cartão da próxima refeição não aparece
```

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

### RF-INI-RESUMO-006 — Sem módulos "em breve" no app [sugestão INI-P-04]

**Como** membro, **quero** que o Início mostre só o que eu posso usar, **para** não tocar em algo que ainda não existe.

- Origem: protótipo `Main` (seção "Módulos da família", com "Compras · Em breve" e "Agenda · Em breve"); a landing mostra os módulos futuros como "em breve" (PQ-236); a navegação não mostra módulo que não existe (`RN-APP-NAV-002`); proposta: [sugestão INI-P-04].
- Regras: `RN-INI-RESUMO-006`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Módulos futuros não aparecem
  Dado que calendário e tarefas ainda não foram lançados
  Então o Início não mostra cartões nem atalhos para eles
```

### RF-INI-RESUMO-007 — Carregamento, erro e sem conexão [sugestão INI-P-05]

**Como** membro, **quero** que o Início continue útil quando uma parte falha ou estou sem conexão, **para** não ficar com a tela vazia.

- Origem: [sugestão INI-P-05]; mensagens claras: `RNF-USAB-011`.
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

Cenário: Carregando
  Quando o Início ainda está buscando os cartões
  Então cada cartão mostra um espaço reservado, sem pular de lugar quando o conteúdo chega
```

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
  Então os cartões ficam em uma coluna, na ordem: saudação, primeiros passos, aviso, próxima refeição, próximo treino, atalho do assistente

Cenário: Tablet e computador
  Dado que a janela tem a largura expanded ou maior
  Então os cartões ficam em duas colunas, mantendo a mesma ordem de leitura
```
