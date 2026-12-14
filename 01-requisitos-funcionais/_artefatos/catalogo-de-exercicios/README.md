---
id: ART-EXERCICIOS
status: aprovado
titulo: Catálogo base de exercícios
modulos: [03-saude-e-exercicios, 04-assistente-ia]
requisitos: [RF-SAU-EXERCICIO-001, RF-SAU-EXERCICIO-002, RF-SAU-EXERCICIO-005, RF-SAU-TREINO-003, RF-SAU-TREINO-014, RF-IA-PLANOS-001]
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios, 01-requisitos-funcionais/03-saude-e-exercicios/README.md]
afeta: [servico-saude, app-android, app-ios, web-app, web-admin-app, api-agente]
atualizado: 2026-12-14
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

## Mudança proposta: catálogo gerado de um repositório aberto (2026-12-14)

Proposta do primeiro round de melhorias (`BL-SAU-CARGA-01`, [ADR-0074](../../../03-arquitetura/01-sistema/02-decisoes-adr/0074-cargas-de-dados-como-artefato-aplicado-no-deploy.md), em revisão). Este arquivo passa a ser **gerado** a partir do [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense, domínio público; cerca de 870 exercícios), fixado num commit, por um gerador em `codigo/ferramentas-de-carga/exercicios/`:

- os 45 exercícios atuais ficam com os ids, nomes e passos curados; o que existe no free-exercise-db é ligado a eles;
- músculos, equipamento e tipo de registro são mapeados para as listas fechadas daqui; o que não encaixa entra como `inactive` e vai para o relatório do gerador;
- nomes, sinônimos e passos em pt-BR vêm de tradução automática, marcada em cada item até a revisão (PQ-355);
- as imagens do repositório **não** entram (`SAU-P-17`); `illustration` continua `null`;
- o arquivo continua no git (pequeno) e os apps seguem embutindo a cópia gerada.

Até a aprovação, vale a versão `2026-12-12` com 45 exercícios.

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
