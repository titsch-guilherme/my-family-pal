---
status: ativo
data: 2026-12-26
resumo: "Troca de exercício com séries feitas no Android (RF-SAU-EXECUCAO-005 C09 a C12) e os campos `replaced` e `replacesExerciseId`"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Troca com séries feitas no Android (RF-SAU-EXECUCAO-005)

- O exercício trocado e o que entrou no lugar dele têm o mesmo `place`. É por ele, e não por um campo gravado, que o app sabe quem foi trocado e envia `replaced`.
- A lista de troca deixava de fora todo exercício já na sessão, então não dava para voltar ao trocado (C11). Agora ela o oferece enquanto o novo não tem série feita.
- Trocar de volta sem nenhuma série feita desfaz a troca: o resumo não a mostra mais, como no web.
- O relógio de outro exercício segue nele quando a troca põe mais um exercício antes.
- A branch traz a rodada única (`claude/rodada-saude-android`) e a `main` com o PR 842. O portão roda contra a rodada, porque contra a `main` ele cobra também os PRs dela.
- Os PRs 810 e 817 põem o mesmo destino do Android em `common.nameInvalid`, em ordens diferentes. A junção automática repete o destino: vale a ordem do 810.
- O contrato do rascunho mudou no PR 842. O registro do RF-SAU-EXECUCAO-016, que entra com o PR 816, precisa ser revalidado quando o 816 trouxer a `main`.
