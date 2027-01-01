---
status: ativo
data: 2026-12-31
resumo: "\"Alterar registro\" de calorias rápidas no Android muda cada valor sozinho (RF-ALI-DIARIO-020)"
pedido: 98-prompt/2026-12-31-editar-calorias-rapidas-android.md
---

# 2026-12-31: editar cada valor das calorias rápidas, no Android

- Os campos são os mesmos ao registrar e ao alterar (`QuickValues.kt`), com o aviso dos macros nas duas telas. O pedido leva só o que mudou; descrição apagada vai como nulo.
- Com valor fora do limite, "Salvar" leva ao primeiro campo a corrigir, que pode estar fora da vista.
- O portão conta também o `RF-ALI-DIARIO-007`, o `-008` e o `-019`, citados nos arquivos mudados: por isso as jornadas 02/03 e 02/35 entram na rodada, e o `-019` foi revalidado no Android (o contrato e a tela ganharam os vários itens por refeição, que o Android ainda não usa).
- A tela guarda o registro como estava ao abrir: o que mudou em outro aparelho não volta atrás ao salvar (o mesmo defeito que a revisão do PR 1117 achou no web).
- A jornada `02-alimentacao/37-alterar-calorias-rapidas` (só Android) cobre C01, C02, C03, C04 e C06 e ainda não rodou em aparelho.
- Exceção na `DEC-2673`, a revisar pelo Guilherme: as quatro capturas `medium` de `diario-editar-rapidas` e `diario-editar-rapidas-aviso` ficam em 93,4% a 94,3%. As bordas dos campos caem até meio pixel abaixo das do protótipo, porque o Android arredonda cada linha de texto ao pixel. A unidade do campo (`MfpField`) fica a 8 dp da borda, e o protótipo pede 14; corrigi-la rende só 0,2 ponto e mexe em todas as telas com unidade, por isso ficou fora.
- A jornada nova `02-alimentacao/38-avisos-ao-registrar-no-diario` (só Android) paga a pendência do PR 1114: `RF-ALI-DIARIO-003` C07 e `RF-ALI-DIARIO-006` C08. Também não rodou em aparelho.
