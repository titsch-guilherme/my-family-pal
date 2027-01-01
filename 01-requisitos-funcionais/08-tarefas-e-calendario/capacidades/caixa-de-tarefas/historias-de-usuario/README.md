---
id: HU-TAR-MODELO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# historias-de-usuario

### RF-TAR-MODELO-001 — Guardar uma tarefa na caixa de tarefas

**Como** membro adulto, **quero** guardar uma tarefa que uso de vez em quando, **para** não digitar tudo de novo.

- Origem: pedido de 2026-12-24 (referência: guardar na caixa de tarefas).
- Regras: `RN-TAR-MODELO-001`, `RN-TAR-MODELO-002`.
- Fluxo: `FL-TAR-MODELO-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Guardar ao criar
  Dado que Jessica está criando "Preparar a mala da escola"
  Quando liga "Guardar na caixa de tarefas" e salva
  Então a tarefa é criada
  E um modelo com o título, o ícone, a descrição e a repetição fica na caixa

Cenário: Nome repetido
  Dado que já existe um modelo com o mesmo título e o mesmo tipo
  Quando Jessica guarda de novo
  Então o app pergunta se quer substituir o modelo ou guardar outro
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Guardar ao criar | tar | and, ios, web | — | and, ios, web |
| C02 Nome repetido | tar | and, ios, web | — | — |

### RF-TAR-MODELO-002 — Criar uma tarefa a partir da caixa

**Como** membro adulto, **quero** escolher um modelo da caixa, **para** criar uma tarefa em poucos toques.

- Origem: pedido de 2026-12-24 (referência: caixa de tarefas).
- Regras: `RN-TAR-MODELO-001`, `RN-TAR-MODELO-003`.
- Fluxo: `FL-TAR-MODELO-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Usar um modelo
  Dado que a caixa tem o modelo "Preparar a mala da escola"
  Quando Guilherme o escolhe
  Então o formulário abre preenchido, com hoje como data e sem membro escolhido
  E nada é criado até ele salvar

Cenário: Caixa vazia
  Dado que a família não guardou nenhum modelo
  Quando alguém abre a caixa
  Então vê como guardar o primeiro
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Usar um modelo | tar | and, ios, web | and, ios, web | and, ios, web |
| C02 Caixa vazia | — | — | and, ios, web | and, ios, web |

### RF-TAR-MODELO-003 — Mudar e excluir modelos

**Como** membro adulto, **quero** cuidar dos modelos guardados, **para** a caixa ter só o que a família usa.

- Origem: derivado de `RF-TAR-MODELO-001`.
- Regras: `RN-TAR-MODELO-001`, `RN-TAR-MODELO-003`, `RN-TAR-MODELO-004`, `RN-TAR-CHORE-016`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Mudar um modelo
  Quando Jessica muda o ícone do modelo
  Então as próximas tarefas criadas dele usam o ícone novo
  E as que já existem não mudam

Cenário: Excluir um modelo
  Quando Jessica exclui o modelo e confirma
  Então ele sai da caixa
  E as tarefas criadas com ele continuam no quadro

Cenário: Modelo que se repete todo mês
  Dado que o modelo "Limpar a geladeira" se repete na última terça-feira do mês
  Quando Jessica abre a caixa
  Então ele mostra "toda última terça-feira do mês"
  E a tarefa criada dele se repete assim, seja qual for o dia em que ela for criada
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Mudar um modelo | tar | and, ios, web | — | and, ios, web |
| C02 Excluir um modelo | tar | and, ios, web | — | and, ios, web |
| C03 Modelo que se repete todo mês | tar | and, ios, web | and, ios, web | — |
