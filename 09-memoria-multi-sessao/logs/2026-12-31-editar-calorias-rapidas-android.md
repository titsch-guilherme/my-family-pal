---
status: ativo
data: 2026-12-31
resumo: "\"Alterar registro\" de calorias rápidas no Android muda cada valor sozinho (RF-ALI-DIARIO-020)"
pedido: 98-prompt/2026-12-31-editar-calorias-rapidas-android.md
---

# 2026-12-31: editar cada valor das calorias rápidas, no Android

- Os campos são os mesmos ao registrar e ao alterar (`QuickValues.kt`), com o aviso dos macros nas duas telas. O pedido leva só o que mudou; descrição apagada vai como nulo.
- Com valor fora do limite, "Salvar" leva ao primeiro campo a corrigir, que pode estar fora da vista.
