---
id: MEM-LOG-2026-12-08-13
iteracao: 13
status: ativo
data: 2026-12-08
executado_por: Claude (Opus 5.5)
pedido: 98-prompt/2026-12-08-006-validacao-de-requisitos-implementados.md
atualizado: 2026-12-08
resumo: "Validação de requisitos implementados: registro por RF (critério → teste → execução → evidência) com base validada por hash e regras de revalidação quando requisito ou design mudam, em `06-qualidade/validacoes`, script e skill `validar-requisito`"
---

# Iteração 13 — Validação de requisitos implementados (`06-qualidade/validacoes`)

## Pedido

Fechar a outra ponta da revisão de requisitos (iteração 12): garantir que o código implementado atende os requisitos, com uma estrutura de pastas que guarde os itens de validação de forma estruturada e facilite o rastreio entre requisito e evidência, e um processo na seção de qualidade para que esse rastreio seja feito sempre que um requisito for implementado e validado. Na sequência, o responsável pediu regras para **revisitar as evidências** quando o requisito, um componente do design system, uma tela ou um fluxo muda, mantendo a rastreabilidade, e que um requisito alterado também invalide a aprovação já registrada pelas skills de revisão (iteração 12). Prompt bruto em [`98-prompt/2026-12-08-006-validacao-de-requisitos-implementados.md`](../../98-prompt/2026-12-08-006-validacao-de-requisitos-implementados.md).

## O que foi feito

| Onde | Mudança |
|---|---|
| `06-qualidade/validacoes/` | Nova subpasta: README com estrutura, formato do registro, status de teste, processo em 7 passos e o que o `verificar` confere; uma pasta por módulo de `01` com índice **gerado** (os 5 módulos, todos os RFs em `não iniciado`); `rnf/` para registros de RNF |
| `06-qualidade/validacoes/_ferramentas/validacao.py` | Script em stdlib, compatível com Python 3.9. Subcomandos: `novo <RF\|RNF>` (registro com um critério por cenário Gherkin e a **base validada**: hash da história, de cada cenário, das regras, dos schemas de contrato, telas, componentes e fluxos ligados ao RF), `revalidar` (fecha a base na validação inicial e em cada rodada após mudança; exige reexecução ou justificativa de cada critério afetado; move cenário removido para "Critérios retirados"), `impacto` (Markdown para o PR), `verificar [<mod>] [--estrito]` (sai com 1 se houver erro; `--estrito` torna "a revalidar" erro, para o G3) e `indice [<mod>] [--matriz]`. Reaproveita o coletor de `10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py` |
| `.claude/skills/validar-requisito/` | Skill para agentes que mantém o registro a cada implementação, teste ou deploy |
| `06-qualidade/README.md`, `rastreabilidade`, `estrategia-de-testes` | Subpasta nova no mapa; regra 1 (todo requisito implementado tem registro); escala de status com `verificado em dev` e `regrediu`; coluna "Teste" da matriz passa a ser gerada; portão G3 exige os registros |
| ADR-0036 §7 | Linha "Rastreabilidade" complementada: o PR guarda os binários e o registro versionado guarda texto e links |
| `.github/` | Checklists dos templates de PR (padrão, `docs` e os de aplicação, exceto `infra`, que não tinha a linha) pedem o registro de validação |
| `10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py` | Item aprovado em rodada e alterado depois perde a aprovação na auditoria (RF, ADR, componente, tela, fluxo; mesmo com o doc em `aprovado` ou o design em `3-aprovado`). Novo `reabrir <mod> [--propagar]`: grava `invalidado` no histórico do `estado.json`, RF → `proposto`, design → `2-em-revisao`, ADR/capacidade/pergunta como ação manual. Testado num clone: aprovar → alterar → auditoria invalida → `reabrir --propagar` → nova rodada reaprova (histórico `aprovado, invalidado, aprovado`) |
| Skills `auditar-requisito` e `revisar-requisito` | Destacam aprovações invalidadas; a revisão roda `reabrir` antes de gerar a rodada |
| `01-requisitos-funcionais` (README e template de capacidade), `05-design/README.md`, `10-revisoes-de-requisitos/README.md`, `codigo/contratos/README.md` | Regras de **revisitar a validação** quando o artefato muda, cada uma na casa do artefato |
| `AGENTS.md`, `README.md` | Fluxo de retorno (mudança em algo já validado), mapa de pastas, tabela "recebe/não recebe", critérios Componentes → Qualidade → DevOps, receita "Nova funcionalidade", regra 7 e checklist |

