---
id: ADR-0076
status: aprovado
deriva_de: [98-prompt/2026-12-15-001-melhorar-busca-de-alimentos.md, ADR-0075, ADR-0074, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios (RF-SAU-EXERCICIO-001, RN-SAU-EXERCICIO-004), RF-SAU-TREINO-014]
afeta: [servico-saude (query-side), codigo/contratos/health (QRY-SearchExercises), web-app, app-android, app-ios, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios]
atualizado: 2026-12-15
aprovado_em: 2026-12-15   # responsável na thread: "prefiro baixar o catálogo no cliente, o catálogo não é tão grande" (11:28 UTC)
---

# ADR-0076 — Busca de exercícios com relevância, no app (catálogo baixado)

Leva para a biblioteca de exercícios a busca do [ADR-0075](0075-relevancia-na-busca-do-catalogo-base-de-alimentos.md) (MiniSearch com relevância), pedida pelo responsável em 2026-12-15 ("Aplicar o minisearch na tela de exercícios também"), e corrige junto o bug da biblioteca (limite de 100 itens e filtros feitos no app).

## Contexto

- **Serviço** (`servico-saude`, `QRY-SearchExercises`): já recebe `text`, `muscle`, `equipment`, `similarTo`, `limit` e `nextToken`. Procura por **substring** no nome e nos sinônimos do idioma (`views.ts`, `search`) e ordena: correspondência exata, depois os usados pelo membro, depois alfabética (`RN-SAU-EXERCICIO-004`). Sem relevância nem tolerância a erro.
- **Catálogo:** 887 exercícios ativos (45 originais, com sinônimos curados, + 842 do free-exercise-db, PR 234), com nome e sinônimos em pt-BR e en-US, mais os personalizados de cada família.
- **Apps (o bug):**
  - **web:** a tela pede `SearchExercises` com `limit: 100` e **sem `nextToken`**, e aplica no navegador os filtros de grupo muscular e equipamento sobre esses 100. Com 887 itens, a lista e os filtros mostram só uma parte.
  - **Android e iOS:** baixam o catálogo inteiro, página a página, e buscam e filtram no aparelho. Funciona, mas a busca do app e a do serviço (e do assistente) dão resultados diferentes.
  - Os filtros da tela agrupam músculos (o chip "Costas" cobre `back` e `lower_back`), e o contrato aceita um músculo só.

### Hoje × MiniSearch (catálogo real, pt-BR, 5 primeiros)

| Busca | Hoje (substring, alfabética) | MiniSearch |
|---|---|---|
| supino (28) | Arremesso de Overhead de Duas Mãos Supino · Arremesso de Peito Supino · Cadeira de Supino… | **Supino reto com barra** · Supino inclinado com halteres · Supino com halteres… |
| remada (36) | Agachamento frontal E Remada · Flexões/Remadas de Rocky · … | **Remada curvada com barra** · Remada baixa no cabo · Remada unilateral com halter |
| supno inclinado | nada | Supino inclinado com halteres · Supino inclinado na Smith · … |
| agachameto | nada | Agachamento livre · Agachamento goblet · Agachamento |
| barra (77) | Ab Rollout com barra · Abdominal Rollout com barra · … | **Barra fixa** · Rosca direta · Agachamento livre · … |
| bench pres (en-US) | Barbell bench press · Barbell Guillotine… | Bench Press - Powerlifting · … · Barbell bench press |
| squat (en-US) | Barbell back squat · Barbell Full Squat · … | Squat Jerk · Squat with Bands · … (pior: falta reforço dos exercícios comuns) |

Índice dos 887 itens montado em cerca de 2 ms. O caso "squat" mostra o mesmo limite dos alimentos: sem saber qual é o exercício comum, a forma do nome decide.

## Decisão

Escolha do responsável em 2026-12-15: **o app baixa o catálogo e busca nele** ("o catálogo não é tão grande": 887 exercícios, 350 KB comprimidos). A proposta inicial (busca no serviço) ficou como alternativa descartada.

