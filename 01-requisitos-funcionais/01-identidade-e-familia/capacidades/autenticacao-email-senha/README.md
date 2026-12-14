---
id: CAP-IDF-SENHA
status: aprovado   # aprovada na r24 (2026-12-14)
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google, 01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste, 98-prompt/2026-12-14-001-login-por-email-e-senha.md, 08-governanca/riscos/README.md, 03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, infra]
atualizado: 2026-12-13
---

# autenticacao-email-senha

## Resumo

Segundo meio de entrada no app, ao lado do Google: **criar conta com e-mail e senha**, confirmar o e-mail com um código, entrar, recuperar a senha esquecida e trocar a senha no perfil, com regras de senha e bloqueio por tentativas. Fica **atrás de toggle** em `dev` e em `prod`: com o toggle desligado, a tela de entrada é a de hoje (só "Continuar com Google") e o servidor recusa cadastro e login por senha.

Pedido do responsável em 2026-12-14 ([prompt](../../../../98-prompt/2026-12-14-001-login-por-email-e-senha.md), `DEC-350`): converter o login de teste ([`login-de-teste`](../login-de-teste/README.md), ADR-0066) no login por e-mail e senha do backlog (`BL-IDF-AUTH-01`, PQ-059), ainda atrás de toggle, para reduzir o risco de recusa na App Store pela Diretriz 4.8 ([RISCO-001](../../../../08-governanca/riscos/README.md)). A decisão técnica está no [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md).

Depois da entrada, a conta de e-mail e senha é uma conta como qualquer outra: mesmos tokens, termos, família, convites, papéis, perfil, sair e excluir conta (`RF-IDF-AUTH-004` a `-011`). Onde os RFs de convites e de membros dizem "conta Google", vale qualquer conta do app (`RN-IDF-SENHA-001`).

**Fora do escopo desta capacidade:** criar senha para quem entrou só com Google (`BL-IDF-AUTH-03`, continua no backlog), Sign in with Apple (`BL-IDF-AUTH-04`, novo item do backlog), verificação em duas etapas, login por link mágico ou passkey.

## Atores

Visitante, convidado (entrada a partir do aceite de convite), qualquer adulto ou dependente com conta, teste automatizado (E2E, com conta de teste em dev; ver `login-de-teste`).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IDF-SENHA-001 | Criar conta com e-mail e senha | pedido do responsável (2026-12-14); `BL-IDF-AUTH-01` | aprovado |
| RF-IDF-SENHA-002 | Confirmar o e-mail com código | pedido do responsável (2026-12-14) | aprovado |
| RF-IDF-SENHA-003 | Entrar com e-mail e senha | pedido do responsável (2026-12-14); substitui o formulário de `RF-IDF-TESTE-002` | aprovado |
| RF-IDF-SENHA-004 | Esqueci minha senha | pedido do responsável (2026-12-14) | aprovado |
| RF-IDF-SENHA-005 | Regras de senha | pedido do responsável (2026-12-14) | aprovado |
| RF-IDF-SENHA-006 | Bloqueio por tentativas | pedido do responsável (2026-12-14) | aprovado |
| RF-IDF-SENHA-007 | Trocar a senha no perfil | derivado (conta com senha precisa poder trocá-la) | aprovado |
| RF-IDF-SENHA-008 | Mesmo e-mail com Google e com senha | derivado; `BL-IDF-AUTH-02` | aprovado |
| RF-IDF-SENHA-009 | Toggle no servidor e na interface, em dev e prod | pedido do responsável (2026-12-14, "ainda atrás de um toggle") | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Arquitetura: [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (decisão), ADR-0015 (Cognito), ADR-0013 (fontes de toggle), ADR-0066 (E2E e contas de teste, que passa a usar este login).
- Design: a tela `Login` muda com o toggle ligado, e entram telas novas (criar conta, código de confirmação, esqueci a senha, nova senha, trocar senha). **Nenhuma está desenhada ainda**: os protótipos vêm depois da aprovação destes RFs, numa rodada própria, e só então a implementação da interface começa (`AGENTS.md`, seção 4).
- Textos: as mensagens de `regras-de-negocio` entram no [catálogo de textos](../../../_artefatos/catalogo-de-textos/README.md) junto com os protótipos, em en-US e pt-BR.
- RNF: `RNF-SEG-019` (revisto: senha em prod atrás do toggle), `RNF-SEG-020` (senha e bloqueio), `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (e-mail é dado pessoal; nada além de nome e e-mail é pedido).
- Governança: [RISCO-001](../../../../08-governanca/riscos/README.md), PQ-059, PQ-221, backlog EP-14.
