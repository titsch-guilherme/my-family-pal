---
id: ESP-FILA-WEB-IDF
status: gerado
afeta: [web-app]
atualizado: 2026-12-23
---

# Fila de `web-app` — 01-identidade-e-familia

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `web-app` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> web-app "em implementação" --responsavel <quem>`) e siga a spec.

## Design system (web-app)

Implemente antes das telas que os usam (podem ser feitos em paralelo entre si).

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| Accordion | [Accordion/web-app.md](../../00-design-system/Accordion/web-app.md) | a atualizar | pronta |
| ActionDock | [ActionDock/web-app.md](../../00-design-system/ActionDock/web-app.md) | implementada | pronta |
| Avatar | [Avatar/web-app.md](../../00-design-system/Avatar/web-app.md) | em implementação | pronta |
| Badge | [Badge/web-app.md](../../00-design-system/Badge/web-app.md) | em implementação | pronta |
| Banner | [Banner/web-app.md](../../00-design-system/Banner/web-app.md) | em implementação | pronta |
| Button | [Button/web-app.md](../../00-design-system/Button/web-app.md) | em implementação | pronta |
| Card | [Card/web-app.md](../../00-design-system/Card/web-app.md) | a atualizar | pronta |
| Checkbox | [Checkbox/web-app.md](../../00-design-system/Checkbox/web-app.md) | em implementação | pronta |
| EmptyState | [EmptyState/web-app.md](../../00-design-system/EmptyState/web-app.md) | em implementação | pronta |
| Field | [Field/web-app.md](../../00-design-system/Field/web-app.md) | em implementação | pronta |
| IconButton | [IconButton/web-app.md](../../00-design-system/IconButton/web-app.md) | em implementação | pronta |
| ListItem | [ListItem/web-app.md](../../00-design-system/ListItem/web-app.md) | em implementação | pronta |
| NavigationRail | [NavigationRail/web-app.md](../../00-design-system/NavigationRail/web-app.md) | a atualizar | pronta |
| ProgressBar | [ProgressBar/web-app.md](../../00-design-system/ProgressBar/web-app.md) | em implementação | pronta |
| SegmentedControl | [SegmentedControl/web-app.md](../../00-design-system/SegmentedControl/web-app.md) | a fazer | pronta |
| Sheet | [Sheet/web-app.md](../../00-design-system/Sheet/web-app.md) | a atualizar | pronta |
| Skeleton | [Skeleton/web-app.md](../../00-design-system/Skeleton/web-app.md) | implementada | pronta |
| Snackbar | [Snackbar/web-app.md](../../00-design-system/Snackbar/web-app.md) | a atualizar | pronta |
| TabBar | [TabBar/web-app.md](../../00-design-system/TabBar/web-app.md) | em implementação | pronta |
| TopBar | [TopBar/web-app.md](../../00-design-system/TopBar/web-app.md) | em implementação | pronta |

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-IDF-AUTH-005 | Destino após o login | [spec](../autenticacao-google/RF-IDF-AUTH-005/web-app.md) | a atualizar | pronta |  |
| 2 | RF-IDF-AUTH-006 | Sessão mantida entre aberturas | [spec](../autenticacao-google/RF-IDF-AUTH-006/web-app.md) | implementada | pronta | Claude (thread Manter sessão do web-app ao abrir link) |
| 3 | RF-IDF-AUTH-008 | Sair da conta | [spec](../autenticacao-google/RF-IDF-AUTH-008/web-app.md) | a atualizar | pronta |  |
| 4 | RF-IDF-AUTH-009 | Login no web-app | [spec](../autenticacao-google/RF-IDF-AUTH-009/web-app.md) | a atualizar | pronta |  |
| 5 | RF-IDF-AUTH-010 | Excluir conta (item "Excluir conta" no perfil) | [spec](../autenticacao-google/RF-IDF-AUTH-010/web-app.md) | a atualizar | pronta |  |
| 6 | RF-IDF-AUTH-011 | Aceitar Termos de Uso e Política de Privacidade no primeiro acesso | [spec](../autenticacao-google/RF-IDF-AUTH-011/web-app.md) | a atualizar | pronta |  |
| 7 | RF-IDF-FAMILIA-001 | Criar a primeira família | [spec](../gestao-de-familia/RF-IDF-FAMILIA-001/web-app.md) | implementada | pronta |  |
| 8 | RF-IDF-FAMILIA-002 | Tela Família (gerenciar membros) | [spec](../gestao-de-familia/RF-IDF-FAMILIA-002/web-app.md) | a atualizar | pronta |  |
| 9 | RF-IDF-FAMILIA-003 | Nome da família | [spec](../gestao-de-familia/RF-IDF-FAMILIA-003/web-app.md) | a atualizar | pronta |  |
| 10 | RF-IDF-FAMILIA-004 | Promover membro a administrador | [spec](../gestao-de-familia/RF-IDF-FAMILIA-004/web-app.md) | a atualizar | pronta |  |
| 11 | RF-IDF-FAMILIA-005 | Deixar de ser administrador (rebaixar) | [spec](../gestao-de-familia/RF-IDF-FAMILIA-005/web-app.md) | a atualizar | pronta |  |
| 12 | RF-IDF-FAMILIA-006 | Remover membro adulto | [spec](../gestao-de-familia/RF-IDF-FAMILIA-006/web-app.md) | a atualizar | pronta |  |
| 13 | RF-IDF-FAMILIA-007 | Remover perfil de dependente | [spec](../gestao-de-familia/RF-IDF-FAMILIA-007/web-app.md) | a atualizar | pronta |  |
| 14 | RF-IDF-FAMILIA-008 | Sair da família (item no perfil, ao lado de "Excluir conta", `RF-IDF-AUTH-010`) | [spec](../gestao-de-familia/RF-IDF-FAMILIA-008/web-app.md) | a atualizar | pronta |  |
| 15 | RF-IDF-MEMBRO-001 | Adicionar dependente (com aviso ao marcar "dependente", proposto) | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-001/web-app.md) | a atualizar | pronta |  |
| 16 | RF-IDF-MEMBRO-002 | Perfil do dependente | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-002/web-app.md) | a atualizar | pronta |  |
| 17 | RF-IDF-MEMBRO-005 | Uso do app pelo dependente com conta vinculada | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-005/web-app.md) | a fazer | pronta |  |
| 18 | RF-IDF-MEMBRO-006 | Desvincular conta Google do dependente | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-006/web-app.md) | a atualizar | pronta |  |
| 19 | RF-IDF-MEMBRO-007 | Converter perfil de dependente em adulto | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-007/web-app.md) | a atualizar | pronta |  |
| 20 | RF-IDF-MEMBRO-008 | Perfil de membro adulto | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-008/web-app.md) | a atualizar | pronta | thread de configuração do 01 |
| 21 | RF-IDF-MEMBRO-009 | Editar nome de exibição | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-009/web-app.md) | a atualizar | pronta |  |
| 22 | RF-IDF-MEMBRO-010 | Ações conforme papel, em todos os canais | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-010/web-app.md) | a atualizar | pronta |  |
| 23 | RF-IDF-MEMBRO-011 | Idioma do app escolhido pelo usuário | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-011/web-app.md) | a atualizar | pronta | thread de configuração do 01 |
| 24 | RF-IDF-MEMBRO-012 | Unidades de medida do usuário (modos simples e granular) | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-012/web-app.md) | a atualizar | pronta | thread de configuração do 01 |
| 25 | RF-IDF-CONVITE-001 | Adicionar membro: nome e "É dependente" (com aviso ao marcar, `RF-IDF-MEMBRO-001`) | [spec](../convites/RF-IDF-CONVITE-001/web-app.md) | a atualizar | pronta |  |
| 26 | RF-IDF-CONVITE-003 | Membro pendente após compartilhar | [spec](../convites/RF-IDF-CONVITE-003/web-app.md) | a atualizar | pronta |  |
| 27 | RF-IDF-CONVITE-006 | Compartilhar de novo um convite pendente | [spec](../convites/RF-IDF-CONVITE-006/web-app.md) | a atualizar | pronta |  |
| 28 | RF-IDF-CONVITE-007 | Cancelar convite pendente | [spec](../convites/RF-IDF-CONVITE-007/web-app.md) | a atualizar | pronta |  |
| 29 | RF-IDF-CONVITE-008 | Gerar novo convite após expirar | [spec](../convites/RF-IDF-CONVITE-008/web-app.md) | a atualizar | pronta |  |
| 30 | RF-IDF-CONVITE-009 | Tela de aceite: convite válido | [spec](../convites/RF-IDF-CONVITE-009/web-app.md) | a atualizar | pronta |  |
| 31 | RF-IDF-CONVITE-010 | Aceitar convite | [spec](../convites/RF-IDF-CONVITE-010/web-app.md) | a atualizar | pronta |  |
| 32 | RF-IDF-CONVITE-011 | Convite indisponível (expirado, usado, cancelado ou inexistente) | [spec](../convites/RF-IDF-CONVITE-011/web-app.md) | a atualizar | pronta |  |
| 33 | RF-IDF-CONVITE-012 | Convidado já é membro desta família | [spec](../convites/RF-IDF-CONVITE-012/web-app.md) | a atualizar | pronta |  |
| 34 | RF-IDF-CONVITE-013 | Convidado já é membro de outra família | [spec](../convites/RF-IDF-CONVITE-013/web-app.md) | a atualizar | pronta |  |
| 35 | RF-IDF-CONVITE-015 | Compartilhar convite no web-app | [spec](../convites/RF-IDF-CONVITE-015/web-app.md) | a atualizar | pronta |  |
| 36 | RF-IDF-SOBRE-001 | Link "Sobre o app" na tela Família | [spec](../sobre-o-app/RF-IDF-SOBRE-001/web-app.md) | a fazer | pronta |  |
| 37 | RF-IDF-SOBRE-002 | Tela Sobre o app | [spec](../sobre-o-app/RF-IDF-SOBRE-002/web-app.md) | a fazer | pronta |  |
| 38 | RF-IDF-SOBRE-003 | Termos de Uso e Política de Privacidade a partir do app | [spec](../sobre-o-app/RF-IDF-SOBRE-003/web-app.md) | a fazer | pronta |  |
| 39 | RF-IDF-SOBRE-004 | Licenças de código aberto | [spec](../sobre-o-app/RF-IDF-SOBRE-004/web-app.md) | a fazer | pronta |  |
| 40 | RF-IDF-SOBRE-005 | Atribuições de dados e conteúdo | [spec](../sobre-o-app/RF-IDF-SOBRE-005/web-app.md) | a fazer | pronta |  |
| 41 | RF-IDF-SOBRE-006 | Perguntas frequentes sobre as funcionalidades | [spec](../sobre-o-app/RF-IDF-SOBRE-006/web-app.md) | a fazer | pronta |  |
| 42 | RF-IDF-SENHA-001 | Criar conta com e-mail e senha | [spec](../autenticacao-email-senha/RF-IDF-SENHA-001/web-app.md) | a fazer | pronta |  |
| 43 | RF-IDF-SENHA-002 | Confirmar o e-mail com código | [spec](../autenticacao-email-senha/RF-IDF-SENHA-002/web-app.md) | a fazer | pronta |  |
| 44 | RF-IDF-SENHA-003 | Entrar com e-mail e senha | [spec](../autenticacao-email-senha/RF-IDF-SENHA-003/web-app.md) | a fazer | pronta |  |
| 45 | RF-IDF-SENHA-004 | Esqueci minha senha | [spec](../autenticacao-email-senha/RF-IDF-SENHA-004/web-app.md) | a fazer | pronta |  |
| 46 | RF-IDF-SENHA-005 | Regras de senha | [spec](../autenticacao-email-senha/RF-IDF-SENHA-005/web-app.md) | a fazer | pronta |  |
| 47 | RF-IDF-SENHA-006 | Bloqueio por tentativas | [spec](../autenticacao-email-senha/RF-IDF-SENHA-006/web-app.md) | a fazer | pronta |  |
| 48 | RF-IDF-SENHA-007 | Trocar a senha no perfil | [spec](../autenticacao-email-senha/RF-IDF-SENHA-007/web-app.md) | a fazer | pronta |  |
| 49 | RF-IDF-SENHA-009 | Toggle no servidor e na interface, em dev e prod | [spec](../autenticacao-email-senha/RF-IDF-SENHA-009/web-app.md) | a fazer | pronta |  |
| 50 | RF-IDF-TESTE-002 | Conta de teste entra pelo login de e-mail e senha do produto | [spec](../login-de-teste/RF-IDF-TESTE-002/web-app.md) | a fazer | pronta |  |
| 51 | RF-IDF-TESTE-003 | Contas de teste só em dev e só com o toggle ligado | [spec](../login-de-teste/RF-IDF-TESTE-003/web-app.md) | a fazer | pronta |  |
