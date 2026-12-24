---
id: HU-IA-FERRAMENTAS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas]
afeta: [api-agente, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-24
---

# historias-de-usuario — catalogo-de-ferramentas

### RF-IA-FERRAMENTAS-001 — Cobertura total das funcionalidades

**Como** membro, **quero** fazer pelo assistente tudo o que posso fazer pelas telas, **para** escolher o jeito mais rápido.

- Origem: invariante AI Native. Regras: `RN-IA-FERRAMENTAS-001`.
- Comportamento do modelo, observado em uso: C01.

```gherkin
Cenário: Funcionalidade nova sem ferramenta
  Dado que uma capacidade nova é proposta em 01-requisitos-funcionais
  Quando ela não tem ferramenta no catálogo nem exclusão justificada
  Então a capacidade não cumpre o critério de passagem para a arquitetura
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Funcionalidade nova sem ferramenta | agente | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |

### RF-IA-FERRAMENTAS-002 — Ficha obrigatória de cada ferramenta

**Como** quem mantém o assistente, **quero** que cada ferramenta tenha uma ficha completa, **para** saber o que ela faz, quem pode usá-la e se pede confirmação.

- Regras: `RN-IA-FERRAMENTAS-002`.
- Comportamento do modelo, observado em uso: C01, C02.

```gherkin
Cenário: Ficha completa
  Dado uma ferramenta no catálogo
  Então ela tem nome em inglês (snake_case), tipo, capacidade e RF de origem, quem pode usar, se recebe membro-alvo, nível de confirmação e se aciona o dispositivo

Cenário: Ficha vem do contrato
  Dado um command ou query exposto ao assistente
  Então a ficha da ferramenta é lida do schema do contrato
  E a tabela do catálogo é gerada dele, sem edição manual
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Ficha completa | agente | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C02 Ficha vem do contrato | agente | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |

### RF-IA-FERRAMENTAS-003 — Ferramentas espelham commands e queries

**Como** responsável pela segurança, **quero** que o assistente só aja por meio dos mesmos commands e queries usados pelas telas, **para** que as regras e permissões sejam as mesmas.

- Origem: invariante 4 (`api-agente` isolada). Regras: `RN-IA-FERRAMENTAS-003`.
- Comportamento do modelo, observado em uso: C01, C02.

```gherkin
Cenário: Sem atalho de dados
  Dado uma ferramenta do catálogo
  Então ela corresponde a um command ou query publicado do serviço dono da capacidade
  Ou só mostra um cartão ou botões na conversa, sem ler nem gravar dados (propostas, perguntas com botões e "Escolher foto")
  E não existe ferramenta que leia ou grave dados por outro caminho

Cenário: Ferramenta de proposta não grava
  Dado uma ferramenta de proposta (plano de treino, refeição, receita)
  Então ela só monta o cartão de proposta
  E a gravação acontece pelos commands do serviço, depois do toque em salvar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Sem atalho de dados | agente | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C02 Ferramenta de proposta não grava | agente | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |

### RF-IA-FERRAMENTAS-004 — Ferramentas visíveis conforme o papel do usuário

**Como** membro, **quero** que o assistente só considere o que eu posso fazer, **para** não receber ofertas de ações que vão falhar e para reduzir o risco de abuso.

- Origem: pedido (item 4.1.2). Regras: `RN-IA-FERRAMENTAS-004`.
- Comportamento do modelo, observado em uso: C01, C02, C03.

```gherkin
Cenário: Membro não vê ferramentas de administrador
  Dado que o usuário do chat tem papel Membro
  Então as ferramentas que o contrato reserva ao administrador (create_invite, rename_family, promote_member_to_admin e revoke_admin_role) não são oferecidas ao modelo na conversa
  E as que todo adulto pode usar com um dependente (add_dependent_member, remove_member e cancel_invite) são oferecidas, e o serviço decide pelo membro-alvo (RN-IDF-MEMBRO-003)

Cenário: Dependente com conta
  Dado que o usuário do chat é dependente com conta vinculada
  Então só são oferecidas as ferramentas que agem sobre os próprios dados e as consultas da família

Cenário: Mudança de papel durante a conversa
  Dado que o usuário foi promovido a administrador durante a conversa
  Então a partir do pedido seguinte as ferramentas de administrador passam a ser oferecidas
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Membro não vê ferramentas de administrador | agente | agente | — | — | o que o sistema garante, em conversa roteirizada (ADR-0085); o comportamento do modelo, observado em uso (ADR-0053) |
| C02 Dependente com conta | agente | agente | — | — | o que o sistema garante, em conversa roteirizada (ADR-0085); o comportamento do modelo, observado em uso (ADR-0053) |
| C03 Mudança de papel durante a conversa | agente | agente | — | — | o que o sistema garante, em conversa roteirizada (ADR-0085); o comportamento do modelo, observado em uso (ADR-0053) |

### RF-IA-FERRAMENTAS-005 — Membro-alvo nas ferramentas

**Como** responsável, **quero** pedir ações para um menor que eu gerencio, **para** cuidar dos dados dele pelo assistente.

- Regras: `RN-IA-FERRAMENTAS-005`.
- Comportamento do modelo, observado em uso: C01, C02, C03.

```gherkin
Cenário: Membro-alvo permitido
  Dado que o usuário do chat é responsável pela Lia
  Quando ele pede uma ação com membro-alvo Lia
  Então a ferramenta é chamada com a Lia como alvo e executada

Cenário: Membro-alvo não permitido
  Dado que o usuário do chat não pode agir sobre o membro citado
  Então a ferramenta não é executada e o assistente explica o motivo

Cenário: Alvo padrão
  Dado um pedido que não cita ninguém
  Então o membro-alvo é o próprio usuário do chat
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Membro-alvo permitido | agente | id-fam, agente | — | — | o que o sistema garante, em conversa roteirizada (ADR-0085); o comportamento do modelo, observado em uso (ADR-0053) |
| C02 Membro-alvo não permitido | agente | id-fam, agente | — | — | o que o sistema garante, em conversa roteirizada (ADR-0085); o comportamento do modelo, observado em uso (ADR-0053) |
| C03 Alvo padrão | agente | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |

### RF-IA-FERRAMENTAS-006 — Catálogo atualizado junto com a capacidade

**Como** quem mantém a documentação, **quero** que o catálogo mude no mesmo momento que a capacidade, **para** que o assistente nunca fique atrás das telas.

- Regras: `RN-IA-FERRAMENTAS-006`.
- Comportamento do modelo, observado em uso: C01, C02.

```gherkin
Cenário: Capacidade alterada
  Dado que uma capacidade muda uma ação ou permissão
  Então o contrato, o uso-via-assistente da capacidade e a tabela gerada deste catálogo são atualizados na mesma mudança

Cenário: Catálogo desatualizado
  Dado que um contrato mudou e a tabela não foi gerada de novo
  Então a verificação do catálogo (`avaliacao.py verificar`) acusa a diferença
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Capacidade alterada | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C02 Catálogo desatualizado | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |

