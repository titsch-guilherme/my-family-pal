---
id: RNF-I18N
status: proposto
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-07
---
# internacionalizacao

## Descrição

O produto começa em **pt-BR** como idioma e locale primários, mas a base técnica deve permitir adicionar idiomas sem refatorar. Dados nutricionais, unidades e formatos dependem de locale. O assistente deve responder no idioma do usuário.

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-I18N-001 | Todo texto visível ao usuário em pt-BR | % de strings externalizadas | 100% das strings em arquivos de recurso (nenhum texto fixo em código de UI); pt-BR completo em todo release | Lint de strings; revisão de PR | apps, web | proposto |
| RNF-I18N-002 | Estrutura pronta para novos idiomas | Esforço de adicionar idioma | Adicionar idioma = novos arquivos de tradução + revisão, sem alteração de código de feature | Adicionar idioma de teste (pseudo-locale) no CI | apps, web | proposto |
| RNF-I18N-003 | Formatos de data, hora, número, moeda e unidades seguem o locale | Formatadores | Uso de APIs de locale da plataforma; sistema métrico por padrão; calendário e semana começam conforme locale | Testes com pseudo-locale e pt-BR | apps, web, servicos-cqrs | proposto |
| RNF-I18N-004 | Layout tolera expansão de texto e, no futuro, RTL | Pseudo-localização | Sem truncamento com +40% de texto; layouts usam start/end (não left/right) | Teste com pseudo-locale | apps, web | proposto |
| RNF-I18N-005 | Assistente responde no idioma do usuário | Idioma da resposta | pt-BR por padrão; segue idioma do perfil/da mensagem | Conjunto de avaliação do assistente em `06-qualidade` | api-agente | proposto |
| RNF-I18N-006 | Mensagens de erro de API são códigos estáveis, traduzidos no cliente | Mensagens fixas no backend | Backend retorna código + parâmetros; texto no cliente | Revisão de contrato | servicos-cqrs | proposto |
| RNF-I18N-007 | Datas e horários armazenados em UTC, exibidos no fuso do usuário/família | Formato | ISO 8601 UTC no backend; fuso da família configurável (padrão `America/Sao_Paulo`) | Testes de fuso e horário de verão | servicos-cqrs, apps | proposto |

## Cenários de qualidade

### Cenário 1: novo idioma
- Fonte: decisão de lançar em es-419 ou en.
- Resposta: tradução entregue sem mexer em código de feature.
- Medida: RNF-I18N-002.

## Estratégia de verificação

Lint de strings no CI, pseudo-locale em testes de UI, avaliação do assistente por idioma.

## Componentes afetados

Apps, web, landing (SEO por idioma, `hreflang` quando houver), agente.

## Perguntas em aberto

- Próximo idioma previsto (en? es?) e quando?
- Base de alimentos pré-cadastrados e códigos de barras: cobertura por país?
- Formato de medidas (g, ml, xícara) e fuso por família: confirmar.
