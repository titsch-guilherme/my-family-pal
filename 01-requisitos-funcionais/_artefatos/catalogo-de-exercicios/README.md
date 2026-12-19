---
id: ART-EXERCICIOS
status: aprovado
titulo: Catálogo base de exercícios
modulos: [03-saude-e-exercicios, 04-assistente-ia]
requisitos: [RF-SAU-EXERCICIO-001, RF-SAU-EXERCICIO-002, RF-SAU-EXERCICIO-005, RF-SAU-TREINO-003, RF-SAU-TREINO-014, RF-IA-PLANOS-001]
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios, 01-requisitos-funcionais/03-saude-e-exercicios/README.md]
afeta: [servico-saude, app-android, app-ios, web-app, web-admin-app, api-agente]
atualizado: 2026-12-19
aprovado_em: 2026-12-14   # revisão holística (03-saude-e-exercicios)
---

# Catálogo base de exercícios

Artefato **anexo aos requisitos** do módulo [`03-saude-e-exercicios`](../../03-saude-e-exercicios/README.md). Ele define, no nível dos requisitos, os exercícios **base** que toda família encontra na biblioteca (`RN-SAU-EXERCICIO-001`). Foi decidido em 2026-12-09, na revisão r01 do módulo (`SAU-P-17`): o catálogo pré-definido faz parte dos requisitos e fica num arquivo `.json`. **Rascunho.**

| Arquivo | O que é |
|---|---|
| [`catalogo-de-exercicios.json`](catalogo-de-exercicios.json) | Os dados: listas fechadas (grupos musculares, equipamentos, tipos de registro) e os exercícios |
| [`catalogo-de-exercicios.schema.json`](catalogo-de-exercicios.schema.json) | JSON Schema (draft 2020-12) que valida o arquivo de dados |

## O que o catálogo tem

Mudança de 2026-12-12 (rodada r09 do módulo 03, aguarda reaprovação): "Pullover com halter" passa a ser com **halteres em par** (`dumbbell_pair`, carga por halter), como dizem o RF-SAU-EXECUCAO-002 C01 e o RF-SAU-EXECUCAO-007 C04 e como os protótipos mostram; os passos acompanham. Entra "Encolhimento com halteres" (`dumbbell-shrug`), usado no RF-SAU-EXECUCAO-005 C03 e no protótipo ExecucaoTreino.

- **45 exercícios** na versão `2026-12-12`. Eles cobrem os grupos musculares da lista fechada, os equipamentos e os quatro tipos de registro (carga e repetições, só repetições, duração, distância e duração). Inclui os exercícios usados nos protótipos (ex.: "Pullover com halter", "Agachamento livre", "Tríceps corda") e natação, para objetivos de desempenho como "Nadar 1.500 m em 30 min".
- Cada exercício tem: `id` estável em inglês; `status` (`active` ou `inactive`, `RN-SAU-EXERCICIO-001`); `name`, `synonyms` e `steps` em **pt-BR e en-US**; `primaryMuscles` (0 a 3) e `secondaryMuscles` (0 a 5); `equipment`; `logType`; `illustration`.
- Os rótulos das listas fechadas também vêm traduzidos, e os ids seguem `RN-SAU-EXERCICIO-002`.
- `illustration` é `null` até a ilustração própria ser desenhada em `05-design` (sem fotos ou vídeos de terceiros, `SAU-P-17`).

## Catálogo gerado de um repositório aberto (2026-12-14)

Aprovado na r18 do 03 (`BL-SAU-CARGA-01`, [ADR-0074](../../../03-arquitetura/01-sistema/02-decisoes-adr/0074-cargas-de-dados-como-artefato-aplicado-no-deploy.md) item 7). Este arquivo é **gerado** por [`codigo/ferramentas-de-carga/exercicios/gerar.ts`](../../../codigo/ferramentas-de-carga/exercicios/gerar.ts) a partir do [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense, domínio público), fixado num commit (`manifesto.json` ao lado do gerador):

- os 45 exercícios curados ficam com os ids, nomes e passos; o item da fonte que é o mesmo exercício está ligado a eles (`LINKS` no gerador) e não entra de novo;
- os outros 842 entram com músculos, equipamento e tipo de registro mapeados para as listas fechadas daqui; 12 que não encaixam entram como `inactive` (lista no `relatorio.md` do gerador);
- nomes e passos em pt-BR partem de tradução automática no Mac (Translation da Apple, sem serviço externo), marcada `translation: machine`; o item revisado fica `translation: reviewed` (seção abaixo, PQ-355); `source` aponta o item da fonte;
- as imagens do repositório **não** entram (`SAU-P-17`); `illustration` continua `null`;
- o arquivo fica no git e os apps embutem a cópia (Android em `resources/health`, iOS em `Resources/exercise-catalog.json` do pacote Workouts, web pelo `generate-exercise-catalog.mjs`).

