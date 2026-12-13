---
id: HU-IA-REGISTRO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar]
afeta: [api-agente, app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-12
---

# historias-de-usuario — registro-alimentar

### RF-IA-REGISTRO-001 — Registrar uma refeição a partir de uma descrição livre

**Como** membro, **quero** contar ao assistente o que comi, **para** registrar a refeição sem procurar cada alimento.

- Origem: referência Lifesum (registro por IA); (adiado, ALI-P-33, `ADI-013`). Regras: `RN-IA-REGISTRO-001` a `-005`. Fluxo: `FL-IA-REGISTRO-01`.

```gherkin
Cenário: Descrição com medidas
  Dado que são 13h e "Marina" pede "almocei 150 g de arroz, uma concha de feijão e um filé de frango grelhado de 120 g"
  Quando o assistente acha os três alimentos no catálogo
  Então mostra um cartão "Almoço · hoje" com cada item, a quantidade e as kcal, e o total
  E oferece "Registrar", "Ajustar" e "Cancelar"
  E só registra no diário após o toque em "Registrar"

Cenário: Quantidade não dita
  Quando "Marina" pede "comi uma banana"
  Então o assistente usa a medida "unidade" do alimento e diz no cartão que usou a medida padrão

Cenário: Alimento não encontrado
  Quando um item não existe nos catálogos
  Então o cartão marca o item como "não encontrado" e oferece calorias rápidas com o valor que a pessoa informar, ou deixar o item de fora
  E o assistente não inventa calorias nem macros

Cenário: Ambiguidade
  Quando "Marina" diz "comi um iogurte" e há vários iogurtes no catálogo da família
  Então o assistente pergunta qual, listando até três opções e "outro"

Cenário: Comi o planejado
  Quando "Guilherme" diz "jantei o que estava no cardápio"
  Então o assistente usa log_planned_meal (RF-ALI-DIARIO-006), sem montar a refeição item por item

Cenário: Para o dependente
  Dado que "Guilherme" é responsável por "Lia"
  Quando diz "a Lia comeu meio sanduíche de queijo no lanche"
  Então o cartão mostra "Lia · Lanche da tarde" e, se houver, o aviso de restrição da Lia
