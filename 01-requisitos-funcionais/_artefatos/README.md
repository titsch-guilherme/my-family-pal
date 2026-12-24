---
id: ARTEFATOS
status: rascunho
deriva_de: [10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-09-r01/decisoes.json]
afeta: [01-requisitos-funcionais, 10-revisoes-de-requisitos, codigo]
atualizado: 2026-12-09
---

# Artefatos anexos aos requisitos

Dados que fazem parte do requisito e que o código consome como estão: catálogos, listas fechadas, textos. Ficam aqui, versionados ao lado dos RFs, em vez de espalhados pelo código de cada app. Pedido na revisão r01 do módulo 03 (`SAU-P-17`, 2026-12-09).

## Onde fica cada artefato

| Alcance | Pasta | Exemplo |
|---|---|---|
| De um módulo | `01-requisitos-funcionais/<modulo>/artefatos/<artefato>/` | — |
| Transversal ou compartilhado entre módulos | `01-requisitos-funcionais/_artefatos/<artefato>/` | [`catalogo-de-textos`](catalogo-de-textos/README.md), `catalogo-de-exercicios`, [`dados-de-exemplo`](dados-de-exemplo/README.md) (não é requisito: `requisitos: []`) |

## O que cada pasta tem

1. `README.md` com front matter, lido pela auditoria e pela revisão de requisitos (`10-revisoes-de-requisitos`):

   ```yaml
   ---
   id: ART-TEXTOS                 # ART-<NOME>
   status: rascunho               # rascunho | proposto | aprovado
   titulo: Catálogo de textos dos apps
   modulos: [todos]               # ou a lista de módulos (ex.: [03-saude-e-exercicios])
   requisitos: [RF-IDF-*]         # RFs que o artefato atende; aceita curinga
   ---
   ```

   O corpo explica o formato, quem mantém, como mudar e como o código consome.
2. O arquivo de dados em `.json` (`<artefato>.json`), com o JSON Schema ao lado (`<artefato>.schema.json`).
3. Se o artefato gera código, o gerador fica em [`_ferramentas/`](_ferramentas/) e tem os comandos `gerar` e `verificar`.

## Convenções

- Ids e chaves em inglês; textos traduzidos em mapas por idioma (`{"en-US": …, "pt-BR": …}`), com en-US como idioma primário (RNF-I18N-001, RNF-I18N-010).
- O artefato é a fonte. O que é gerado a partir dele (recursos de app, seeds) não se edita à mão.
- Mudança num artefato `aprovado` volta para `proposto` e passa pela próxima rodada de revisão do módulo.

## Artefatos

| Id | Pasta | Status | Gera |
|---|---|---|---|
| ART-TEXTOS | [catalogo-de-textos](catalogo-de-textos/README.md) | rascunho | `strings.xml` (Android), `Strings.swift` (iOS), `texts.generated.ts` (web-app) |
| ART-EXERCICIOS | `catalogo-de-exercicios` (PR do módulo 03) | rascunho | — |
| ART-RESTRICOES | [catalogo-de-restricoes-alimentares](catalogo-de-restricoes-alimentares/README.md) | rascunho | — |
| ART-NUTRIENTES | [catalogo-de-nutrientes](catalogo-de-nutrientes/README.md) | rascunho | — |
| ART-MEDIDAS-PORCAO | [catalogo-de-medidas-de-porcao](catalogo-de-medidas-de-porcao/README.md) | rascunho | — |
| ART-CATEGORIAS-ALIMENTOS | [catalogo-de-categorias-de-alimentos](catalogo-de-categorias-de-alimentos/README.md) | rascunho | — |
| ART-OBJETIVOS-NUTRICIONAIS | [catalogo-de-objetivos-nutricionais](catalogo-de-objetivos-nutricionais/README.md) | rascunho | — |
| ART-APRESENTACOES | [apresentacoes](apresentacoes/README.md) | proposto | — |
