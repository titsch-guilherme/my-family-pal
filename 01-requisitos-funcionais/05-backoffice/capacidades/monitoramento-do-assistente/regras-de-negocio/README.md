---
id: RN-BKO-ASSIST
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/monitoramento-do-assistente]
afeta: [web-admin-app, api-agente]
atualizado: 2026-12-07
---

# regras-de-negocio — monitoramento-do-assistente

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-ASSIST-001 | A **fonte** é o registro de auditoria definido em `RN-IA-LIMITES-010` (data/hora, usuário do chat, família, ferramenta, membro-alvo, resumo minimizado dos parâmetros, nível e momento da confirmação, resultado, identificador da conversa, canal "assistente"). O backoffice só **lê**; não altera, corrige nem apaga registros e não executa ferramentas. | `RN-IA-LIMITES-010` | RF-BKO-ASSIST-001 a -003 |
| RN-BKO-ASSIST-002 | **Acesso por papel:** painel agregado: Suporte, Auditor, Administrador da plataforma. Auditoria detalhada, recusas, suspeitas e revisão por amostra: Auditor e Administrador da plataforma. Curador não acessa. | [sugestão BKO-P-01; decisão adiada pelo responsável, PQ-063] | RF-BKO-ASSIST-005 |
| RN-BKO-ASSIST-003 | **Minimização:** parâmetros de ações sobre dados de saúde e de dependentes aparecem só como tipo de ação e resultado ("meta de macros alterada", "progresso registrado"), sem valores; identificadores no lugar de nomes. O backoffice **não** mostra o texto das conversas nem as respostas do assistente [sugestão BKO-P-08]. | `RN-IA-LIMITES-010`; [sugestão BKO-P-08] | RF-BKO-ASSIST-002, -004 |
| RN-BKO-ASSIST-004 | **Indicadores do painel** [sugestão BKO-P-11]: conversas, ações executadas por ferramenta, taxa de sucesso, recusa e erro por ferramenta, confirmações (apresentadas, aceitas, recusadas, expiradas, `RN-IA-LIMITES-007`), latência (mediana e percentis altos) e custo estimado do modelo. Filtros: período, ferramenta, canal, ambiente. Dados agregados, sem família ou usuário. | [sugestão BKO-P-11] | RF-BKO-ASSIST-001 |
| RN-BKO-ASSIST-005 | **Recusas** (ações negadas pelo serviço de destino, `RN-IA-LIMITES-004`, ou por regra de dependente, `RN-IA-LIMITES-008`) e **tentativas suspeitas** (conteúdo de dado tratado como instrução, `RN-IA-LIMITES-011`) são listadas com data, ferramenta, motivo e identificador da conversa, sem texto completo. | `RN-IA-LIMITES-004`, `-008`, `-011` | RF-BKO-ASSIST-003 |
| RN-BKO-ASSIST-006 | Toda consulta detalhada por família, usuário ou conversa exige **motivo** e é registrada na trilha dos operadores (`RN-BKO-USUARIO-007`): quem consultou, quando, filtros e motivo. | derivado | RF-BKO-ASSIST-002, -005 |
| RN-BKO-ASSIST-007 | **Revisão por amostra** [sugestão BKO-P-08]: o sistema sorteia ações recentes (parâmetros de amostragem a definir); o auditor classifica cada uma como adequada, inadequada ou suspeita e pode anotar. As marcações vão para o relatório de qualidade e podem virar casos de avaliação em `06-qualidade`. | [sugestão BKO-P-08] | RF-BKO-ASSIST-004 |
| RN-BKO-ASSIST-008 | Retenção dos registros de auditoria do assistente e das marcações: definida em privacidade e observabilidade (sugestão: 12 meses). O usuário e o responsável veem as ações em seu nome ou sobre seus dependentes no app (`IA-P-11`), de forma independente do backoffice. | [sugestão BKO-P-10]; `IA-P-11` | RF-BKO-ASSIST-002, -005 |

## Mensagens ao usuário (operador)

| Situação | Mensagem (sugerida) |
|---|---|
| Consulta sem motivo | "Informe o motivo da consulta. Ele fica registrado." |
| Sem permissão | "Seu papel não tem acesso a esta área." |
