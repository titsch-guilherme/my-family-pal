---
id: HU-XXX-CAP                  # HU-<SIGLA>-<CAP>
status: rascunho
deriva_de: [01-requisitos-funcionais/NN-modulo/capacidades/<capacidade>]
afeta: []
atualizado: AAAA-MM-DD
---

# historias-de-usuario

Requisitos funcionais da capacidade. Cada requisito é uma história de usuário com critérios de aceite verificáveis e os **casos de teste** que os provam, cada um com a **camada** em que é implementado (ver `06-qualidade/estrategia-de-testes` §2.9).

## Regras de escrita

- Um requisito por seção, com ID `RF-<SIGLA>-<CAP>-NNN` no título.
- História no formato **Como** <ator>, **quero** <ação>, **para** <benefício>.
- Critérios de aceite em Gherkin (Dado / Quando / Então / E), em português, um cenário por comportamento observável. Inclua pelo menos um cenário negativo quando houver permissão ou validação. Endereços citados nos cenários vão em inglês (`/features/`, `/privacy/`), com `{domínio do ambiente}` no lugar de um ambiente fixo.
- Referencie regras (`RN-`) e fluxos (`FL-`) em vez de repetir o texto deles.
- Requisito baseado em proposta ainda não confirmada leva **[sugestão <SIGLA>-P-NN]** no título.
- Cada requisito termina com a tabela **Casos de teste**: uma linha por cenário, na ordem do Gherkin (`C01` + título exato do cenário), e, se precisar, casos a mais que não são cenário (`T01` + descrição). Em cada camada, os componentes que testam o caso, com as abreviações da matriz de rastreabilidade (`and`, `ios`, `web`, `admin`, `land`, `id-fam`, `ali`, `sau`, `tar`, `notif`, `agente`, `mcp`, `mcp-mem`, `espera`, `infra`; `apps` = `and, ios, web`), ou `—`. Todo cenário tem pelo menos uma camada; o componente precisa ser do RF.
- As quatro camadas (`06-qualidade/estrategia-de-testes` §2.9):
  - **Unitário**: uma regra, caso de uso, view model ou handler isolado, com dublês das portas; sem desenhar tela e sem pilha HTTP.
  - **Mockado**: a tela desenhada ou a integração (rota HTTP, adaptador) com dados e adaptadores simulados: Compose/Robolectric, SwiftUI, Testing Library, `fastify.inject()` com tabela em memória. Serve para estados que o ambiente real não produz (sem conexão, erro do servidor, data).
  - **Screenshot**: captura de um estado de tela (Roborazzi, swift-snapshot-testing, `capturar-web.cjs`) comparada ao protótipo aprovado. Só componentes com interface.
  - **E2E**: jornada caixa preta, sem mock, contra o ambiente de dev (Maestro nos apps, Playwright no web; ADR-0066). Só componentes com interface; o serviço é exercitado pela jornada. A matriz `cobertura-e2e.json` do módulo tem uma linha por caso E2E desta tabela.
- A tabela tem aprovação própria na revisão (item "Casos de teste"): incluir ou mudar casos não invalida a aprovação da história. `casos_de_teste.py verificar <modulo>` confere a tabela e `casos_de_teste.py sugerir <modulo>` escreve um rascunho para revisar.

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

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 <comportamento esperado> | — | — | and, ios, web | and, ios, web |
| C02 <caso negativo ou de permissão> | id-fam | web | — | and, ios, web |
~~~
