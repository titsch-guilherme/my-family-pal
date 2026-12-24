---
id: HU-ONB-REGISTRO
status: aprovado
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/registro-no-aparelho]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# historias-de-usuario

### RF-ONB-REGISTRO-001 — Gravar no aparelho o que foi visto

**Como** membro, **quero** que o aparelho lembre o que eu já vi, **para** não ver a mesma apresentação de novo.

- Origem: pedido de 2026-12-24 (`DEC-1371`).
- Regras: `RN-ONB-REGISTRO-001`, `-002`, `-003`.
- Fluxo: `FL-ONB-REGISTRO-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Ver até o fim
  Dado que Guilherme percorreu a apresentação até "Começar"
  Quando ele fecha e abre o app de novo
  Então a apresentação não aparece

Cenário: Sair da conta
  Dado que Guilherme já viu a apresentação
  Quando ele sai da conta e entra de novo no mesmo aparelho
  Então a apresentação não aparece

Cenário: Outra pessoa no mesmo aparelho
  Dado que Guilherme viu a apresentação no tablet da família
  Quando Jessica entra com a conta dela nesse tablet
  Então ela não vê a apresentação

Cenário: O registro não sai do aparelho
  Quando a pessoa termina ou pula a apresentação
  Então nenhuma chamada ao serviço leva essa informação

Cenário: Não foi possível gravar
  Dado que o aparelho ou o navegador não deixa gravar
  Quando a pessoa termina a apresentação
  Então o Início aparece normalmente, sem mensagem de erro
  E a apresentação não volta nesta abertura
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ver até o fim | and, ios, web | — | — | and, ios, web |
| C02 Sair da conta | and, ios, web | — | — | and, ios, web |
| C03 Outra pessoa no mesmo aparelho | and, ios, web | — | — | and, ios, web |
| C04 O registro não sai do aparelho | and, ios, web | — | — | — |
| C05 Não foi possível gravar | — | and, ios, web | — | — |

### RF-ONB-REGISTRO-002 — Ver de novo ao reinstalar ou entrar por outro canal

**Como** pessoa que reinstalou o app ou entrou por outro canal, **quero** ver a apresentação de novo, **para** reconhecer o app naquele lugar.

- Origem: pedido de 2026-12-24 (`DEC-1371`).
- Regras: `RN-ONB-REGISTRO-004`, `-005`.
- Fluxo: `FL-ONB-REGISTRO-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Reinstalar
  Dado que Guilherme já viu a apresentação no celular
  Quando ele apaga o app, instala de novo e entra na mesma conta
  Então vê a apresentação inteira

Cenário: Outro canal
  Dado que Guilherme já viu a apresentação no celular
  Quando ele entra pelo navegador pela primeira vez
  Então vê a apresentação inteira no navegador
  E o registro do celular não muda

Cenário: Celular novo com backup restaurado
  Dado que Guilherme trocou de celular e restaurou o backup do anterior
  Quando ele abre o app no celular novo
  Então vê a apresentação inteira

Cenário: Dados do navegador apagados
  Dado que Jessica já viu a apresentação no navegador
  Quando ela apaga os dados do site ou usa uma janela anônima
  Então vê a apresentação inteira
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Reinstalar | — | and, ios | — | and, ios |
| C02 Outro canal | and, ios, web | — | — | web |
| C03 Celular novo com backup restaurado | and, ios | — | — | — |
| C04 Dados do navegador apagados | — | web | — | web |

### RF-ONB-REGISTRO-003 — Continuar de onde parou

**Como** pessoa que fechou o app no meio da apresentação, **quero** continuar nas páginas que faltam, **para** não recomeçar do zero.

- Origem: consequência de `DEC-1372` ("que ele não viu").
- Regras: `RN-ONB-REGISTRO-002`, `-006`.
- Fluxo: `FL-ONB-REGISTRO-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Fechar no meio
  Dado que a pessoa passou de Família e de Alimentação e fechou o app na página Saúde
  Quando ela abre o app de novo
  Então a apresentação abre em Saúde, sem boas-vindas
  E o progresso conta só as páginas que faltam

Cenário: Fechar nas boas-vindas
  Dado que a pessoa fechou o app na página de boas-vindas
  Quando ela abre o app de novo
  Então a apresentação começa do início

Cenário: Girar ou desdobrar
  Dado que a pessoa está na página Saúde
  Quando ela gira ou desdobra o aparelho
  Então continua na página Saúde
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Fechar no meio | and, ios, web | and, ios, web | — | and, ios |
| C02 Fechar nas boas-vindas | and, ios, web | — | — | — |
| C03 Girar ou desdobrar | — | and, ios | — | — |
