---
id: UA-SAU-PROGRESSO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-07
---

# uso-via-assistente — progresso

Dado de **saúde** e de **dependente**: auditoria minimizada (`RN-IA-LIMITES-010`). Ações sobre dependente só pelo responsável (`RN-IA-LIMITES-008`); o dependente com conta vinculada age só sobre si. Entre adultos, só o próprio (`RN-IA-LIMITES-009`). Toda ferramenta recebe um membro-alvo (padrão: o próprio usuário).

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `record_progress` | command | Registra valor e data numa medida do membro-alvo (uma medida do catálogo `ART-MEDIDAS` ou de desempenho); conta para os objetivos ativos da medida, se houver | qualquer adulto (inclusive sobre outro adulto); responsável (dependente); dependente com conta (o próprio) | nenhuma | RF-SAU-PROGRESSO-001, -005, -006 |
| `get_progress_history` | query | Histórico e resumo (primeiro, último, variação) de um objetivo | qualquer adulto (inclusive sobre outro adulto); responsável (dependente); dependente com conta (o próprio) | nenhuma | RF-SAU-PROGRESSO-002 |
| `update_progress_entry` | command | Corrige valor, data ou nota de um registro | qualquer adulto (inclusive sobre outro adulto); responsável (dependente) | nenhuma | RF-SAU-PROGRESSO-003 |
| `delete_progress_entry` | command | Exclui um registro | qualquer adulto (inclusive sobre outro adulto); responsável (dependente) | simples | RF-SAU-PROGRESSO-004 |
| `record_body_assessment` | command | Registra uma avaliação corporal (protocolo de 3 ou 7 dobras, circunferências ou livre) com várias medidas na mesma data; calcula a gordura estimada quando cabe | qualquer adulto (inclusive sobre outro adulto); responsável (dependente); dependente com conta (o próprio) | simples (mostra a lista de medidas antes de salvar) | RF-SAU-PROGRESSO-007, -008 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Pesei 77,4 kg hoje" | `record_progress` no objetivo de peso do usuário; responde com o cartão (valor atual, % e quanto falta). Sem objetivo: registra no histórico de peso e pergunta se quer criar um objetivo (`FL-SAU-PROGRESSO-03`). |
| "Registra que o Pedro pesou 54,2 kg hoje" (protótipo `Assistente.dc.html`) | Responsável pelo Pedro: `record_progress` com Pedro como alvo, data de hoje; "Registrado: 54,2 kg para o Pedro, em 6 de dezembro. Ele está 0,8 kg mais perto do objetivo". Quem não é o Pedro nem responsável: recusa e explica. |
| "Minhas dobras hoje: peitoral 12, abdominal 22,5, coxa 15" | Confirma o protocolo (3 dobras, homens) e a lista; `record_body_assessment`; responde com a gordura estimada, sempre como "estimado". |
| "Como foi meu peso nos últimos 2 meses?" | `get_progress_history`; resume e mostra o gráfico. |
| "Corrige o peso de ontem: eram 82,0" | `update_progress_entry` no registro de ontem. |
| "Apaga o último registro de peso da Lia" | Responsável: confirmação simples ("Apagar 28,4 kg de 7/12 da Lia?"); depois `delete_progress_entry`. |

## Permissões e limites

- Dependente com conta vinculada: `record_progress` e `get_progress_history` só dos próprios objetivos; não edita nem exclui (decidido em 2026-12-07, PQ-026).
- Com mais de um objetivo ativo da mesma medida, o registro conta para todos (`RN-SAU-PROGRESSO-008`).
- Valores ambíguos ("pesei 77", "uns 77") ou datas duvidosas: o assistente pergunta antes de gravar.
- O assistente não interpreta o progresso como diagnóstico nem dá recomendação de saúde.

## O que não é feito pelo assistente

- Registrar progresso de um dependente sem ser responsável.
- Importar dados de balanças ou relógios (decidido em 2026-12-09, SAU-P-13).

## Critérios de aceite

```gherkin
Cenário: Registro rápido
  Dado que o usuário do chat tem um objetivo de peso ativo
  Quando diz "pesei 77,4 kg hoje"
  Então o assistente chama record_progress sem confirmação e responde com o novo andamento

Cenário: Em nome do dependente
  Dado que o usuário do chat é responsável pelo Pedro
  Quando diz "registra que o Pedro pesou 54,2 kg hoje"
  Então o assistente registra o progresso com o Pedro como alvo

Cenário: Sem permissão
  Dado que o usuário do chat é outro dependente, com conta vinculada (todo adulto ativo da família é responsável pelo Pedro, revisto em 2026-12-13, DIV-015)
  Quando faz o mesmo pedido
  Então o assistente recusa explicando a permissão e não chama a ferramenta

Cenário: Exclusão pede confirmação
  Quando o usuário pede "apaga o último registro de peso"
  Então o assistente pede confirmação simples antes de delete_progress_entry
```
