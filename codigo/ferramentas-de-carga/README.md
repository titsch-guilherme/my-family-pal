# Ferramentas de carga

Geradores dos artefatos de carga dos catálogos base (ADR-0074). Cada pasta é um catálogo: o gerador lê versões fixas das fontes e escreve, de forma determinística, os dados em JSON Lines, o `manifesto.json` (versão, fontes, licenças, SHA-256) e o `relatorio.md` (o que ficou de fora e por quê). O deploy do serviço dono aplica o artefato; o gerador roda só na máquina de quem prepara a carga.

| Catálogo | Pasta | Serviço | Aplicação |
|---|---|---|---|
| Exercícios (ART-EXERCICIOS) | [`exercicios/`](exercicios/) | `servico-saude` e os três apps | Arquivo no git, embutido nos apps e lido pelo serviço (`DEC-550`) |
| Alimentos (`CATALOG#base`) | [`alimentos/`](alimentos/) | `servico-alimentacao` | Lambda `base-catalog-load`, chamada por um CDK Trigger no deploy (`DEC-540`) |
| Produtos de marca (Open Food Facts) | [`alimentos-de-marca/`](alimentos-de-marca/) | `servico-alimentacao` | Lambda `branded-catalog-load`, que lê os arquivos do bucket de cargas da `mfp-shared` (`DEC-1711`); só em `dev` por enquanto |
| Receitas (`CATALOG#recipes-base`) | [`receitas/`](receitas/) | `servico-alimentacao` | A mesma Lambda `base-catalog-load`, depois dos alimentos (`DEC-1672`) |

## Alimentos

1. Baixe os zips fixados em `alimentos/gerar.ts` (`SOURCES`) de https://fdc.nal.usda.gov/download-datasets numa pasta só para eles e descompacte.
2. Rode, com uma versão nova (`AAAA-MM-DD.N`):

```bash
node codigo/ferramentas-de-carga/alimentos/gerar.ts --fontes <pasta dos zips> --versao 2026-12-14.1
```

3. Confira o `relatorio.md` e rode os testes do `servico-alimentacao` (`rf-ali-alimento-017`, `busca-relevancia`). O mesmo artefato vai para `dev` no merge e para `prod` no deploy aprovado.

O nome em pt-BR de cada item vem de tradução automática do nome inteiro (ADR-0075, `DEC-346`, `DEC-1561`): o gerador usa o mesmo `exercicios/traduzir.swift` dos exercícios (Translation da Apple, no aparelho; macOS 26 ou mais novo com o pacote pt-BR), traduz só o que ainda não está em `alimentos/traducoes.pt-BR.json` e marca o item `translation: machine` até a revisão por amostra. A tradução automática trocava centenas de alimentos (vitela virava vinho); em 2026-12-24 o cache inteiro foi refeito por um glossário revisto termo a termo, separado pelas vírgulas do nome, com concordância de gênero e número, e as marcas ficaram em inglês. Os testes `busca-relevancia` guardam as buscas de referência. Um item novo ainda passa pela tradução automática: confira o nome antes de publicar. Para corrigir uma tradução, mude o cache e refaça o artefato sem baixar o USDA de novo:

```bash
node codigo/ferramentas-de-carga/alimentos/gerar.ts --do-artefato --versao AAAA-MM-DD.N
```

`--do-artefato` lê os itens do `artefato/alimentos-base.jsonl.gz` atual e os descartes do `relatorio.md` anterior.

## Produtos de marca

A fonte é o export JSONL do Open Food Facts (ODbL, 14 GB), trocado todo dia no mesmo endereço. Por isso a carga tem dois passos: `extrair.ts` guarda só os produtos vendidos nos EUA e os campos usados, com o SHA-256 da fonte e do extrato; `gerar.ts` parte do extrato e é determinístico. Os arquivos passam do limite do git e ficam no bucket `mfp-shared-load-artifacts-<conta>`; aqui ficam só o `manifesto.json` e o `relatorio.md`.

Para publicar uma versão:

1. Rode o workflow `publicar-carga` com uma versão nova (`AAAA-MM-DD.N`). O responsável aprova no Environment `platform`. O workflow grava o extrato e os dois arquivos da carga, e nunca escreve por cima de uma versão que já existe.
2. Baixe o artefato `manifesto-alimentos-de-marca-<versão>` da execução (ou copie os dois arquivos do log do passo "Generate the load"), confira o relatório e ponha os dois arquivos em `alimentos-de-marca/artefato/` por PR.
3. O merge aplica a carga em `dev`. O deploy não espera a carga terminar: o resultado está no log da função `BrandedCatalogLoad`.

