---
id: HU-IDF-FAMILIA
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
atualizado: 2026-12-07
---

# historias-de-usuario — gestao-de-familia

### RF-IDF-FAMILIA-001 — Criar a primeira família (decidido em 2026-12-07, PQ-022)

**Como** usuário que entrou sem convite, **quero** criar a minha família, **para** começar a usar o app e convidar os outros.

- Regras: `RN-IDF-FAMILIA-002`, `RN-IDF-FAMILIA-004`, `RN-IDF-AUTH-004`. Fluxo: `FL-IDF-FAMILIA-01`.

```gherkin
Cenário: Tela de primeira família
  Dado que o usuário entrou com Google, não participa de família e não veio de um convite
  Então ele vê a tela "Criar sua família" com o nome sugerido "Família de {primeiro nome}" editável
  E vê o botão "Criar família"
  E vê a orientação "Recebeu um convite? Abra o link que a pessoa enviou."

Cenário: Criar a família
  Dado que o usuário está na tela "Criar sua família"
  Quando ele toca em "Criar família"
  Então a família é criada com ele como único membro, "Ativo" e administrador
  E o app mostra o Início da família
  E o Início sugere "Adicionar membros", que leva à tela Família

Cenário: Desistir e usar um convite
  Dado que o usuário está na tela "Criar sua família" sem criar a família
  Quando ele abre um link de convite válido
  Então o aceite segue RF-IDF-CONVITE-010, sem conflito de família
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Tela de primeira família | — | — | and, ios, web | and, ios, web |
| C02 Criar a família | id-fam | — | and, ios, web | and, ios, web |
| C03 Desistir e usar um convite | — | — | and, ios, web | and, ios, web |

### RF-IDF-FAMILIA-002 — Tela Família (gerenciar membros)

**Como** membro, **quero** ver todos os membros da família e o estado de cada um, **para** saber quem já está no app e quem eu gerencio.

- Origem: pedido (iteração 3: "área de gerenciar membros"), protótipo `Familia.dc.html`. Regras: `RN-IDF-FAMILIA-010`, `RN-IDF-MEMBRO-002`, `RN-IDF-MEMBRO-012`.

```gherkin
Cenário: Lista vista por um administrador
  Dado que o usuário é administrador
  Quando ele abre a aba Família
  Então vê o título "Família" e o botão "Adicionar"
  E vê a orientação "Você gerencia todos os perfis da família. Menores de idade não precisam de conta Google."
  E vê cada membro com avatar, nome, descrição e selo:
    | Membro              | Descrição                               | Selo     |
    | ele mesmo           | Conta Google · Administrador            | Ativo    |
    | adulto ativo        | Conta Google · Membro (ou Administrador)| Ativo    |
    | adulto convidado    | Convite compartilhado · aguardando      | Pendente |
    | dependente    | Menor de idade · gerenciado por você    | Dependente    |
  E o próprio usuário aparece primeiro, com "(você)" após o nome

Cenário: Lista vista por um membro sem papel de administrador
  Dado que o usuário tem papel Membro
  Quando ele abre a aba Família
  Então vê a lista de membros ativos e dependentes, com os dependentes como "Menor de idade · gerenciado por você"
  E vê a orientação "Você gerencia os perfis dos dependentes. Dependentes não precisam de conta Google."
  E vê o botão "Adicionar dependente" (revisto em 2026-12-13, DIV-015)
  E não vê membros pendentes nem ações de gestão sobre adultos (decidido em 2026-12-07, PQ-024)

Cenário: Abrir um membro
  Dado que o administrador está na tela Família
  Quando ele toca em um membro
  Então abre o perfil do membro (RF-IDF-MEMBRO-008), o perfil do dependente (RF-IDF-MEMBRO-002) ou o convite pendente (FL-IDF-CONVITE-04)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Lista vista por um administrador | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Lista vista por um membro sem papel de administrador | id-fam | — | and, ios, web | and, ios, web |
| C03 Abrir um membro | — | — | and, ios, web | and, ios, web |

### RF-IDF-FAMILIA-003 — Nome da família (decidido em 2026-12-08, PQ-032)

**Como** administrador, **quero** dar um nome à família, **para** que convites e telas mostrem um nome que todos reconhecem.

- Regras: `RN-IDF-FAMILIA-004`.

```gherkin
Cenário: Renomear
  Dado que o usuário é administrador
  Quando ele altera o nome da família para "Casa Silva" e salva
  Então o novo nome aparece para todos os membros e nos novos convites

Cenário: Sem permissão
  Dado que o usuário tem papel Membro
  Então o nome da família aparece sem opção de edição
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Renomear | id-fam | — | and, ios, web | and, ios, web |
| C02 Sem permissão | id-fam | — | and, ios, web | and, ios, web |

### RF-IDF-FAMILIA-004 — Promover membro a administrador (decidido em 2026-12-07, PQ-024)

**Como** administrador, **quero** tornar outro adulto administrador, **para** dividir a gestão da família.

- Regras: `RN-IDF-FAMILIA-005`. Fluxo: `FL-IDF-FAMILIA-02`.

```gherkin
Cenário: Promover adulto ativo
  Dado que o administrador abriu o perfil de "Marina", adulta "Ativa" com papel Membro
  Quando ele escolhe "Tornar administrador" e confirma
  Então "Marina" passa a ter papel Administrador
  E a descrição na lista passa a "Conta Google · Administrador"
  E "Marina" passa a ver as ações de administrador na próxima interação

Cenário: Alvo inválido
  Dado que o membro é dependente ou está "Pendente"
  Então a opção "Tornar administrador" não aparece
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Promover adulto ativo | id-fam | and, ios, web | and, ios, web | and, ios, web |
| C02 Alvo inválido | id-fam | — | and, ios, web | and, ios, web |

