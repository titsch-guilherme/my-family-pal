---
id: MEM-LOG-2026-12-08-14
iteracao: 14
status: ativo
data: 2026-12-08
executado_por: Claude (Opus 5.5)
pedido: 98-prompt/2026-12-08-007-revisao-final-identidade-e-familia.md
atualizado: 2026-12-08
resumo: "Revisão r01 do módulo 01 incorporada (\"Dependente\", ActionDock, quatro tamanhos de tela, telas Termos e Início do dependente, 42 schemas) e rodada final r02"
---

# Iteração 14 — Revisão r01 do módulo 01 incorporada e rodada final r02

## Pedido

Completar o que a auditoria de 2026-12-07 do módulo `01-identidade-e-familia` apontava como pendente, incorporar todas as decisões da revisão `2026-12-07-r01` (`decisoes.json`: 92 itens aprovados, 17 rejeitados com feedback) e gerar, na mesma branch, uma nova auditoria e uma nova rodada de revisão para a aprovação final. Prompt bruto em [`98-prompt/2026-12-08-007-revisao-final-identidade-e-familia.md`](../../98-prompt/2026-12-08-007-revisao-final-identidade-e-familia.md).

## O que foi feito

| Onde | Mudança |
|---|---|
| `10-revisoes-de-requisitos/01-identidade-e-familia` | `registrar --propagar` da r01 (36 RFs, ADR-0032, 16 componentes e FamiliaAdaptativa aprovados; telas com Field e fluxos ficaram para a r02); depois do retrabalho, `reabrir --propagar` (48 + 4 aprovações invalidadas pelo retrabalho), auditoria `2026-12-08` e rodada `2026-12-08-r02` |
| Perguntas IDF-P-04, -10, -11, -14 a -18 | Registradas como decididas (PQ-027, -032, -029, -033, -034, -031, -035, -137) nos RFs, no README do módulo e em `perguntas-em-aberto.md`; `ADI-003` retomado |
| Termo "Menor" → **"Dependente"** (`Dependent`) | Produto, glossário, RFs, contratos (`AddDependent`, `DependentAdded`, `ConvertDependentToAdult`, ferramentas do assistente), telas (`Dependente`) e código (`isDependent`, `dependentCount`); ADRs aprovados não foram editados. "Menor de idade" continua como texto descritivo |
| RFs rejeitados | AUTH-002 (logotipo + nome, um botão Google, orientação genérica de convite, sem tagline nem prévia), AUTH-009 e CONVITE-004 independentes do ambiente (`{domínio do ambiente}`, prod e dev), CONVITE-003 (convite pode ser compartilhado de novo), CONVITE-015 (feedback "✓ Link copiado" por 2 s, Snackbar, leitor de tela, falha), MEMBRO-005 (dependente com conta pode alterar as próprias metas, objetivos e treinos, com efeitos em regras, permissões, assistente, módulos 02 e 03 e PQ-026) |
| Arquitetura | 42 JSON Schemas em `codigo/contratos/family/` (Ajv 2020 compila todos); catálogo com linhas próprias para `InviteExpired` e `MemberLeft`; matriz com AUTH-010, AUTH-011 e MEMBRO-005 |
| Design system | Field com critérios de i18n (unidades, datas, números); novo componente **ActionDock** e regra 11 (ação primária fixa no rodapé); regra 12 e `adaptatividade.md` §3.6 (quatro tamanhos de referência: celular 390, foldable 673, tablet 1024, web 1440) |
| Telas | Login refeito (padrão da capa, logotipo oficial, dica curta, estado `devRestrito`); todas as telas do módulo com `?size=` e linha "Tamanhos de tela"; ActionDock em Família, Adicionar membro, Membro pendente, Família adaptativa e Início do dependente; `validoConectado` igual a `valido`; novos estados `webErroCopiar` e `confirmarExcluirContaUnico`; telas novas **Termos** (AUTH-011) e **InicioDependente** (MEMBRO-005); fluxos 01, 02 e 04 e mapa atualizados |
| `revisao_requisitos.py`, skills e `10-revisoes-de-requisitos/README.md` | Coleta a linha "Tamanhos de tela"; nova verificação **Layouts por tamanho de tela**; página de revisão com seletor de tamanho (iframe na largura de referência, reduzido para caber, `?size=` no protótipo, ⚠ no tamanho não declarado) |

Resultado da auditoria de 2026-12-08: as falhas que restam são só de aprovação (RF aprovado, telas aprovadas, componentes aprovados); nenhuma falha de artefato ausente, contrato, schema, matriz ou tamanho de tela. Testes do `web-app` e typecheck passaram depois da troca de termo.

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| "Dependente" no lugar de "Menor" | Responsável (r01) | glossário, RFs, contratos |
| Ação primária no ActionDock, fixo no rodapé, como regra do design system | Responsável (r01, feedback da tela Família) | `05-design/design-system/README.md` regra 11 |
| Toda tela desenhada em quatro tamanhos e as skills cobrindo isso | Responsável (r01) | regra 12, `adaptatividade.md` §3.6, skills |
| Dependente com conta altera as próprias metas, objetivos e treinos | Responsável (r01) | RF-IDF-MEMBRO-005, RN-IDF-MEMBRO-007, PQ-026 |
| IDF-P-10 mantida (nome padrão "Família de {primeiro nome}", editável) | Responsável, no cartão de decisão | PQ-032 |
| Tamanhos de referência 390/673/1024/1440 e layout de entrada com a arte da capa a partir de 600 px | Proposto pelo Claude | `adaptatividade.md` §3.6 |

## Pendências

- Rodada `2026-12-08-r02` aguardando o responsável (`revisao.html`).
- O `reabrir` pediu, como ação manual, registrar de novo como "a confirmar" as perguntas cujo texto mudou (IDF-P-04, -07 a -09, -11, -12, -14 a -18). As decisões não mudaram; elas voltam à r02 para confirmação e não foram reabertas.
- Textos dos termos e da política (PQ-051) continuam a definir.
