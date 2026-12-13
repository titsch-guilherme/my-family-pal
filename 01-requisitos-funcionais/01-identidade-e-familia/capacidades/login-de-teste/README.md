---
id: CAP-IDF-TESTE
status: aprovado   # aprovada na r17 (2026-12-13)
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 98-prompt/2026-12-13-011-e2e-caixa-preta-e-login-de-teste.md, 03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md, 03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md, 03-arquitetura/01-sistema/02-decisoes-adr/0051-variantes-mock-dev-prod-dos-apps-nativos.md]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
atualizado: 2026-12-13
---

# login-de-teste

## Resumo

Entrada por **e-mail e senha só para contas de teste**, atrás de um toggle e **só no ambiente de dev**, para que os testes E2E (Maestro e Playwright) rodem contra o produto de verdade, sem simulados ([ADR-0066](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md)). A conta de teste é criada **só por API** (pré-voo do teste), nasce vazia (sem termos aceitos e sem família) e, depois do login, é uma conta como qualquer outra: mesmos tokens, mesmas regras, mesmas telas.

Pedido do responsável em 2026-12-13 ([prompt](../../../../98-prompt/2026-12-13-011-e2e-caixa-preta-e-login-de-teste.md), `DEC-221` e `DEC-222`). **Fora do escopo, por decisão dele:** verificação de e-mail, "esqueci minha senha", troca de senha e tela de cadastro. Esta capacidade **não** é o login por e-mail e senha do produto (backlog `BL-IDF-AUTH-01` a `-03`, PQ-059): em prod ela não existe.

## Atores

Teste automatizado (Maestro, Playwright) e quem o executa (responsável, agente de IA). Nenhum usuário final.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IDF-TESTE-001 | Criar conta de teste por API | pedido do responsável (2026-12-13) | aprovado |
| RF-IDF-TESTE-002 | Entrar com e-mail e senha na build de dev | pedido do responsável (2026-12-13) | aprovado |
| RF-IDF-TESTE-003 | Recusa no servidor fora de dev ou com o toggle desligado | pedido do responsável (2026-12-13); ADR-0066 | aprovado |
| RF-IDF-TESTE-004 | Apagar contas de teste | derivado (limpeza do ambiente de dev); ADR-0066 | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Arquitetura: ADR-0066 (decisão), ADR-0013 (fontes de toggle), ADR-0015 (Cognito), ADR-0051 (variantes dos apps). Contratos `CMD-CreateTestAccount`, `CMD-DeleteTestAccount` e `QRY-GetFeatureFlags` no [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md).
- Qualidade: [estratégia de testes, seção 2.7](../../../../06-qualidade/estrategia-de-testes/README.md#27-fim-a-fim-e2e-caixa-preta) (regras do E2E caixa preta).
- Design: o formulário usa os componentes aprovados `TextField` e `Button` na tela `Login`. É um recurso de teste da build de dev: **não tem estado no protótipo** e não entra na comparação de aderência (as capturas de estado são feitas com o toggle desligado).
- Textos: chaves `intro.test*` do [catálogo de textos](../../../_artefatos/catalogo-de-textos/README.md), em en-US e pt-BR.
- RNF: `RNF-SEG-019` (login de teste inexistente em prod), `RNF-MANUT-016` (E2E caixa preta), `RNF-MANUT-009` (ciclo de vida de toggles).
- Demais requisitos de entrada: [`autenticacao-google`](../autenticacao-google/README.md) (`RF-IDF-AUTH-001` a `-011`), que continuam valendo iguais depois do login.
