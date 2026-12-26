---
status: ativo
---
# 2026-12-24: Módulo de tarefas e calendário (08)

- Pedido: criar o módulo com regras, RNFs e ADRs, com um aplicativo de calendário familiar como inspiração de comportamento ([prompt](../../98-prompt/2026-12-24-001-tarefas-e-calendario.md)).
- **Decidido pelo responsável:** DEC-1240 (o módulo), DEC-1241 (rotina não acumula nem cobra) e DEC-1242 (tarefa doméstica fica pendente até ser feita ou até o novo ciclo).
- **Escrito, tudo `proposto`:** `01-requisitos-funcionais/08-tarefas-e-calendario` (sigla TAR, 7 capacidades, 51 RFs), 11 RNFs, ADR-0086 a ADR-0089, catálogo de contratos sem schemas, matriz e ferramentas do assistente.
- **Sugestões, não decisões:** TAR-P-02 a TAR-P-19, menos as decididas abaixo (PQ-1240 a PQ-1258). As que mais mudam o trabalho: agendas de fora (TAR-P-10 a -12) e lembrete como recurso comum (TAR-P-13).
- **r01 (5 decisões):** aprovados TAR-P-01, ADR-0088 e ADR-0089; rejeitadas as sugestões TAR-P-04 e TAR-P-16. Viraram DEC-1243 a DEC-1246: sem fuso da família (UTC, "hoje" do cliente, janelas do cardápio), comemoração ao concluir o dia (`RF-TAR-QUADRO-010`), iCloud e notificações no iPhone presos à conta Apple. O ADR-0071 ganhou a referência ao iCloud e precisa ser reaprovado.
- **DEC-1247:** estrelas, recompensas, hábitos e cronômetro entram (`CAP-TAR-ESTRELA`, `CAP-TAR-HABITO`, ADR-0090, TAR-P-20 a -24 = PQ-1259 a -1263). A r02 foi substituída pela r03 sem decisões registradas. Faixa extra da thread: 1260 a 1279.
- **Propagação da r01 (2026-12-24 01:49 UTC, ok do Guilherme):** ADR-0088 e ADR-0089 em `aprovado`; TAR-P-01 já registrada como decidida.
- **r03 aprovada inteira (DEC-1248, 2026-12-24 01:56 UTC):** RFs, capacidades, módulo e ADR-0086, 0087 e 0090 em `aprovado`; TAR-P-01 a -24 decididas.
- As ferramentas de auditoria, specs e validação passaram a conhecer as abreviações `tar` (`servico-tarefas-e-calendario`) e `notif` (`servico-notificacoes`).
- As capturas de referência não entraram no repositório: mostram contas e agendas reais.
- **Protótipos (DEC-1249):** 11 telas com 174 estados, 3 componentes e 5 fluxos, gerados por `05-design/_ferramentas/gerar_prototipos_tarefas.py`. A auditoria do protótipo passou sem bloqueio nos quatro tamanhos; os textos ainda não estão no catálogo. Índice em [`telas/tarefas-e-calendario.md`](../../05-design/telas/tarefas-e-calendario.md). Aprovados na r04 (DEC-1250), hoje em `3-aprovado`.
- **Pendências da revisão da PR 476:** glossário, roadmap, PQ-005, PQ-014, índices e catálogo atualizados com o que a r03 decidiu. O README do módulo e os ADR-0086 a ADR-0090 ficaram com "proposto" no corpo de propósito: trocar o texto invalida a aprovação (conferido com `reabrir`). O README muda na próxima rodada que o reabrir.
- **Contratos:** 72 schemas em `codigo/contratos/planner` e `codigo/contratos/notifications`. Duas dúvidas novas seguem com sugestão: PQ-1264 (lembrete volta ao desmarcar) e PQ-1265 (fuso das 9h no evento de dia inteiro).
- **r05:** “Termina em” opcional em toda repetição pela data; `agendaLink` (dono, detalhe, trocar e tirar); `acoesPega` (“Devolver”) e `acoesPulada` (“Desfazer pulo”); a semana de exemplo bate com os dias. Achados na revisão da PR 491. Aprovada (DEC-1251), junto com os 11 RNFs (DEC-1252).
- **Pacote de desenvolvimento:** textos em pt-BR e en-US no catálogo (DEC-1254, a revisar), dados de exemplo das 14 consultas, roteiro com os 177 estados, `config.json` e specs geradas. A auditoria de estrutura deixou de tratar dois botões de largura fixa no ActionDock como largura total.
- **Falta:** destinos na navegação (00) e widget no Início (07).
- Faixa desta thread: 1240 a 1259 para DEC, DIV e PQ.
