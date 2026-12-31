---
status: ativo
data: 2026-12-31
resumo: "A unidade dentro do campo termina a 14 dp da borda no Android, como no design system (DIV-2675)"
pedido: 98-prompt/2026-12-31-unidade-no-campo-android.md
---

# 2026-12-31: a unidade dentro do campo, no Android

- `MfpField` deixava "kcal", "g" ou "kg" a 8 dp da borda; o design system pede 14. O teste `MfpFieldUnitTest` mede a distância.
- Muda 29 estados de tela em Família, Alimentos, Receitas, Objetivos e Treinos. A recaptura fica para o fim, com a main já dentro.
- Vai num PR próprio, depois do das calorias rápidas, porque mexe em código comum: pede a jornada 01/01 no Android.
