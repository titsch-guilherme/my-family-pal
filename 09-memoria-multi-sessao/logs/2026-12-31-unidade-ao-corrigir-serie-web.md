---
status: ativo
data: 2026-12-31
resumo: "Resumo do treino no web: corrigir uma série mostra kg ou lb, conforme a pessoa (DIV-520)"
pedido: 98-prompt/2026-12-31-unidade-ao-corrigir-serie-web.md
---

# 2026-12-31: unidade ao corrigir uma série no resumo, no web

- O campo dizia "Série 1 · kg" também para quem usa libras; a conta já saía certa. Agora junta "Série 1" e a unidade da pessoa, dois textos que já existem, como no Android. O catálogo não muda.
- `summary.setWeight` ficou sem uso nos três apps. Tirar do catálogo pede nova aprovação dele: fica para a próxima mudança do catálogo.
- Jornada web do 02 `20-codigo-de-barras-e-medidas`, que nunca tinha resultado contra dev (pendência do PR 1068): passou em 2026-12-31, às 08:13 UTC, 1 de 1 em 51 s, da nuvem, com a entrega `a582823d30` em dev. Ela cobre casos de RF-ALI-ALIMENTO-001, 002, 008, 010, 011, 013 e 014 e de RF-ALI-DIARIO-003, 004, 012, 015 e 017. Os registros de validação desses RFs não mudam aqui.
- Registro acertado junto: DIV-2111 e DIV-2185 corrigidas nas plataformas que citam; na DIV-2187 faltam só os quatro textos de concluir, arquivar, reativar e excluir objetivo, que esperam rodada do 03.
