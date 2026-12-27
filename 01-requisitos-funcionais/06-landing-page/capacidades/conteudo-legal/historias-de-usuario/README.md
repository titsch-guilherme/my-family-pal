---
id: HU-LND-LEGAL
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal]
afeta: [landing-page, web-app, app-android, app-ios]
atualizado: 2026-12-08
---

# historias-de-usuario — conteudo-legal

Telas: `05-design/telas/3-aprovado/landing-page/LandingPrivacidade/` (Política de privacidade e, pelo mesmo modelo, Termos de uso) e `05-design/telas/3-aprovado/landing-page/LandingExcluirConta/`.

### RF-LND-LEGAL-001 — Política de privacidade pública

**Como** visitante ou usuário, **quero** ler a Política de privacidade numa página pública, **para** saber que dados o produto trata, por quê e quais são os meus direitos, antes e depois de entrar.

- Origem: `RNF-PRIV-011`; (decidido em 2026-12-07, PQ-051); texto final a definir pelo responsável (decidido em 2026-12-08, LND-P-08). Regras: `RN-LND-LEGAL-001` a `RN-LND-LEGAL-003`, `RN-LND-LEGAL-007`. Fluxo: `FL-LND-LEGAL-01`.
- `{domínio do ambiente}` é o domínio do ambiente em que a landing está publicada: `my-family-pal.com` em `prod` e `dev.my-family-pal.com` em `dev`. O requisito vale igual nos dois (pedido do responsável na r01); os apps e o `web-app` de cada ambiente linkam a página do mesmo ambiente.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingPrivacidade/`.
- Componentes: landing-page; app-android, app-ios e web-app (linkam a página).

**Critérios de aceite**

```gherkin
Cenário: Página pública
  Dado que o visitante abre https://{domínio do ambiente}/privacy/
  Então ele lê a Política de privacidade sem precisar entrar
  E a página mostra a versão e a data de vigência (RF-LND-LEGAL-003)
  E a página tem um índice com links para as seções

