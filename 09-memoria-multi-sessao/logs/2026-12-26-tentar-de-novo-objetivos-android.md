---
status: ativo
data: 2026-12-26
resumo: "Objetivos, Medidas e a avaliação corporal mostram \"Tentar de novo\" quando a leitura falha, no Android (DIV-2098)"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: "Tentar de novo" em Objetivos e Medidas no Android (DIV-2098)

- O mesmo defeito da DIV-2162 (Treinos), em outra feature. Uma tela nova de Objetivos ou Medidas usa `LoadFailed` com `retry()` do `HealthViewModel`.
- Se a pessoa pedida não está na família lida (DIV-2095), o erro também tem "Tentar de novo": ela pode ter acabado de entrar.
- A branch parte do PR 856 e entra depois da rodada única.
