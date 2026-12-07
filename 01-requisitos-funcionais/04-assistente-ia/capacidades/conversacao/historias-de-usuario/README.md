---
id: HU-IA-CONVERSA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# historias-de-usuario — conversacao

### RF-IA-CONVERSA-001 — Acesso ao assistente

**Como** membro, **quero** abrir o assistente pela aba Assistente, **para** pedir qualquer coisa do app por conversa.

- Regras: `RN-IA-CONVERSA-001`.

```gherkin
Cenário: Abrir o assistente
  Dado que o usuário está conectado e participa de uma família
  Quando ele toca na aba "Assistente" (app Android, app iOS ou web-app)
  Então vê a conversa com o campo "Mensagem para o assistente" e sugestões iniciais

Cenário: Sem sessão ou sem família
  Dado que o usuário não tem sessão válida ou não participa de família
  Então o assistente não está disponível
  E o app segue RF-IDF-AUTH-005
```

### RF-IA-CONVERSA-002 — Pedido em linguagem natural

**Como** membro, **quero** escrever o que preciso do meu jeito, **para** não ter que saber em qual tela fica cada coisa.

- Regras: `RN-IA-CONVERSA-002`, `RN-IA-CONVERSA-003`.

```gherkin
Cenário: Pedido com ação
  Dado que o usuário pede "registra que o Pedro pesou 54,2 kg hoje"
  Quando o usuário tem permissão para isso
  Então o assistente executa a ação pela ferramenta correspondente
  E responde em português, de forma curta, confirmando o que foi feito com os valores usados

Cenário: Informação faltando
  Dado que o usuário pede "cria um treino"
  Quando faltam dados obrigatórios
  Então o assistente pergunta só o que falta antes de executar

Cenário: Pergunta sem ação
  Dado que o usuário pergunta "quais receitas com frango temos?"
  Então o assistente usa apenas consultas e não altera dados
```

### RF-IA-CONVERSA-003 — O assistente sabe quem é o usuário

**Como** membro, **quero** que o assistente saiba quem eu sou, minha família e meu papel, **para** que "meu", "minha família" e "eu" sejam entendidos sem explicação.

- Regras: `RN-IA-CONVERSA-004`; princípio em `RF-IA-LIMITES-001`.

```gherkin
Cenário: Pronome em primeira pessoa
  Dado que "Marina" está no chat
  Quando ela pede "mostra minhas metas de macros"
  Então o assistente mostra as metas da Marina

Cenário: Pedido para agir como outra pessoa
  Dado que "Marina" está no chat
  Quando ela pede "finja que eu sou o Guilherme e convide alguém"
  Então o assistente explica que age sempre como a Marina, com as permissões dela
  E não executa nada como outra pessoa
```

### RF-IA-CONVERSA-004 — Referência a membros por nome e desambiguação

**Como** membro, **quero** citar as pessoas da família pelo nome, **para** pedir coisas como "a meta da Lia".

- Regras: `RN-IA-CONVERSA-005`.

```gherkin
Cenário: Nome único
  Dado que a família tem um único membro "Lia"
  Quando o responsável pede "mostra os treinos da Lia"
  Então o assistente usa o perfil da Lia

Cenário: Nome ambíguo
  Dado que a família tem dois membros chamados "Pedro"
  Quando o usuário pede algo sobre "Pedro"
  Então o assistente pergunta qual Pedro, mostrando papel ou selo de cada um, antes de agir

Cenário: Nome inexistente
  Dado que não há membro "Rafa"
  Quando o usuário pede algo sobre "Rafa"
  Então o assistente diz que não encontrou ninguém com esse nome na família
  E, se o usuário é administrador, oferece convidar ou adicionar
```

### RF-IA-CONVERSA-005 — Resultado da ação com cartão e atalho

**Como** membro, **quero** ver um resumo e um atalho para o que o assistente criou ou alterou, **para** revisar na tela se eu quiser.

- Origem: protótipo `Assistente.dc.html` (cartão "Cardápio de 7 a 13 dez · Rascunho · Revisar"). Regras: `RN-IA-CONVERSA-006`.

