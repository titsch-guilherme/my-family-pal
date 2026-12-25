---
id: GOV-README
status: aprovado
deriva_de: [AGENTS.md, 00-visao/roadmap/README.md]
afeta: [todas as pastas]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# 08-governanca

Como o projeto é **conduzido**: o que está pendente, o que pode dar errado, o que foi decidido e o que ainda precisa ser pesquisado. É um **registro**: não define comportamento do produto (hierarquia em `AGENTS.md`, seção 2). Quando uma decisão daqui altera requisito, arquitetura ou visão, a mudança é feita no nível correto e esta pasta apenas a referencia.

**Comece por [`ways-of-working.md`](ways-of-working.md):** quem faz o quê, o caminho do pedido ao `prod`, os portões, o uso do Mac e o que espera o ok do responsável. O que já foi decidido e continua valendo está em [`decisoes-vigentes.md`](decisoes-vigentes.md).

## Subpastas

| Pasta | Conteúdo | Quando atualizar |
|---|---|---|
| [`backlog/`](backlog/README.md) | O que entra no backlog e o backlog inicial em épicos da Fase 0; **registro consolidado de perguntas em aberto** ([`perguntas-em-aberto.md`](backlog/perguntas-em-aberto.md)); **revisões do backlog** ([`backlog/revisoes/`](backlog/revisoes/README.md)) | Ao responder uma pergunta; ao abrir/fechar um épico; revisão do backlog ao fechar um módulo ou épico |
| [`riscos/`](riscos/README.md) | Registro de riscos (`RISCO-NNN`) com probabilidade, impacto, mitigação e origem | A cada iteração; ao surgir um achado de implementação (fluxo de retorno, `AGENTS.md` seção 4) |
| [`atas-e-decisoes/`](atas-e-decisoes/README.md) | Ata por iteração: decisões do responsável, decisões propostas aguardando aprovação, próximos passos | Ao fim de cada iteração |
| [`pesquisas/`](pesquisas/README.md) | Pesquisas e provas de conceito sugeridas, com pergunta e critério de saída | Ao propor ou concluir uma pesquisa |
| [`relatorios/`](relatorios/README.md) | Relatórios datados da situação do projeto (ex.: cobertura por requisito) | Quando o responsável pedir; um arquivo novo por data |

## Fluxo

1. Uma dúvida nasce no documento onde aparece ("Perguntas em aberto") e é **consolidada** em `backlog/perguntas/PQ-NNN.md`. Se um RNF ou ADR `proposto` já traz uma resposta, a pergunta fica **`encaminhada`** (aguarda a aprovação desse documento).
2. O responsável decide; a decisão entra na ata da iteração. Se for estrutural, vira ADR (`03-arquitetura/01-sistema/02-decisoes-adr/`) e o ADR passa de `proposto` a `aprovado`.
3. O documento de origem é atualizado e a pergunta marcada `respondida`.
4. Riscos novos que a decisão cria ou elimina são atualizados em `riscos/`.

## Regras

- IDs: `PQ-NNN` (pergunta), `RISCO-NNN` (risco), `EP-NN` (épico do backlog); nunca reutilizar um número.
- Decisões só são "decisões do responsável" quando ele as tomou explicitamente; o que agentes propõem permanece `proposto`.
- Nenhum dado pessoal ou segredo nesta pasta.
