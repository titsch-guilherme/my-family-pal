---
status: ativo
resumo: "Esqueleto de carregamento nas telas de alimentação: pronto no web (525), no iPhone (544) e no Android"
---
# 2026-12-24: Esqueleto de carregamento nas telas de alimentação (DAD-01)

- Pedido: pôr o esqueleto onde ainda aparecia só a barra de carregamento ([prompt](../../98-prompt/2026-12-24-002-esqueleto-de-carregamento.md)).
- O pedido cita o RF-APP-DADOS-006, mas a regra do esqueleto é do RF-APP-DADOS-001 (RN-APP-DADOS-007). O 006 trata de voltar de uma criação.
- **Web (PR 525):** Alimentos, Diário, Cardápio, Receitas e as telas de detalhe e formulário deles. Navegação, busca e cabeçalho do dia ou da semana aparecem desde o começo.
- **Textos:** nenhum mudou. `shell.loadingModule` passou a ir também para os três módulos do web; o catálogo foi recarimbado pela DEC-054 (DIV-1600).
- **Validação:** execuções E10 (web) e E11 (Android na nuvem, iOS no Mac), que também fecharam o que faltava revalidar desde 2026-12-17.
- **iPhone (PR 544):** as mesmas telas; execuções E12 a E14.
- **Android (2026-12-25):** o código do PR 528 foi juntado às telas novas do Android (PRs 708, 732 e 734) e entra pelo PR 738. O filtro "Do app" também vale durante a primeira carga. A barra de seções, a busca e o cabeçalho aparecem desde o começo; recarregar a mesma busca mantém a lista na tela. Execução E15, DIV-1601 e rodada r20 do 00, que só aplica a DEC-1600 às seis linhas do Android.
- **Achado 3 da revisão do PR 738, corrigido depois:** na Família, o diálogo de renomear aberto durante a primeira carga sumia se a leitura dos membros falhasse. Agora fica aberto, com o que foi digitado. Execução E16.
- **Falta:** o esqueleto do Início, com a thread dos widgets.
- Faixa desta thread: 1600 a 1609 para DEC, DIV e PQ.
