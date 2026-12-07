---
id: RNF-<ATRIBUTO>            # sistema: RNF-<ATRIBUTO>; componente: RNF-<COMPONENTE>-<ATRIBUTO>
status: aprovado              # rascunho | proposto | aprovado | implementado | obsoleto
deriva_de: [00-visao/..., 01-requisitos-funcionais/...]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---
# <atributo>

> Copie esta pasta para `01-sistema/<atributo>/` (ou `02-por-componente/<componente>/`) e substitua os campos. Remova os comentários.

## Descrição

O que este atributo significa para o My Family Pal e por que importa (1 a 3 parágrafos). Aponte para ADRs em `03-arquitetura/` que o realizam.

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-XXX-001 | Frase única, testável, no imperativo | Como se mede (unidade, percentil, janela) | Valor inicial | Teste/ferramenta/auditoria e quando roda | Lista | proposto |

Em RNF de componente, acrescente a coluna `restringe` com o ID de sistema que o requisito torna mais estrito (vazio se não houver).

## Cenários de qualidade

Formato: **Fonte** (quem/o quê gera o estímulo), **Estímulo**, **Ambiente** (prod/dev, carga), **Artefato**, **Resposta esperada**, **Medida de resposta**.

### Cenário 1: <nome>
- Fonte: ...
- Estímulo: ...
- Ambiente: ...
- Artefato: ...
- Resposta: ...
- Medida: ... (liga a um ID acima)

## Estratégia de verificação

Como e quando cada requisito é verificado (teste automatizado no CI, teste de carga, auditoria, revisão manual, alarme em produção). Os resultados vão para `06-qualidade/rastreabilidade`.

## Componentes afetados

Lista de componentes e o que cada um precisa fazer.

## Perguntas em aberto

- ...