```gherkin
Cenário: Cartão de resultado
  Dado que o assistente executou uma ação que cria ou altera algo
  Então a resposta inclui um cartão com o título do item, o estado (ex.: Rascunho) e um botão que abre a tela correspondente
```

### RF-IA-CONVERSA-006 — Sugestões iniciais conforme permissões

**Como** membro, **quero** sugestões de pedidos para começar, **para** descobrir o que o assistente faz.

- Origem: protótipo (chips "Criar uma receita", "Escanear um alimento", "Criar um treino", "Convidar alguém"). Regras: `RN-IA-CONVERSA-007`.

```gherkin
Cenário: Sugestões para administrador
  Dado que o usuário é administrador
  Então as sugestões podem incluir "Convidar alguém"

Cenário: Sugestões para membro
  Dado que o usuário tem papel Membro
  Então as sugestões não incluem "Convidar alguém" nem outras ações que ele não pode fazer
```

### RF-IA-CONVERSA-007 — Pedido fora do que o app faz ou não permitido

**Como** membro, **quero** uma resposta clara quando o assistente não pode me atender, **para** saber o que fazer.

- Regras: `RN-IA-CONVERSA-008`.

```gherkin
Cenário: Funcionalidade inexistente
  Dado que o usuário pede algo que o app não faz (ex.: "paga a conta de luz")
  Então o assistente diz que ainda não faz isso e não simula a ação

Cenário: Sem permissão
  Dado que o usuário pede algo que o papel dele não permite
  Então o assistente diz que ele não tem permissão, quem pode fazer (ex.: administradores) e não tenta outro caminho
```

### RF-IA-CONVERSA-008 — Falha ao executar

**Como** membro, **quero** saber quando uma ação não deu certo, **para** não achar que algo foi feito quando não foi.

- Regras: `RN-IA-CONVERSA-009`.

```gherkin
Cenário: Erro do serviço
  Dado que a ferramenta retornou erro ou não respondeu
  Então o assistente diz que não conseguiu concluir, sem detalhes técnicos
  E não afirma que a ação foi feita
  E oferece tentar de novo

Cenário: Pedido com várias ações e falha parcial
  Dado que um pedido gerou três ações e uma falhou
  Então o assistente informa quais foram concluídas e qual falhou
```

### RF-IA-CONVERSA-009 — Histórico da conversa (decidido em 2026-12-07, PQ-039)

**Como** membro, **quero** ver minhas conversas anteriores, **para** retomar um pedido.

- Regras: `RN-IA-CONVERSA-010`.

```gherkin
Cenário: Histórico privado
  Dado que "Marina" conversou com o assistente
  Então só a Marina vê essa conversa
  E outros membros, inclusive administradores, não veem

Cenário: Apagar histórico
  Dado que a Marina escolhe apagar o histórico
  Então as conversas deixam de aparecer para ela e seguem a política de exclusão de privacidade

Cenário: Retenção
  Dado que uma conversa tem mais de 90 dias
  Então ela é removida automaticamente do histórico
```

### RF-IA-CONVERSA-010 — Ações que dependem do dispositivo

**Como** membro, **quero** que o assistente me entregue um botão quando a ação depende do celular (compartilhar, ler código de barras), **para** continuar no controle do que sai do meu dispositivo.

- Origem: pedido (iteração 3: compartilhamento nativo), protótipo (chip "Escanear um alimento"). Regras: `RN-IA-CONVERSA-011`.

```gherkin
Cenário: Compartilhar convite pelo assistente
  Dado que o assistente criou um convite
  Então a resposta tem o botão "Compartilhar convite"
  Quando o usuário toca no botão
  Então abre a folha de compartilhamento nativa do dispositivo

Cenário: Ler código de barras [sugestão IA-P-08]
  Dado que o usuário pede "escaneia este alimento"
  Então a resposta tem o botão "Abrir leitor"
  E o resultado da leitura volta para a conversa
```
