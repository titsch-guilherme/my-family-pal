---
status: ativo
resumo: "Rodada r29 do 02 aprovada pelo Guilherme (DEC-1955): ALIMENTO-004 C03 fala da medida com quantidade zero; ordem do aviso de meta mudada confirmada"
---
# 2026-12-25: Rodada r29 da alimentação

- Pedido: a thread "Finalizar os RFs da alimentação com o gate passando" precisava de uma rodada pequena, porque o `RF-ALI-ALIMENTO-004` C03 travava o fechamento.
- **Aprovação:** Guilherme, 2026-12-25 18:45 UTC, no cartão da rodada: `RF-ALI-ALIMENTO-004`, `catalogo-de-alimentos` e `cardapio-semanal`.
- **Aplicado:** DEC-1955; DEC-1940 confirmada; passo da medida zero na jornada web 02/01.
- **Falta:** o mesmo passo nas jornadas do Android e do iPhone, e o teste unitário do C03 nos dois apps (o do Android está pronto e entra com a recaptura do Android).
- **Fora da rodada:** o fluxo `FL-ALI-RECEITA-01` ainda diz "Nova receita" no estado vazio; não trava o fechamento.
