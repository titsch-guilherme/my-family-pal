---
id: HU-BKO-ACESSO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores]
afeta: [web-admin-app, mcp-backoffice]
atualizado: 2026-12-24
---

# historias-de-usuario — acesso-de-operadores

Nos exemplos, os operadores são **Rafa** (administrador da plataforma) e **Bia** (suporte). São pessoas fictícias da equipe; não fazem parte de nenhuma família.

### RF-BKO-ACESSO-001 — Entrar com passkey

**Como** operador, **quero** entrar no backoffice com a passkey do meu aparelho, **para** ter um login rápido e resistente a phishing.

- Origem: pedido (2026-12-13): "SSO com MFA, preferencialmente passkey";. Regras: `RN-BKO-ACESSO-001`, `-002`, `-003`. Fluxo: `FL-BKO-ACESSO-01`.

```gherkin
Cenário: Entrar com passkey
  Dado que "Bia" tem uma passkey cadastrada
  Quando abre admin.my-family-pal.com e escolhe "Entrar com passkey"
  E confirma com a biometria ou o PIN do aparelho
  Então entra no backoffice sem digitar senha nem código

Cenário: Passkey sem verificação do usuário
  Quando o aparelho oferece uma passkey que não verifica o usuário (sem biometria ou PIN)
  Então o login gerenciado não aceita essa passkey e "Bia" continua fora do backoffice
  E pode entrar com o método de reserva

Cenário: Sem passkey no aparelho
  Dado que "Bia" está num computador sem a passkey dela
  Quando escolhe "Usar código do aplicativo autenticador"
  Então entra com o método de reserva (código do aplicativo autenticador), como segundo fator

Cenário: Página de login de outro pool
  Então a página de login do backoffice nunca oferece "Entrar com Google" das famílias
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Entrar com passkey | — | admin | — | admin |
| C02 Passkey sem verificação do usuário | mcp | — | — | admin |
| C03 Sem passkey no aparelho | — | admin | — | admin |
| C04 Página de login de outro pool | — | admin | — | — |

### RF-BKO-ACESSO-002 — Primeiro acesso: cadastrar passkey e método de reserva

**Como** operador novo, **quero** configurar meu acesso no primeiro login, **para** que minha conta já nasça protegida.

- Origem: pedido (2026-12-13);. Regras: `RN-BKO-ACESSO-002`, `-006`. Fluxo: `FL-BKO-ACESSO-02`.

```gherkin
Cenário: Configuração obrigatória
  Dado que "Bia" recebeu o convite de operador por e-mail
  Quando entra pela primeira vez
  Então precisa cadastrar uma passkey e um código de aplicativo autenticador antes de ver qualquer tela

Cenário: Desistir no meio
  Quando "Bia" fecha a página antes de cadastrar os dois métodos
  Então a conta continua sem acesso e o próximo login recomeça a configuração

Cenário: Convite vencido
  Dado que o convite de operador tem mais de 72 horas
  Quando "Bia" tenta usá-lo
  Então o login gerenciado não aceita a senha provisória
  E "Perdi minha passkey", na tela de entrada, diz que só um administrador da plataforma gera um convite novo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Configuração obrigatória | mcp | admin | admin | admin |
| C02 Desistir no meio | — | admin | — | admin |
| C03 Convite vencido | — | admin | admin | admin |

### RF-BKO-ACESSO-003 — Um login para o frontend, a API e o MCP

**Como** operador, **quero** entrar uma vez e usar o frontend, a API e o MCP, **para** não repetir o login em cada ferramenta.

- Origem: pedido (2026-12-13): SSO no backoffice e no MCP. Regras: `RN-BKO-ACESSO-003`, `-004`. Fluxo: `FL-BKO-ACESSO-03`.

