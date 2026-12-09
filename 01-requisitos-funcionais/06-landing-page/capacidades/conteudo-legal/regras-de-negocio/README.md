---
id: RN-LND-LEGAL
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal]
afeta: [landing-page, web-app, app-android, app-ios]
atualizado: 2026-12-08
---

# regras-de-negocio — conteudo-legal

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-LND-LEGAL-001 | O conteúdo da Política de privacidade e dos Termos de uso é definido pelo responsável (PQ-179, PQ-205) e, quando possível, validado juridicamente (PQ-050, adiada). Este módulo define onde e como os textos aparecem, não o que dizem. | PQ-051; `RNF-PRIV-011` | RF-LND-LEGAL-001, RF-LND-LEGAL-002 |
| RN-LND-LEGAL-002 | As páginas legais existem e se comportam igual em todos os ambientes (`prod` e `dev`), no endereço do próprio ambiente. Enquanto o texto não for aprovado pelo responsável, a página mostra a versão provisória identificada como tal; o lançamento em `prod` só acontece com a versão aprovada. `dev` não é indexado. | (decidido em 2026-12-08, LND-P-08) | RF-LND-LEGAL-001, RF-LND-LEGAL-002 |
| RN-LND-LEGAL-003 | Os textos existem em en-US e pt-BR com a mesma versão. Qual idioma prevalece em caso de divergência é dito no próprio texto (PQ-179). | `RNF-PRIV-011`; `RNF-I18N-001` | RF-LND-LEGAL-001, RF-LND-LEGAL-002, RF-LND-LEGAL-003 |
| RN-LND-LEGAL-004 | Cada texto legal tem número de versão e data de vigência. A versão publicada na landing é a mesma que o app registra no aceite (`RN-IDF-AUTH-011`); mudança de versão na landing e pedido de novo aceite no app acontecem juntos. | `RF-IDF-AUTH-011` | RF-LND-LEGAL-003 |
| RN-LND-LEGAL-005 | A página de exclusão de conta é informativa: não coleta dados, não tem formulário e não executa a exclusão. O ato acontece no app ou no `web-app`, autenticado, com reautenticação e confirmação reforçada (`RF-IDF-AUTH-010`). | PQ-180; `RN-IDF-AUTH-010` | RF-LND-LEGAL-004 |
| RN-LND-LEGAL-006 | Os endereços `/privacy/`, `/terms/` e `/delete-account/` (e os equivalentes em pt-BR sob `/pt-br/`, com os mesmos slugs, LND-P-02) são estáveis. Se precisarem mudar, o endereço antigo redireciona de forma permanente. | PQ-180 | RF-LND-LEGAL-004, RF-LND-LEGAL-005 |
| RN-LND-LEGAL-007 | A Política de privacidade tem uma seção sobre dados de dependentes (crianças e adolescentes) com âncora estável `#dependents`, igual nos dois idiomas, alvo do link do aviso ao marcar "É dependente". | `RF-IDF-CONVITE-001`; `RNF-PRIV-015` | RF-LND-LEGAL-001 |
| RN-LND-LEGAL-008 | O que a página de exclusão diz sobre o que é excluído, os prazos e os casos de família e de dependente segue `RN-IDF-AUTH-010`, `RF-IDF-FAMILIA-007` e `RNF-PRIV-006`; mudança nessas regras pede revisão da página. | `RF-IDF-AUTH-010` | RF-LND-LEGAL-004 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida, pt-BR) |
|---|---|
| Cabeçalho do texto legal | "Versão {n}, em vigor desde {data}" |
| Botão da página de exclusão | "Excluir pelo navegador" |
| Quem não consegue entrar | "Não consegue mais entrar com a sua conta Google? Escreva para support@my-family-pal.com pedindo a exclusão." (PQ-234) |
