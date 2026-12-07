---
id: UA-ALI-MACRO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-07
---

# uso-via-assistente — macros-por-membro

Dado de **saúde** e de **menor**: o registro de auditoria minimiza os valores (`RN-IA-LIMITES-010`). Ações sobre um menor só para o responsável (`RN-IA-LIMITES-008`); metas de outro adulto não são lidas nem alteradas pelo assistente, salvo delegação (`RN-IA-LIMITES-009`, `RN-ALI-MACRO-007`).

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `get_member_macro_targets` | query | Meta vigente do membro-alvo; com `include_history`, as versões anteriores | o próprio membro; responsável (menor); menor com conta (a própria) | nenhuma | RF-ALI-MACRO-003, -008 |
| `set_member_macro_targets` | command | Define ou altera a meta (cada macro opcional, ao menos um) | o próprio adulto; responsável (menor) | nenhuma | RF-ALI-MACRO-001, -002, -004 |
| `delete_member_macro_targets` | command | Remove a meta | o próprio adulto; responsável (menor) | simples | RF-ALI-MACRO-005 |

Delegação (`RF-ALI-MACRO-006`) não tem ferramenta enquanto não for decidida (`ALI-P-19`); com decisão, "quem pode usar" incluirá o adulto delegado.

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Define minha meta: 160 g de proteína, 300 de carbo e 70 de gordura" | `set_member_macro_targets` no próprio membro; mostra o cartão com as calorias derivadas e o aviso de que não substitui profissional de saúde. |
| "Define a meta de proteína da Lia em 30 g" | Responsável: `set_member_macro_targets(member=Lia, protein=30)`. Não responsável: explica que só o responsável gerencia a Lia. |
| "Qual a meta da Marina?" | Se Marina é adulta: recusa explicando que só ela vê os valores; pode oferecer a cobertura dela no cardápio (`get_weekly_menu`). |
| "Tira a minha meta" | Confirmação simples; `delete_member_macro_targets`. |
| "Quanto eu aumentei minha proteína esse ano?" | `get_member_macro_targets(include_history=true)` e resume as versões. |

## Permissões e limites

- Sem membro-alvo explícito, o alvo é o próprio usuário. Nomes ambíguos: o assistente pergunta qual membro.
- Menor com conta vinculada: só `get_member_macro_targets` da própria meta; `set_` e `delete_` não são oferecidos [sugestão IDF-P-09].
- Administrador não vê nem altera a meta de outro adulto [sugestão IDF-P-12].
- O assistente não sugere nem calcula metas ("quanto uma criança deveria comer") como recomendação nutricional; explica que não substitui profissional de saúde [sugestão ALI-P-15].

## O que não é feito pelo assistente

- Definir ou ler a meta de outro adulto sem delegação.
- Recomendar valores de macros.

## Critérios de aceite

```gherkin
Cenário: Responsável define meta do menor
  Dado que o usuário do chat é responsável pela Lia
  Quando pede "meta de proteína da Lia: 30 g"
  Então o assistente chama set_member_macro_targets com a Lia como alvo e confirma o resultado

Cenário: Não responsável
  Dado que o usuário do chat é membro adulto sem papel de administrador
  Quando pede "muda a meta da Lia"
  Então o assistente explica que só o responsável pode e não chama nenhuma ferramenta de escrita

Cenário: Meta de outro adulto
  Dado que o usuário do chat é "Guilherme"
  Quando pede "qual a meta de proteína da Marina?"
  Então o assistente não revela os valores
```
