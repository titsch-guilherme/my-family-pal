---
id: CAP-IDF-AUTH
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/prototipos/1-auth-e-convite]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
atualizado: 2026-12-07
---

# autenticacao-google

## Resumo

Entrada no app: splash padrão do sistema, tela de introdução com um único botão "Continuar com Google", criação da conta no primeiro acesso, sessão mantida entre aberturas e saída da conta. A conta Google é o único meio de login. A tecnologia (Amazon Cognito com Google federado) está em `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`; aqui só o comportamento.

## Atores

Visitante, convidado (quando o login parte da tela de aceite, ver `convites`), qualquer membro adulto ou menor com conta vinculada.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IDF-AUTH-001 | Splash padrão do sistema operacional | pedido (iteração 3) | rascunho |
| RF-IDF-AUTH-002 | Tela de introdução | pedido (iteração 3), protótipo `Login` | rascunho |
| RF-IDF-AUTH-003 | Entrar com conta Google | pedido (iterações 1 e 3) | rascunho |
| RF-IDF-AUTH-004 | Criação da conta no primeiro acesso | pedido (iteração 1) | rascunho |
| RF-IDF-AUTH-005 | Destino após o login | pedido (iteração 3), [sugestão IDF-P-06] | rascunho |
| RF-IDF-AUTH-006 | Sessão mantida entre aberturas | protótipo (fluxo Splash → Início) | rascunho |
| RF-IDF-AUTH-007 | Login cancelado ou com falha | protótipo | rascunho |
| RF-IDF-AUTH-008 | Sair da conta | necessário para troca de conta | rascunho |
| RF-IDF-AUTH-009 | Login no web-app | pedido (segunda iteração: web-app com funcionalidades semelhantes) | rascunho |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/prototipos/1-auth-e-convite/Login.dc.html`.
- RNF: `02-requisitos-nao-funcionais/01-sistema/seguranca` (duração de sessão, revogação), `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (aceite de termos, dados da conta Google), `02-requisitos-nao-funcionais/01-sistema/desempenho` (tempo até a tela inicial).
- Arquitetura: `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`.
