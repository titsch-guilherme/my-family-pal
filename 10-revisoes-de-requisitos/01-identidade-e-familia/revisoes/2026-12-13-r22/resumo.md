---
id: REV-IDF-2026-12-13-r22
status: registrado
deriva_de: [10-revisoes-de-requisitos/01-identidade-e-familia/revisoes/2026-12-13-r22/decisoes.json]
afeta: [01-requisitos-funcionais/01-identidade-e-familia]
atualizado: 2026-12-13
---

# Rodada 2026-12-13-r22 — 01-identidade-e-familia

Revisor: **Guilherme** · exportado em 2026-12-14T02:18:48Z · registrado em 2026-12-13T21:37:15

Resultado: **46 aprovados**, **0 rejeitados (retrabalho)**, 0 sem decisão, de 46 itens.

> Aprovado no chat do projeto em 2026-12-14 02:18 UTC ("Aprovado", em resposta à rodada r22 dos casos de teste do 01, opção A, DEC-266).

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Casos de teste | RF-IDF-AUTH-001 · casos de teste | Splash padrão do sistema operacional | — |
| Casos de teste | RF-IDF-AUTH-002 · casos de teste | Tela de introdução | — |
| Casos de teste | RF-IDF-AUTH-003 · casos de teste | Entrar com conta Google | — |
| Casos de teste | RF-IDF-AUTH-004 · casos de teste | Criação da conta no primeiro acesso | — |
| Casos de teste | RF-IDF-AUTH-005 · casos de teste | Destino após o login | — |
| Casos de teste | RF-IDF-AUTH-006 · casos de teste | Sessão mantida entre aberturas | — |
| Casos de teste | RF-IDF-AUTH-007 · casos de teste | Login cancelado ou com falha | — |
| Casos de teste | RF-IDF-AUTH-008 · casos de teste | Sair da conta | — |
| Casos de teste | RF-IDF-AUTH-009 · casos de teste | Login no web-app | — |
| Casos de teste | RF-IDF-AUTH-010 · casos de teste | Excluir conta (item "Excluir conta" no perfil) | — |
| Casos de teste | RF-IDF-AUTH-011 · casos de teste | Aceitar Termos de Uso e Política de Privacidade no primeiro acesso | — |
| Casos de teste | RF-IDF-MEMBRO-001 · casos de teste | Adicionar dependente (com aviso ao marcar "dependente", proposto) | — |
| Casos de teste | RF-IDF-MEMBRO-002 · casos de teste | Perfil do dependente | — |
| Casos de teste | RF-IDF-MEMBRO-003 · casos de teste | Autonomia total do responsável sobre os dados do dependente | — |
| Casos de teste | RF-IDF-MEMBRO-004 · casos de teste | Conta Google opcional do dependente | — |
| Casos de teste | RF-IDF-MEMBRO-005 · casos de teste | Uso do app pelo dependente com conta vinculada | — |
| Casos de teste | RF-IDF-MEMBRO-006 · casos de teste | Desvincular conta Google do dependente | — |
| Casos de teste | RF-IDF-MEMBRO-007 · casos de teste | Converter perfil de dependente em adulto | — |
| Casos de teste | RF-IDF-MEMBRO-008 · casos de teste | Perfil de membro adulto | — |
| Casos de teste | RF-IDF-MEMBRO-009 · casos de teste | Editar nome de exibição | — |
| Casos de teste | RF-IDF-MEMBRO-010 · casos de teste | Ações conforme papel, em todos os canais | — |
| Casos de teste | RF-IDF-CONVITE-001 · casos de teste | Adicionar membro: nome e "É dependente" (com aviso ao marcar, `RF-IDF-MEMBRO-001`) | — |
| Casos de teste | RF-IDF-CONVITE-002 · casos de teste | Compartilhar convite pela folha nativa | — |
| Casos de teste | RF-IDF-CONVITE-003 · casos de teste | Membro pendente após compartilhar | — |
| Casos de teste | RF-IDF-CONVITE-004 · casos de teste | Abertura do link (app instalado ou não) | — |
| Casos de teste | RF-IDF-CONVITE-005 · casos de teste | Validade e uso único do convite | — |
| Casos de teste | RF-IDF-CONVITE-006 · casos de teste | Compartilhar de novo um convite pendente | — |
| Casos de teste | RF-IDF-CONVITE-007 · casos de teste | Cancelar convite pendente | — |
| Casos de teste | RF-IDF-CONVITE-008 · casos de teste | Gerar novo convite após expirar | — |
| Casos de teste | RF-IDF-CONVITE-009 · casos de teste | Tela de aceite: convite válido | — |
| Casos de teste | RF-IDF-CONVITE-010 · casos de teste | Aceitar convite | — |
| Casos de teste | RF-IDF-CONVITE-011 · casos de teste | Convite indisponível (expirado, usado, cancelado ou inexistente) | — |
| Casos de teste | RF-IDF-CONVITE-012 · casos de teste | Convidado já é membro desta família | — |
| Casos de teste | RF-IDF-CONVITE-013 · casos de teste | Convidado já é membro de outra família | — |
| Casos de teste | RF-IDF-CONVITE-014 · casos de teste | Convite de vínculo de conta Google a perfil de dependente | — |
| Casos de teste | RF-IDF-CONVITE-015 · casos de teste | Compartilhar convite no web-app | — |
| Casos de teste | RF-IDF-FAMILIA-001 · casos de teste | Criar a primeira família | — |
| Casos de teste | RF-IDF-FAMILIA-002 · casos de teste | Tela Família (gerenciar membros) | — |
| Casos de teste | RF-IDF-FAMILIA-003 · casos de teste | Nome da família | — |
| Casos de teste | RF-IDF-FAMILIA-004 · casos de teste | Promover membro a administrador | — |
| Casos de teste | RF-IDF-FAMILIA-005 · casos de teste | Deixar de ser administrador (rebaixar) | — |
| Casos de teste | RF-IDF-FAMILIA-006 · casos de teste | Remover membro adulto | — |
| Casos de teste | RF-IDF-FAMILIA-007 · casos de teste | Remover perfil de dependente | — |
| Casos de teste | RF-IDF-FAMILIA-008 · casos de teste | Sair da família (item no perfil, ao lado de "Excluir conta", `RF-IDF-AUTH-010`) | — |
| Casos de teste | RF-IDF-TESTE-002 · casos de teste | Entrar com e-mail e senha na build de dev | — |
| Casos de teste | RF-IDF-TESTE-003 · casos de teste | Recusa no servidor fora de dev ou com o toggle desligado | — |

## Atenção

Estes itens mudaram entre a geração da página e o registro; a decisão vale para a versão revisada e a próxima auditoria os marca como alterados:

- CT:RF-IDF-AUTH-005
- CT:RF-IDF-AUTH-006
- CT:RF-IDF-AUTH-009
- CT:RF-IDF-CONVITE-004
- CT:RF-IDF-CONVITE-011

