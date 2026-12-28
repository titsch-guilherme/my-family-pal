---
status: ativo
data: 2026-12-28
resumo: "Falha passageira na releitura do perfil não diz mais 'Membro não encontrado' (Android) nem derruba a Família (web)"
pedido: 98-prompt/2026-12-28-membro-nao-encontrado.md
atualizado: 2026-12-28
---
# 2026-12-28: "Membro não encontrado" em falha passageira

- **Android (`DIV-2490`):** só 404 e 403 dizem que o membro não existe. As outras falhas mantêm o perfil com o aviso da hora dos dados ou, sem perfil na tela, oferecem "Tentar de novo".
- **Web (`DIV-2491`), em PR próprio:** a releitura do contexto que falha mantém a Família na tela, e o perfil não fica mais carregando para sempre quando falta a família, os membros ou os convites.
- **iPhone:** falta corrigir a primeira abertura que falha (`MemberView`) e 401, 409 e 422 na releitura (`MemberModel.refresh`), numa thread com Mac.
- **Leitura recusada com 429 (`DIV-2492`):** o web repete, o Android e o iPhone não. Os ADRs 0042 e 0078 não tratam disso; a pergunta é a `PQ-2490`.
- **Espera:** capturas, jornadas e merge ficam para depois do gate final da Saúde.
