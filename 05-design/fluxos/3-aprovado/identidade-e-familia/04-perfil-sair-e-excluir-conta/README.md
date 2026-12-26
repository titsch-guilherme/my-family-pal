---
id: FLUXO-IDF-04
status: aprovado
modulo: identidade-e-familia
telas: [identidade-e-familia/PerfilAdulto]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, landing-page]
atualizado: 2026-12-25
aprovado_em: 2026-12-08
---

# Fluxo 04. Perfil próprio: sair da família e excluir conta

| | |
|---|---|
| Módulo | Identidade e família |
| Telas | [PerfilAdulto](../../../../telas/3-aprovado/identidade-e-familia/PerfilAdulto/README.md) |
| Requisitos | RF-IDF-FAMILIA-004 a 008, RF-IDF-MEMBRO-008 a 010, RF-IDF-AUTH-008, PQ-030 |


No "Seu perfil" (protótipo `PerfilAdulto`, estados `proprio*`): **Editar nome**, **Preferências** (abre a tela com "Idioma", "Unidades" e "Personalizar navegação"), **Sair da conta** (neste dispositivo, confirmação simples) e, na seção "Zona de perigo", no fim da tela, **Sair da família** (confirmação reforçada) e **Excluir conta** (botão `--danger`), cada uma com uma linha que diz o que ela apaga ou tira. No perfil de outro adulto, só o administrador vê a zona de perigo, com "Remover da família" (`RF-IDF-MEMBRO-008`). **Excluir conta** abre um Dialog reforçado que explica que a conta **e os dados do usuário dentro da família também serão excluídos**, que a pessoa sai da família e que não dá para desfazer; verbo no botão: "Excluir minha conta". Quem é o único administrador precisa passar o papel antes de sair (regra da família). Em "Excluir conta", o único administrador ou único adulto ativo vê a confirmação reforçada `confirmarExcluirContaUnico`: a família deixa de existir, quem perde o acesso e o que é excluído (`RF-IDF-AUTH-010`).

## Critério para aprovar

- Todas as telas acima estão em `telas/3-aprovado/` (o script `design_status.py` confere).
- A sequência, os desvios e os estados de erro batem com os requisitos citados.
