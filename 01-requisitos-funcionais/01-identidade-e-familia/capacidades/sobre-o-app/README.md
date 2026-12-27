---
id: CAP-IDF-SOBRE
status: aprovado   # aprovada na r13 (2026-12-13)
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 98-prompt/2026-12-13-003-sobre-o-app.md, 08-governanca/backlog/README.md (BL-IDF-LIC-01), 03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md, 03-arquitetura/01-sistema/02-decisoes-adr/0029-iconografia-e-fontes-empacotadas.md, 01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal]
afeta: [app-android, app-ios, web-app, api-agente]
atualizado: 2026-12-25
---

# sobre-o-app

## Resumo

Um link **"Sobre o app"** no fim da tela Família abre uma tela que concentra o que é do produto, e não da família: as **perguntas frequentes** sobre as funcionalidades, os **Termos de Uso** e a **Política de Privacidade**, e as **licenças de código aberto e atribuições de dados** (Open Food Facts sob a ODbL, USDA FoodData Central, fontes e ícones empacotados). A tela também mostra a versão do app.

Pedido do responsável em 2026-12-13 ([prompt](../../../../98-prompt/2026-12-13-003-sobre-o-app.md)). Absorve o item de backlog `BL-IDF-LIC-01` (área de licenças), que o ADR-0046 exige antes de o catálogo com Open Food Facts ir para produção, e a tela "Licenças" prevista pelo ADR-0029 para a licença OFL das fontes.

**Reuso:** os textos de Termos e Política não são copiados para o app. A casa deles é a landing (`RF-LND-LEGAL-001`, `-002`, endereços estáveis em `RF-LND-LEGAL-005`); o app abre a página pública do mesmo ambiente e mostra a versão que a pessoa aceitou (`RF-IDF-AUTH-011`). Todo texto visível (inclusive as perguntas e respostas do FAQ) fica no [catálogo de textos](../../../_artefatos/catalogo-de-textos/README.md), em en-US e pt-BR, no grupo `about`.

## Atores

Qualquer pessoa com acesso à tela Família: administrador, membro adulto e dependente com conta vinculada. Assistente (responde perguntas sobre o app com o mesmo conteúdo).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IDF-SOBRE-001 | Link "Sobre o app" na tela Família | pedido do responsável (2026-12-13) | aprovado |
| RF-IDF-SOBRE-002 | Tela Sobre o app | pedido do responsável (2026-12-13) | aprovado |
| RF-IDF-SOBRE-003 | Termos de Uso e Política de Privacidade a partir do app | pedido do responsável (2026-12-13); `RNF-PRIV-011`; `RF-LND-LEGAL-005` | aprovado |
| RF-IDF-SOBRE-004 | Licenças de código aberto | pedido do responsável (2026-12-13); `BL-IDF-LIC-01`; ADR-0029 | aprovado |
| RF-IDF-SOBRE-005 | Atribuições de dados e conteúdo | pedido do responsável (2026-12-13); `BL-IDF-LIC-01`; ADR-0046; cópia aberta dos dados (ALI-P-55) | aprovado |
| RF-IDF-SOBRE-006 | Perguntas frequentes sobre as funcionalidades | pedido do responsável (2026-12-13) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/telas/3-aprovado/identidade-e-familia/SobreApp/` (tela nova) e o link nas telas `Familia`, `FamiliaAdaptativa` e `InicioDependente` (estado `familia`). Componentes: `ListItem`, `TopBar`, `Accordion` (estendido aos apps para o FAQ).
- Textos: grupo `about` do [catálogo de textos](../../../_artefatos/catalogo-de-textos/README.md); `terms.terms`, `terms.policy` e `common.back` reaproveitados.
- Landing: `RF-LND-LEGAL-001` a `-003` e `-005` (páginas e endereços legais).
- Alimentação: `RN-ALI-ALIMENTO-012`, `RN-ALI-ALIMENTO-019`, `RN-ALI-ALIMENTO-022` (cópia aberta) e ADR-0046 (fontes do catálogo e obrigações da ODbL).
- Sem conexão: `RF-APP-DADOS-003` e `RF-APP-DADOS-004` (`00-compartilhado/dados-e-conexao`).
- RNF: `RNF-PRIV-011` (termos e política nos apps), `RNF-I18N-001` e `RNF-I18N-002` (idiomas), `02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade`.
- Perguntas: `IDF-P-19` a `IDF-P-21` (decididas) e `IDF-P-39` (README do módulo).
