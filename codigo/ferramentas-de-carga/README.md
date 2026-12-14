# Ferramentas de carga

Geradores dos artefatos de carga dos catálogos base (ADR-0074). Cada pasta é um catálogo: o gerador lê versões fixas das fontes e escreve, de forma determinística, os dados em JSON Lines, o `manifesto.json` (versão, fontes, licenças, SHA-256) e o `relatorio.md` (o que ficou de fora e por quê). O deploy do serviço dono aplica o artefato; o gerador roda só na máquina de quem prepara a carga.

| Catálogo | Pasta | Serviço | Aplicação |
|---|---|---|---|
| Alimentos (`CATALOG#base`) | [`alimentos/`](alimentos/) | `servico-alimentacao` | Lambda `base-catalog-load`, chamada por um CDK Trigger no deploy (`DEC-540`) |

## Alimentos

1. Baixe os zips fixados em `alimentos/gerar.ts` (`SOURCES`) de https://fdc.nal.usda.gov/download-datasets numa pasta só para eles e descompacte.
2. Rode, com uma versão nova (`AAAA-MM-DD.N`):

```bash
node codigo/ferramentas-de-carga/alimentos/gerar.ts --fontes <pasta dos zips> --versao 2026-12-14.1
```

3. Confira o `relatorio.md` e rode os testes do `servico-alimentacao` (`rf-ali-alimento-017`). O mesmo artefato vai para `dev` no merge e para `prod` no deploy aprovado.