### RF-IDF-FAMILIA-005 — Deixar de ser administrador (decidido em 2026-12-07, PQ-024)

**Como** administrador, **quero** retirar o papel de administrador de alguém (ou o meu), **para** ajustar quem gerencia a família.

- Regras: `RN-IDF-FAMILIA-001`, `RN-IDF-FAMILIA-005`. Fluxo: `FL-IDF-FAMILIA-02`.

```gherkin
Cenário: Rebaixar outro administrador
  Dado que a família tem dois administradores, "Guilherme" e "Marina"
  Quando "Guilherme" escolhe "Remover papel de administrador" no perfil de "Marina" e confirma
  Então "Marina" passa a ter papel Membro

Cenário: Último administrador
  Dado que o usuário é o único administrador da família
  Então a opção de deixar de ser administrador não aparece para ele
  E o app explica que a família precisa de pelo menos um administrador
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Rebaixar outro administrador | id-fam | — | — | and, ios, web |
| C02 Último administrador | id-fam | — | and, ios, web | and, ios, web |

### RF-IDF-FAMILIA-006 — Remover membro adulto

**Como** administrador, **quero** remover um adulto da família, **para** que ele deixe de ver e alterar os dados da família.

- Regras: `RN-IDF-FAMILIA-006`, `RN-IDF-FAMILIA-007`, `RN-IDF-FAMILIA-011`. Fluxo: `FL-IDF-FAMILIA-03`.

```gherkin
Cenário: Remover adulto ativo
  Dado que o administrador abriu o perfil de "Marina", adulta ativa
  Quando ele escolhe "Remover da família"
  Então vê uma confirmação reforçada que explica que Marina perde o acesso imediatamente e o que acontece com os dados dela
  Quando ele confirma
  Então "Marina" sai da lista
  E, na próxima ação ou abertura do app, "Marina" vê "Você não faz mais parte da família {nome}" e a tela "Criar sua família"

Cenário: Não remove a si mesmo
  Dado que o administrador abriu o próprio perfil
  Então a ação disponível é "Sair da família" (RF-IDF-FAMILIA-008), não "Remover"

Cenário: Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024)
  Dado que a família tem dois administradores
  Quando um remove o outro e confirma
  Então a remoção é feita

Cenário: Membro pendente
  Dado que o membro está "Pendente"
  Então a ação equivalente é "Cancelar convite" (RF-IDF-CONVITE-007)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Remover adulto ativo | id-fam | and, ios, web | and, ios, web | and, ios, web |
| C02 Não remove a si mesmo | — | and, ios, web | — | and, ios, web |
| C03 Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024) | id-fam | — | — | and, ios, web |
| C04 Membro pendente | — | and, ios, web | — | and, ios, web |

### RF-IDF-FAMILIA-007 — Remover perfil de dependente

**Como** responsável, **quero** remover o perfil de um dependente, **para** tirar da família alguém que não deve mais estar nela.

- Regras: `RN-IDF-FAMILIA-008`. Fluxo: `FL-IDF-FAMILIA-03`.

```gherkin
Cenário: Remover dependente
  Dado que o responsável abriu o perfil do dependente "Lia"
  Quando ele escolhe "Remover da família"
  Então vê uma confirmação reforçada que diz que o perfil e os dados da Lia (metas, objetivos, progresso, treinos) serão excluídos e que a ação não pode ser desfeita (decidido em 2026-12-08, PQ-029)
  Quando ele confirma
  Então o perfil sai da lista e os dados do dependente deixam de existir para a família
  E, se havia conta Google vinculada, essa conta perde o acesso
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Remover dependente | id-fam | — | and, ios, web | and, ios, web |

### RF-IDF-FAMILIA-008 — Sair da família

**Como** membro adulto, **quero** sair da família, **para** deixar de compartilhar meus dados com ela ou entrar em outra.

- Regras: `RN-IDF-FAMILIA-009`, `RN-IDF-FAMILIA-011`. Fluxo: `FL-IDF-FAMILIA-04`.

```gherkin
Cenário: Membro sai
  Dado que o usuário é adulto ativo com papel Membro
  Quando ele escolhe "Sair da família" no próprio perfil e confirma na confirmação reforçada
  Então ele deixa de ser membro
  E o app mostra a tela "Criar sua família"
  E os administradores veem que ele não está mais na lista

Cenário: Último administrador com outros adultos (decidido em 2026-12-07, PQ-024)
  Dado que o usuário é o único administrador e há outros adultos ativos
  Quando ele escolhe "Sair da família"
  Então o app explica que ele precisa tornar outro adulto administrador antes
  E oferece abrir a lista de membros para isso

Cenário: Único adulto ativo (decidido em 2026-12-08, PQ-029)
  Dado que o usuário é o único adulto ativo da família
  Quando ele escolhe "Sair da família"
  Então a confirmação reforçada explica que a família será excluída, com os perfis de dependentes, convites pendentes e dados da família
  Quando ele confirma
  Então a família é excluída e o app mostra a tela "Criar sua família"

Cenário: Dependente com conta vinculada (decidido em 2026-12-07, PQ-026)
  Dado que o usuário é um dependente com conta vinculada
  Então a opção "Sair da família" não aparece; só o responsável pode removê-lo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Membro sai | id-fam | and, ios, web | and, ios, web | and, ios, web |
| C02 Último administrador com outros adultos (decidido em 2026-12-07, PQ-024) | id-fam | — | and, ios, web | and, ios, web |
| C03 Único adulto ativo (decidido em 2026-12-08, PQ-029) | id-fam | — | and, ios, web | and, ios, web |
| C04 Dependente com conta vinculada (decidido em 2026-12-07, PQ-026) | id-fam | and, ios, web | and, ios, web | — |

