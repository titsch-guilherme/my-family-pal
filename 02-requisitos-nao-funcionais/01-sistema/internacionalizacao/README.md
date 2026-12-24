---
id: RNF-I18N
status: aprovado
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---
# internacionalizacao

## Descrição

O produto é **multi-idioma desde o início** (PQ-147, PQ-001): **en-US (primário) e pt-BR (secundário)** no lançamento, com mercado primário nos EUA e secundário no Brasil (antes o RNF previa pt-BR primeiro). A base técnica permite adicionar idiomas sem refatorar. A **unidade de medida é configurável pelo usuário** (métrico/imperial): o armazenamento é sempre em unidades do SI e a conversão acontece só na apresentação. O catálogo de alimentos inicial é o dos EUA. Dados nutricionais, unidades e formatos dependem de locale. O assistente deve responder no idioma do usuário.

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-I18N-001 | Todo texto visível ao usuário em en-US e pt-BR | % de strings externalizadas | 100% das strings em arquivos de recurso (nenhum texto fixo em código de UI); en-US e pt-BR completos em todo release (sem chave faltando em nenhum dos dois) | Recursos gerados do catálogo único de textos (`01-requisitos-funcionais/_artefatos/catalogo-de-textos`), com `catalogo_de_textos.py verificar` (idiomas completos, parâmetros iguais, gerados em dia); lint de strings; revisão de PR | apps, web | proposto |
| RNF-I18N-002 | Estrutura pronta para novos idiomas | Esforço de adicionar idioma | Adicionar idioma = novos arquivos de tradução + revisão, sem alteração de código de feature | Adicionar idioma de teste (pseudo-locale) no CI | apps, web | proposto |
| RNF-I18N-003 | Formatos de data, hora, número, moeda e unidades seguem o locale | Formatadores | Uso de APIs de locale da plataforma; datas e números no formato do locale (ex.: MM/DD/YYYY e 1,234.5 em en-US; DD/MM/YYYY e 1.234,5 em pt-BR); calendário e início da semana conforme locale | Testes com pseudo-locale, en-US e pt-BR | apps, web, servicos-cqrs | proposto |
| RNF-I18N-004 | Layout tolera expansão de texto e, no futuro, RTL | Pseudo-localização | Sem truncamento com +40% de texto; layouts usam start/end (não left/right) | Teste com pseudo-locale | apps, web | proposto |
| RNF-I18N-005 | Assistente responde no idioma do usuário | Idioma da resposta | Idioma do perfil do usuário (en-US ou pt-BR) por padrão; segue o idioma da mensagem se diferente | Sinal `SIN-IA-12` (idioma da resposta), lido na telemetria de dev e prod (`06-qualidade/avaliacao-do-assistente`) | api-agente | proposto |
| RNF-I18N-006 | Mensagens de erro de API são códigos estáveis, traduzidos no cliente | Mensagens fixas no backend | Backend retorna código + parâmetros; texto no cliente | Revisão de contrato | servicos-cqrs | proposto |
| RNF-I18N-007 | Datas e horários armazenados em UTC, exibidos no fuso do usuário/família | Formato | ISO 8601 UTC no backend; fuso da família configurável (padrão pelo fuso do dispositivo no cadastro; sem padrão fixo por país) | Testes de fuso e horário de verão | servicos-cqrs, apps | proposto |
| RNF-I18N-008 | Unidade de medida configurável pelo usuário (PQ-147) | Preferência e conversão | Preferência por usuário (métrico/imperial; padrão pelo locale); 100% dos valores armazenados e trafegados em SI (kg, cm, g, ml, kcal) com conversão só na apresentação e na entrada; ida e volta sem perda além de arredondamento definido (<= 0,5% ou 1 unidade de exibição) | Testes de conversão ida e volta; revisão de contratos (sem unidade imperial no backend) | apps, web, servicos-cqrs, api-agente | proposto |
| RNF-I18N-009 | Catálogo de alimentos dos EUA inicialmente (PQ-147) | Cobertura | Catálogo inicial com alimentos, porções e códigos de barras (UPC) do mercado dos EUA, com nomes em en-US; porções em unidades caseiras dos EUA (cup, oz) mapeadas a SI; cobertura brasileira/pt-BR é evolução posterior | Revisão de dados do catálogo; testes de busca por UPC | servicos-cqrs | proposto |
| RNF-I18N-010 | **(HARD)** URLs, rotas, slugs e âncoras em inglês; en-US é o idioma primário e pt-BR o secundário (decisão do responsável, revisão r01 de `06-landing-page`, 2026-12-08) | Endereços públicos e rotas internas (landing, `web-app`, `web-admin-app`, deep links, API) | 100% dos caminhos e âncoras em inglês; en-US sem prefixo (idioma padrão); pt-BR com o prefixo `/pt-br/` e os **mesmos** slugs (nada de slug traduzido); requisito novo que cite uma URL usa o slug em inglês | Teste automatizado por app que lista as rotas e falha com slug fora do inglês (ex.: `codigo/apps/landing-page/tests/prerender.test.tsx`); revisão de PR e da auditoria de requisitos | landing-page, web-app, web-admin-app, app-android, app-ios, servicos-cqrs | proposto |
| RNF-I18N-011 | Dia e horário certos em qualquer fuso | Dia definido pelo aparelho; instantes guardados em UTC; hora local mantida nas repetições com hora na mudança do horário de verão | 100% dos casos da suíte de datas, com aparelhos em fusos e datas diferentes; 0 horário guardado fora de UTC | Teste unitário por exemplos e propriedades | servicos-cqrs, apps, web | aprovado |

## Cenários de qualidade

### Cenário 1: novo idioma
- Fonte: decisão de lançar um terceiro idioma (ex.: es-419).
- Resposta: tradução entregue sem mexer em código de feature.
- Medida: RNF-I18N-002.

## Estratégia de verificação

Lint de strings no CI, pseudo-locale em testes de UI, idioma da resposta do assistente observado em uso (`SIN-IA-12`).

## Componentes afetados

Apps, web, landing (SEO por idioma, `hreflang`, URLs em inglês com `/pt-br/` para pt-BR, RNF-I18N-010), agente.

## Perguntas em aberto

- Próximo idioma depois de en-US e pt-BR (es?) e quando?
- Fonte de dados do catálogo dos EUA (ex.: USDA FoodData Central, Open Food Facts) e licenciamento: decidir na implementação; cobertura de pt-BR/Brasil depois.
- Texto de PQ-147 no registro ainda diz "Idioma segue português"; este RNF segue o brief da iteração 07 (en-US e pt-BR no lançamento).
- Fuso por família: confirmar o padrão.
