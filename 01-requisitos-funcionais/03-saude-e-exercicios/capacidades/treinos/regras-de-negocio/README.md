---
id: RN-SAU-TREINO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude]
atualizado: 2026-12-15
---

# regras-de-negocio — treinos

Dado de saúde (e de dependente): `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-SAU-TREINO-001 | Um **treino** pertence a **um membro**. Tem nome (1 a 60 caracteres, obrigatório; ex.: "Treino A — Peito e tríceps"), duração estimada em minutos (opcional, 1 a 300) e uma lista ordenada de exercícios (1 a 50). | protótipo; pedido (iteração 1) | RF-SAU-TREINO-001, -003 |
| RN-SAU-TREINO-002 | **Quem vê e altera:** o próprio membro adulto; o responsável, no caso de dependente (autonomia total, `RN-IDF-MEMBRO-005`). Dependente com conta vinculada vê, cria, edita e exclui os próprios treinos e registra sessões (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08, revisão r01). Todo adulto (administrador ou membro) vê e altera os treinos de outro adulto, sem delegação (decidido em 2026-12-07, PQ-028 e PQ-144). | pedido (iteração 3); (decidido em 2026-12-07, PQ-028 e PQ-144) | RF-SAU-TREINO-001, -008 |
| RN-SAU-TREINO-003 | Um **exercício do treino** aponta para um exercício da **biblioteca** (base ou personalizado da família, `RN-SAU-EXERCICIO-001`) e tem séries (1 a 20), cada uma com alvo de **repetições (1 a 200) ou duração** (em segundos, 1 a 7200), conforme o tipo de registro do exercício (`RN-SAU-EXERCICIO-002`), e carga opcional em kg como valor interno (0 a 999, uma casa decimal), exibida na unidade configurada no app (PQ-147). Em exercício de par de halteres, a carga é **por halter** (`SAU-P-19`). Revisto em 2026-12-09: o nome livre deu lugar à biblioteca; quem não acha o exercício cria um personalizado em um passo. | protótipo; glossário; pedido (2026-12-09); (decidido em 2026-12-09, SAU-P-17), (decidido em 2026-12-09, SAU-P-19) | RF-SAU-TREINO-002, -003, -011 |
| RN-SAU-TREINO-004 | Um treino precisa de ao menos um exercício para ser salvo. Nomes de treino podem repetir. | derivado | RF-SAU-TREINO-003, -004 |
| RN-SAU-TREINO-005 | **Plano semanal** (modelo por dia da semana): cada dia da semana tem um treino (dos treinos do próprio membro) ou é **folga**; o mesmo treino pode ocupar mais de um dia. Horário opcional por dia. O "próximo treino" é o próximo dia com treino, a partir de agora. Sem lembretes nesta fase (vêm com o módulo de calendário e lembretes, fase 3). | protótipo; (decidido em 2026-12-09, SAU-P-03) | RF-SAU-TREINO-006 |
| RN-SAU-TREINO-006 | Uma **sessão** registra: treino, data e hora, duração em minutos (opcional) e, por exercício, as **séries realizadas** (carga e repetições ou duração; opcional no registro rápido, obrigatória por série na execução guiada, `RN-SAU-EXECUCAO-003`). A sessão guarda o nome do treino e dos exercícios de quando foi feita; editar ou excluir o treino depois não altera as sessões. "Feito há N dias" vem da sessão mais recente. | protótipo; (decidido em 2026-12-09, SAU-P-04) | RF-SAU-TREINO-007 |
| RN-SAU-TREINO-007 | Excluir um treino o remove do plano semanal e mantém as sessões já registradas (histórico). Exclusão é por item, com confirmação simples. | derivado; `RN-IA-LIMITES-005` | RF-SAU-TREINO-005 |
| RN-SAU-TREINO-008 | **Sem delegação:** não há concessão de acesso entre adultos; as ações de um adulto sobre os treinos de outro valem em todos os canais e ficam registradas com o autor. | (decidido em 2026-12-07, PQ-028 e PQ-144); anula `SAU-P-02` | RF-SAU-TREINO-009 |
| RN-SAU-TREINO-009 | As mesmas permissões valem na tela e no assistente; a autoridade final é o serviço (`RN-IDF-MEMBRO-013`). | pedido (item 4.1.2) | todos |
| RN-SAU-TREINO-010 | **Plano de treino:** cada membro tem no máximo **um plano ativo**, com nome (1 a 60) e um de dois modelos: **semanal** (`RN-SAU-TREINO-005`) ou **por estrutura**. No modelo por estrutura, o **ciclo** é uma lista ordenada de 1 a 28 posições, cada uma um treino do membro ou uma **folga**, com ao menos um treino; o mesmo treino pode aparecer mais de uma vez (ex.: "A B C folga A B C folga", ciclo de 8; "A B C D folga"; "A B C D E"). Os dias são livres: o **próximo** treino é o da primeira posição de treino depois da última posição feita, e as folgas no caminho aparecem como "Folga sugerida", sem bloquear nada; depois da última posição, volta ao início; sem sessão, é o primeiro treino do ciclo. O tempo passado não pula posições. Treinos fora do plano continuam em "Outros treinos". Planos inativos ficam guardados e podem ser reativados. | pedido (2026-12-09); (decidido em 2026-12-09, SAU-P-03, SAU-P-15; revisão r01) | RF-SAU-TREINO-006, -010 |
| RN-SAU-TREINO-011 | **Alvo por série:** cada série tem o próprio alvo (repetições ou duração, e carga). A forma curta é exibida quando todas as séries são iguais ("3 × 12 · 14 kg"); senão, a lista dos alvos ("4 × 13, 9, 11, 11"). | pedido (2026-12-09) | RF-SAU-TREINO-011 |
| RN-SAU-TREINO-012 | A ordem dos exercícios é a ordem de execução. Reordenar não altera sessões já registradas. Toda ação de arrastar tem alternativa por menu ("Mover para cima/baixo"), por acessibilidade (`RNF-USAB`). | pedido (2026-12-09) | RF-SAU-TREINO-012 |
| RN-SAU-TREINO-013 | **Superset:** grupo de 2 a 4 exercícios **consecutivos** do treino. Na execução, faz-se uma série de cada exercício do grupo em sequência e o descanso só começa depois do último e dura a **soma** dos descansos de cada exercício do grupo (decidido em 2026-12-09, revisão r01 do módulo). O grupo se move como um bloco. Desfazer o superset mantém a ordem. | pedido (2026-12-09) | RF-SAU-TREINO-012, -013 |
| RN-SAU-TREINO-014 | **Trocar exercício:** as sugestões vêm da biblioteca, sem o próprio exercício e sem os que o treino (ou a sessão) já tem, nesta ordem: (1) mais músculos primários em comum; (2) menos músculos primários que o exercício de origem não tem; (3) os exercícios curados do catálogo antes dos importados e dos personalizados da família; (4) mesmo equipamento; (5) mais músculos secundários em comum; (6) nome, no idioma do app. Exemplo: para "Supino reto com barra", as três primeiras são "Flexão de braços", "Supino inclinado com halteres" e "Crucifixo com halteres". **Com texto digitado,** os apps usam a ordem da busca (`RN-SAU-EXERCICIO-004`); no assistente, quando o pedido traz um exercício parecido e um texto, a semelhança (mesmo músculo primário, depois mesmo equipamento) vem antes da relevância. O novo exercício herda o número de séries e os alvos de repetição ou duração; a carga alvo é mantida só se o equipamento for o mesmo. Trocar no treino altera o treino; trocar durante a sessão é regido por `RN-SAU-EXECUCAO-006`. | pedido (2026-12-09); (decidido em 2026-12-09, SAU-P-17); ordem das sugestões: proposta de 2026-12-15, ADR-0076, a aprovar na rodada r22 | RF-SAU-TREINO-014 |
| RN-SAU-TREINO-015 | **Descanso e duração estimada:** cada exercício do treino tem descanso entre séries (0 a 600 s; padrão 90 s). Duração estimada = soma, em cada série, de 3 s por repetição (ou a duração da série) + o descanso, + 60 s de troca por exercício, arredondada para minutos; num superset, o descanso somado entra uma vez por rodada (`RN-SAU-TREINO-013`). Duração informada à mão (`RN-SAU-TREINO-001`) prevalece sobre a calculada. | pedido (2026-12-09; referência "Est. 58m") | RF-SAU-TREINO-015 |
| RN-SAU-TREINO-016 | **Copiar treino ou plano** para outro membro cria uma **cópia independente** no perfil do destino (treinos, séries, descansos e supersets; sem sessões nem recordes), registrando origem e autor. O destino segue `RN-SAU-TREINO-002`: outro adulto, dependente de quem é responsável, ou o próprio perfil. Na cópia para dependente, as cargas alvo vão em branco para o responsável ajustar. Exercícios personalizados da família são compartilhados, não copiados (`RN-SAU-EXERCICIO-003`). | derivado (contexto familiar, 2026-12-09); (decidido em 2026-12-09, SAU-P-22) | RF-SAU-TREINO-016 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Treino sem exercícios | "Adicione ao menos um exercício." |
| Exercício sem repetições nem duração | "Informe repetições ou duração." |
| Sem treinos | "Nenhum treino ainda." |
| Plano sem dias | "Adicione ao menos um treino ao plano." |
| Superset com exercício não consecutivo | "Os exercícios de um superset ficam juntos. Mova-os para ficarem em sequência." |
| Cópia concluída | "Plano copiado para {membro}. As mudanças daqui em diante não se propagam." |