Cenário: Seção sobre dependentes
  Dado que o administrador tocou no link da Política de privacidade no aviso ao marcar "É dependente" (RF-IDF-CONVITE-001)
  Então a página abre na seção sobre dados de dependentes (âncora #dependents)

Cenário: Idiomas
  Então a política existe em en-US e em pt-BR, com o mesmo conteúdo e a mesma versão

Cenário: Mesmo comportamento em todos os ambientes
  Dado que a landing está publicada em qualquer ambiente (prod ou dev)
  Quando o visitante abre /privacy/ ou /pt-br/privacy/ no domínio desse ambiente
  Então a página mostra a Política de privacidade com o mesmo modelo, índice e âncoras
  E nenhum link da página aponta para outro ambiente

Cenário: Texto provisório identificado
  Dado que o texto da política ainda não foi aprovado pelo responsável
  Então a página mostra o texto provisório com o aviso "Versão provisória"
  E o lançamento em prod exige a versão aprovada (RN-LND-LEGAL-002)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Página pública | — | land | land | land |
| C02 Seção sobre dependentes | — | and, ios, land, web | land | and, ios, web |
| C03 Idiomas | land | land | — | land |
| C04 Mesmo comportamento em todos os ambientes | — | land | — | land |
| C05 Texto provisório identificado | — | land | land | land |

### RF-LND-LEGAL-002 — Termos de uso públicos

**Como** visitante ou usuário, **quero** ler os Termos de uso numa página pública, **para** saber as regras de uso antes de aceitá-las no primeiro acesso.

- Origem: `RNF-PRIV-011`; (decidido em 2026-12-07, PQ-051); texto final a definir pelo responsável (decidido em 2026-12-08, LND-P-08). Regras: `RN-LND-LEGAL-001` a `RN-LND-LEGAL-003`. Fluxo: `FL-LND-LEGAL-01`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingPrivacidade/` (mesmo modelo de página).
- Componentes: landing-page; app-android, app-ios e web-app (linkam a página).

**Critérios de aceite**

```gherkin
Cenário: Página pública
  Dado que o visitante abre https://{domínio do ambiente}/terms/
  Então ele lê os Termos de uso sem precisar entrar
  E a página mostra a versão e a data de vigência
  E a página usa o mesmo modelo da Política de privacidade (índice, seções e rodapé)

Cenário: Link do aceite no primeiro acesso
  Dado que o visitante está no aceite dos termos no primeiro acesso (RF-IDF-AUTH-011)
  Quando ele toca em "Termos de uso"
  Então a página pública dos Termos de uso abre na versão que ele está aceitando
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Página pública | — | land | land | land |
| C02 Link do aceite no primeiro acesso | — | and, ios, web | land | and, ios, web |

### RF-LND-LEGAL-003 — Versão e data de vigência dos textos legais

**Como** usuário, **quero** saber qual versão dos textos legais está valendo e o que mudou, **para** entender o que estou aceitando quando o app pede um novo aceite.

- Origem: `RF-IDF-AUTH-011` (nova versão exige novo aceite); `RN-IDF-AUTH-011`. Regras: `RN-LND-LEGAL-003`, `RN-LND-LEGAL-004`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingPrivacidade/` (cabeçalho do texto).
- Componentes: landing-page, servico-identidade-familia (registra a versão aceita).

**Critérios de aceite**

```gherkin
Cenário: Versão visível
  Dado que o visitante abre a Política de privacidade ou os Termos de uso
  Então o início do texto mostra o número da versão e a data de vigência no formato do idioma da página

Cenário: Mesma versão nos canais
  Dado que o app pede o aceite da versão 2 dos Termos de uso
  Então a página pública mostra a versão 2 como vigente

Cenário: Resumo das mudanças
  Dado que existe uma versão anterior
  Então a página mostra um resumo do que mudou em relação a ela
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Versão visível | — | land | land | land |
| C02 Mesma versão nos canais | id-fam | land | — | land |
| C03 Resumo das mudanças | — | land | land | land |

### RF-LND-LEGAL-004 — Página pública de exclusão de conta

**Como** usuário que quer apagar os meus dados (inclusive quem já desinstalou o app), **quero** uma página pública que explique como excluir a conta e o que é excluído, **para** exercer o meu direito sem depender de reinstalar o app.

- Origem: PQ-180 (exigência das lojas); `RF-IDF-AUTH-010`, `RN-IDF-AUTH-010` (decidido em 2026-12-07, PQ-030); (decidido em 2026-12-08, LND-P-13); contato para quem não consegue entrar: `support@my-family-pal.com` (decidido em 2026-12-08, LND-P-03). Regras: `RN-LND-LEGAL-005`, `RN-LND-LEGAL-006`, `RN-LND-LEGAL-008`. Fluxo: `FL-LND-LEGAL-02`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingExcluirConta/`.
- Componentes: landing-page, web-app (onde a exclusão é feita no navegador).

**Critérios de aceite**

```gherkin
Cenário: Conteúdo da página
  Dado que a pessoa abre https://{domínio do ambiente}/delete-account/
  Então ela lê o passo a passo no app: Perfil, "Excluir conta", ler o que será excluído e confirmar que é ela: entrar de novo com o Google ou, em conta com e-mail e senha, digitar a senha atual
  E lê que o mesmo caminho existe no navegador, com o botão "Excluir pelo navegador"
  E lê o que é excluído: a conta e os dados da pessoa dentro da família
  E lê que, se ela for a única pessoa administradora ou o único adulto ativo, a família inteira deixa de existir
  E lê o prazo de exclusão definido na Política de privacidade

Cenário: Excluir pelo navegador
  Quando a pessoa toca em "Excluir pelo navegador"
  Então ela vai para o web-app em /app/ no domínio do mesmo ambiente
  E depois de entrar segue o fluxo de RF-IDF-AUTH-010, com reautenticação e confirmação reforçada

Cenário: A página não exclui nada
  Então a página pública não tem formulário, não pede e-mail e não executa exclusão

Cenário: Perfil de dependente
  Dado que a pessoa quer excluir os dados de um filho com perfil gerenciado
  Então a página explica que um responsável remove o perfil do dependente na tela Família (RF-IDF-FAMILIA-007)
  E explica que um dependente com conta vinculada não exclui a própria conta; o responsável remove o perfil

Cenário: Sem acesso à conta
  Dado que a pessoa não consegue mais entrar na conta, com o Google ou com e-mail e senha
  Então a página mostra o contato público support@my-family-pal.com para pedir a exclusão
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conteúdo da página | land, web | land, web | land, web | land, web |
| C02 Excluir pelo navegador | — | land, web | — | land, web |
| C03 A página não exclui nada | land, web | land, web | — | land, web |
| C04 Perfil de dependente | land, web | land, web | land, web | land, web |
| C05 Sem acesso à conta | land, web | land, web | land, web | land, web |

### RF-LND-LEGAL-005 — Endereços legais estáveis para apps e lojas

**Como** equipe do produto, **quero** endereços fixos para privacidade, termos e exclusão de conta, **para** informá-los nas fichas das lojas e nos apps sem que quebrem a cada versão.

- Origem: PQ-180; `RNF-PRIV-011` ("links na landing, nos apps e no fluxo de login"). Regras: `RN-LND-LEGAL-006`.
- Tela: nenhuma (comportamento de endereço).
- Componentes: landing-page, app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Endereços publicados
  Então a Política de privacidade, os Termos de uso e a exclusão de conta têm endereços próprios em https://my-family-pal.com
  E esses endereços são os informados nas fichas do Google Play e da App Store e nos links dos apps

Cenário: Endereço mudou
  Dado que um endereço legal precisou mudar
  Então o endereço antigo redireciona de forma permanente para o novo
  E nenhum endereço legal responde com a página 404

Cenário: Indexação
  Então as páginas legais de prod podem ser indexadas por buscadores e aparecem no sitemap
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Endereços publicados | and, ios, land, web | — | — | — |
| C02 Endereço mudou | — | land | — | land |
| C03 Indexação | land | — | — | land |