```gherkin
Cenário: MCP com a sessão já aberta
  Dado que "Bia" está conectada ao frontend do backoffice
  Quando conecta o Claude Code ao servidor MCP do backoffice
  Então o navegador abre a autorização, que reconhece a sessão dela e pede só para confirmar o cliente
  E o Claude Code recebe um token próprio, com os papéis de "Bia"

Cenário: API por um script
  Quando "Bia" roda o script de integração pela primeira vez no dia
  Então o navegador abre o mesmo login do backoffice e o script recebe o token dela

Cenário: Sessão vencida em todos os canais
  Dado que a sessão de "Bia" venceu
  Então o frontend, a API e o MCP pedem um novo login

Cenário: Sair de tudo
  Quando "Bia" escolhe "Sair de todos os aparelhos e clientes"
  Então os tokens do frontend, dos scripts e dos clientes MCP dela deixam de valer
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 MCP com a sessão já aberta | mcp | admin | — | admin |
| C02 API por um script | mcp | admin | — | admin |
| C03 Sessão vencida em todos os canais | — | admin | — | admin |
| C04 Sair de tudo | mcp | admin | — | admin |

### RF-BKO-ACESSO-004 — Reautenticar antes de ação irreversível

**Como** administrador da plataforma, **quero** que ações irreversíveis peçam a passkey de novo, **para** que uma sessão esquecida aberta não permita estragos.

- Origem: derivado;. Regras: `RN-BKO-ACESSO-005`.

```gherkin
Cenário: Excluir conta pede a passkey
  Dado que "Rafa" entrou há 40 minutos
  Quando confirma "Excluir conta" de um usuário
  Então o backoffice pede a passkey antes de executar

Cenário: Reautenticação recente
  Dado que "Rafa" usou a passkey há 3 minutos
  Quando confirma outra ação irreversível
  Então a ação é executada sem pedir a passkey de novo

Cenário: Ação reversível
  Quando "Bia" bloqueia um usuário
  Então nenhuma reautenticação é pedida

Cenário: Pelo MCP
  Quando o cliente MCP pede uma ação irreversível
  Então a confirmação abre no navegador e pede a passkey de "Rafa"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Excluir conta pede a passkey | mcp | admin | — | admin |
| C02 Reautenticação recente | — | admin | — | admin |
| C03 Ação reversível | — | admin | — | admin |
| C04 Pelo MCP | — | admin | — | admin |

### RF-BKO-ACESSO-005 — Sessão com prazo e saída

**Como** operador, **quero** que minha sessão expire sozinha, **para** não deixar acesso aberto.

- Origem: derivado; RNF-ADMIN-SEG-002. Regras: `RN-BKO-ACESSO-004`.

```gherkin
Cenário: Ociosidade
  Dado que "Bia" não usa o frontend há 30 minutos
  Então o frontend sai e mostra "Sua sessão terminou por inatividade"

Cenário: Prazo máximo
  Dado que a sessão de "Bia" começou há 8 horas
  Então qualquer canal pede um novo login

Cenário: Sair
  Quando "Bia" escolhe "Sair"
  Então a sessão do frontend termina e volta à página de login
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ociosidade | — | admin | admin | admin |
| C02 Prazo máximo | mcp | admin | — | admin |
| C03 Sair | — | admin | — | admin |

### RF-BKO-ACESSO-006 — Gerir operadores

**Como** administrador da plataforma, **quero** convidar, mudar o papel e desativar operadores, **para** controlar quem acessa o backoffice.

- Origem: derivado (sem cadastro aberto; PQ-063);. Regras: `RN-BKO-ACESSO-006`, `-007`.

```gherkin
Cenário: Convidar operador
  Quando "Rafa" convida "bia@my-family-pal.com" com o papel "Suporte"
  Então "Bia" recebe por e-mail um convite válido por 72 horas

Cenário: Mudar papel
  Quando "Rafa" acrescenta o papel "Curador de catálogo" a "Bia"
  Então o novo papel vale na próxima requisição de "Bia", em todos os canais

Cenário: Desativar operador
  Quando "Rafa" desativa "Bia" com um motivo
  Então as sessões e os tokens de "Bia" em todos os canais deixam de valer na hora
  E o histórico de ações dela continua na trilha

Cenário: Último administrador
  Dado que "Rafa" é o único administrador da plataforma ativo
  Quando tenta desativar a si mesmo ou retirar o próprio papel
  Então o backoffice recusa com "É preciso manter um administrador da plataforma ativo"

Cenário: Sem permissão
  Dado que "Bia" é do Suporte
  Então a área "Operadores" não aparece para ela
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Convidar operador | — | admin | — | admin |
| C02 Mudar papel | mcp | admin | — | admin |
| C03 Desativar operador | mcp | admin | — | admin |
| C04 Último administrador | mcp | admin | — | admin |
| C05 Sem permissão | mcp | admin | admin | admin |

### RF-BKO-ACESSO-007 — Papel limita o que aparece e o que executa

**Como** administrador da plataforma, **quero** que cada operador só veja e faça o que o papel permite, nos três canais, **para** dar a cada um o mínimo necessário.

- Origem: derivado;. Regras: `RN-BKO-ACESSO-007`.

