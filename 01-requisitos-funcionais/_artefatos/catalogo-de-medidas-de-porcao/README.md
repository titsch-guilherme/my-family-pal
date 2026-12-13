---
id: ART-MEDIDAS-PORCAO
status: aprovado
titulo: Catálogo de medidas de porção
modulos: [02-alimentacao]
requisitos: [RF-ALI-ALIMENTO-010, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-016, RF-ALI-RECEITA-008, RF-ALI-DIARIO-003]
deriva_de: [01-requisitos-funcionais/02-alimentacao, 98-prompt/2026-12-12-001-alimentacao-lifesum.md]
afeta: [servico-alimentacao, app-android, app-ios, web-app, api-agente, web-admin-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-12   # revisão holística (02-alimentacao)
---

# Catálogo de medidas de porção

Artefato **anexo aos requisitos** do módulo [`02-alimentacao`](../../02-alimentacao/README.md). Define as medidas de massa e volume que valem para qualquer alimento (gramas, mL, onça, libra, colher de chá 5 mL, colher de sopa 15 mL, onça fluida, xícara americana de 240 mL) e os tipos de medida própria de um alimento (porção padrão, unidade, fatia, pedaço, pequeno, médio, grande, personalizada), que cada alimento define com a sua equivalência em g ou mL (`RN-ALI-ALIMENTO-013`). Volume em alimento sólido só com a densidade do alimento (`volumeOnSolidsRequiresDensity`). **Rascunho, (decidido em 2026-12-12, ALI-P-28).**

| Arquivo | O que é |
|---|---|
| [`catalogo-de-medidas-de-porcao.json`](catalogo-de-medidas-de-porcao.json) | Dados (versão `2026-12-12`) |
| [`catalogo-de-medidas-de-porcao.schema.json`](catalogo-de-medidas-de-porcao.schema.json) | JSON Schema (draft 2020-12) que valida o arquivo de dados |

## Conteúdo (versão `2026-12-12`)

| Seção | Conteúdo |
|---|---|
| `measures` | 8 medidas universais com `baseAmount` em g (massa) ou mL (volume) |
| `foodSpecificKinds` | 8 tipos de medida própria do alimento (o valor fica no alimento) |
| `rules` | Volume em sólido exige densidade; nome de medida personalizada até 40 caracteres |

## Regras do artefato

- **Ids e chaves em inglês**; textos em mapas por idioma (`{"pt-BR": …, "en-US": …}`), como no catálogo de textos.
- O `id` de um item **nunca muda nem é reaproveitado**: registros guardam o id. Para tirar um item das opções, use `status: inactive` quando o item tiver status.
- Mudanças passam pela revisão do módulo 02 como qualquer requisito. A `version` é a data da última mudança.
- Validação: `python3 -I -c "import json,jsonschema; jsonschema.validate(json.load(open('catalogo-de-medidas-de-porcao.json')), json.load(open('catalogo-de-medidas-de-porcao.schema.json')))"`.
