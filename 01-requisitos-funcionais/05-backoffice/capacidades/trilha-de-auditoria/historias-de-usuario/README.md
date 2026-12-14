---
id: HU-BKO-AUDIT
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria]
afeta: [web-admin-app, mcp-backoffice]
atualizado: 2026-12-13
---

# historias-de-usuario — trilha-de-auditoria

Operadores: **Bia** (suporte) e **Rafa** (administrador da plataforma).

### RF-BKO-AUDIT-001 — Registrar leituras e ações de todos os canais

**Como** administrador da plataforma, **quero** que cada leitura de dado pessoal e cada ação fiquem registradas, **para** responder por qualquer acesso aos dados das famílias.

- Origem: versão de 2026-12-07 (`RF-BKO-USUARIO-007`); RNF-PRIV-013. Regras: `RN-BKO-AUDIT-001`, `-002`.

```gherkin
Cenário: Ação pelo frontend
  Quando "Bia" bloqueia "Marina" pelo frontend
  Então a trilha registra operador "Bia", canal "web", ação "Bloquear usuário", alvo "Marina" e a família, motivo, data e hora e resultado

Cenário: Leitura pelo MCP
  Quando o cliente MCP de "Bia" lê a ficha da "Família de Guilherme"
  Então a trilha registra a leitura com o canal "mcp", o cliente MCP e o motivo

Cenário: Revelação
  Quando "Bia" revela os dados de saúde de "Lia"
  Então a trilha registra quais grupos de dados foram revelados e marca "dado de dependente", sem guardar os valores

Cenário: Falha também é registrada
  Quando uma ação é recusada por papel ou por regra do domínio
  Então a tentativa entra na trilha com o resultado "recusada" e o código
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ação pelo frontend | id-fam | admin, id-fam | — | admin |
| C02 Leitura pelo MCP | — | mcp, id-fam | — | — |
| C03 Revelação | ali, sau | admin, ali, sau | — | — |
| C04 Falha também é registrada | ali, id-fam, sau, mcp | ali, id-fam, sau | — | — |

### RF-BKO-AUDIT-002 — Consultar a trilha

**Como** administrador da plataforma, **quero** filtrar a trilha, **para** investigar um acesso ou responder a um titular.

- Origem: versão de 2026-12-07 (`RF-BKO-USUARIO-007`). Regras: `RN-BKO-AUDIT-003`.

```gherkin
Cenário: Filtros
  Quando "Rafa" filtra por família "Família de Guilherme" e pelos últimos 30 dias
  Então vê todos os acessos e ações sobre a família, de todos os operadores e canais

Cenário: Próprias ações
  Dado que "Bia" é do Suporte
  Quando abre a trilha
  Então vê só as ações dela

Cenário: Exportar para o titular
  Quando "Rafa" exporta a trilha de um usuário
  Então recebe um arquivo com quem acessou os dados dele, quando e por quê, sem os dados em si
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Filtros | — | admin, id-fam | admin | admin |
| C02 Próprias ações | — | admin, id-fam | admin | admin |
| C03 Exportar para o titular | id-fam | admin, id-fam, ali, sau, mcp | — | admin |

### RF-BKO-AUDIT-003 — Trilha imutável e com retenção definida

**Como** administrador da plataforma, **quero** que ninguém consiga apagar ou alterar a trilha, **para** que ela valha como prova.

- Origem: RNF-OBS-007. Regras: `RN-BKO-AUDIT-004`.

```gherkin
Cenário: Sem alteração
  Então não existe operação, em nenhum canal, que altere ou apague um registro da trilha

Cenário: Retenção
  Então cada registro é guardado por 2 anos e depois apagado automaticamente
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Sem alteração | ali, id-fam, sau, mcp | — | — | — |
| C02 Retenção | ali, id-fam, sau | — | — | — |

