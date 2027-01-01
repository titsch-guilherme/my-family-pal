---
status: ativo
data: 2027-01-01
resumo: "O catálogo de textos mantém a aprovação depois dos destinos novos do web dos PRs 1222 e 1227 (DEC-054)"
pedido: 98-prompt/2027-01-01-recarimbo-do-catalogo-de-textos.md
atualizado: 2027-01-01
---
# 2027-01-01 — Recarimbo do catálogo de textos

- **Agente:** Claude Code (nuvem)
- **Causa:** os PRs 1222 (`DIV-2803`) e 1227 (`DIV-2804`) deram destinos do web a `data.offlineAction` sem `recarimbar`. O catálogo é um artefato só, com uma aprovação só: por isso `reabrir` o listava nos dez módulos, não só na alimentação.
- **Conferência:** entre a última versão aprovada (`02aabc88`, commit `ae5729713d`) e a main de agora, a única diferença é essa chave, e só nos destinos. Nenhum texto entrou, saiu ou mudou. Os PRs 1232 e 1234 não tocaram no catálogo.
- **Correção:** um recarimbo. Depois dele, `reabrir` não lista nada em nenhum dos dez módulos.
- **Para a próxima vez:** mudar destinos no catálogo também pede `recarimbar`. O portão do PR não cobrou isso.
