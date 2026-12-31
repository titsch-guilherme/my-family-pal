---
status: ativo
data: 2026-12-31
resumo: "Proposta do RF-ALI-DIARIO-020: alterar cada valor de um registro de calorias rápidas (r38 do 02)"
pedido: 98-prompt/2026-12-31-editar-calorias-rapidas.md
atualizado: 2026-12-31
---
# 2026-12-31: Proposta para alterar as calorias rápidas

- Hoje o registro de calorias rápidas já aceita cada valor separado ao registrar. Ao alterar, o serviço (`updateEntry`), o web e o iPhone só mudam a refeição.
- Proposto: `RF-ALI-DIARIO-020`, `RN-ALI-DIARIO-023`, `ALI-P-85` (`PQ-2720`) e os estados `editarRapidas` e `editarRapidasAviso` da tela `Diario`. RF novo para não invalidar a aprovação dos RF-ALI-DIARIO-007 e -008.
- A rodada r38 é gerada pela thread "Montar refeição com vários alimentos no cardápio", que junta este commit. Nenhum código antes da aprovação.
- Depois da aprovação: `CMD-UpdateDiaryEntry` ganha `quick` (cada valor opcional) e `quickName` (nulo volta ao padrão); a linha do aviso entra no catálogo de textos; e `AdicionarAlimento` ganha o estado do aviso ao registrar (mudança mecânica, `DEC-054`). Serviço e web primeiro, Android e iPhone depois.
