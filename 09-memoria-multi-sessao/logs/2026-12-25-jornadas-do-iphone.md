---
status: ativo
data: 2026-12-25
resumo: "Jornadas mobile 02/01 a 02/07, 02/09 e 00/01 ajustadas às telas do iPhone depois do PR 402, em PR próprio, recortadas do PR 729"
pedido: 98-prompt/2026-12-25-012-jornadas-do-iphone.md
atualizado: 2026-12-25
---
# 2026-12-25: Jornadas do iPhone ajustadas às telas do PR 402

- Origem: as telas da alimentação no iPhone mudaram no PR 402 e as jornadas da `main` procuravam passos e textos antigos (`DEC-1983`, `DEC-1991`). O conserto estava no PR 729, junto com código de app; aqui entra só a parte de `codigo/e2e-mobile`.
- Quatro passos compartilhados novos: `ver-diario`, `abrir-avisos-do-cardapio`, `comi-o-planejado` e `sair-no-safari`. Os passos mudados também servem ao Android e às jornadas 01/03 e 03/06.
- O campo "Quanto?" é aceito também com a unidade no nome ("Quanto?, g"), como fica com o PR 752.
- Nenhuma célula da matriz de cobertura muda.
- Falta: a rodada das jornadas dos módulos 00 e 02 nos dois apps, que é da thread de E2E. Sem ela, o portão de código fica bloqueado nas quatro suítes de jornada.
