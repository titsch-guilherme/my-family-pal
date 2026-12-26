---
status: ativo
data: 2026-12-26
resumo: "Jornadas mobile 02/08 e 02/10 a 02/31 contra dev: as 31 do Android e as 16 do iPhone passam com os apps do PR 729; conserto da DIV-1628 e encerramento da DEC-1991"
pedido: 98-prompt/2026-12-26-010-passivo-de-e2e-da-alimentacao.md
atualizado: 2026-12-26
---
# 2026-12-26: Jornadas da alimentação nos apps (PR 729)

- O módulo 02 passa a ter 31 jornadas no Android e 16 no iPhone. Todas passaram contra dev. Cobertura: Android 243 de 252 cenários, iPhone 161 de 252. O que falta no iPhone é, na maior parte, jornada que ainda só roda no Android.
- No Android, a rodada usou três versões do app deste PR (`DEC-2041` e a sua extensão): 10 jornadas em `d098ea052`, 8 em `9220fe0d7` e 13 em `cd1f76e50`. No iPhone, as 16 usaram o app de `be7723e09`.
- `DIV-1628`, achada pela 02/10: "Ver diário" de outro membro ou de outro dia abria o Diário do Android sem a barra de abas. Corrigida aqui, com teste em `core/navigation`.
- `DEC-1991` encerrada: a 02/07 e a 02/09 passam no iPhone.
- `DIV-1629`: o guia do primeiro cardápio no iPhone não usava a altura de linha do protótipo. Corrigido no `SetupGuide`: as 8 capturas ficam entre 95,6% e 97,4% (cinco estavam abaixo de 95%, a menor em 89,2%). Depois dele, só a 02/06 e a 02/12 se repetem no iPhone (`DEC-2041`).
- `RF-ALI-MACRO-009` C02 só é conferido no Android: no iPhone, a soma no anel vem por outro PR.
- Módulo 00: a 00/01 passa nos dois apps, e o `RF-APP-NAV-007` foi revalidado.
- Armadilhas das jornadas, para quem mexer nelas:
  - uma jornada que atravessa a meia-noite falha no Cardápio, porque a tela lê a data de hoje só ao abrir. O requisito do 02 não trata da virada do dia: fica como pergunta para a próxima rodada;
  - no Android, o estado desativado fica no botão, e o texto é um elemento dentro dele: use `enabled: false` com `containsChild`;
  - ao voltar para o topo, role até o que vai tocar, e não até um elemento próximo.
  - na busca de alimento, espere o item antes de rolar: se o resultado chega com a rolagem já começada, o item fica para trás, e a rolagem só procura para baixo (a 02/06 no iPhone falhou assim uma vez e passou depois do conserto);
  - o ambiente de dev aceita 20 chamadas por segundo para todos: carga de outra thread derruba jornada.
