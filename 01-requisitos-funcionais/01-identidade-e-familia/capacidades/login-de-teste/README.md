---
id: CAP-IDF-TESTE
status: aprovado   # aprovada na r17 (2026-12-13); revista e aprovada na r24 (2026-12-14)
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 98-prompt/2026-12-13-011-e2e-caixa-preta-e-login-de-teste.md, 03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md, 03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md, 03-arquitetura/01-sistema/02-decisoes-adr/0051-variantes-mock-dev-prod-dos-apps-nativos.md]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
atualizado: 2026-12-13
---

# login-de-teste

## Resumo

Entrada por **e-mail e senha só para contas de teste**, atrás de um toggle e **só no ambiente de dev**, para que os testes E2E (Maestro e Playwright) rodem contra o produto de verdade, sem simulados ([ADR-0066](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md)). A conta de teste é criada **só por API** (pré-voo do teste), nasce vazia (sem termos aceitos e sem família) e, depois do login, é uma conta como qualquer outra: mesmos tokens, mesmas regras, mesmas telas.

Pedido do responsável em 2026-12-13 ([prompt](../../../../98-prompt/2026-12-13-011-e2e-caixa-preta-e-login-de-teste.md), `DEC-221` e `DEC-222`). **Revisto em 2026-12-14** (`DEC-350`, [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md)): o formulário de teste virou o login por e-mail e senha do produto ([`autenticacao-email-senha`](../autenticacao-email-senha/README.md)), que existe em dev e prod atrás de toggle, com cadastro, verificação de e-mail, "esqueci minha senha" e troca de senha. Esta capacidade fica com o que é só de teste: a conta criada **por API, já confirmada**, a chave de teste, o teto e a limpeza, **só em dev**. A conta de teste entra pelo mesmo formulário que as pessoas usam.

## Atores

Teste automatizado (Maestro, Playwright) e quem o executa (responsável, agente de IA). Nenhum usuário final.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IDF-TESTE-001 | Criar conta de teste por API | pedido do responsável (2026-12-13) | aprovado |
| RF-IDF-TESTE-002 | Conta de teste entra pelo login de e-mail e senha do produto | pedido do responsável (2026-12-13); revisto em 2026-12-14 (`DEC-350`) | aprovado |
| RF-IDF-TESTE-003 | Contas de teste só em dev e só com o toggle ligado | pedido do responsável (2026-12-13); ADR-0066; revisto em 2026-12-14 (ADR-0071) | aprovado |
| RF-IDF-TESTE-004 | Apagar contas de teste | derivado (limpeza do ambiente de dev); ADR-0066 | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Arquitetura: ADR-0066 (decisão), ADR-0013 (fontes de toggle), ADR-0015 (Cognito), ADR-0051 (variantes dos apps). Contratos `CMD-CreateTestAccount`, `CMD-DeleteTestAccount` e `QRY-GetFeatureFlags` no [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md).
- Qualidade: [estratégia de testes, seção 2.7](../../../../06-qualidade/estrategia-de-testes/README.md#27-fim-a-fim-e2e-caixa-preta) (regras do E2E caixa preta).
- Design: nenhum. A conta de teste usa a tela `Login` do produto com o toggle ligado (`RF-IDF-SENHA-003`).
- Textos: nenhum próprio. As chaves `intro.test*` do [catálogo de textos](../../../_artefatos/catalogo-de-textos/README.md) saem quando os textos do login do produto entrarem (`RN-IDF-TESTE-006`).
- RNF: `RNF-SEG-019` (API de contas de teste inexistente em prod; senha em prod só com o toggle), `RNF-MANUT-016` (E2E caixa preta), `RNF-MANUT-009` (ciclo de vida de toggles).
- Demais requisitos de entrada: [`autenticacao-google`](../autenticacao-google/README.md) (`RF-IDF-AUTH-001` a `-011`), que continuam valendo iguais depois do login.
