---
id: ESP-FILA-AND-IDF
status: gerado
afeta: [app-android]
atualizado: 2026-12-23
---

# Fila de `app-android` — 01-identidade-e-familia

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `app-android` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> app-android "em implementação" --responsavel <quem>`) e siga a spec.

## Design system (app-android)

Implemente antes das telas que os usam (podem ser feitos em paralelo entre si).

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| Accordion | [Accordion/app-android.md](../../00-design-system/Accordion/app-android.md) | em implementação | pronta |
| ActionDock | [ActionDock/app-android.md](../../00-design-system/ActionDock/app-android.md) | a atualizar | pronta |
| Avatar | [Avatar/app-android.md](../../00-design-system/Avatar/app-android.md) | em implementação | pronta |
| Badge | [Badge/app-android.md](../../00-design-system/Badge/app-android.md) | em implementação | pronta |
| Banner | [Banner/app-android.md](../../00-design-system/Banner/app-android.md) | em implementação | pronta |
| Button | [Button/app-android.md](../../00-design-system/Button/app-android.md) | em implementação | pronta |
| Card | [Card/app-android.md](../../00-design-system/Card/app-android.md) | a atualizar | pronta |
| Checkbox | [Checkbox/app-android.md](../../00-design-system/Checkbox/app-android.md) | em implementação | pronta |
| EmptyState | [EmptyState/app-android.md](../../00-design-system/EmptyState/app-android.md) | em implementação | pronta |
| Field | [Field/app-android.md](../../00-design-system/Field/app-android.md) | em implementação | pronta |
| IconButton | [IconButton/app-android.md](../../00-design-system/IconButton/app-android.md) | em implementação | pronta |
| ListItem | [ListItem/app-android.md](../../00-design-system/ListItem/app-android.md) | em implementação | pronta |
| NavigationRail | [NavigationRail/app-android.md](../../00-design-system/NavigationRail/app-android.md) | a atualizar | pronta |
| ProgressBar | [ProgressBar/app-android.md](../../00-design-system/ProgressBar/app-android.md) | em implementação | pronta |
| SegmentedControl | [SegmentedControl/app-android.md](../../00-design-system/SegmentedControl/app-android.md) | a fazer | pronta |
| Sheet | [Sheet/app-android.md](../../00-design-system/Sheet/app-android.md) | a atualizar | pronta |
| Skeleton | [Skeleton/app-android.md](../../00-design-system/Skeleton/app-android.md) | a fazer | pronta |
| Snackbar | [Snackbar/app-android.md](../../00-design-system/Snackbar/app-android.md) | a atualizar | pronta |
| TabBar | [TabBar/app-android.md](../../00-design-system/TabBar/app-android.md) | em implementação | pronta |
| TopBar | [TopBar/app-android.md](../../00-design-system/TopBar/app-android.md) | em implementação | pronta |

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-IDF-AUTH-001 | Splash padrão do sistema operacional | [spec](../autenticacao-google/RF-IDF-AUTH-001/app-android.md) | implementada | pronta |  |
| 2 | RF-IDF-AUTH-002 | Tela de introdução | [spec](../autenticacao-google/RF-IDF-AUTH-002/app-android.md) | a atualizar | pronta |  |
| 3 | RF-IDF-AUTH-003 | Entrar com conta Google | [spec](../autenticacao-google/RF-IDF-AUTH-003/app-android.md) | a atualizar | pronta |  |
| 4 | RF-IDF-AUTH-005 | Destino após o login | [spec](../autenticacao-google/RF-IDF-AUTH-005/app-android.md) | a atualizar | pronta |  |
| 5 | RF-IDF-AUTH-006 | Sessão mantida entre aberturas | [spec](../autenticacao-google/RF-IDF-AUTH-006/app-android.md) | implementada | pronta |  |
| 6 | RF-IDF-AUTH-007 | Login cancelado ou com falha | [spec](../autenticacao-google/RF-IDF-AUTH-007/app-android.md) | a atualizar | pronta |  |
| 7 | RF-IDF-AUTH-008 | Sair da conta | [spec](../autenticacao-google/RF-IDF-AUTH-008/app-android.md) | a atualizar | pronta |  |
| 8 | RF-IDF-AUTH-010 | Excluir conta (item "Excluir conta" no perfil) | [spec](../autenticacao-google/RF-IDF-AUTH-010/app-android.md) | a atualizar | pronta |  |
| 9 | RF-IDF-AUTH-011 | Aceitar Termos de Uso e Política de Privacidade no primeiro acesso | [spec](../autenticacao-google/RF-IDF-AUTH-011/app-android.md) | a atualizar | pronta |  |
| 10 | RF-IDF-FAMILIA-001 | Criar a primeira família | [spec](../gestao-de-familia/RF-IDF-FAMILIA-001/app-android.md) | a atualizar | pronta |  |
| 11 | RF-IDF-FAMILIA-002 | Tela Família (gerenciar membros) | [spec](../gestao-de-familia/RF-IDF-FAMILIA-002/app-android.md) | a atualizar | pronta |  |
| 12 | RF-IDF-FAMILIA-003 | Nome da família | [spec](../gestao-de-familia/RF-IDF-FAMILIA-003/app-android.md) | a atualizar | pronta |  |
| 13 | RF-IDF-FAMILIA-004 | Promover membro a administrador | [spec](../gestao-de-familia/RF-IDF-FAMILIA-004/app-android.md) | a atualizar | pronta |  |
| 14 | RF-IDF-FAMILIA-005 | Deixar de ser administrador (rebaixar) | [spec](../gestao-de-familia/RF-IDF-FAMILIA-005/app-android.md) | a atualizar | pronta |  |
| 15 | RF-IDF-FAMILIA-006 | Remover membro adulto | [spec](../gestao-de-familia/RF-IDF-FAMILIA-006/app-android.md) | a atualizar | pronta |  |
| 16 | RF-IDF-FAMILIA-007 | Remover perfil de dependente | [spec](../gestao-de-familia/RF-IDF-FAMILIA-007/app-android.md) | a atualizar | pronta |  |
| 17 | RF-IDF-FAMILIA-008 | Sair da família (item no perfil, ao lado de "Excluir conta", `RF-IDF-AUTH-010`) | [spec](../gestao-de-familia/RF-IDF-FAMILIA-008/app-android.md) | a atualizar | pronta |  |
| 18 | RF-IDF-MEMBRO-001 | Adicionar dependente (com aviso ao marcar "dependente", proposto) | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-001/app-android.md) | a atualizar | pronta |  |
| 19 | RF-IDF-MEMBRO-002 | Perfil do dependente | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-002/app-android.md) | a atualizar | pronta |  |
| 20 | RF-IDF-MEMBRO-004 | Conta Google opcional do dependente | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-004/app-android.md) | a atualizar | pronta |  |
| 21 | RF-IDF-MEMBRO-005 | Uso do app pelo dependente com conta vinculada | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-005/app-android.md) | a atualizar | pronta |  |
| 22 | RF-IDF-MEMBRO-006 | Desvincular conta Google do dependente | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-006/app-android.md) | a atualizar | pronta |  |
| 23 | RF-IDF-MEMBRO-007 | Converter perfil de dependente em adulto | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-007/app-android.md) | a atualizar | pronta |  |
| 24 | RF-IDF-MEMBRO-008 | Perfil de membro adulto | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-008/app-android.md) | a atualizar | pronta |  |
| 25 | RF-IDF-MEMBRO-009 | Editar nome de exibição | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-009/app-android.md) | a atualizar | pronta |  |
| 26 | RF-IDF-MEMBRO-010 | Ações conforme papel, em todos os canais | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-010/app-android.md) | a atualizar | pronta |  |
| 27 | RF-IDF-MEMBRO-011 | Idioma do app escolhido pelo usuário | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-011/app-android.md) | a fazer | pronta |  |
| 28 | RF-IDF-MEMBRO-012 | Unidades de medida do usuário (modos simples e granular) | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-012/app-android.md) | a fazer | pronta |  |
| 29 | RF-IDF-CONVITE-001 | Adicionar membro: nome e "É dependente" (com aviso ao marcar, `RF-IDF-MEMBRO-001`) | [spec](../convites/RF-IDF-CONVITE-001/app-android.md) | a atualizar | pronta |  |
| 30 | RF-IDF-CONVITE-002 | Compartilhar convite pela folha nativa | [spec](../convites/RF-IDF-CONVITE-002/app-android.md) | a atualizar | pronta |  |
| 31 | RF-IDF-CONVITE-003 | Membro pendente após compartilhar | [spec](../convites/RF-IDF-CONVITE-003/app-android.md) | a atualizar | pronta |  |
| 32 | RF-IDF-CONVITE-004 | Abertura do link (app instalado ou não) | [spec](../convites/RF-IDF-CONVITE-004/app-android.md) | a atualizar | pronta |  |
| 33 | RF-IDF-CONVITE-006 | Compartilhar de novo um convite pendente | [spec](../convites/RF-IDF-CONVITE-006/app-android.md) | a atualizar | pronta |  |
| 34 | RF-IDF-CONVITE-007 | Cancelar convite pendente | [spec](../convites/RF-IDF-CONVITE-007/app-android.md) | a atualizar | pronta |  |
| 35 | RF-IDF-CONVITE-008 | Gerar novo convite após expirar | [spec](../convites/RF-IDF-CONVITE-008/app-android.md) | a atualizar | pronta |  |
| 36 | RF-IDF-CONVITE-009 | Tela de aceite: convite válido | [spec](../convites/RF-IDF-CONVITE-009/app-android.md) | a atualizar | pronta |  |
| 37 | RF-IDF-CONVITE-010 | Aceitar convite | [spec](../convites/RF-IDF-CONVITE-010/app-android.md) | a atualizar | pronta |  |
| 38 | RF-IDF-CONVITE-011 | Convite indisponível (expirado, usado, cancelado ou inexistente) | [spec](../convites/RF-IDF-CONVITE-011/app-android.md) | a atualizar | pronta |  |
| 39 | RF-IDF-CONVITE-012 | Convidado já é membro desta família | [spec](../convites/RF-IDF-CONVITE-012/app-android.md) | a atualizar | pronta |  |
| 40 | RF-IDF-CONVITE-013 | Convidado já é membro de outra família | [spec](../convites/RF-IDF-CONVITE-013/app-android.md) | a atualizar | pronta |  |
| 41 | RF-IDF-CONVITE-014 | Convite de vínculo de conta Google a perfil de dependente | [spec](../convites/RF-IDF-CONVITE-014/app-android.md) | a atualizar | pronta |  |
| 42 | RF-IDF-SOBRE-001 | Link "Sobre o app" na tela Família | [spec](../sobre-o-app/RF-IDF-SOBRE-001/app-android.md) | a fazer | pronta |  |
| 43 | RF-IDF-SOBRE-002 | Tela Sobre o app | [spec](../sobre-o-app/RF-IDF-SOBRE-002/app-android.md) | a fazer | pronta |  |
| 44 | RF-IDF-SOBRE-003 | Termos de Uso e Política de Privacidade a partir do app | [spec](../sobre-o-app/RF-IDF-SOBRE-003/app-android.md) | a fazer | pronta |  |
| 45 | RF-IDF-SOBRE-004 | Licenças de código aberto | [spec](../sobre-o-app/RF-IDF-SOBRE-004/app-android.md) | a fazer | pronta |  |
| 46 | RF-IDF-SOBRE-005 | Atribuições de dados e conteúdo | [spec](../sobre-o-app/RF-IDF-SOBRE-005/app-android.md) | a fazer | pronta |  |
| 47 | RF-IDF-SOBRE-006 | Perguntas frequentes sobre as funcionalidades | [spec](../sobre-o-app/RF-IDF-SOBRE-006/app-android.md) | a fazer | pronta |  |
| 48 | RF-IDF-SENHA-001 | Criar conta com e-mail e senha | [spec](../autenticacao-email-senha/RF-IDF-SENHA-001/app-android.md) | a fazer | pronta |  |
| 49 | RF-IDF-SENHA-002 | Confirmar o e-mail com código | [spec](../autenticacao-email-senha/RF-IDF-SENHA-002/app-android.md) | a fazer | pronta |  |
| 50 | RF-IDF-SENHA-003 | Entrar com e-mail e senha | [spec](../autenticacao-email-senha/RF-IDF-SENHA-003/app-android.md) | a fazer | pronta |  |
| 51 | RF-IDF-SENHA-004 | Esqueci minha senha | [spec](../autenticacao-email-senha/RF-IDF-SENHA-004/app-android.md) | a fazer | pronta |  |
| 52 | RF-IDF-SENHA-005 | Regras de senha | [spec](../autenticacao-email-senha/RF-IDF-SENHA-005/app-android.md) | a fazer | pronta |  |
| 53 | RF-IDF-SENHA-006 | Bloqueio por tentativas | [spec](../autenticacao-email-senha/RF-IDF-SENHA-006/app-android.md) | a fazer | pronta |  |
| 54 | RF-IDF-SENHA-007 | Trocar a senha no perfil | [spec](../autenticacao-email-senha/RF-IDF-SENHA-007/app-android.md) | a fazer | pronta |  |
| 55 | RF-IDF-SENHA-009 | Toggle no servidor e na interface, em dev e prod | [spec](../autenticacao-email-senha/RF-IDF-SENHA-009/app-android.md) | a fazer | pronta |  |
| 56 | RF-IDF-TESTE-002 | Conta de teste entra pelo login de e-mail e senha do produto | [spec](../login-de-teste/RF-IDF-TESTE-002/app-android.md) | a fazer | pronta |  |
| 57 | RF-IDF-TESTE-003 | Contas de teste só em dev e só com o toggle ligado | [spec](../login-de-teste/RF-IDF-TESTE-003/app-android.md) | a fazer | pronta |  |
