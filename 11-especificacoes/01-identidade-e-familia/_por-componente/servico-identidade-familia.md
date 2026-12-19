---
id: ESP-FILA-ID-FAM-IDF
status: gerado
afeta: [servico-identidade-familia]
atualizado: 2026-12-19
---

# Fila de `servico-identidade-familia` — 01-identidade-e-familia

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `servico-identidade-familia` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> servico-identidade-familia "em implementação" --responsavel <quem>`) e siga a spec.

## Pré-requisitos

- Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README.

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-IDF-AUTH-003 | Entrar com conta Google | [spec](../autenticacao-google/RF-IDF-AUTH-003/servico-identidade-familia.md) | a atualizar | pronta |  |
| 2 | RF-IDF-AUTH-004 | Criação da conta no primeiro acesso | [spec](../autenticacao-google/RF-IDF-AUTH-004/servico-identidade-familia.md) | implementada | pronta |  |
| 3 | RF-IDF-AUTH-005 | Destino após o login | [spec](../autenticacao-google/RF-IDF-AUTH-005/servico-identidade-familia.md) | a atualizar | pronta |  |
| 4 | RF-IDF-AUTH-006 | Sessão mantida entre aberturas | [spec](../autenticacao-google/RF-IDF-AUTH-006/servico-identidade-familia.md) | implementada | pronta | Claude (thread Manter sessão do web-app ao abrir link) |
| 5 | RF-IDF-AUTH-010 | Excluir conta (item "Excluir conta" no perfil) | [spec](../autenticacao-google/RF-IDF-AUTH-010/servico-identidade-familia.md) | implementada | pronta |  |
| 6 | RF-IDF-AUTH-011 | Aceitar Termos de Uso e Política de Privacidade no primeiro acesso | [spec](../autenticacao-google/RF-IDF-AUTH-011/servico-identidade-familia.md) | a atualizar | pronta |  |
| 7 | RF-IDF-FAMILIA-001 | Criar a primeira família | [spec](../gestao-de-familia/RF-IDF-FAMILIA-001/servico-identidade-familia.md) | implementada | pronta |  |
| 8 | RF-IDF-FAMILIA-002 | Tela Família (gerenciar membros) | [spec](../gestao-de-familia/RF-IDF-FAMILIA-002/servico-identidade-familia.md) | a atualizar | pronta |  |
| 9 | RF-IDF-FAMILIA-003 | Nome da família | [spec](../gestao-de-familia/RF-IDF-FAMILIA-003/servico-identidade-familia.md) | implementada | pronta |  |
| 10 | RF-IDF-FAMILIA-004 | Promover membro a administrador | [spec](../gestao-de-familia/RF-IDF-FAMILIA-004/servico-identidade-familia.md) | implementada | pronta |  |
| 11 | RF-IDF-FAMILIA-005 | Deixar de ser administrador (rebaixar) | [spec](../gestao-de-familia/RF-IDF-FAMILIA-005/servico-identidade-familia.md) | implementada | pronta |  |
| 12 | RF-IDF-FAMILIA-006 | Remover membro adulto | [spec](../gestao-de-familia/RF-IDF-FAMILIA-006/servico-identidade-familia.md) | implementada | pronta |  |
| 13 | RF-IDF-FAMILIA-007 | Remover perfil de dependente | [spec](../gestao-de-familia/RF-IDF-FAMILIA-007/servico-identidade-familia.md) | implementada | pronta |  |
| 14 | RF-IDF-FAMILIA-008 | Sair da família (item no perfil, ao lado de "Excluir conta", `RF-IDF-AUTH-010`) | [spec](../gestao-de-familia/RF-IDF-FAMILIA-008/servico-identidade-familia.md) | implementada | pronta |  |
| 15 | RF-IDF-MEMBRO-001 | Adicionar dependente (com aviso ao marcar "dependente", proposto) | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-001/servico-identidade-familia.md) | implementada | pronta |  |
| 16 | RF-IDF-MEMBRO-002 | Perfil do dependente | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-002/servico-identidade-familia.md) | implementada | pronta |  |
| 17 | RF-IDF-MEMBRO-003 | Autonomia total do responsável sobre os dados do dependente | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-003/servico-identidade-familia.md) | implementada | pronta |  |
| 18 | RF-IDF-MEMBRO-004 | Conta Google opcional do dependente | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-004/servico-identidade-familia.md) | implementada | pronta |  |
| 19 | RF-IDF-MEMBRO-005 | Uso do app pelo dependente com conta vinculada | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-005/servico-identidade-familia.md) | implementada | pronta |  |
| 20 | RF-IDF-MEMBRO-006 | Desvincular conta Google do dependente | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-006/servico-identidade-familia.md) | implementada | pronta |  |
| 21 | RF-IDF-MEMBRO-007 | Converter perfil de dependente em adulto | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-007/servico-identidade-familia.md) | implementada | pronta |  |
| 22 | RF-IDF-MEMBRO-008 | Perfil de membro adulto | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-008/servico-identidade-familia.md) | a atualizar | pronta |  |
| 23 | RF-IDF-MEMBRO-009 | Editar nome de exibição | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-009/servico-identidade-familia.md) | implementada | pronta |  |
| 24 | RF-IDF-MEMBRO-010 | Ações conforme papel, em todos os canais | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-010/servico-identidade-familia.md) | implementada | pronta |  |
| 25 | RF-IDF-MEMBRO-011 | Idioma do app escolhido pelo usuário | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-011/servico-identidade-familia.md) | a atualizar | bloqueada | thread de configuração do 01 |
| 26 | RF-IDF-MEMBRO-012 | Unidades de medida do usuário (modos simples e granular) | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-012/servico-identidade-familia.md) | a atualizar | bloqueada | thread de configuração do 01 |
| 27 | RF-IDF-CONVITE-002 | Compartilhar convite pela folha nativa | [spec](../convites/RF-IDF-CONVITE-002/servico-identidade-familia.md) | implementada | pronta |  |
| 28 | RF-IDF-CONVITE-003 | Membro pendente após compartilhar | [spec](../convites/RF-IDF-CONVITE-003/servico-identidade-familia.md) | a atualizar | pronta |  |
| 29 | RF-IDF-CONVITE-004 | Abertura do link (app instalado ou não) | [spec](../convites/RF-IDF-CONVITE-004/servico-identidade-familia.md) | implementada | pronta |  |
| 30 | RF-IDF-CONVITE-005 | Validade e uso único do convite | [spec](../convites/RF-IDF-CONVITE-005/servico-identidade-familia.md) | implementada | pronta |  |
| 31 | RF-IDF-CONVITE-007 | Cancelar convite pendente | [spec](../convites/RF-IDF-CONVITE-007/servico-identidade-familia.md) | implementada | pronta |  |
| 32 | RF-IDF-CONVITE-008 | Gerar novo convite após expirar | [spec](../convites/RF-IDF-CONVITE-008/servico-identidade-familia.md) | implementada | pronta |  |
| 33 | RF-IDF-CONVITE-010 | Aceitar convite | [spec](../convites/RF-IDF-CONVITE-010/servico-identidade-familia.md) | a atualizar | pronta |  |
| 34 | RF-IDF-CONVITE-012 | Convidado já é membro desta família | [spec](../convites/RF-IDF-CONVITE-012/servico-identidade-familia.md) | a atualizar | pronta |  |
| 35 | RF-IDF-CONVITE-013 | Convidado já é membro de outra família | [spec](../convites/RF-IDF-CONVITE-013/servico-identidade-familia.md) | a atualizar | pronta |  |
| 36 | RF-IDF-CONVITE-014 | Convite de vínculo de conta Google a perfil de dependente | [spec](../convites/RF-IDF-CONVITE-014/servico-identidade-familia.md) | a atualizar | pronta |  |
| 37 | RF-IDF-SOBRE-003 | Termos de Uso e Política de Privacidade a partir do app | [spec](../sobre-o-app/RF-IDF-SOBRE-003/servico-identidade-familia.md) | a fazer | pronta |  |
| 38 | RF-IDF-SENHA-001 | Criar conta com e-mail e senha | [spec](../autenticacao-email-senha/RF-IDF-SENHA-001/servico-identidade-familia.md) | a fazer | pronta |  |
| 39 | RF-IDF-SENHA-002 | Confirmar o e-mail com código | [spec](../autenticacao-email-senha/RF-IDF-SENHA-002/servico-identidade-familia.md) | a fazer | pronta |  |
| 40 | RF-IDF-SENHA-003 | Entrar com e-mail e senha | [spec](../autenticacao-email-senha/RF-IDF-SENHA-003/servico-identidade-familia.md) | a fazer | pronta |  |
| 41 | RF-IDF-SENHA-004 | Esqueci minha senha | [spec](../autenticacao-email-senha/RF-IDF-SENHA-004/servico-identidade-familia.md) | a fazer | pronta |  |
| 42 | RF-IDF-SENHA-005 | Regras de senha | [spec](../autenticacao-email-senha/RF-IDF-SENHA-005/servico-identidade-familia.md) | a fazer | pronta |  |
| 43 | RF-IDF-SENHA-006 | Bloqueio por tentativas | [spec](../autenticacao-email-senha/RF-IDF-SENHA-006/servico-identidade-familia.md) | a fazer | pronta |  |
| 44 | RF-IDF-SENHA-007 | Trocar a senha no perfil | [spec](../autenticacao-email-senha/RF-IDF-SENHA-007/servico-identidade-familia.md) | a fazer | pronta |  |
| 45 | RF-IDF-SENHA-008 | Mesmo e-mail com Google e com senha | [spec](../autenticacao-email-senha/RF-IDF-SENHA-008/servico-identidade-familia.md) | a fazer | pronta |  |
| 46 | RF-IDF-SENHA-009 | Toggle no servidor e na interface, em dev e prod | [spec](../autenticacao-email-senha/RF-IDF-SENHA-009/servico-identidade-familia.md) | a fazer | pronta |  |
| 47 | RF-IDF-TESTE-001 | Criar conta de teste por API | [spec](../login-de-teste/RF-IDF-TESTE-001/servico-identidade-familia.md) | a fazer | pronta |  |
| 48 | RF-IDF-TESTE-002 | Conta de teste entra pelo login de e-mail e senha do produto | [spec](../login-de-teste/RF-IDF-TESTE-002/servico-identidade-familia.md) | a fazer | pronta |  |
| 49 | RF-IDF-TESTE-003 | Contas de teste só em dev e só com o toggle ligado | [spec](../login-de-teste/RF-IDF-TESTE-003/servico-identidade-familia.md) | a fazer | pronta |  |
| 50 | RF-IDF-TESTE-004 | Apagar contas de teste | [spec](../login-de-teste/RF-IDF-TESTE-004/servico-identidade-familia.md) | a fazer | pronta |  |
