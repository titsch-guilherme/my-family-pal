---
id: GOV-BACKLOG-REVISOES
status: rascunho
deriva_de: [08-governanca/backlog/README.md, 08-governanca/backlog/perguntas-em-aberto.md, 09-memoria-multi-sessao/decisoes-adiadas.md, 10-revisoes-de-requisitos]
afeta: [08-governanca/backlog]
atualizado: 2026-12-13
---

# Revisões do backlog

Cada arquivo `AAAA-MM-DD-revisao-do-backlog.md` é uma **fotografia datada** de tudo o que está em aberto no projeto, agrupada para o responsável decidir por onde começar. Não decide nada e não substitui os registros: cada linha aponta para a casa do item (PQ, ADI, REV, ADR, épico, PR).

## Quando fazer

- Ao fechar um módulo de requisitos ou um épico.
- Antes de começar um módulo, uma fase ou um componente novo (junto com os gatilhos de `decisoes-adiadas.md`).
- Quando o responsável pedir.

## O que varrer

| Fonte | O que procurar |
|---|---|
| `08-governanca/backlog/perguntas-em-aberto.md` | PQ abertas por prioridade, encaminhadas e adiadas |
| `09-memoria-multi-sessao/decisoes-adiadas.md` | ADI com gatilho atingido; REV pendentes |
| `03-arquitetura/01-sistema/02-decisoes-adr/` | ADRs com `status: proposto` |
| `01-requisitos-funcionais/*` | Módulos e RFs em `rascunho`/`proposto`; marcas `[sugestão …]` |
| `10-revisoes-de-requisitos/*` | Última rodada e última auditoria de cada módulo; itens "alterado depois da aprovação" |
| PRs abertos (`gh pr list`) | Pendências e pedidos de decisão no corpo de cada PR |
| `09-memoria-multi-sessao/RESUMO.md` | Pendências registradas na consolidação |

## Formato

1. **Precisa de você agora**: decisões que bloqueiam trabalho em andamento.
2. **Decisões adiadas**: com gatilho, sem ação até ele.
3. **ADRs e requisitos aguardando aprovação.**
4. **Perguntas em aberto** (contagem por prioridade e as de Alta).
5. **Trabalho pendente** (não depende de decisão).
6. **Melhorias pedidas** (ferramentas e processo).
7. **Inconsistências encontradas** nos próprios registros, com a correção feita ou proposta.

## Revisão dos pedidos do backlog

`revisao_backlog.py` (em `10-revisoes-de-requisitos/_ferramentas`) gera, no molde das rodadas de requisitos, uma página com os itens de backlog que o responsável pediu ou aceitou: itens de produto `BL-`, capacidades futuras dos requisitos, linhas de épico com "pedido do responsável", EP-14 a EP-20 e as melhorias de ferramenta (EP-21 e EP-22). Cada item tem aprovar, rejeitar, pendente e comentário, e a página exporta `decisoes.json` (`mfp-revisao/1`, `modulo: "backlog"`). Saída em `AAAA-MM-DD-pedidos-do-backlog/` (`revisao.html`, `revisao-standalone.html`, `itens.json`). Não há `registrar`: as decisões exportadas mudam o estado de cada item na casa dele.

    python3.14 -I 10-revisoes-de-requisitos/_ferramentas/revisao_backlog.py --rodada AAAA-MM-DD-pedidos
    python3.14 -I 10-revisoes-de-requisitos/_ferramentas/empacotar_standalone.py <pasta>/revisao.html <pasta>/revisao-standalone.html

## Situação dos requisitos

Além da fotografia do que está em aberto, uma revisão pode classificar **cada RF, RNF e ADR** em implementado, em progresso ou a fazer (`AAAA-MM-DD-situacao-dos-requisitos.md`, com uma versão HTML para ler no celular). O RF segue o veredito da auditoria de desenvolvimento do módulo; RNF e ADR, enquanto não houver registro de validação em `06-qualidade/validacoes/rnf/`, seguem a leitura do código e da IaC, com a evidência em cada linha.

## Revisões

| Data | Arquivo |
|---|---|
| 2026-12-11 | [2026-12-11-revisao-do-backlog.md](2026-12-11-revisao-do-backlog.md) |
| 2026-12-13 | [2026-12-13-situacao-dos-requisitos.md](2026-12-13-situacao-dos-requisitos.md) (e [HTML](2026-12-13-situacao-dos-requisitos.html)): situação de implementação de cada RF, RNF e ADR |
| 2026-12-14 | [2026-12-14-pedidos-do-backlog/](2026-12-14-pedidos-do-backlog/revisao-standalone.html): 77 pedidos do responsável no backlog, para aprovar, rejeitar ou comentar |
