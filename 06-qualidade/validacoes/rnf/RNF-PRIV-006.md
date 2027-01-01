---
id: VAL-RNF-PRIV-006
status: rascunho
deriva_de: [02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md]
afeta: [servico-alimentacao, servico-identidade-familia, servico-tarefas-e-calendario]
rnf: RNF-PRIV-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RNF-PRIV-006 Direito de correção e exclusão (inclui "Sair da família", "Excluir conta" no perfil do usuário e exclusão da família; PQ-030)

Requisito: [RNF-PRIV-006](../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md). Formato e regras: [`06-qualidade/validacoes`](../README.md).

## 0. Base validada

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RNF | `RNF-PRIV-006` | `ca05ba95d3830afd` | E1 |

## 1. Critérios de aceite → testes

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Meta: Ao **excluir a conta, os dados do usuário dentro da família também são excluídos** (não só o acesso); "Sair da família" é etapa anterior e separada; exclusão efetivada em <= 30 dias nos sistemas ativos e <= 90 dias nos backups; anonimização apenas de dados que precisem ser mantidos por obrigação legal (a definir com o jurídico, adiado) | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rnf-priv-006.test.ts` | Local (Vitest) | E1 | passou |
| C01 Meta: Ao **excluir a conta, os dados do usuário dentro da família também são excluídos** (não só o acesso); "Sair da família" é etapa anterior e separada; exclusão efetivada em <= 30 dias nos sistemas ativos e <= 90 dias nos backups; anonimização apenas de dados que precisem ser mantidos por obrigação legal (a definir com o jurídico, adiado) | id-fam | unidade | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rnf-priv-006.test.ts` | Local (Vitest) | E1 | passou |
| C01 Meta: Ao **excluir a conta, os dados do usuário dentro da família também são excluídos** (não só o acesso); "Sair da família" é etapa anterior e separada; exclusão efetivada em <= 30 dias nos sistemas ativos e <= 90 dias nos backups; anonimização apenas de dados que precisem ser mantidos por obrigação legal (a definir com o jurídico, adiado) | tar | unidade | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rnf-priv-006-member.test.ts` | Local (Vitest) | E1 | passou |

## 2. Execuções

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2027-01-01 | `d75b34dac` | Local (nuvem, Vitest) | passou | PR titsch-guilherme/my-family-pal#1163: suítes de comandos de Alimentação, Identidade e Tarefas; depois da revisão, Tarefas de novo, com `rnf-priv-006-who-stays.test.ts` |

## 4. Revalidações

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|

## 6. Desvios e observações

- **Provado em `dev`:** a exclusão da família inteira, em 2027-01-01, com uma família de teste ([log](../../../09-memoria-multi-sessao/logs/2027-01-01-prova-da-limpeza-em-dev.md)).
- **Provado em `dev`:** um dependente removido, em Alimentação e Saúde, no mesmo dia, com outra família de teste ([log](../../../09-memoria-multi-sessao/logs/2027-01-01-tarefas-de-quem-sai.md)).
- **Provado em `dev`:** a lista de compras (`DIV-2741`), no mesmo dia, com outra família de teste ([log](../../../09-memoria-multi-sessao/logs/2027-01-01-prova-da-limpeza-em-dev.md)).
- **Provado em `dev`:** Tarefas de quem sai, com os eventos do outbox (`DIV-2742`), no mesmo dia ([log](../../../09-memoria-multi-sessao/logs/2027-01-01-prova-da-limpeza-em-dev.md)).
- **Provado em `dev`:** o lembrete cancelado e o treino copiado de quem sai (`DIV-2743`), no mesmo dia ([log](../../../09-memoria-multi-sessao/logs/2027-01-01-prova-da-limpeza-em-dev.md)).
- **Provado em `dev`:** a vez de quem saiu dada a quem fica (`DIV-2744`), sem evento novo depois da limpeza, no mesmo dia ([log](../../../09-memoria-multi-sessao/logs/2027-01-01-prova-da-limpeza-em-dev.md)).
- **Sem prova em `dev`:** as agendas conectadas, porque nenhuma família de teste conectou uma, e a saída de um adulto, que usa a mesma limpeza do dependente. Com o prazo dos backups, é por isso que o registro segue `em andamento`.
- **Saúde e notificações** têm teste próprio que cita este RNF desde a `DIV-2743` (`rnf-priv-006.test.ts` em cada uma).
- **Fora desta prova:** o prazo de 90 dias dos backups, e os dados que ficaram de exclusões anteriores à limpeza.
