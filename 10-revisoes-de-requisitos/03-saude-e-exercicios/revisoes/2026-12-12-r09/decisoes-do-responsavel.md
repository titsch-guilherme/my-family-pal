---
id: REV-SAU-2026-12-12-r09-decisoes
status: proposto
deriva_de: [08-governanca/backlog/divergencias.md, 10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r09/revisao.html]
afeta: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/telas/3-aprovado/saude-e-exercicios, 01-requisitos-funcionais/_artefatos]
atualizado: 2026-12-12
---

# Rodada r09 — itens para a decisão do responsável

A rodada r09 traz para reaprovação só o que mudou na sincronização dos protótipos do módulo 03 com os RFs aprovados (sete telas, o catálogo de textos e o catálogo de exercícios; ver `08-governanca/backlog/divergencias.md`, DIV-011 a DIV-036). A ferramenta da revisão só monta itens de decisão a partir das perguntas em aberto do README do módulo, que esta rodada não pode editar; por isso as decisões abaixo ficam aqui, cada uma com uma recomendação. Responda na thread ou no feedback do item indicado.

| # | Decisão | O que foi feito na r09 | Recomendação | Item da revisão |
|---|---|---|---|---|
| 1 | Tipo de objetivo de nome e unidade livres: "Outro" (RF-SAU-OBJETIVO-002) ou "Desempenho" (protótipo anterior) | Vale o RF (DEC-003): protótipo e catálogo dizem "Outro" | Mudar o RF para "Desempenho": diz o que o objetivo mede ("Correr 5 km em 28 min") e o SAU-P-06 já usa a palavra. Se aprovar, o RF muda e o protótipo e o catálogo voltam a "Desempenho" | Tela Objetivos, ART-TEXTOS |
| 2 | Título do alvo atingido: "Você atingiu o objetivo" (RF-SAU-OBJETIVO-005) ou "Você chegou a {valor}!" | Vale o RF; `goals.reachedTitle` fica no catálogo sem uso | Preferência fraca por "Você chegou a {valor}!", que mostra o número; manter o RF também serve | Tela Objetivos |
| 3 | Pullover com halteres em par | O RF-SAU-EXECUCAO-002 C01 e o -007 C04 falam em carga por halter; o ART-EXERCICIOS mudou de halter único para `dumbbell_pair`, com os passos para dois halteres | Aprovar a mudança no catálogo. Alternativa: trocar o exemplo dos RFs por um exercício que já é com par | ART-EXERCICIOS, Tela BibliotecaExercicios |
| 4 | "Dobra da coxa" no app | O protótipo mostra "Dobra da coxa"; `progress.skinfoldName` é "Dobra {measure}" e a nota manda passar a medida com a preposição | Criar uma chave por dobra (ex.: `progress.skinfoldThigh`) na próxima mudança do catálogo, para não montar preposição no código | ART-TEXTOS |
| 5 | `segundoPlano` (Live Activity no iOS, notificação fixa no Android) como evidência só nas plataformas mobile | Não mexido (DIV-035, aberta) | Marcar como `so_evidencia` na auditoria de desenvolvimento: o estado não existe na web e a captura serve de prova, sem comparação de aderência | — |
| 6 | Fonte do Android | Não mexido (DIV-036, aberta) | Empacotar DM Sans no app Android, como no iOS e na web, em vez de aceitar a fonte do sistema | — |
| 7 | Reabrir as aprovações alteradas (`reabrir --propagar`) | Não rodado: ART-TEXTOS, ART-EXERCICIOS e as sete telas aparecem como "alterado depois de aprovado" | Rodar `revisao_requisitos.py reabrir 03-saude-e-exercicios --propagar` com o seu OK, ou registrar a r09 aprovada direto | — |

Notas para as plataformas (não são decisões): a Snackbar que se fecha sozinha não tem botão Fechar (README do componente); só a de erro com "Tentar de novo" tem. O teste web `rf-sau-execucao-007` espera o texto antigo "Faltam Pullover com halter, Puxada na polia, Rosca direta e Tríceps corda"; o protótipo `incompleto` agora diz "Faltam Tríceps corda.".
