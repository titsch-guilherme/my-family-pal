---
id: MOD-SAU
status: rascunho
deriva_de: [00-visao/proposta-de-valor, 00-visao/roadmap, 98-prompt/2026-12-07-001-initial-review.md, 05-design/prototipos/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude]
atualizado: 2026-12-07
---

# 03-saude-e-exercicios

Módulo de saúde e exercícios (fase `VIS-FASE-2` do roadmap): treinos, objetivos e registro de progresso (peso, medidas) de cada membro.

## Visão do módulo

Dar a cada membro um lugar para seus **treinos** e **objetivos**, e um jeito rápido de **registrar o progresso** (peso, medidas, desempenho) ligado a cada objetivo, tudo ligado à rotina da família (pedido, primeira iteração: "cadastro de treinos, cadastro de objetivos e inserir progresso para um objetivo"). O responsável gerencia os dados do menor com autonomia total. Tudo o que existe nas telas também pode ser pedido ao assistente (`VIS-PRI-03`), dentro das permissões de quem pede.

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Treinos por membro, com exercícios (séries, repetições ou duração, carga) | Biblioteca de exercícios pré-cadastrada, vídeos, instruções de execução [sugestão SAU-P-05] |
| Plano semanal de treinos (qual treino em qual dia) | Lembretes e calendário (fase 3 do roadmap) [sugestão SAU-P-03] |
| Registro de sessões de treino realizadas | Integração com relógios e apps de saúde (Apple Saúde, Health Connect) [sugestão SAU-P-13] |
| Objetivos com valor inicial, valor-alvo e prazo opcional (peso, medidas, desempenho) | Fotos de progresso; cálculo de IMC, gordura corporal ou recomendações de saúde |
| Registro e histórico de progresso por objetivo | Registro de peso sem objetivo [sugestão SAU-P-07] |
| Gestão dos dados do menor pelo responsável | Visualização de dados de saúde de um adulto por outro adulto (sem delegação) [sugestão SAU-P-01] |
| Uso de todas as funcionalidades pelo assistente | Planos de treino gerados por IA [sugestão SAU-P-14]; metas de macros (módulo `02-alimentacao`) |

## Atores

| Ator | Quem é | O que faz neste módulo |
|---|---|---|
| Membro adulto / Administrador | Adulto ativo | Gerencia os próprios treinos, objetivos e progresso |
| Responsável | Administrador que gerencia um menor | Gerencia treinos, objetivos e progresso do menor, com autonomia total |
| Menor com conta vinculada | Menor gerenciado que entra no app | Vê os próprios treinos e objetivos, registra o **próprio progresso** e sessões [sugestão IDF-P-09] |
| Assistente | Assistente de IA (`01-requisitos-funcionais/04-assistente-ia`) | Executa as ações do módulo **em nome do usuário do chat, com as permissões dele** |

Complemento à matriz `RN-IDF-MEMBRO-012`:

| Ação | Administrador | Membro adulto | Menor com conta vinculada |
|---|---|---|---|
| Gerenciar os próprios treinos, objetivos e progresso | ✓ | ✓ | só ver; registrar progresso e sessões (s IDF-P-09) |
| Gerenciar treinos, objetivos e progresso de um **menor** | ✓ responsável | ✗ | ✗ |
| Ver ou alterar dados de saúde de outro **adulto** | ✗ (s IDF-P-12, SAU-P-01) | ✗ | ✗ |
| Gerenciar dados de outro adulto por delegação | ✓ se delegado (s SAU-P-02) | ✓ se delegado (s SAU-P-02) | ✗ |
| Usar o assistente com essas ações | ✓ | ✓ | com as mesmas restrições |

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [treinos](capacidades/treinos/README.md) | Treinos com exercícios, plano semanal, sessões realizadas | `RF-SAU-TREINO-001` a `-009` |
| [objetivos](capacidades/objetivos/README.md) | Objetivos com valor inicial, alvo e prazo; estados; % concluído | `RF-SAU-OBJETIVO-001` a `-007` |
| [progresso](capacidades/progresso/README.md) | Registros de progresso por objetivo, histórico e gráfico | `RF-SAU-PROGRESSO-001` a `-006` |

## Estados e termos do módulo

| Termo | Definição curta | Casa da definição |
|---|---|---|
| Treino | Plano de exercícios de um membro (ex.: "Treino A — Peito e tríceps") | `RN-SAU-TREINO-001` |
| Exercício | Item de um treino: nome, séries, repetições **ou** duração, carga opcional | `RN-SAU-TREINO-003` |
| Plano semanal | Atribuição de treinos a dias da semana | `RN-SAU-TREINO-005` |
| Sessão | Execução de um treino em uma data | `RN-SAU-TREINO-006` |
| Objetivo | Resultado desejado com valor inicial, alvo e prazo opcional; estados **Ativo**, **Concluído**, **Arquivado** | `RN-SAU-OBJETIVO-001`, `-005` |
| Registro de progresso | Valor medido em uma data para um objetivo | `RN-SAU-PROGRESSO-001` |
| % concluído | Fração do caminho entre o valor inicial e o alvo já percorrida | `RN-SAU-OBJETIVO-004` |

Termos já definidos em `00-visao/glossario` (seção 4): "meta" é reservado para macros; aqui se usa **objetivo**.

## Dependências

