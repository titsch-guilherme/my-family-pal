---
id: HU-IA-CARDAPIO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/cardapio-por-pedido]
afeta: [api-agente, app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-13
---

# historias-de-usuario — cardapio-por-pedido

### RF-IA-CARDAPIO-001 — Gerar o cardápio da semana com pedidos

**Como** membro adulto, **quero** pedir o cardápio com as condições da semana, **para** que o plano reflita o que preciso agora.

- Origem: protótipo inicial `Assistente`; `BL-ALI-CARDAPIO-01`; (decidido em 2026-12-13, IA-P-15). Regras: `RN-IA-CARDAPIO-001` a `-005`. Fluxo: `FL-IA-CARDAPIO-01`. Tela: `Assistente`.
- Comportamento do modelo, observado em uso: C01, C02, C03, C04, C05, C06, C07, C08, C09.

```gherkin
Cenário: Excluir um ingrediente ou uma categoria
  Quando "Guilherme" pede "monta o cardápio da semana que vem sem peixe"
  Então o cardápio é gerado sem nenhuma receita com ingrediente da categoria de peixes

Cenário: Fixar uma receita
  Quando o usuário pede "quarta à noite quero sopa de legumes"
  Então o jantar de quarta usa a receita pedida e o restante é planejado em volta

Cenário: Limitar o tempo de preparo
  Quando o usuário pede "nada que demore mais de 30 minutos nos dias de semana"
  Então de segunda a sexta só entram receitas com preparo de até 30 minutos

Cenário: Cartão do cardápio
  Quando o cardápio é gerado
  Então a conversa mostra um cartão de resultado com a semana, o estado "Rascunho", os pedidos aplicados e o botão "Revisar"

Cenário: Pedido que não pode ser atendido
  Quando um pedido elimina todas as receitas de um tipo de refeição
  Então o cardápio é gerado com o que for possível
  E o cartão lista o que ficou de fora, com os avisos do serviço

Cenário: Receita pedida não existe
  Quando o usuário pede uma receita que a família não tem
  Então o assistente avisa que não achou a receita e pergunta se gera sem ela
  E não cria receita por conta própria

Cenário: Pedido que o app não sabe aplicar
  Quando o usuário pede "um jantar mais leve na quarta"
  Então o assistente explica que não tem como aplicar esse pedido e oferece o que sabe fazer
  E não finge que aplicou

Cenário: Substituir um cardápio existente
  Dado que a semana já tem cardápio
  Então o assistente pede confirmação simples antes de gerar de novo (RF-ALI-CARDAPIO-006)

Cenário: Restrições permanentes continuam valendo
  Dado que a Lia tem alergia a amendoim
  Quando o cardápio é gerado com qualquer pedido
  Então as refeições da Lia continuam sem amendoim, mesmo sem ninguém pedir
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Excluir um ingrediente ou uma categoria | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C02 Fixar uma receita | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C03 Limitar o tempo de preparo | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C04 Cartão do cardápio | agente, ali | and, ios, web, agente | and, ios, web | and, ios, web | o que o sistema garante, em conversa roteirizada (ADR-0085); o comportamento do modelo, observado em uso (ADR-0053) |
| C05 Pedido que não pode ser atendido | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C06 Receita pedida não existe | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C07 Pedido que o app não sabe aplicar | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C08 Substituir um cardápio existente | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C09 Restrições permanentes continuam valendo | agente, ali | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |

