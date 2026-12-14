---
id: HU-LND-INEXISTENTE
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-nao-encontrada]
afeta: [landing-page]
atualizado: 2026-12-08
---

# historias-de-usuario — pagina-nao-encontrada

Tela: `05-design/telas/3-aprovado/landing-page/Landing404/`.

### RF-LND-INEXISTENTE-001 — Página 404 própria com caminhos de volta

**Como** visitante que abriu um endereço errado, **quero** entender que a página não existe e ter caminhos para seguir, **para** não sair do site achando que ele está quebrado.

- Origem: pedido (iteração 2026-12-08); `RNF-LANDING-COMPAT-001`. Regras: `RN-LND-INEXISTENTE-001`, `RN-LND-INEXISTENTE-002`. Fluxo: `FL-LND-INEXISTENTE-01`.
- Tela: `05-design/telas/3-aprovado/landing-page/Landing404/`.
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Endereço inexistente
  Dado que o visitante abre https://{domínio do ambiente}/page-that-does-not-exist
  Então a resposta tem o código 404
  E a página mostra o cabeçalho e o rodapé da landing
  E mostra "Não encontramos esta página" com uma frase de orientação
  E oferece os links "Ir para o início" e "Ver recursos"

Cenário: Idioma do 404
  Dado que o endereço inexistente começa com o prefixo de pt-BR
  Então o 404 aparece em pt-BR
  E, sem prefixo, aparece no idioma escolhido antes pelo visitante ou em en-US

Cenário: Não indexar
  Então a página 404 não é indexada pelos buscadores e não está no sitemap
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Endereço inexistente | — | land | land | land |
| C02 Idioma do 404 | — | land | land | land |
| C03 Não indexar | — | land | — | land |

### RF-LND-INEXISTENTE-002 — Endereços reservados não usam o 404 da landing

**Como** pessoa que abriu um link de convite ou do app, **quero** chegar ao destino certo, **para** não ver a página de erro da landing por engano.

- Origem: `RNF-LANDING-COMPAT-001`; ADR-0003; ADR-0023. Regras: `RN-LND-INEXISTENTE-003`.
- Tela: nenhuma (comportamento de endereço).
- Componentes: landing-page, web-app.

**Critérios de aceite**

```gherkin
Cenário: Link de convite
  Dado que o visitante abre https://my-family-pal.com/invite/{token}
  Então ele vê a página de convite de RF-IDF-CONVITE-004, mesmo que o token seja inválido
  E não vê o 404 da landing

Cenário: Endereço do app
  Dado que o visitante abre https://my-family-pal.com/app/anything
  Então a resposta vem do web-app, que trata as próprias rotas inexistentes
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Link de convite | land, web | land, web | land, web | land, web |
| C02 Endereço do app | — | land, web | — | land, web |