- Módulo `01-identidade-e-familia`: membros, menores, responsável, matriz de permissões.
- Módulo `04-assistente-ia`: catálogo de ferramentas e confirmações (`RN-IA-LIMITES-005`, `-008`, `-009`).
- Módulo `02-alimentacao`: independente; a recomposição corporal liga objetivos a metas de macros apenas pela pessoa que os usa.
- RNF: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`, `internacionalizacao` (unidades), `usabilidade-e-acessibilidade`.
- Arquitetura: `03-arquitetura/01-sistema/03-cqrs-e-eventos`, `03-arquitetura/01-sistema/04-dados` (dados sensíveis).
- Design: `05-design/prototipos/0-prototipo-inicial` (telas `Saude` (Treinos), `Objetivo`, `Assistente`).

## Dados sensíveis

**Todos os dados do módulo são dados de saúde** (peso, medidas, objetivos, treinos) e, no caso de menores, também dados de menores. Quem vê o quê entre adultos, retenção, exportação e exclusão (ao sair da família ou excluir a conta), minimização nos registros de auditoria do assistente e o uso de dados por provedores de modelo seguem `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Nenhuma tela do backoffice exibe esses dados (`05-backoffice`).

## Perguntas em aberto

Nada abaixo está decidido: as sugestões foram usadas nos requisitos marcados com **[sugestão SAU-P-NN]** e precisam de confirmação do responsável pelo produto.

| # | Pergunta | Sugestão registrada | Afeta |
|---|---|---|---|
| SAU-P-01 | Um adulto vê treinos, objetivos e progresso de outro adulto da família (inclusive administradores)? (`IDF-P-12`, `VIS-PQ-06`) | Não: só o próprio membro e, no caso do menor, os responsáveis | `RN-SAU-TREINO-002`, `RN-SAU-OBJETIVO-002`, `RN-SAU-PROGRESSO-002` |
| SAU-P-02 | Um adulto pode gerenciar treinos e objetivos de outro adulto (cenário plausível a validar: um adulto monta o plano de treino do cônjuge)? | Delegação explícita, concedida pelo próprio adulto, revogável e registrada (mesma ideia de `ALI-P-19`) | `RF-SAU-TREINO-009`, `RN-SAU-TREINO-008` |
| SAU-P-03 | O plano semanal tem horário? Há lembretes? O protótipo mostra "Próximo treino · amanhã 18:00" | Plano por dia da semana com horário opcional; lembretes só quando o módulo de calendário/lembretes existir (fase 3) | `RF-SAU-TREINO-006`, `RN-SAU-TREINO-005` |
| SAU-P-04 | O que o botão "Iniciar treino" faz: guia a execução, ou só registra que foi feito? | Nesta fase só registra a sessão (data, treino, duração e cargas opcionais); sem cronômetro guiado | `RF-SAU-TREINO-007`, `RN-SAU-TREINO-006` |
| SAU-P-05 | Há biblioteca de exercícios pré-cadastrados (gerida no backoffice) ou o nome é livre? | Nome livre nesta fase; biblioteca como evolução | `RN-SAU-TREINO-003` |
| SAU-P-06 | Quais tipos de objetivo existem? O protótipo mostra peso corporal, cintura e "Correr 5 km em 28 min" | Três tipos: peso corporal (kg), medida corporal (cm; nome livre, ex.: cintura, quadril) e outro/desempenho (nome e unidade livres) | `RF-SAU-OBJETIVO-002`, `RN-SAU-OBJETIVO-002` |
| SAU-P-07 | Dá para registrar peso ou medida sem objetivo? | Não: todo registro pertence a um objetivo; se não houver, o app e o assistente oferecem criar um | `RF-SAU-PROGRESSO-005` |
| SAU-P-08 | Mais de um registro por dia no mesmo objetivo? | Permitido; o valor atual é o registro de data mais recente (em empate, o último criado) | `RN-SAU-PROGRESSO-003` |
| SAU-P-09 | Unidades: o produto é em português, mas a família pode morar em país com unidades imperiais (lb, in) | Só métrico (kg, cm) nesta fase; unidade imperial depende de `02-requisitos-nao-funcionais/01-sistema/internacionalizacao` | `RN-SAU-OBJETIVO-002`, `RN-SAU-PROGRESSO-001` |
| SAU-P-10 | O objetivo é concluído sozinho ao atingir o alvo? | O app avisa e oferece concluir; o usuário decide. Alvo atingido sem conclusão não muda o estado | `RF-SAU-OBJETIVO-005`, `RN-SAU-OBJETIVO-005` |
| SAU-P-11 | Há restrições para objetivos de peso de menores (ex.: perder peso)? | Sem restrição técnica; o responsável decide; exibir o aviso de que o app não substitui profissional de saúde. Decisão de produto e privacidade | `RF-SAU-OBJETIVO-007`, `RN-SAU-OBJETIVO-009` |
| SAU-P-12 | Excluir um objetivo apaga o histórico de progresso dele? Qual o nível de confirmação? | Apaga; a tela diz quantos registros serão apagados e oferece "Arquivar" como alternativa. Confirmação: simples se só houver o registro inicial, **reforçada** se houver outros registros (`RN-SAU-OBJETIVO-007`; já refletido no catálogo de ferramentas) | `RF-SAU-OBJETIVO-006`, `RN-SAU-OBJETIVO-007` |
| SAU-P-13 | Integração com Apple Saúde / Health Connect e balanças inteligentes? | Fora desta fase | escopo |
| SAU-P-14 | O assistente pode sugerir ou montar planos de treino? | Fora desta fase: ele só registra o que o usuário define | escopo |
