---
id: HU-BKO-CUSTO
status: proposto
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/monitoramento-de-custos]
afeta: [web-admin-app, api-agente, infra]
atualizado: 2026-12-07
---

# historias-de-usuario — monitoramento-de-custos

### RF-BKO-CUSTO-001 — Ver o custo de nuvem por ambiente e por componente

**Como** administrador da plataforma, **quero** ver quanto a nuvem está custando por ambiente (dev, prod) e por componente, **para** detectar gastos fora do esperado.

- Origem: (decidido em 2026-12-07, PQ-038). Regras: `RN-BKO-CUSTO-001`.

```gherkin
Cenário: Custo por ambiente e componente
  Dado que o administrador da plataforma abre o dashboard de custos
  Então vê o gasto do mês por ambiente e por componente, com a data da última atualização

Cenário: Sem permissão
  Dado que o operador não é administrador da plataforma
  Então o dashboard não está disponível para ele
```

### RF-BKO-CUSTO-002 — Ver o custo de LLM por família e a proporção da meta e do teto

**Como** administrador da plataforma, **quero** ver o custo de LLM por família ativa no mês em relação à meta (US$ 1,00) e ao teto (US$ 3,00), **para** saber se o assistente cabe no orçamento.

- Origem: (decidido em 2026-12-07, PQ-038). Regras: `RN-BKO-CUSTO-002`, `RN-BKO-CUSTO-003`.

```gherkin
Cenário: Custo por família
  Dado que o dashboard está aberto
  Então vê o custo de LLM médio por família ativa e a distribuição (quantas famílias acima da meta e acima do teto)

Cenário: Privacidade
  Dado que o dashboard mostra o custo por família
  Então a família aparece só por identificador, sem nomes de membros nem conteúdo de conversas
```

### RF-BKO-CUSTO-003 — Comparar o gasto com os orçamentos mensais

**Como** administrador da plataforma, **quero** comparar o gasto do mês com o orçamento de cada ambiente, **para** agir antes de estourar.

- Origem: (decidido em 2026-12-07, PQ-038 e PQ-068: dev US$ 20/mês, prod US$ 50/mês). Regras: `RN-BKO-CUSTO-004`.

```gherkin
Cenário: Gasto versus orçamento
  Dado que o orçamento de dev é US$ 20 e o gasto do mês é US$ 17
  Então o dashboard mostra 85% do orçamento e destaca o ambiente
```
