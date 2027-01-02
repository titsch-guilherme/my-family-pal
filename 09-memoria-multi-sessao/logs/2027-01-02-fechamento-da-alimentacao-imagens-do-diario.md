---
status: ativo
data: 2027-01-02
resumo: "Diário no Android: a captura que faltava em Calorias rápidas e duas exceções de imagem aceitas pelo Guilherme (DEC-2920 e DEC-2921)"
pedido: 98-prompt/2027-01-02-fechamento-da-alimentacao.md
---

# 2027-01-02: fechamento da alimentação, imagens do Diário

- **Captura nova no Android:** `adicionar-alimento-calorias-rapidas-aviso`, do `RF-ALI-DIARIO-020` C05. O aviso dos macros ao registrar já estava no app; só o web tinha a imagem. No iPhone ela segue pendente, com a thread dele.
- **`DEC-2920`:** as quatro imagens de "Alterar calorias rápidas" no tablet em pé ficam aceitas de vez. A `DEC-2673` tinha vencido, e a exceção caía a cada mudança do protótipo.
- **`DEC-2921`:** o `RF-ALI-DIARIO-021` não tem captura, como a tabela de casos aprovada já dizia.
- **Ordem:** o portão compara a pasta inteira do módulo Android, com os testes. Mudar um teste de captura depois da rodada do emulador vence as jornadas; por isso este PR entra antes dela.
