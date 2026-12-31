---
status: ativo
data: 2026-12-31
resumo: "Rodada r08 do módulo 08 (Tarefas e calendário) respondida pelo Guilherme: tudo aprovado, menos a TAR-P-27, com outra resposta (DEC-1262); DEC-1259 e DEC-1260 confirmadas; arquivo de eventos em prod fica em 365 dias (DEC-1263)"
pedido: 98-prompt/2026-12-31-rodada-r08-tarefas.md
---

# 2026-12-31: rodada r08 de Tarefas e calendário

- Decisões já dadas e agora escritas nas regras: PQ-1264 a PQ-1268, DIV-1254 e DEC-1256 (`RN-TAR-QUADRO-019`).
- ADR-0090: chave da linha do extrato (DIV-1255) e o campo `follows` da série dividida.
- Protótipos corrigidos pelo gerador (DIV-1251): QuadroTarefas, FormularioTarefa e CaixaTarefas. `caixaCheia` passou do formulário para o quadro.
- Perguntas TAR-P-25 a TAR-P-31 (PQ-1269 a PQ-1275) respondidas em 2026-12-31 19:01 UTC. A TAR-P-30 mudou às 19:05 UTC para 365 dias.
- `decisoes.json` montado pela thread a partir da resposta dele na conversa, não exportado da página.

## O que falta

- Rodada r09, só com a repetição mensal pela semana e o dia da semana (DEC-1262): `RN-TAR-CHORE-003`, `RN-TAR-CALENDARIO-005`, `RN-TAR-MODELO-001`, três telas e os contratos.
- No código: "Excluir tudo" e "Esta e as próximas" em todas as partes da série (TAR-P-25), o serviço recusar o fim num modelo (TAR-P-26) e o aviso de tarefa já marcada (TAR-P-28).
- A DEC-1261, confirmada junto, está no PR 1112: o registro dela é ajustado depois que ele entrar.
- O ADR-0037 ainda cita 30 dias de arquivo; muda na próxima revisão da landing.
