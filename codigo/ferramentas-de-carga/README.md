# Ferramentas de carga

Geradores dos artefatos de carga dos catálogos base (ADR-0074). Cada pasta é um catálogo: o gerador lê versões fixas das fontes e escreve, de forma determinística, os dados em JSON Lines, o `manifesto.json` (versão, fontes, licenças, SHA-256) e o `relatorio.md` (o que ficou de fora e por quê). O deploy do serviço dono aplica o artefato; o gerador roda só na máquina de quem prepara a carga.

| Catálogo | Pasta | Serviço | Aplicação |
|---|---|---|---|
| Exercícios (ART-EXERCICIOS) | [`exercicios/`](exercicios/) | `servico-saude` e os três apps | Arquivo no git, embutido nos apps e lido pelo serviço (`DEC-550`) |
| Alimentos (`CATALOG#base`) | [`alimentos/`](alimentos/) | `servico-alimentacao` | Lambda `base-catalog-load`, chamada por um CDK Trigger no deploy (`DEC-540`) |

## Alimentos

1. Baixe os zips fixados em `alimentos/gerar.ts` (`SOURCES`) de https://fdc.nal.usda.gov/download-datasets numa pasta só para eles e descompacte.
2. Rode, com uma versão nova (`AAAA-MM-DD.N`):

```bash
node codigo/ferramentas-de-carga/alimentos/gerar.ts --fontes <pasta dos zips> --versao 2026-12-14.1
```

3. Confira o `relatorio.md` e rode os testes do `servico-alimentacao` (`rf-ali-alimento-017`). O mesmo artefato vai para `dev` no merge e para `prod` no deploy aprovado.

## Exercícios

```bash
node codigo/ferramentas-de-carga/exercicios/gerar.ts --fonte <exercises.json do commit fixado> --versao AAAA-MM-DD
```

O gerador traduz só o que ainda não está em `traducoes.pt-BR.json` (precisa de macOS 26 ou mais novo com o pacote de idioma pt-BR instalado). Depois, copie o catálogo para o Android (`feature/workouts/src/main/resources/health/exercise-catalog.json`) e o iOS (`Packages/Features/Workouts/Sources/MFPFeatureWorkouts/Resources/exercise-catalog.json`) e rode `node scripts/generate-exercise-catalog.mjs` no módulo `workouts` do web-app.
