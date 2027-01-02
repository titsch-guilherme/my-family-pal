---
id: HU-LND-INICIO
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-inicial]
afeta: [landing-page, web-app]
atualizado: 2026-12-08
---

# historias-de-usuario — pagina-inicial

Tela de todas as histórias desta capacidade: `05-design/telas/3-aprovado/landing-page/LandingInicio/`. Fluxo: `05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/`.

### RF-LND-INICIO-001 — Cabeçalho: logotipo, navegação, idioma e "Entrar"

**Como** visitante, **quero** um cabeçalho com o logotipo, os atalhos das seções, a troca de idioma e o acesso de quem já tem conta, **para** me orientar na página e entrar no app se eu já uso o produto.

- Origem: pedido (iteração 2026-12-08). Regras: `RN-LND-INICIO-002`, `RN-LND-INICIO-006`, `RN-LND-INICIO-015`. Fluxo: `FL-LND-INICIO-01`, `FL-LND-INICIO-02`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/`. O mesmo cabeçalho aparece em `LandingRecursos`, `LandingPrivacidade`, `LandingExcluirConta` e `Landing404`.
- Componentes: landing-page, web-app (destino do "Entrar").

**Critérios de aceite**

```gherkin
Cenário: Itens do cabeçalho
  Dado que o visitante abre https://my-family-pal.com/
  Então o cabeçalho mostra o logotipo oficial do My Family Pal
  E mostra os atalhos "Recursos", "Como funciona", "Privacidade" e "Perguntas"
  E mostra a troca de idioma entre English (US) e Português (Brasil)
  E mostra o link "Entrar"

Cenário: Logotipo leva à página inicial
  Dado que o visitante está em qualquer página da landing
  Quando ele toca no logotipo
  Então ele vai para a página inicial no idioma atual

Cenário: Entrar leva ao web-app
  Dado que o visitante está na landing em prod
  Quando ele toca em "Entrar"
  Então ele vai para https://my-family-pal.com/app/
  E a landing não pede credenciais nem mostra estado de sessão

Cenário: Entrar no ambiente dev
  Dado que o visitante está em https://dev.my-family-pal.com/
  Quando ele toca em "Entrar"
  Então ele vai para https://dev.my-family-pal.com/app/

Cenário: Atalho de seção
  Dado que o visitante está na página inicial
  Quando ele toca em "Como funciona"
  Então a página rola até a seção "Como funciona" e o endereço passa a ter a âncora da seção

Cenário: Tela pequena
  Dado que a janela é estreita demais para mostrar todos os atalhos
  Então os atalhos ficam num menu que abre e fecha pelo teclado e pelo toque
  E "Entrar" e a troca de idioma continuam alcançáveis nesse menu
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Itens do cabeçalho | — | land, web | land, web | land, web |
| C02 Logotipo leva à página inicial | — | land, web | — | land, web |
| C03 Entrar leva ao web-app | — | land, web | land, web | land, web |
| C04 Entrar no ambiente dev | — | land, web | — | land, web |
| C05 Atalho de seção | — | land, web | — | land, web |
| C06 Tela pequena | — | land, web | land, web | land, web |

### RF-LND-INICIO-002 — Proposta de valor e chamada principal (hero)

**Como** visitante, **quero** entender logo no início o que é o My Family Pal e como começar, **para** decidir em segundos se o produto serve para a minha família.

- Origem: pedido; frase de [`00-visao/proposta-de-valor`](../../../../../00-visao/proposta-de-valor/README.md) seção 3. Regras: `RN-LND-INICIO-003`, `RN-LND-INICIO-007`, `RN-LND-INICIO-010`. Fluxo: `FL-LND-INICIO-01`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/`.
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Conteúdo do hero
  Dado que o visitante abre a página inicial
  Então a primeira seção mostra um título com a proposta de valor (a casa toda em um lugar só, com um assistente)
  E mostra uma frase de apoio que cita família, alimentação, saúde e o assistente
  E mostra a chamada principal para obter o app (RF-LND-INICIO-003)

Cenário: Ação primária
  Dado que o hero está visível
  Então existe exatamente uma ação primária, na cor de ação do design system
  E nenhum botão usa o rosé, que fica só como acento

Cenário: Sem promessa além da fase
  Dado que um módulo ainda não está disponível em produção
  Então o hero não o apresenta como disponível (RN-LND-INICIO-003)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conteúdo do hero | — | land | land | land |
| C02 Ação primária | — | land | land | land |
| C03 Sem promessa além da fase | — | land | — | — |

### RF-LND-INICIO-003 — Obter o app conforme o dispositivo

**Como** visitante, **quero** ver o caminho certo para o meu aparelho (loja do celular ou navegador), **para** começar sem procurar o app.

- Origem: pedido; destinos por dispositivo (decidido em 2026-12-08, LND-P-07); sem os ids das lojas (PQ-178) os selos não aparecem (decidido em 2026-12-08, LND-P-09). Regras: `RN-LND-INICIO-004`, `RN-LND-INICIO-005`, `RN-LND-ESPERA-001`. Fluxo: `FL-LND-INICIO-01`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (hero e chamada final).
- Componentes: landing-page, web-app.

**Critérios de aceite**

```gherkin
Cenário: Celular Android
  Dado que o visitante usa um celular Android e a landing está no modo lançamento
  Então o selo do Google Play aparece em destaque
  E "Usar no navegador" aparece como opção secundária

