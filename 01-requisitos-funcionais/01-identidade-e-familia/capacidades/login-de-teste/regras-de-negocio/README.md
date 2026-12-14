---
id: RN-IDF-TESTE
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
atualizado: 2026-12-14
---

# regras-de-negocio — login-de-teste

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IDF-TESTE-001 | Conta de teste só nasce por `CMD-CreateTestAccount`, **já com o e-mail confirmado** (não passa por `RF-IDF-SENHA-002`). O cadastro pela tela (`RF-IDF-SENHA-001`) não cria conta de teste: o domínio de teste é recusado lá (`RN-IDF-SENHA-012`). | pedido do responsável (2026-12-13); revisto em 2026-12-14 (`DEC-350`) | RF-IDF-TESTE-001 |
| RN-IDF-TESTE-002 | O e-mail é **gerado pelo servidor** (`e2e-<id único>@e2e.my-family-pal.test`); quem chama envia só a senha (12 a 64 caracteres) e o nome de exibição (1 a 60 caracteres). O domínio `.test` é reservado (RFC 2606): nenhuma mensagem é enviada e não há colisão com conta Google. | ADR-0066, decisão 2 | RF-IDF-TESTE-001 |
| RN-IDF-TESTE-003 | `CMD-CreateTestAccount` e `CMD-DeleteTestAccount` exigem a **chave de teste** no cabeçalho `x-mfp-test-key`, guardada no Secrets Manager do ambiente e comparada em tempo constante. Sem chave válida: 401, sem dizer o motivo. A chave e as senhas nunca entram no repositório nem nos logs. | ADR-0066, decisão 4; `AGENTS.md` regra 10 | RF-IDF-TESTE-001, -003, -004 |
| RN-IDF-TESTE-004 | A capacidade só existe onde a configuração de infraestrutura do ambiente a liga (`testAccounts`), e a configuração de **prod não pode ligá-la** (o `synth` falha). Onde existe, depende do toggle `auth.password-sign-in.enabled` do AppConfig, lido com cache de até 60 s; com o toggle desligado ou ilegível, tudo é recusado (padrão seguro). | pedido do responsável (2026-12-13); ADR-0013; ADR-0066, decisão 3 | RF-IDF-TESTE-001, -003 |
| RN-IDF-TESTE-005 | Depois do login, a conta de teste é uma conta comum: mesmos tokens e claims, mesmas regras de termos, família, convites, papéis e exclusão (`RF-IDF-AUTH-*`, `RF-IDF-FAMILIA-*`, `RF-IDF-CONVITE-*`, `RF-IDF-MEMBRO-*`). Nenhum serviço trata conta de teste de modo especial fora desta capacidade. | ADR-0066, decisão 2 | RF-IDF-TESTE-002 |
| RN-IDF-TESTE-006 | A conta de teste entra pelo login de e-mail e senha do produto, que aparece pela regra `RN-IDF-SENHA-011` (toggles de servidor e de interface). Não há formulário, aviso nem texto exclusivos de conta de teste; as chaves `intro.test*` do catálogo de textos saem quando os textos do login do produto entrarem. | pedido do responsável (2026-12-13, "AppConfig e o Firebase para mobile"); revisto em 2026-12-14 (`DEC-350`, ADR-0071) | RF-IDF-TESTE-002 |
| RN-IDF-TESTE-007 | Mensagens de falha e bloqueio por tentativas são as do login do produto (`RN-IDF-SENHA-007`, `-008`). | derivado (não revelar existência de conta); revisto em 2026-12-14 | RF-IDF-TESTE-002 |
| RN-IDF-TESTE-008 | Teto de **200** contas de teste vivas por ambiente; acima disso `CreateTestAccount` responde 429 até o expurgo ou a exclusão liberar espaço. A rota segue o limite de requisições do estágio da API (HTTP API não aceita limite por rota sem acoplar a pilha da API à do serviço). | derivado (custo e abuso; RNF-CUSTOS-001) | RF-IDF-TESTE-001 |
| RN-IDF-TESTE-009 | A recusa vale no servidor em todas as emissões de token: conta do domínio de teste só nasce pela API, só em dev; login e renovação de conta de teste só com o toggle ligado. A lista de convidados de dev vale para contas Google e para o cadastro por senha (`RN-IDF-SENHA-012`); a conta de teste passa pelo domínio reservado mais o toggle. | ADR-0066, decisão 3; revisto em 2026-12-14 (ADR-0071) | RF-IDF-TESTE-003 |
| RN-IDF-TESTE-010 | `CMD-DeleteTestAccount` só aceita e-mail do domínio de teste. Aplica a regra de `CMD-DeleteUserAccount` (`RN-IDF-AUTH-*`: sai da família; a família é apagada se a conta era a única adulta) **sem** a janela de reautenticação, apaga o usuário no pool e é idempotente. | ADR-0066, decisão 4 | RF-IDF-TESTE-004 |
| RN-IDF-TESTE-011 | Uma rotina diária, só onde a capacidade existe, apaga contas de teste criadas há mais de 24 h, pela mesma regra de `RN-IDF-TESTE-010`. Nenhuma conta fora do domínio de teste é listada nem tocada. | ADR-0066, decisão 4 | RF-IDF-TESTE-004 |