1. **Catálogo inteiro no app.** Os três apps baixam a biblioteca (base + personalizados da família) **com todas as páginas** (`nextToken` até o fim) e guardam em cache, com a atualização do `RF-APP-DADOS`. Isso corrige o bug do web, que pedia só 100 itens e filtrava sobre eles. Android e iOS já fazem assim.
2. **Um algoritmo de relevância, três implementações iguais.** Kotlin e Swift não têm MiniSearch, então a regra vira uma especificação curta, implementada em TypeScript (web), Kotlin e Swift, com as mesmas regras do ADR-0075, por campo:
   - termos sem acento e em minúsculas, plural simples removido;
   - por palavra buscada, a melhor correspondência no exercício: **inteira** (1), **começo de palavra** (0,3), **erro de digitação** de 1 letra em palavras com 5+ letras (0,2); todas as palavras precisam casar;
   - peso do campo: primeira palavra do nome 3, resto do nome 1, sinônimo 2;
   - reforços: nome ou sinônimo **igual** à busca em 1º; **usados pelo membro** ×1,5; os **45 exercícios originais** (curados) ×3 (calibrado nas buscas de referência: com ×1,2, "squat" trazia "Squat Jerk" antes de "Barbell back squat");
   - desempate pelo nome no idioma do app.
   O web pode usar o MiniSearch se os testes de referência passarem igual; senão, usa a mesma especificação.
3. **Testes de referência compartilhados:** um arquivo `codigo/contratos/health/exercise-search.reference.json` (fica no código, não nos artefatos do requisito, para não invalidar a aprovação do catálogo) (busca, idioma e o exercício esperado entre os N primeiros) é lido pelos testes dos três apps e do serviço. Uma plataforma que diverge falha no próprio CI.
4. **Filtros no app**, sobre o catálogo inteiro: grupo muscular (primário ou secundário, com os grupos dos chips) e equipamento, combináveis.
5. **O serviço (`QRY-SearchExercises`) e o assistente** passam a usar a mesma especificação em TypeScript (`@mfp/contracts/health/exercise-search.ts`), para o assistente achar o que o app acha. Os itens da resposta ganham, de forma aditiva e opcional, `secondaryMuscles`, `synonyms` e `curated`, que o app precisa para filtrar e buscar.
6. **Requisito:** `RN-SAU-EXERCICIO-004` passa a dizer ordem por relevância e tolerância a erro, com aprovação na revisão do módulo 03.
7. **Ordem de entrega:** especificação e buscas de referência, serviço, web (`DEC-055`), depois Android e iOS.

## Alternativas consideradas

- **Busca no serviço com MiniSearch** (proposta inicial): uma implementação só, mas a busca depende de rede e cada tecla vira uma chamada. Descartada pelo responsável: o catálogo é pequeno.
- **Só corrigir o bug** (baixar tudo e manter a busca por substring): não melhora a ordem nem o erro de digitação.

## Testes

- Buscas de referência compartilhadas (supino, remada, agachamento, "supno inclinado", "agachameto", squat, deadlift, curl, bench press), rodadas no serviço (Vitest), no web (Vitest), no Android (JUnit) e no iOS (swift test).
- Web: o gateway baixa todas as páginas (teste com mais de 100 itens); filtros combinados sobre o catálogo inteiro.
- E2E (Playwright/Maestro): a biblioteca em dev mostra exercícios além dos 100 primeiros e acha "agachameto".

## Consequências

- **Positivas:** busca instantânea e sem rede depois do download; lista e filtros completos; erro de digitação tolerado; mesma ordem nos três apps e no assistente, garantida pelas buscas de referência; nenhum custo novo.
- **Negativas:** três implementações do mesmo algoritmo para manter; o download inicial (~350 KB) cresce com o catálogo; se a biblioteca passar de alguns milhares de itens, reavaliar a busca no serviço.

## Status

Proposto em 2026-12-15 com a busca no serviço; aprovado no mesmo dia com a busca no app (catálogo baixado), por escolha do responsável.