## Revisão do texto em pt-BR e da classificação (2026-12-15)

Versão `2026-12-15`, a pedido do responsável ("pente fino nas traduções"). A revisão foi feita pelo Claude, não por um profissional de educação física; a aprovação do responsável é o PR. Os 45 curados, os ids, a ordem e o texto em en-US não mudaram.

- **842 de 842 gerados** têm nome, sinônimos de busca e passos em pt-BR revisados, com os nomes usados nas academias do Brasil. Todos estão `translation: reviewed`, inclusive os 12 `inactive` (os sem passos têm só nome e sinônimos).
- **148 exercícios** tiveram músculos, equipamento ou tipo de registro corrigidos. A lista, com o valor anterior e o motivo, está no [`relatorio.md`](../../../codigo/ferramentas-de-carga/exercicios/relatorio.md) do gerador.
- As correções ficam em arquivos ao lado do gerador (`revisao-nomes.pt-BR.json`, `revisao-passos.pt-BR.json`, `revisao-classificacao.json`) e entram em toda geração. **Não corrija este `.json` à mão:** mude a revisão e rode o gerador ([como fazer](../../../codigo/ferramentas-de-carga/README.md#exercícios)).
- **Limite conhecido:** a lista fechada não tem adutores, trapézio nem pescoço. Adutores seguem em quadríceps, trapézio em ombros ou costas, e os de pescoço continuam `inactive`.
- **Schema:** `translation` aceita `reviewed` e cada passo pode ter até 1.500 caracteres. O limite anterior, 200, já era menor que os passos em inglês da fonte.

## Conciliação com o CSV e "por lado" (2026-12-19)

Versão `2026-12-19`, feedbacks FB-EXR-03 e FB-EXR-04 da primeira rodada. A fonte é só o [`per-side-catalogo.csv`](../../../codigo/ferramentas-de-carga/exercicios/per-side-catalogo.csv) do responsável (decisão de 2026-12-19), guardado ao lado do gerador.

- **1.414 exercícios:** os 887 de antes e **527 novos**, as linhas do CSV com origem "novo do CSV". Nome em pt-BR e en-US e equipamento vêm do CSV; músculos, tipo de registro, sinônimos e passos nos dois idiomas foram escritos pelo Claude e ficam em [`novos-do-csv.json`](../../../codigo/ferramentas-de-carga/exercicios/novos-do-csv.json). Eles têm `source: per-side-catalogo.csv` e não têm `translation`.
- **`perSide`** em todos, da coluna `per_side` do CSV: **484** exercícios unilaterais (245 de antes e 239 novos) mostram o rótulo "por lado" (`RN-SAU-EXERCICIO-002`). O gerador recusa o catálogo se o CSV e o catálogo não tiverem os mesmos ids.
- Decisões da r27 (DEC-646): das cópias com o mesmo nome, a nova fica `inactive` (9 ids, em `inativos_por_duplicata` de `novos-do-csv.json`); `side-bridge` e `side-jackknife` voltam a `active` com passos escritos em [`reativados.json`](../../../codigo/ferramentas-de-carga/exercicios/reativados.json). Ficam 1.395 ativos.
- Mudança feita pelo gerador (`gerar.ts --so-revisao --versao 2026-12-19`); os apps levam a cópia nova.

## Regras do artefato

- **Ids e chaves em inglês**; os textos para as pessoas ficam em mapas por idioma (`{"pt-BR": …, "en-US": …}`). Assim o catálogo se encaixa no catálogo único de textos do app (`_artefatos/catalogo-de-textos`, em outra frente de trabalho).
- O `id` de um exercício **nunca muda nem é reaproveitado**: treinos, sessões e recordes apontam para ele. Para tirar um exercício da busca, use `status: inactive`; ele continua nos treinos e no histórico que já o usam (`RN-SAU-EXERCICIO-001`).
- Mudanças no arquivo passam pela revisão do módulo 03 como qualquer requisito. A `version` é a data da última mudança.
- O serviço `servico-saude` carrega o catálogo base a partir deste arquivo (seed). A curadoria contínua pelo backoffice ainda não tem capacidade (PQ-242); quando tiver, ela parte deste arquivo.
- Validação: `python3 -I -c "import json,jsonschema; jsonschema.validate(json.load(open('catalogo-de-exercicios.json')), json.load(open('catalogo-de-exercicios.schema.json')))"`.

## Rastreabilidade

| Requisito | Como usa o catálogo |
|---|---|
| `RF-SAU-EXERCICIO-001`, `-002` | Busca, filtros e ficha do exercício base |
| `RF-SAU-EXERCICIO-005` | Histórico por exercício (pelo `id`) |
| `RF-SAU-TREINO-003`, `-014` | Exercícios do treino e sugestões de troca (mesmo grupo primário, depois mesmo equipamento) |
| `RF-IA-PLANOS-001` | O assistente só sugere exercícios da biblioteca |
