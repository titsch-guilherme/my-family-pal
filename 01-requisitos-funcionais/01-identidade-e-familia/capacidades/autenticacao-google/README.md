---
id: CAP-IDF-AUTH
status: proposto   # aprovada na r01 (2026-12-08) e alterada depois (retrabalho da r01); volta na r02
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
atualizado: 2026-12-08
---

# autenticacao-google

## Resumo

Entrada no app: splash padrão do sistema, tela de introdução com um único botão "Continuar com Google", criação da conta no primeiro acesso, sessão mantida entre aberturas e saída da conta. A conta Google é o único meio de login. A tecnologia (Amazon Cognito com Google federado) está em `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`; aqui só o comportamento.

## Atores

Visitante, convidado (quando o login parte da tela de aceite, ver `convites`), qualquer membro adulto ou dependente com conta vinculada.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IDF-AUTH-001 | Splash padrão do sistema operacional | pedido (iteração 3) | aprovado |
| RF-IDF-AUTH-002 | Tela de introdução | pedido (iteração 3), protótipo `Login` | rascunho |
| RF-IDF-AUTH-003 | Entrar com conta Google | pedido (iterações 1 e 3) | aprovado |
| RF-IDF-AUTH-004 | Criação da conta no primeiro acesso | pedido (iteração 1) | aprovado |
| RF-IDF-AUTH-005 | Destino após o login | pedido (iteração 3), (decidido em 2026-12-07, PQ-022) | aprovado |
| RF-IDF-AUTH-006 | Sessão mantida entre aberturas | protótipo (fluxo Splash → Início) | aprovado |
| RF-IDF-AUTH-007 | Login cancelado ou com falha | protótipo | aprovado |
| RF-IDF-AUTH-008 | Sair da conta | necessário para troca de conta | aprovado |
| RF-IDF-AUTH-009 | Login no web-app | pedido (segunda iteração: web-app com funcionalidades semelhantes) | rascunho |
| RF-IDF-AUTH-010 | Excluir conta (item "Excluir conta" no perfil) | (decidido em 2026-12-07, PQ-030); `CMD-DeleteUserAccount` | proposto |
| RF-IDF-AUTH-011 | Aceitar Termos de Uso e Política de Privacidade no primeiro acesso | (decidido em 2026-12-07, PQ-051: termos e política a definir) | aprovado |

## Backlog (capacidades futuras, sem RF detalhado)

Registradas por decisão do responsável em 2026-12-07 (PQ-059). Não fazem parte desta fase e não têm requisitos detalhados; entram aqui só a ideia e o motivo.

| ID | Capacidade futura | Motivo |
|---|---|---|
| BL-IDF-AUTH-01 | Criar usuário com e-mail e senha | Mitigar a Diretriz 4.8 da App Store (app que oferece só login de terceiro pode precisar de login equivalente com proteção de privacidade). Hoje o login só com Google (`RN-IDF-AUTH-001`) segue como invariante da fase |
| BL-IDF-AUTH-02 | Vincular uma conta Google a um usuário existente | Mesmo motivo; permite a quem já tem usuário com e-mail e senha usar o Google depois |
| BL-IDF-AUTH-03 | Criar senha para usuário autenticado via Google | Mesmo motivo; dá a quem entrou só com Google um meio de login próprio |

A regra vigente da loja deve ser verificada antes da submissão. Se a verificação exigir uma dessas capacidades antes do lançamento, ela deixa de ser backlog e ganha RF.

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/telas/2-em-revisao/identidade-e-familia/Login/Login.dc.html`.
- RNF: `02-requisitos-nao-funcionais/01-sistema/seguranca` (duração de sessão, revogação), `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (aceite de termos, dados da conta Google), `02-requisitos-nao-funcionais/01-sistema/desempenho` (tempo até a tela inicial).
- Arquitetura: `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`.
