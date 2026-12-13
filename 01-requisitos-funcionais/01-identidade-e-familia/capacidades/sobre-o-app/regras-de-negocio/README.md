---
id: RN-IDF-SOBRE
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app]
afeta: [app-android, app-ios, web-app, api-agente]
atualizado: 2026-12-13
---

# regras-de-negocio — sobre-o-app

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IDF-SOBRE-001 | O item "Sobre o app" fica no fim da tela Família, depois da lista de membros, para **todos** que veem a tela (administrador, membro adulto, dependente com conta vinculada). A tela Sobre o app não mostra dado da família nem de membros: nada nela depende do papel. | pedido do responsável (2026-12-13) | RF-IDF-SOBRE-001, -002 |
| RN-IDF-SOBRE-002 | A versão mostrada é a do build instalado (Android: `versionName` e `versionCode`; iOS: `CFBundleShortVersionString` e `CFBundleVersion`; web-app: versão e build do shell publicado), no formato "Versão {versão} ({build})". | derivado (identificar a versão ao pedir ajuda) | RF-IDF-SOBRE-002 |
| RN-IDF-SOBRE-003 | Os Termos de Uso e a Política de Privacidade **não** têm cópia no app: o app abre as páginas públicas da landing (`/terms/`, `/privacy/`) no domínio do ambiente do app e no idioma do app (en-US sem prefixo, pt-BR com `/pt-br/`), pelos endereços estáveis de `RF-LND-LEGAL-005`. Nos apps, abre na aba do navegador do sistema (Custom Tab no Android, `SFSafariViewController` no iOS); no web-app, numa nova aba. | reuso de `RF-LND-LEGAL-001`, `-002`, `-005`; `RNF-PRIV-011`; `RNF-I18N-010` | RF-IDF-SOBRE-003 |
| RN-IDF-SOBRE-004 | Ao lado de cada documento, a tela mostra a versão e a data que **a pessoa** aceitou (`RN-IDF-AUTH-011`), não a versão vigente. Uma versão vigente ainda não aceita é tratada pelo aceite de `RF-IDF-AUTH-011`, que vem antes. | `RN-IDF-AUTH-011`; `RF-LND-LEGAL-003` | RF-IDF-SOBRE-003 |
| RN-IDF-SOBRE-005 | A lista de bibliotecas de código aberto é **gerada no build** de cada plataforma a partir das dependências que entram no pacote (Android, iOS e web-app têm listas próprias) e vai dentro do app, com o nome, a versão, o identificador SPDX da licença e o texto completo da licença com o aviso de copyright. Dependência só de teste ou de build não entra. Ativos empacotados que não vêm do gerenciador de dependências (fontes DM Sans e Fraunces, OFL-1.1; ícones Lucide, ISC) entram por uma lista complementar versionada no código. O build falha se uma dependência do pacote não tiver licença identificada. Ferramenta de cada plataforma: **(decidido em 2026-12-13, IDF-P-21)**. | `BL-IDF-LIC-01`; ADR-0029 (OFL "exibida em Licenças"); derivado (cumprir as licenças sem lista à mão) | RF-IDF-SOBRE-004 |
| RN-IDF-SOBRE-006 | A seção "Dados e conteúdo" lista **cada fonte externa** que tem itens no catálogo base de prod (hoje Open Food Facts, sob ODbL e Database Contents License, e USDA FoodData Central, CC0 1.0), com o texto de atribuição, o link da fonte e o link da licença. Fonte nova ganha atribuição antes de os itens chegarem a prod. A atribuição no detalhe do alimento continua no módulo 02 (ADR-0046). Os textos de atribuição ficam no catálogo de textos; os nomes das fontes não se traduzem. | ADR-0046; `RN-ALI-ALIMENTO-012`, `RN-ALI-ALIMENTO-019` | RF-IDF-SOBRE-005 |
| RN-IDF-SOBRE-007 | As perguntas frequentes ficam no catálogo de textos (grupo `about`), em en-US e pt-BR, agrupadas por assunto, e vão dentro do app **(decidido em 2026-12-13, IDF-P-20)**. Só aparecem as perguntas de módulos disponíveis na versão e no ambiente (feature toggle do módulo). Quando um RF aprovado muda um comportamento descrito numa resposta, a resposta muda no mesmo PR do requisito. As respostas descrevem o comportamento dos requisitos aprovados e não criam regra nova. | pedido do responsável (2026-12-13); `RNF-I18N-001`, `RNF-I18N-002` | RF-IDF-SOBRE-006 |
| RN-IDF-SOBRE-008 | Perguntas frequentes e licenças funcionam sem conexão (conteúdo empacotado). Só os links externos (termos, política, fonte e licença de dados, e-mail de suporte) dependem de conexão; sem ela, seguem `RF-APP-DADOS-004`. | `RF-APP-DADOS-003`, `RF-APP-DADOS-004` | RF-IDF-SOBRE-002 a -006 |