Cenário: iPhone ou iPad
  Dado que o visitante usa um iPhone ou iPad e a landing está no modo lançamento
  Então o selo da App Store aparece em destaque
  E "Usar no navegador" aparece como opção secundária

Cenário: Computador
  Dado que o visitante usa um computador e a landing está no modo lançamento
  Então os selos do Google Play e da App Store aparecem
  E "Usar no navegador" aparece como ação primária

Cenário: Selo leva à ficha da loja
  Quando o visitante toca no selo de uma loja
  Então ele vai para a ficha do My Family Pal naquela loja
  E o selo está no idioma da página

Cenário: Usar no navegador
  Quando o visitante toca em "Usar no navegador"
  Então ele vai para https://my-family-pal.com/app/

Cenário: Dispositivo não identificado
  Dado que não é possível identificar o tipo de aparelho
  Então a landing mostra as mesmas opções do computador

Cenário: Modo lista de espera
  Dado que a landing está no modo lista de espera (RN-LND-ESPERA-001)
  Então os selos das lojas não aparecem
  E no lugar deles aparece a inscrição por e-mail (RF-LND-ESPERA-001)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Celular Android | — | land, web | land, web | — |
| C02 iPhone ou iPad | — | land, web | land, web | — |
| C03 Computador | — | land, web | land, web | — |
| C04 Selo leva à ficha da loja | — | land, web | land, web | — |
| C05 Usar no navegador | — | land, web | — | land, web |
| C06 Dispositivo não identificado | — | land, web | land, web | land, web |
| C07 Modo lista de espera | — | land, web | land, web | — |

### RF-LND-INICIO-004 — Como funciona em 3 passos

**Como** visitante, **quero** ver em três passos como a família começa a usar o produto, **para** entender que é simples antes de baixar.

- Origem: pedido; passos derivados de `VIS-JOR-01` (entrar com Google), `VIS-JOR-02` (convite) e `VIS-JOR-03` (planejamento semanal). Regras: `RN-LND-INICIO-003`, `RN-LND-INICIO-010`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (seção "Como funciona").
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Os três passos
  Dado que o visitante chega à seção "Como funciona"
  Então ele vê três passos numerados, nesta ordem:
    | passo | conteúdo                                                                 |
    | 1     | Entrar com os jeitos de entrar ligados em produção (hoje, só a conta Google) |
    | 2     | Convidar a família por um link, enviado pelo app de mensagens que preferir |
    | 3     | Planejar o cardápio da semana                                            |
  E o passo 2 diz que crianças entram sem conta, com perfil gerenciado pelo responsável

Cenário: Passo de módulo ainda não disponível
  Dado que o módulo de alimentação ainda não está disponível em produção
  Então o passo 3 indica "em breve" ou é trocado por um passo disponível (ex.: conversar com o assistente)
  E a decisão do texto segue RN-LND-INICIO-003

Cenário: Sem cadastro extra
  Dado que o login por e-mail e senha está desligado em produção
  Então nenhum passo pede senha, e-mail ou formulário de cadastro
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Os três passos | land | land | land | land |
| C02 Passo de módulo ainda não disponível | — | land | land | land |
| C03 Sem cadastro extra | — | land | — | — |

### RF-LND-INICIO-005 — Módulos do produto

**Como** visitante, **quero** ver os módulos do produto e o que cada um faz, **para** saber se resolve o que a minha casa precisa.