Teste do script feito num clone descartável: registro com erro (cenário faltando, `N/A` sem motivo, teste inexistente, execução local sem PR, status incoerente), caminho feliz (6/6, `automatizado`), base não fechada, validação inicial (`V1`), mudança de tela + cenário alterado + cenário removido (impacto e critérios afetados), revalidação recusada sem justificativa e aceita com reexecução e "sem impacto" (`V2`, cenário em "retirados"), mudança de regra de negócio (todos os critérios), mudança só de etapa do design (nada marcado) e `indice --matriz` (só a célula do RF muda).

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Validação como subpasta de `06-qualidade` (nível 4), espelhando módulo → capacidade de `01`, com um arquivo por RF nomeado pelo ID | Responsável pediu a estrutura; desenho proposto pelo Claude | `06-qualidade/validacoes/README.md` |
| Versionar só o **registro em texto** (critérios, testes, execuções com SHA e resumo, links). Binários continuam anexados ao PR, mantendo a alternativa rejeitada no ADR-0036 ("evidências versionadas no repositório") | Proposto pelo Claude | `06-qualidade/validacoes/README.md` ("O que vai no repositório"), ADR-0036 §7 |
| Critério de aceite = cenário Gherkin, identificado pelo **título** (`C<NN>` é só a ordem). O hash da história detecta validação desatualizada | Proposto pelo Claude | `06-qualidade/validacoes/README.md` |
| Coluna "Teste" da matriz gerada a partir do registro (uma casa); escala ganha `verificado em dev` e `regrediu` | Proposto pelo Claude | `06-qualidade/README.md` regra 2, `rastreabilidade` |
| Revisitar por **hash do artefato** (o mesmo das revisões, que ignora a pasta de etapa). O alcance depende do tipo: cenário → só aquele critério; tela/componente/fluxo → critérios de interface; história, regra, contrato → todos. "⚠ revalidar" é marca, não status; é aviso em PR e erro no G3 | Responsável pediu as regras; desenho proposto pelo Claude | `06-qualidade/validacoes/README.md` ("Revisitar"), `01-requisitos-funcionais/README.md`, `05-design/README.md` regra 5, `10-revisoes-de-requisitos/README.md`, `codigo/contratos/README.md`, `AGENTS.md` §4 |
| Mudança no conteúdo de item aprovado **invalida a aprovação** (não só avisa); reaprovar não revalida e revalidar não reaprova: são dois registros. RN fica no hash da capacidade (não mudou o hash do RF, para não invalidar a rodada r01 já gerada) | Responsável pediu; desenho proposto pelo Claude | `10-revisoes-de-requisitos/README.md` ("Item aprovado que muda") |
| Nada da validação é apagado: execuções ficam; cada rodada `V<n>` registra o que mudou (hash antes→depois), o que foi reexecutado e o que foi julgado sem impacto (com motivo); critério retirado fica com a última prova; registro de RF obsoleto fica | Proposto pelo Claude | Idem |

## Pendências

- Ligar o `validacao.py verificar` no `ci-docs` (decisão do coordenador; os workflows ainda não existem, pendência da iteração 07).
- Primeiro registro real quando o primeiro RF for implementado (nenhum RF está pronto para desenvolvimento; ver iteração 12).
- Status dos RNF na tabela 2 da rastreabilidade ainda não é gerado a partir de `validacoes/rnf/`. Só o formato está pronto.
