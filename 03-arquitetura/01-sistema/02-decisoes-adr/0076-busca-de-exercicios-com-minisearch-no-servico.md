---
id: ADR-0076
status: proposto
deriva_de: [98-prompt/2026-12-15-001-melhorar-busca-de-alimentos.md, ADR-0075, ADR-0074, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios (RF-SAU-EXERCICIO-001, RN-SAU-EXERCICIO-004), RF-SAU-TREINO-014]
afeta: [servico-saude (query-side), codigo/contratos/health (QRY-SearchExercises), web-app, app-android, app-ios, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios]
atualizado: 2026-12-15
---

# ADR-0076 — Busca de exercícios com MiniSearch, no serviço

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

## Decisão (proposta)

1. **A busca é do serviço, com MiniSearch**, as mesmas regras do ADR-0075 (palavra no começo do nome com mais peso, palavra inteira antes de prefixo e de erro de digitação, erro só em palavras com 5+ letras, plural simples, sem acento) e mais: **sinônimos** com peso próprio, **os 45 exercícios originais** (curados, com sinônimos) um pouco acima, e **os já usados pelo membro** com reforço (substitui a ordem em camadas do `RN-SAU-EXERCICIO-004`; a correspondência exata continua em 1º). O índice da base é montado uma vez por Lambda e idioma; os personalizados da família entram num índice pequeno por chamada. O `similarTo` (trocar exercício) mantém a ordem atual por músculo e equipamento.
2. **Filtros no serviço, combináveis e por grupo:** `QRY-SearchExercises` v1 ganha, de forma aditiva, `muscles` (lista) e `equipments` (lista), para o chip "Costas" mandar `back,lower_back`. `muscle` e `equipment` continuam aceitos. O assistente (`search_exercises`) ganha os mesmos filtros.
3. **Os três apps param de filtrar no cliente** na tela da biblioteca e na de adicionar/trocar: mandam texto e filtros ao serviço e paginam com `nextToken` (rolagem infinita). Android e iOS deixam de baixar o catálogo inteiro para a busca; o cache por id para mostrar detalhes continua.
4. **Requisito:** `RN-SAU-EXERCICIO-004` passa a dizer ordem por relevância, tolerância a erro e filtros por grupo, com aprovação na revisão do módulo 03.
5. **Ordem de entrega:** serviço e contrato primeiro, depois web (`DEC-055`), depois Android e iOS, cada um com seus testes.

## Alternativas consideradas

- **MiniSearch dentro de cada app** (busca local): funciona sem rede, mas são três implementações (Kotlin e Swift não usam a biblioteca JS), e a busca do app e a do assistente divergem. Descartada.
- **Só corrigir o bug** (paginar e mandar filtros) sem mudar a busca: resolve a lista incompleta, mas não a ordem nem o erro de digitação que o responsável pediu.

## Testes

- Serviço: buscas de referência contra o catálogo real (supino, remada, agachamento, "supno inclinado", "agachameto", deadlift, curl), filtros por lista de músculos e equipamentos, paginação com `nextToken` sem repetir item, usados pelo membro acima.
- Contrato: schema de `muscles`/`equipments` e compatibilidade de `muscle`/`equipment`.
- Apps: teste de que a tela manda os filtros e pede a próxima página (web Vitest, Android JUnit, iOS swift test); Maestro/Playwright E2E da biblioteca com mais de 100 itens.

## Consequências

- **Positivas:** busca igual nos três apps e no assistente; lista e filtros completos; erro de digitação tolerado; nenhum custo novo.
- **Negativas:** a busca da biblioteca passa a depender de rede (hoje o Android e o iOS buscam no catálogo baixado); mais trabalho nos apps do que só corrigir o bug; pesos heurísticos a ajustar.

## Pergunta ao responsável

1. Aprova a busca no serviço com MiniSearch, os filtros por lista e os três apps sem filtro no cliente, na ordem serviço → web → Android/iOS? (recomendação: sim)

## Status

Proposto em 2026-12-15. Nada implementado até a aprovação.
