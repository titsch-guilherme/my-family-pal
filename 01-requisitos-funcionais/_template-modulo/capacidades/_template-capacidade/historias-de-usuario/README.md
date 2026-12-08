---
id: HU-XXX-CAP                  # HU-<SIGLA>-<CAP>
status: rascunho
deriva_de: [01-requisitos-funcionais/NN-modulo/capacidades/<capacidade>]
afeta: []
atualizado: AAAA-MM-DD
---

# historias-de-usuario

Requisitos funcionais da capacidade. Cada requisito é uma história de usuário com critérios de aceite verificáveis. Os critérios de aceite são a base dos testes (ver `06-qualidade`).

## Regras de escrita

- Um requisito por seção, com ID `RF-<SIGLA>-<CAP>-NNN` no título.
- História no formato **Como** <ator>, **quero** <ação>, **para** <benefício>.
- Critérios de aceite em Gherkin (Dado / Quando / Então / E), em português, um cenário por comportamento observável. Inclua pelo menos um cenário negativo quando houver permissão ou validação. Endereços citados nos cenários vão em inglês (`/features/`, `/privacy/`), com `{domínio do ambiente}` no lugar de um ambiente fixo.
- Referencie regras (`RN-`) e fluxos (`FL-`) em vez de repetir o texto deles.
- Requisito baseado em proposta ainda não confirmada leva **[sugestão <SIGLA>-P-NN]** no título.

---

## Modelo

~~~markdown
### RF-<SIGLA>-<CAP>-001 — <título curto>

**Como** <ator>, **quero** <ação>, **para** <benefício>.

- Origem: pedido (iteração N) / protótipo `05-design/telas/<etapa>/<modulo>/<Tela>` / [sugestão <SIGLA>-P-NN]
- Regras: `RN-<SIGLA>-<CAP>-001`
- Fluxo: `FL-<SIGLA>-<CAP>-01`
- Componentes: app-android, app-ios, web-app

**Critérios de aceite**

```gherkin
Cenário: <comportamento esperado>
  Dado <contexto>
  Quando <ação>
  Então <resultado observável>
  E <resultado adicional>

Cenário: <caso negativo ou de permissão>
  Dado <contexto>
  Quando <ação>
  Então <resultado>
```
~~~