```gherkin
Cenário: Frontend esconde o que o papel não permite
  Dado que "Bia" tem só o papel "Suporte"
  Então o menu não mostra "Catálogo: lotes" nem "Operadores"

Cenário: API recusa mesmo sem a tela
  Quando o script de "Bia" chama uma operação de lote do catálogo
  Então a API responde 403 com o código "role_not_allowed"

Cenário: MCP lista só as ferramentas do papel
  Quando o cliente MCP de "Bia" lista as ferramentas
  Então as ferramentas de lote do catálogo e de operadores não aparecem
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Frontend esconde o que o papel não permite | — | admin | admin | admin |
| C02 API recusa mesmo sem a tela | mcp | admin | admin | admin |
| C03 MCP lista só as ferramentas do papel | mcp | — | — | admin |

### RF-BKO-ACESSO-008 — Recuperar o acesso quando perde a passkey

**Como** operador, **quero** recuperar o acesso se perder o aparelho, **para** voltar a trabalhar sem abrir brecha na segurança.

- Origem: derivado. Regras: `RN-BKO-ACESSO-008`.

```gherkin
Cenário: Entrar com o método de reserva e trocar a passkey
  Dado que "Bia" perdeu o aparelho com a passkey
  Quando entra com o código do aplicativo autenticador
  Então pode cadastrar uma nova passkey e remover a antiga

Cenário: Perdeu os dois métodos
  Dado que "Bia" perdeu a passkey e o aplicativo autenticador
  Quando "Rafa" redefine os métodos de "Bia" com um motivo
  Então "Bia" recebe um novo convite e refaz a configuração do primeiro acesso

Cenário: Sem autoatendimento
  Então não existe "Esqueci minha senha" nem recuperação por e-mail sem um administrador

Cenário: A última passkey não sai
  Dado que "Bia" tem uma única passkey
  Quando abre as próprias passkeys em Minha conta
  Então pode cadastrar outra, e não há como remover a única
  E a API recusa a remoção pedida por fora do painel
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Entrar com o método de reserva e trocar a passkey | — | admin, bko, mcp | — | admin |
| C02 Perdeu os dois métodos | — | admin | — | admin |
| C03 Sem autoatendimento | — | admin | — | admin |
| C04 A última passkey não sai | — | admin, bko | — | — |

### RF-BKO-ACESSO-009 — Operador de teste, só em dev

**Como** teste automatizado, **quero** criar um operador antes de abrir o painel e apagá-lo no fim, **para** provar o login e a gestão da equipe no ambiente real, sem usar a conta de ninguém.

- Origem: decisão do responsável (2026-12-24, `DEC-1205`), no modelo de `RF-IDF-TESTE-001` e `-004`. Regras: `RN-BKO-ACESSO-010`, `-011`.
- Tela: nenhuma (só API).

```gherkin
Cenário: Criado pelo pré-voo
  Dado que o ambiente é dev e a chamada traz a chave de teste válida
  Quando o teste chama CreateTestOperator com nome, papéis e uma senha provisória
  Então a resposta traz o e-mail gerado pelo servidor
  E o operador faz o primeiro acesso como um convidado: troca a senha e cadastra os métodos

Cenário: Chave ausente ou errada
  Quando alguém chama CreateTestOperator ou DeleteTestOperator sem a chave ou com uma chave errada
  Então a resposta é 401
  E nada muda

Cenário: Grupos separados
  Dado que existem operadores reais e operadores de teste
  Quando um administrador de teste abre a lista de operadores
  Então vê só operadores de teste
  E não consegue convidar, mudar nem desativar um operador real

Cenário: Apagar no fim
  Quando o teste chama DeleteTestOperator com o e-mail do operador de teste
  Então a conta deixa de existir e as sessões dela terminam
  E o e-mail de um operador real é recusado como inválido

Cenário: Teto e limpeza
  Dado que já existem 20 operadores de teste
  Quando o teste chama CreateTestOperator
  Então os que têm mais de 24 horas são apagados antes
  E, se ainda houver 20, a resposta é 429

Cenário: Não existe em prod
  Dado que o ambiente é prod
  Então as rotas de operador de teste não existem
  E a infraestrutura recusa a configuração que tente ligá-las
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Criado pelo pré-voo | bko | bko | — | admin |
| C02 Chave ausente ou errada | — | bko | — | — |
| C03 Grupos separados | — | bko | — | admin |
| C04 Apagar no fim | bko | bko | — | admin |
| C05 Teto e limpeza | — | bko | — | — |
| C06 Não existe em prod | bko, infra | — | — | — |
