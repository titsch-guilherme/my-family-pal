---
id: QUAL-VALIDACOES-RNF
status: proposto
deriva_de: [06-qualidade/validacoes/README.md, 02-requisitos-nao-funcionais]
afeta: [06-qualidade/rastreabilidade]
atualizado: 2026-12-08
---

# Validações de RNF

Um registro por RNF verificado (`<RNF-ID>.md`), com o mesmo formato dos registros de RF ([`../README.md`](../README.md)). O critério é a **meta** da ficha do RNF, e as execuções trazem o valor medido (ex.: `p95 = 212 ms`) e o link do run ou do relatório.

```sh
python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RNF-DESEMP-001
```

Pasta única, sem subpastas por atributo, porque o ID já diz o atributo (`RNF-DESEMP-*`, `RNF-ANDROID-*`). A forma de verificação de cada RNF e a ferramenta do pipeline estão na [tabela 2 da rastreabilidade](../../rastreabilidade/README.md#2-rnf-de-sistema--forma-de-verificação--ferramentapipeline). Quando um RNF ganhar registro, a coluna de status daquela tabela aponta para ele.

Primeiro registro: [`RNF-PRIV-006`](RNF-PRIV-006.md), exclusão de conta, de família e de quem sai.
