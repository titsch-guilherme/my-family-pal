---
id: ART-MEDIDAS
status: aprovado
titulo: Catálogo de medidas corporais
modulos: [03-saude-e-exercicios]
requisitos: [RF-SAU-OBJETIVO-002, RF-SAU-PROGRESSO-*]
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos, 10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-09-r02/decisoes.json]
afeta: [servico-saude, app-android, app-ios, web-app, api-agente]
atualizado: 2026-12-10
aprovado_em: 2026-12-10   # revisão holística (03-saude-e-exercicios)
---

# Catálogo de medidas corporais

Artefato **anexo aos requisitos** do módulo [`03-saude-e-exercicios`](../../03-saude-e-exercicios/README.md). Ele define quais medidas corporais o app oferece para registrar progresso e criar objetivos (`RN-SAU-PROGRESSO-001`, `RN-SAU-OBJETIVO-002`). Foi pedido pelo responsável na revisão r02 do módulo (2026-12-10): "refinar a definição de medida: quais medidas são essas, 3 dobras, 7 dobras, circunferências". **Rascunho.**

| Arquivo | O que é |
|---|---|
| [`catalogo-de-medidas.json`](catalogo-de-medidas.json) | Grupos, unidades, as 25 medidas (com "como medir" em pt-BR e en-US) e os protocolos de avaliação |
| [`catalogo-de-medidas.schema.json`](catalogo-de-medidas.schema.json) | JSON Schema (draft 2020-12) que valida o arquivo de dados |

## Medidas oferecidas (versão `2026-12-10`)

| Grupo | Unidade (métrico / imperial) | Medidas |
|---|---|---|
| Peso corporal | kg / lb | Peso |
| Composição corporal | % | Gordura corporal (%): informada (bioimpedância, avaliação profissional) ou estimada pelas dobras (`RN-SAU-PROGRESSO-010`) |
| Circunferências | cm / in | Pescoço, ombros, peitoral, cintura, abdômen, quadril; braço relaxado, braço contraído, antebraço, coxa e panturrilha, cada um **direito e esquerdo** (16 medidas) |
| Dobras cutâneas | mm (sem conversão) | Peitoral, axilar média, tríceps, subescapular, abdominal, supra-ilíaca e coxa (7 medidas), sempre do lado direito, com a média de 3 medições |

**Desempenho** (ex.: "Nadar 1.500 m em 30 min") não está no catálogo: tem nome e unidade livres (`RN-SAU-OBJETIVO-002`).

## Protocolos de avaliação

Um protocolo é um conjunto de medidas registradas juntas, na mesma data (`RF-SAU-PROGRESSO-007`):

| Protocolo | Medidas |
|---|---|
| 3 dobras, Jackson e Pollock, homens | peitoral, abdominal, coxa |
| 3 dobras, Jackson e Pollock, mulheres | tríceps, supra-ilíaca, coxa |
| 7 dobras, Jackson e Pollock | peitoral, axilar média, tríceps, subescapular, abdominal, supra-ilíaca, coxa |
| Circunferências completas | as 16 circunferências |

## Regras do artefato

- **Ids e chaves em inglês**; textos em mapas por idioma (`{"pt-BR": …, "en-US": …}`), como no catálogo de textos.
- O `id` de uma medida **nunca muda nem é reaproveitado**: objetivos e registros apontam para ele. Para tirar uma medida das opções, use `status: inactive`; o histórico continua.
- Valores guardados em SI (kg, cm, mm, %); a conversão para lb e in é só na apresentação (PQ-147). Dobras ficam em mm em qualquer configuração.
- Mudanças no arquivo passam pela revisão do módulo 03 como qualquer requisito. A `version` é a data da última mudança.
- Validação: `python3 -I -c "import json,jsonschema; jsonschema.validate(json.load(open('catalogo-de-medidas.json')), json.load(open('catalogo-de-medidas.schema.json')))"`.
