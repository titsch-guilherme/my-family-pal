---
status: ativo
data: 2027-01-02
resumo: "DEC-2941, a revisar: arquivo gerado que só ganha linhas não cobra, no gate, o app em que o PR não escreve à mão"
pedido: 98-prompt/2027-01-02-portao-e-arquivo-gerado.md
---

# 2027-01-02: o portão e o arquivo gerado

- A `DEC-2661` (Guilherme, 2026-12-31) tira da conta o arquivo gerado, mas só para o que falta revalidar. O `gate` ainda cobrava suítes, jornadas e capturas do app cujo único arquivo mudado era gerado.
- A primeira versão do PR 1292 dizia que a `DEC-2661` já cobria isso. A revisão mostrou que não com clareza, e que não há CI do iPhone para acusar uma quebra. O coordenador decidiu, na ausência do Guilherme, a regra mais estreita: `DEC-2941`, a revisar.
- Caso que mostrou: a rodada r48 da Saúde (Android e web) acrescenta um texto ao catálogo, e a linha nova em `Strings.swift` cobrava as cinco suítes, as jornadas e as capturas do iPhone.
- Mudança: README e arquivo gerado em que o PR só acrescenta linhas saem da conta. Linha mudada ou apagada, ou arquivo apagado, continua cobrando o app. Está em `dizem_a_plataforma`, em `auditoria_dev.py`, usada pelo `gate` e pelo `jornadas_do_pr.py`.
- Continua igual: uma linha escrita à mão no iPhone cobra o iPhone inteiro; o PR só de documentos ou de contrato, e o que muda um pacote de vários componentes, são cobrados por inteiro.
