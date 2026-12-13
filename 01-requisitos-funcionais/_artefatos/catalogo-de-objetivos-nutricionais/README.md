---
id: ART-OBJETIVOS-NUTRICIONAIS
status: aprovado
titulo: Catálogo de objetivos nutricionais
modulos: [02-alimentacao]
requisitos: [RF-ALI-MACRO-009, RF-ALI-MACRO-010, RF-ALI-MACRO-011, RF-ALI-MACRO-012, RF-ALI-DIARIO-013]
deriva_de: [01-requisitos-funcionais/02-alimentacao, 98-prompt/2026-12-12-001-alimentacao-lifesum.md]
afeta: [servico-alimentacao, app-android, app-ios, web-app, api-agente, web-admin-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-12   # revisão holística (02-alimentacao)
---

# Catálogo de objetivos nutricionais

Artefato **anexo aos requisitos** do módulo [`02-alimentacao`](../../02-alimentacao/README.md). Guarda os parâmetros da meta sugerida e das distribuições padrão (`RN-ALI-MACRO-011` a `-016`, `RN-ALI-DIARIO-004`): objetivos (perder, manter, ganhar peso) com ritmos aceitos, ritmo recomendado e distribuição padrão de macros; níveis de atividade com o fator; a fórmula de Mifflin-St Jeor; 7.700 kcal por kg; arredondamento; pisos diários por sexo; limites da meta de calorias; a diferença de peso que torna a meta antiga; e a participação de cada refeição na meta, com e sem lanche da noite. Os nomes e as janelas das refeições não ficam aqui: a casa é `RN-INI-RESUMO-003`. Referência de funcionalidade: "My goal" e "Adjust macronutrients" do Lifesum. **Rascunho, (decidido em 2026-12-12, ALI-P-24) e (decidido em 2026-12-12, ALI-P-29).**

| Arquivo | O que é |
|---|---|
| [`catalogo-de-objetivos-nutricionais.json`](catalogo-de-objetivos-nutricionais.json) | Dados (versão `2026-12-12`) |
| [`catalogo-de-objetivos-nutricionais.schema.json`](catalogo-de-objetivos-nutricionais.schema.json) | JSON Schema (draft 2020-12) que valida o arquivo de dados |

## Conteúdo (versão `2026-12-12`)

| Seção | Conteúdo |
|---|---|
| `goals` | Perder (0,5% a 1% do peso por semana, 0,5% recomendado, 45/25/30), manter (50/20/30), ganhar (0,5% a 1% do peso por semana, 0,5% recomendado, 45/25/30). `paceUnit`: % do peso atual por semana (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15) |
| `activityLevels` | Sedentário 1,2 · leve 1,375 · moderado 1,55 · ativo 1,725 · muito ativo 1,9 |
| `basalSource` | Gasto em repouso informado pela pessoa ou calculado pela fórmula (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15) |
| `formula` | 10 × peso + 6,25 × altura − 5 × idade + 5 (homem) ou − 161 (mulher); 7.700 kcal/kg; arredondar a 10 kcal |
| `minimumDailyKcal` | 1.500 (homem), 1.200 (mulher) |
| `calorieGoalLimits` | 800 a 6.000 kcal |
| `staleWeightDeltaKg` | 2 kg |
| `mealDistribution` | Tolerância de 5 pontos; sem lanche da noite 25/35/10/30/0; com lanche da noite 25/30/10/25/10 |

## Regras do artefato

- **Ids e chaves em inglês**; textos em mapas por idioma (`{"pt-BR": …, "en-US": …}`), como no catálogo de textos.
- O `id` de um item **nunca muda nem é reaproveitado**: registros guardam o id. Para tirar um item das opções, use `status: inactive` quando o item tiver status.
- Mudanças passam pela revisão do módulo 02 como qualquer requisito. A `version` é a data da última mudança.
- Validação: `python3 -I -c "import json,jsonschema; jsonschema.validate(json.load(open('catalogo-de-objetivos-nutricionais.json')), json.load(open('catalogo-de-objetivos-nutricionais.schema.json')))"`.
