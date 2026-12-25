---
status: ativo
resumo: "Esqueleto de carregamento nas telas de alimentação: web pronto (PR 525); faltam Android e iPhone"
---
# 2026-12-24: Esqueleto de carregamento nas telas de alimentação (DAD-01)

- Pedido: pôr o esqueleto onde ainda aparecia só a barra de carregamento ([prompt](../../98-prompt/2026-12-24-002-esqueleto-de-carregamento.md)).
- O pedido cita o RF-APP-DADOS-006, mas a regra do esqueleto é do RF-APP-DADOS-001 (RN-APP-DADOS-007). O 006 trata de voltar de uma criação.
- **Web (PR 525):** Alimentos, Diário, Cardápio, Receitas e as telas de detalhe e formulário deles. Navegação, busca e cabeçalho do dia ou da semana aparecem desde o começo.
- **Textos:** nenhum mudou. `shell.loadingModule` passou a ir também para os três módulos do web; o catálogo foi recarimbado pela DEC-054 (DIV-1600).
- **Validação:** execuções E10 (web) e E11 (Android na nuvem, iOS no Mac), que também fecharam o que faltava revalidar desde 2026-12-17.
- **Falta:** o PR do Android (Alimentos, Cardápio e Receitas), o do iPhone (Cardápio, Receitas e Início) e, depois do merge, conferir a jornada E2E (DEC-673). O Início do Android fica com a thread dos widgets.
- Faixa desta thread: 1600 a 1609 para DEC, DIV e PQ.
