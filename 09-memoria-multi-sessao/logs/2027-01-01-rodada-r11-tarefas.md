---
status: ativo
data: 2027-01-01
resumo: "Rodada r11 de Tarefas, aprovada pelo coordenador por delegação: o cronômetro some do aparelho ao sair da conta (web), e as regras RN-TAR-AGENDA-006 e RN-TAR-HABITO-009 dizem o que a r10 decidiu"
pedido: 98-prompt/2027-01-01-rodada-r11-tarefas.md
---

# 2027-01-01: rodada r11 de Tarefas e calendário

- Cinco itens, aprovados pelo coordenador às 05:56 UTC por delegação do Guilherme. Ele confirmou a TAR-P-36 às 12:09 UTC e os outros quatro às 14:53 UTC ("Ok para os 4"), no chat do projeto (DEC-1266).
- TAR-P-36: sair da conta para o cronômetro e o apaga do aparelho, sem avisar o fim; a tarefa não muda (RF-TAR-HABITO-004 C07).
- Correção de um fato: o resumo que levou à decisão dizia que o cronômetro continua no web. No site publicado, sair apaga o que o navegador guardou e recarrega a página. A cópia só sobrava na memória quando a página não recarrega (sessão local, sair da família).
- No código do web, `browser-device-store.ts` de Tarefas guarda uma cópia só: a memória vale apenas quando o navegador recusa o armazenamento. Vale também para o filtro, as partes escondidas e a comemoração do dia. O teste do C07 falha sem a mudança.
- Observado, sem mudar: o mesmo padrão está em `browser-device-store.ts` do calendário (visão, filtro e reconexão, sem título nem nome) e em `browser-celebration-store.ts` do Início.
- Falta: o C07 no Android e no iPhone, quando o módulo chegar a eles, e as jornadas E2E do web (DEC-673).
- O texto dos requisitos e dos casos de teste não muda com a confirmação: eles nunca disseram "a revisar", e editá-los desfaria a aprovação. O `estado.json` também fica como foi registrado, com o coordenador como revisor da rodada.
- A `DEC-1267`, mostrar o módulo em `dev`, também foi confirmada por ele, às 14:56 UTC ("Podem"). Levar o módulo a `prod` é outro pedido.
