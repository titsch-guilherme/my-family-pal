---
id: HU-BKO-MCPMEM
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros]
afeta: [web-admin-app, mcp-backoffice, servico-identidade-familia]
atualizado: 2026-12-22
---

# historias-de-usuario — acesso-mcp-de-membros

Operadores: **Rafa** (administrador da plataforma) e **Bia** (suporte). Família: **Família de Guilherme**, com **Guilherme**, **Marina** e a dependente **Lia**.

### RF-BKO-MCPMEM-001 — Liberar o MCP para um membro

**Como** administrador da plataforma, **quero** liberar o MCP para um membro específico, **para** abrir o serviço aos poucos e só a quem eu escolher.

- Origem: pedido (2026-12-22); DEC-940, DEC-943. Regras: `RN-BKO-MCPMEM-001` a `-003`. Tela: `FichaUsuario`.

```gherkin
Cenário: Liberar
  Dado que "Rafa" está na ficha de "Guilherme"
  Quando escolhe "Liberar MCP", informa o motivo e confirma com a passkey
  Então a ficha mostra "MCP liberado", com a data e quem liberou
  E "Guilherme" passa a ver a tela do MCP no app

Cenário: Só aquele membro
  Dado que "Rafa" liberou "Guilherme"
  Então a ficha de "Marina" continua com "MCP não liberado"

Cenário: Sem liberação em grupo
  Quando "Rafa" abre a ficha da "Família de Guilherme"
  Então não existe a opção de liberar o MCP para a família inteira

Cenário: Dependente
  Quando "Rafa" abre a ficha da "Lia"
  Então a ação aparece desativada com "Só adultos podem usar o MCP"

Cenário: Suporte não libera
  Dado que "Bia" é do Suporte
  Então ela vê se o membro tem acesso, sem os botões de liberar e retirar

Cenário: Trilha
  Quando "Rafa" libera um membro
  Então a trilha registra o membro, o motivo, o operador, o canal e a hora
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Liberar | id-fam, mcp | admin | admin | admin |
| C02 Só aquele membro | id-fam | admin | — | admin |
| C03 Sem liberação em grupo | — | admin | admin | — |
| C04 Dependente | id-fam, mcp | admin | admin | — |
| C05 Suporte não libera | id-fam, mcp | admin | admin | admin |
| C06 Trilha | id-fam | admin | — | — |

### RF-BKO-MCPMEM-002 — Retirar o MCP de um membro

**Como** administrador da plataforma, **quero** retirar o acesso de um membro a qualquer momento, **para** conter um abuso ou um incidente na hora.

- Origem: pedido (2026-12-22); DEC-940. Regras: `RN-BKO-MCPMEM-001`, `-004`. Tela: `FichaUsuario`.

```gherkin
Cenário: Retirar
  Dado que "Guilherme" está liberado e tem um cliente conectado
  Quando "Rafa" escolhe "Retirar MCP", informa o motivo e confirma
  Então a chamada seguinte do cliente é recusada
  E a ficha mostra "MCP não liberado"

Cenário: Liberar de novo
  Dado que o acesso de "Guilherme" foi retirado
  Quando "Rafa" o libera outra vez
  Então "Guilherme" precisa conectar o cliente de novo

Cenário: Fim automático
  Quando "Guilherme" sai da família, é removido dela ou tem a conta bloqueada
  Então o acesso termina e a trilha registra o fim como ação do sistema
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Retirar | id-fam, mcp | admin | admin | admin |
| C02 Liberar de novo | id-fam | admin | — | — |
| C03 Fim automático | id-fam | — | — | — |

### RF-BKO-MCPMEM-003 — Ver quem tem acesso ao MCP

**Como** operador, **quero** ver a lista de membros com acesso ao MCP, **para** saber quem está liberado e revisar quem não usa mais.

- Origem: derivado. Regras: `RN-BKO-MCPMEM-002`, `-005`. Tela: `UsoDoAssistente` (aba "Acesso ao MCP").

```gherkin
Cenário: Lista
  Quando "Bia" abre "Acesso ao MCP"
  Então vê cada membro liberado, a família, quem liberou, quando e o último uso

Cenário: Sem conteúdo
  Então a lista não mostra o que o membro pediu nem dados dele

Cenário: Histórico de um membro
  Quando "Bia" abre um membro da lista
  Então vê as liberações e retiradas dele, com os motivos

Cenário: Ninguém liberado
  Dado que nenhum membro foi liberado
  Então a lista mostra "Nenhum membro liberado"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Lista | id-fam, mcp | admin | admin | admin |
| C02 Sem conteúdo | id-fam | admin | — | — |
| C03 Histórico de um membro | id-fam | admin | admin | — |
| C04 Ninguém liberado | — | admin | admin | — |