Para medir ou testar uma mudança do gerador na sua máquina, sem publicar:

```bash
node codigo/ferramentas-de-carga/alimentos-de-marca/extrair.ts --fonte <openfoodfacts-products.jsonl.gz> --saida <pasta>
node --max-old-space-size=8192 codigo/ferramentas-de-carga/alimentos-de-marca/gerar.ts --extrato <pasta> --saida <pasta> --versao AAAA-MM-DD.N
```

O `gerar.ts` escreve o manifesto em `artefato/`: não faça commit dele se os arquivos não estiverem no bucket, porque a função de carga recusa o que não bate com o hash.

A ODbL pede que a cópia adaptada seja oferecida a quem usa o app (`RN-IDF-SOBRE-009`, `DEC-1714`). O próprio arquivo de itens é essa cópia: a primeira linha traz a fonte, a licença e o link dela, e o `copiaAberta` do manifesto aponta para ele. O servico-alimentacao o entrega em `/api/nutrition/v1/open-data/open-food-facts`, sem login, e é para esse endereço, em `prod`, que os três apps apontam. Sem `copiaAberta` na versão, a carga não é aplicada e o deploy de `prod` falha.

## Receitas

A planilha do responsável fica fora do repositório (`DEC-521`): só o nome genérico do prato, o rendimento e os ingredientes com quantidade entram no artefato.

```bash
node codigo/ferramentas-de-carga/receitas/gerar.ts --planilha <arquivo .xlsx> --versao AAAA-MM-DD.N
```

O gerador liga cada ingrediente a um alimento do artefato de alimentos que está no repositório. O que não casa vai para a lista para revisão do `artefato/relatorio.md`, e a receita não entra. Para corrigir, mude um destes arquivos e gere uma versão nova; o artefato não se edita à mão:

| Arquivo em `receitas/` | O que diz |
|---|---|
| `pareamentos.json` | Que alimento é cada ingrediente e quanto pesa uma medida (dente, maço, unidade) que o USDA não tem |
| `pratos.json` | O nome genérico de cada prato em pt-BR e en-US, os nomes que ele tem na planilha e o rendimento, quando a planilha não o dá em porções |

Confira o relatório e rode os testes `rf-ali-receita-011` do `servico-alimentacao`.

## Exercícios

```bash
# catálogo inteiro, a partir da fonte
node codigo/ferramentas-de-carga/exercicios/gerar.ts --fonte <exercises.json do commit fixado> --versao AAAA-MM-DD
# só a revisão, sobre o catálogo já gerado (não precisa da fonte)
node codigo/ferramentas-de-carga/exercicios/gerar.ts --so-revisao --versao AAAA-MM-DD
```

Para corrigir um texto ou uma classificação, mude o arquivo da revisão e rode com `--so-revisao`; o catálogo não se edita à mão:

| Arquivo em `exercicios/` | Chave | O que corrige |
|---|---|---|
| `revisao-nomes.pt-BR.json` | id do exercício | Nome e sinônimos de busca |
| `revisao-passos.pt-BR.json` | texto do passo em inglês (`passos`) ou id (`excecoes`, quando um passo repetido na fonte está errado num exercício) | Passos |
| `revisao-classificacao.json` | id do exercício | Músculos, equipamento e tipo de registro, com o valor anterior (`de`), o novo (`para`) e o motivo |
| `modo-de-tempo.json` | listas `countdown` e `stopwatch` de ids | Como o app conta o tempo (`timerMode`). Todo exercício por tempo está em uma das listas, e só nelas |

O exercício sai `translation: reviewed` quando o nome e todos os passos estão na revisão. O gerador para com erro se a revisão citar um id ou passo que não existe, ou se o valor `de` não for mais o do mapeamento. Para desfazer uma correção de classificação, troque o `para` (ou gere de novo com `--fonte`).

O gerador traduz só o que ainda não está em `traducoes.pt-BR.json` (precisa de macOS 26 ou mais novo com o pacote de idioma pt-BR instalado). Depois, copie o catálogo para o Android (`feature/workouts/src/main/resources/health/exercise-catalog.json`) e o iOS (`Packages/Features/Workouts/Sources/MFPFeatureWorkouts/Resources/exercise-catalog.json`) e rode `node scripts/generate-exercise-catalog.mjs` no módulo `workouts` do web-app.
