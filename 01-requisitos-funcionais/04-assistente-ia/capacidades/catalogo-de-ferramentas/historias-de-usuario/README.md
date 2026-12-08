---
id: HU-IA-FERRAMENTAS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas]
afeta: [api-agente, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-07
---

# historias-de-usuario — catalogo-de-ferramentas

### RF-IA-FERRAMENTAS-001 — Cobertura total das funcionalidades

**Como** membro, **quero** fazer pelo assistente tudo o que posso fazer pelas telas, **para** escolher o jeito mais rápido.

- Origem: invariante AI Native. Regras: `RN-IA-FERRAMENTAS-001`.

```gherkin
Cenário: Funcionalidade nova sem ferramenta
  Dado que uma capacidade nova é proposta em 01-requisitos-funcionais
  Quando ela não tem ferramenta no catálogo nem exclusão justificada
  Então a capacidade não cumpre o critério de passagem para a arquitetura
```

### RF-IA-FERRAMENTAS-002 — Ficha obrigatória de cada ferramenta

**Como** quem mantém o assistente, **quero** que cada ferramenta tenha uma ficha completa, **para** saber o que ela faz, quem pode usá-la e se pede confirmação.

- Regras: `RN-IA-FERRAMENTAS-002`.

```gherkin
Cenário: Ficha completa
  Dado uma ferramenta no catálogo
  Então ela tem nome em inglês (snake_case), tipo, capacidade e RF de origem, quem pode usar, se recebe membro-alvo, nível de confirmação, se aciona o dispositivo e se trata dados sensíveis
```

### RF-IA-FERRAMENTAS-003 — Ferramentas espelham commands e queries

**Como** responsável pela segurança, **quero** que o assistente só aja por meio dos mesmos commands e queries usados pelas telas, **para** que as regras e permissões sejam as mesmas.

- Origem: invariante 4 (`api-agente` isolada). Regras: `RN-IA-FERRAMENTAS-003`.

```gherkin
Cenário: Sem atalho de dados
  Dado uma ferramenta do catálogo
  Então ela corresponde a um command ou query publicado do serviço dono da capacidade
  E não existe ferramenta que leia ou grave dados por outro caminho
```

### RF-IA-FERRAMENTAS-004 — Ferramentas visíveis conforme o papel do usuário

**Como** membro, **quero** que o assistente só considere o que eu posso fazer, **para** não receber ofertas de ações que vão falhar e para reduzir o risco de abuso.

- Origem: pedido (item 4.1.2). Regras: `RN-IA-FERRAMENTAS-004`.

```gherkin
Cenário: Membro não vê ferramentas de administrador
  Dado que o usuário do chat tem papel Membro
  Então as ferramentas create_invite, cancel_invite, remove_member, promote_member_to_admin e add_dependent_member não são oferecidas ao assistente na conversa

Cenário: Mudança de papel durante a conversa
  Dado que o usuário foi promovido a administrador durante a conversa
  Então a partir do pedido seguinte as ferramentas de administrador passam a ser oferecidas
```

### RF-IA-FERRAMENTAS-005 — Membro-alvo nas ferramentas

**Como** responsável, **quero** pedir ações para um menor que eu gerencio, **para** cuidar dos dados dele pelo assistente.

- Regras: `RN-IA-FERRAMENTAS-005`.

```gherkin
Cenário: Membro-alvo permitido
  Dado que o usuário do chat é responsável pela Lia
  Quando ele pede uma ação com membro-alvo Lia
  Então a ferramenta é chamada com a Lia como alvo e executada

Cenário: Membro-alvo não permitido
  Dado que o usuário do chat não pode agir sobre o membro citado
  Então a ferramenta não é executada e o assistente explica o motivo
```

### RF-IA-FERRAMENTAS-006 — Catálogo atualizado junto com a capacidade

**Como** quem mantém a documentação, **quero** que o catálogo mude no mesmo momento que a capacidade, **para** que o assistente nunca fique atrás das telas.

- Regras: `RN-IA-FERRAMENTAS-006`.

```gherkin
Cenário: Capacidade alterada
  Dado que uma capacidade muda uma ação ou permissão
  Então o uso-via-assistente da capacidade e a linha correspondente deste catálogo são atualizados na mesma mudança
```
