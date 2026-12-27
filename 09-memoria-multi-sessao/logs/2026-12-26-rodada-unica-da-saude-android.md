---
status: ativo
data: 2026-12-26
resumo: "Os 12 PRs da Saúde no Android entram como um PR só, da rodada única (DEC-2253)"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Rodada única da Saúde no Android

- `claude/rodada-saude-android` junta 809, 810, 811, 680, 816, 817, 819, 540, 829, 836, 848 e 852 sobre o 803 e a `main`.
- As 18 jornadas do 03 rodam em `ad1869881c`. Depois disso, só um arquivo de `src/main` mudou, vindo da `main`: `DeviceWorkout.kt`, do Início (PR 881).
- O catálogo de textos mudou só nos destinos do Android e foi recarimbado pela DEC-054.
- Antes de o app ir a prod, o serviço de prod precisa aceitar `restSound` e `replaced`.
