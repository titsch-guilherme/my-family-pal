---
id: HU-IA-REGISTRO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar]
afeta: [api-agente, app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-13
---

# historias-de-usuario — registro-alimentar

### RF-IA-REGISTRO-001 — Registrar uma refeição a partir de uma descrição livre

**Como** membro, **quero** contar ao assistente o que comi, **para** registrar a refeição sem procurar cada alimento.

- Origem: referência Lifesum (registro por IA); (decidido em 2026-12-13, IA-P-14); prazo da proposta (decidido em 2026-12-13, IA-P-19). Regras: `RN-IA-REGISTRO-001` a `-006`. Fluxo: `FL-IA-REGISTRO-01`. Tela: `Assistente`.
- Comportamento do modelo, observado em uso: C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13.

```gherkin
Cenário: Descrição com medidas
  Dado que são 13h e "Marina" escreve "almocei 150 g de arroz, uma concha de feijão e um filé de frango grelhado de 120 g"
  Quando o assistente acha os três alimentos no catálogo
  Então a conversa mostra um cartão "Proposta de refeição" para o almoço de hoje, com cada item, a quantidade e as kcal, e o total
  E oferece "Registrar", "Ajustar" e "Descartar"

Cenário: Nada registrado sem o toque
  Quando a pessoa descreve uma refeição e sai da conversa sem tocar em "Registrar"
  Então nenhum registro é criado no diário

Cenário: Registrar
  Quando o usuário toca em "Registrar"
  Então todos os itens entram no diário, na refeição e no dia do cartão
  E o cartão passa a mostrar "Registrada" e o botão "Abrir"

Cenário: Valores vêm do catálogo
  Então as kcal e os macros de cada item são os do alimento no catálogo, na quantidade do cartão
  E nenhum valor nutricional vem do modelo

Cenário: Quantidade não dita
  Quando "Marina" escreve "comi uma banana"
  Então o item usa a medida padrão do alimento
  E o cartão marca o item com "Medida padrão"

Cenário: Alimento não encontrado
  Quando um item não existe nos catálogos
  Então o cartão marca o item como "Não encontrado" e ele não entra no total
  E o assistente oferece registrar só as calorias que a pessoa informar, ou deixar o item de fora

Cenário: Ambiguidade
  Quando "Marina" escreve "comi um iogurte" e há vários iogurtes no catálogo da família
  Então o assistente pergunta qual, com até três opções como botões

Cenário: Comi o planejado
  Quando "Guilherme" escreve "jantei o que estava no cardápio"
  Então o assistente registra a refeição planejada (RF-ALI-DIARIO-006), sem montar a refeição item por item

Cenário: Para o dependente
  Dado que "Guilherme" é responsável pela Lia
  Quando escreve "a lia comeu meio sanduíche de queijo no lanche"
  Então o cartão mostra "Para Lia" e a refeição "Lanche da tarde"

Cenário: Aviso de restrição
  Dado que um item da proposta tem um alérgeno marcado para o membro-alvo
  Então o cartão mostra o aviso de restrição do item, como nas telas (RF-ALI-RESTRICAO-005)

Cenário: Dia futuro
  Quando o usuário pede para registrar uma refeição de amanhã
  Então o assistente explica que o diário só aceita hoje e dias passados

Cenário: Dependente com conta
  Dado que o usuário do chat é "Lia", dependente com conta vinculada
  Quando pede "registra o que o guilherme comeu"
  Então o assistente explica que ela só registra no próprio diário

Cenário: Tudo ou nada
  Dado que o serviço recusa um dos itens ao registrar
  Então nenhum item é registrado e a conversa mostra "Não consegui registrar. Nada foi alterado."
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Descrição com medidas | — | — | — | — | observado em uso por telemetria (ADR-0053); roteiro com modelo real em dev: ROT-IA-05 |
| C02 Nada registrado sem o toque | — | and, ios, web, agente | — | — | o que o sistema garante, em conversa roteirizada (ADR-0085); o comportamento do modelo, observado em uso (ADR-0053) |
| C03 Registrar | agente, ali | and, ios, web, agente | and, ios, web | and, ios, web | o que o sistema garante, em conversa roteirizada (ADR-0085); o comportamento do modelo, observado em uso (ADR-0053); roteiro com modelo real em dev: ROT-IA-05 |
| C04 Valores vêm do catálogo | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C05 Quantidade não dita | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C06 Alimento não encontrado | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C07 Ambiguidade | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C08 Comi o planejado | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C09 Para o dependente | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C10 Aviso de restrição | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C11 Dia futuro | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C12 Dependente com conta | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C13 Tudo ou nada | agente | agente | — | — | o que o sistema garante, em conversa roteirizada (ADR-0085); o comportamento do modelo, observado em uso (ADR-0053) |