- Origem: pedido; módulos do [`roadmap`](../../../../../00-visao/roadmap/README.md) (fases 0 a 2). Regras: `RN-LND-INICIO-003`, `RN-LND-INICIO-010`, `RN-LND-RECURSOS-004`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (seção "Módulos").
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Cartões dos módulos
  Dado que o visitante chega à seção "Módulos"
  Então ele vê um cartão para "Alimentação", um para "Saúde e exercícios" e um para "Assistente"
  E cada cartão tem um título, uma frase do que o módulo faz e o link "Saiba mais"

Cenário: Saiba mais
  Quando o visitante toca em "Saiba mais" no cartão "Alimentação"
  Então ele vai para a seção de alimentação da página de recursos (/features/#nutrition)

Cenário: Módulo ainda não lançado
  Dado que "Saúde e exercícios" ainda não está disponível em produção
  Então o cartão mostra o selo "Em breve"
  E o texto não usa verbos no presente que sugiram uso imediato

Cenário: Sem prescrição
  Então os cartões de alimentação e de saúde não prometem resultado de saúde, dieta prescrita ou substituição de profissional
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Cartões dos módulos | — | land | land | land |
| C02 Saiba mais | — | land | land | land |
| C03 Módulo ainda não lançado | — | land | land | — |
| C04 Sem prescrição | — | land | — | — |

### RF-LND-INICIO-006 — Destaque do assistente AI Native

**Como** visitante, **quero** ver o que o assistente faz por mim e com que limites, **para** confiar que ele ajuda sem agir além do que eu permitiria.

- Origem: pedido; princípio `VIS-PRI-03`; comportamento real em [`04-assistente-ia`](../../../../04-assistente-ia/README.md). Regras: `RN-LND-INICIO-003`, `RN-LND-INICIO-011`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (seção "Assistente").
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Conteúdo da seção
  Dado que o visitante chega à seção do assistente
  Então ele vê que tudo o que se faz nas telas também pode ser pedido ao assistente
  E vê que o assistente age com as mesmas permissões de quem conversa com ele
  E vê que o assistente pede confirmação antes de ações sensíveis ou irreversíveis
  E vê pelo menos um exemplo de pedido e resposta

Cenário: Exemplos fiéis à fase
  Dado que o exemplo mostra um pedido ao assistente
  Então o pedido corresponde a uma ferramenta disponível em produção no catálogo de ferramentas
  E os nomes do exemplo são fictícios

Cenário: Interativo não é oferecido
  Então a seção não oferece um chat para o visitante conversar com o assistente
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conteúdo da seção | land | land | land | land |
| C02 Exemplos fiéis à fase | — | land | land | land |
| C03 Interativo não é oferecido | — | land | — | — |

### RF-LND-INICIO-007 — Privacidade e dependentes

**Como** responsável por uma criança, **quero** saber como o produto trata os dados da família e das crianças, **para** decidir se coloco a minha família nele.

- Origem: pedido; `VIS-PRI-05`, `RNF-PRIV-003`, `RNF-PRIV-016`. Regras: `RN-LND-INICIO-012`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (seção "Privacidade e dependentes", âncora `#privacy`).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Conteúdo da seção
  Dado que o visitante chega à seção "Privacidade e dependentes"
  Então ele vê que os dados ficam dentro da família
  E vê que crianças e adolescentes entram como perfil de dependente, gerenciado pelo responsável, sem precisar de conta
  E vê que dados de saúde recebem proteção reforçada
  E vê o link para a seção sobre dependentes da Política de privacidade (/privacy/#dependents, RF-LND-LEGAL-001)

Cenário: Afirmação sem respaldo na política
  Dado que uma afirmação da seção não está na Política de privacidade vigente
  Então a afirmação não é publicada
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Conteúdo da seção | — | land | land | land | — |
| C02 Afirmação sem respaldo na política | land | — | — | — | conferência do conteúdo contra a política |

### RF-LND-INICIO-008 — Em breve: módulos futuros

**Como** visitante, **quero** saber o que o produto pretende cobrir depois, **para** entender a visão de hub da casa sem achar que tudo já existe.

- Origem: pedido; módulos de longo prazo do [`roadmap`](../../../../../00-visao/roadmap/README.md) (fases 3 a 6, ordem em hipótese, `VIS-PQ-09`); (decidido em 2026-12-08, LND-P-06). Regras: `RN-LND-INICIO-003`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (seção "Em breve").
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Lista de módulos futuros
  Dado que o visitante chega à seção "Em breve"
  Então ele vê os módulos futuros: calendário, tarefas e lembretes, tarefas domésticas, medicação, plano de estudo e finanças
  E nenhum deles tem data, ordem numerada ou botão de ação

Cenário: Módulo que passa a existir
  Dado que um módulo futuro foi lançado em produção
  Então ele sai da seção "Em breve" e passa para a seção "Módulos"
  E o módulo que só existe no navegador continua em "Em breve", com a frase que diz onde já dá para usar

Cenário: Sem promessa
  Então a seção traz um aviso de que os módulos futuros fazem parte da visão e podem mudar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Lista de módulos futuros | land | land | land | land |
| C02 Módulo que passa a existir | land | land | — | — |
| C03 Sem promessa | — | land | land | land |

### RF-LND-INICIO-009 — Perguntas frequentes

**Como** visitante, **quero** respostas curtas para as dúvidas comuns, **para** tirar dúvidas sem precisar de contato.

- Origem: pedido; textos finais dependem de PQ-179 (decidido em 2026-12-08, LND-P-08). Regras: `RN-LND-INICIO-009`, `RN-LND-INICIO-013`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (seção "Perguntas frequentes").
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Perguntas e respostas
  Dado que o visitante chega à seção "Perguntas frequentes"
  Então ele vê uma lista de perguntas, cada uma abrindo e fechando a resposta pelo toque e pelo teclado
  E a lista cobre pelo menos: como entrar, como convidar a família, crianças sem conta, onde funciona (Android, iPhone e navegador), idiomas, privacidade dos dados e como excluir a conta

Cenário: Resposta que depende de decisão em aberto
  Dado que a resposta de uma pergunta depende de uma decisão ainda não tomada (ex.: preço, PQ-003)
  Então a pergunta não é publicada

Cenário: Conteúdo indexável
  Então perguntas e respostas estão no HTML da página mesmo fechadas (RNF-LANDING-DESEMP-002)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Perguntas e respostas | land | land | land | land | — |
| C02 Resposta que depende de decisão em aberto | land | — | — | — | conferência do conteúdo contra as decisões em aberto |
| C03 Conteúdo indexável | — | land | — | land | — |

### RF-LND-INICIO-010 — Chamada final

**Como** visitante que leu a página, **quero** uma última chamada para começar, **para** não voltar ao topo para baixar o app.

- Origem: pedido. Regras: `RN-LND-INICIO-004`, `RN-LND-INICIO-005`, `RN-LND-ESPERA-001`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (seção final).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Chamada final no modo lançamento
  Dado que o visitante chega ao fim da página e a landing está no modo lançamento
  Então ele vê uma frase curta de fechamento e as mesmas opções de RF-LND-INICIO-003 para o aparelho dele

Cenário: Chamada final no modo lista de espera
  Dado que a landing está no modo lista de espera
  Então a chamada final oferece a mesma inscrição por e-mail do hero (RF-LND-ESPERA-001)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Chamada final no modo lançamento | — | land | land | — |
| C02 Chamada final no modo lista de espera | — | land | land | — |

### RF-LND-INICIO-011 — Rodapé

**Como** visitante, **quero** um rodapé com os links legais, a escolha de cookies, o idioma e o contato, **para** achar essas informações em qualquer página.

- Origem: pedido; contato `support@my-family-pal.com` (decidido em 2026-12-08, LND-P-03). Regras: `RN-LND-INICIO-014`, `RN-LND-COOKIES-005`.
- Tela: rodapé em `LandingInicio`, `LandingRecursos`, `LandingPrivacidade`, `LandingExcluirConta` e `Landing404` (`05-design/telas/1-rascunho/landing-page/`).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Itens do rodapé
  Dado que o visitante está em qualquer página da landing
  Então o rodapé mostra os links "Política de privacidade", "Termos de uso" e "Excluir conta"
  E mostra o link "Preferências de cookies" (RF-LND-COOKIES-004)
  E mostra a troca de idioma
  E mostra o nome do produto e o ano

Cenário: Contato
  Então o rodapé mostra o contato público de suporte support@my-family-pal.com

Cenário: Links legais
  Quando o visitante toca em "Excluir conta"
  Então ele vai para a página pública de exclusão de conta (RF-LND-LEGAL-004)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Itens do rodapé | land | land | land | land |
| C02 Contato | — | land | land | land |
| C03 Links legais | land | land | — | land |

