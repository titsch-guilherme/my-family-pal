---
id: RN-BKO-VISAO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia]
afeta: [web-admin-app, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-13
---

# regras-de-negocio — visao-do-usuario-e-da-familia

Dados pessoais, de saúde e de dependentes: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-VISAO-001 | **Busca:** por e-mail exato, identificador (usuário, família ou membro) ou parte do nome (mínimo de 3 letras); até 20 resultados por página. O termo buscado vai para a trilha de auditoria, nunca para a telemetria (RUM, GA4) nem para logs operacionais. | versão de 2026-12-07; RNF-ADMIN-PRIV-002 | RF-BKO-VISAO-001 |
| RN-BKO-VISAO-002 | **Motivo:** abrir a ficha de um usuário ou de uma família pede um motivo (categoria de uma lista: atendimento, privacidade, abuso, correção de dados, outro; e um texto de até 200 caracteres, que pode ser o número do caso). O motivo vale para aquela família por 30 minutos, em todos os canais, e é gravado em cada registro de auditoria. | RNF-PRIV-013 | RF-BKO-VISAO-002, -003 |
| RN-BKO-VISAO-003 | **Ficha do usuário:** nome, e-mail da conta Google, identificadores, criação, último acesso, estado (Ativo ou Bloqueado), idioma, unidade de medida, família e papel, sessões ativas (tipo de aparelho e último uso, sem IP completo). | pedido (2026-12-13) | RF-BKO-VISAO-002 |
| RN-BKO-VISAO-004 | **Ficha da família:** nome, criação, estado, membros (tipo, papel, situação, conta vinculada ou não, responsáveis dos dependentes), convites pendentes sem o link e, por módulo, os dados da família (cardápio da semana e semanas anteriores, receitas, alimentos próprios) e de cada membro. A ficha é só leitura. | pedido (2026-12-13) | RF-BKO-VISAO-003, -004 |
| RN-BKO-VISAO-005 | **Dado sensível:** são dados de saúde as metas de macros, restrições alimentares, diário alimentar, plano de treino, histórico de treinos, objetivos, progresso e avaliações corporais; e é dado de dependente qualquer dado de um membro dependente. Eles chegam escondidos e só são mostrados depois de "Revelar" com motivo, por operador com papel Suporte ou Administrador da plataforma; a revelação vale 30 minutos para aquele membro e é auditada com o que foi revelado. Conversas com o assistente nunca são mostradas. | [sugestão BKO-P-14]; RNF-PRIV-013 | RF-BKO-VISAO-004, -005 |
| RN-BKO-VISAO-006 | **Linha do tempo:** eventos de domínio da família e da conta (dos três serviços) e ações de operadores, do mais recente para o mais antigo, com filtros por tipo (conta e acesso, família, alimentação, saúde, equipe). Mostra o fato e quem fez, nunca o valor de um dado sensível. Guarda os últimos 12 meses. | derivado | RF-BKO-VISAO-006 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Nada encontrado | "Nenhuma conta ou família encontrada." |
| Dado escondido | "Dado de saúde escondido. Revele só se precisar para o atendimento." |
| Família sem administrador | "Família sem administrador ativo." |
