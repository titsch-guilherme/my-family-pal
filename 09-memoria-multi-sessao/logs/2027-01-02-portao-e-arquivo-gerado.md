---
status: ativo
data: 2027-01-02
resumo: "O gate passa a seguir a DEC-2661: README e arquivo gerado de um app que o PR não escreve à mão não cobram esse app"
pedido: 98-prompt/2027-01-02-portao-e-arquivo-gerado.md
---

# 2027-01-02: o portão e o arquivo gerado

- A `DEC-2661` (Guilherme, 2026-12-31) diz que conta só o código escrito à mão. O `validacao.py` já seguia isso; o `gate` ainda punha na conta o app cujo único arquivo mudado era gerado.
- Caso que mostrou: a rodada r48 da Saúde (Android e web) acrescenta um texto ao catálogo, e a linha nova em `Strings.swift` cobrava as cinco suítes, as jornadas e as capturas do iPhone.
- Mudança: `dizem_a_plataforma`, em `auditoria_dev.py`, usada pelo `gate` e pelo `jornadas_do_pr.py`.
- Continua igual: uma linha escrita à mão no iPhone cobra o iPhone inteiro; o PR só de documentos ou de contrato, e o que muda um pacote de vários componentes, são cobrados por inteiro.
