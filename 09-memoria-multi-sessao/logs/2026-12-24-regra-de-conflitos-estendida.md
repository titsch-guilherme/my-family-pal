---
status: ativo
resumo: "`DEC-1655` estendida ao histórico de aprovações, ao carimbo do catálogo de textos e às specs geradas (`DEC-1696`); a junção do `estado.json` deixa de marcar `DISPUTED` quando os dois lados decidiram igual no mesmo dia"
---
# 2026-12-24: Regra de conflitos estendida

- Pedido: parar de perder a vez na fila por conflito só em histórico de aprovações, carimbo e specs ([prompt](../../98-prompt/2026-12-24-regra-de-conflitos-estendida.md)). Thread na nuvem.
- **Regra:** `DEC-1696`, na seção 7 da skill `/revisar-pr`, na `/merge-seguro`, no `AGENTS.md` (regra 25) e no ways of working.
- **Ferramenta:** o histórico já era somado; o `DISPUTED` vinha só do topo do item, quando os dois lados tinham rodadas diferentes no mesmo dia. Com a mesma decisão, fica a da `main` no topo.
- **Prova:** os 69 conflitos de `estado.json` em merges recentes foram refeitos. Dos 17 com `DISPUTED`, 16 passam limpos e 1 continua, por `auditorias` com chave repetida. O arquivo juntado é igual ao de antes nos 17, e nenhuma entrada de histórico se perde.
- Continuam com o responsável: decisões diferentes sobre o mesmo item e item removido de um lado e alterado no outro.
