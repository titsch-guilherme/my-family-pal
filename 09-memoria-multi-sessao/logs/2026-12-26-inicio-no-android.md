---
status: ativo
resumo: O Início do Android passa a ser o painel de widgets (RF-INI-PAINEL-001 a 012, guia por módulo), com DIV-1616 e DIV-2050
---
# 2026-12-26: Painel do Início no Android

- Pedido: implementar o módulo de Início no Android (prompt em `98-prompt/2026-12-26-002-inicio-no-android.md`).
- **De onde veio:** a maior parte do código já existia numa branch local do MacBook Air, escrita na thread do painel. Ela foi publicada, juntada com a `main` e terminada na nuvem.
- **O que entra:** a tela `InicioPainel` no lugar da `Inicio`; o componente `Widget`; o guia por módulo; a leitura pelos dois resumos (`GetHomeNutritionSummary`, `GetHomeHealthSummary`), que esperam o que esta sessão gravou (ADR-0078); o recorde da sequência nas preferências do membro; e o último estado guardado no aparelho.
- **Ajustes desta rodada:** o esqueleto do primeiro carregamento passou a ser o do protótipo aprovado (76% para 99%); o idioma dos números vem da configuração observada, e o `lint-baseline.xml` de `feature/home` deixou de existir; o teste do que fica guardado no aparelho é novo.
- **DIV-1616** entra junto, porque a leitura da conta mora no mesmo arquivo.
- **DIV-2050:** só destinos do catálogo de textos, e o roteiro da tela `Inicio` deixa de valer para o Android, como a DEC-319 já previa.
- **Ferramenta:** o `pronto` não reconhecia `compartilhado/NavegacaoPrincipal` no roteiro, embora o comparador reconheça, e cobrava de novo os itens de `RF-INI-ATALHO-002`.
- **Um PR só:** o portão cobra cada RF inteiro (testes, capturas e registro). Separar regras e tela em dois PRs deixaria o primeiro bloqueado. O do web (PR 468) entrou assim pelo mesmo motivo.
- **O que falta:** a jornada Maestro do painel; a barra do treino em andamento sobre o Início, que depende do PR 545; o Início do dependente com conta (`RF-IDF-MEMBRO-005`), que hoje vê o painel sem os widgets dos resumos; o foco no campo do Assistente (DIV-1341), que espera a tela do Assistente.
