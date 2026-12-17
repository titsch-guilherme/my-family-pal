---
id: HU-IDF-CONVITE
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites]
afeta: [app-android, app-ios, web-app, landing-page, servico-identidade-familia]
atualizado: 2026-12-07
---

# historias-de-usuario — convites

## Criar e compartilhar

### RF-IDF-CONVITE-001 — Adicionar membro: nome e "É dependente"

**Como** administrador, **quero** adicionar um membro informando só o nome e se é dependente (menor de idade), **para** trazer alguém para a família sem preencher cadastro. **Como** membro adulto sem papel de administrador, **quero** adicionar um dependente da mesma forma (revisto em 2026-12-13, DIV-015).

- Origem: pedido (iteração 3), protótipo `Convite.dc.html`. Regras: `RN-IDF-CONVITE-001`, `RN-IDF-CONVITE-002`. Fluxo: `FL-IDF-CONVITE-01`.

```gherkin
Cenário: Formulário de adicionar membro
  Dado que o administrador está na tela Família
  Quando ele toca em "Adicionar"
  Então ele vê o campo "Nome" e a caixa "É dependente", desmarcada
  E não há campos de e-mail, telefone, papel ou canal de envio

Cenário: Botão principal para adulto
  Dado que a caixa "É dependente" está desmarcada
  Então o botão principal é "Compartilhar convite"
  E a nota explica que o link é enviado pelo menu de compartilhamento do celular e que a pessoa entra com a conta Google dela

Cenário: Botão principal para dependente
  Dado que a caixa "É dependente" está marcada
  Então o botão principal é "Adicionar à família"
  E a nota explica que o perfil é gerenciado por quem adiciona e não precisa de conta Google nem de convite
  E o fluxo segue RF-IDF-MEMBRO-001

Cenário: Aviso ao marcar "É dependente" (proposto, decidido em 2026-12-07, PQ-051)
  Dado que o administrador está no formulário
  Quando ele marca "É dependente"
  Então o app mostra um aviso (disclaimer) sobre dados de dependentes e a responsabilidade do adulto, com link para a Política de Privacidade
  E o texto do aviso está a definir junto com os termos de uso e a política de privacidade

Cenário: Nome obrigatório
  Dado que o campo "Nome" está vazio ou só tem espaços
  Então o botão principal fica desabilitado

Cenário: Membro adiciona só dependente (revisto em 2026-12-13, DIV-015)
  Dado que o usuário tem papel Membro
  Quando ele toca em "Adicionar dependente" na tela Família
  Então ele vê o formulário "Adicionar dependente" só com o campo "Nome", sem a caixa "É dependente"
  E o botão principal é "Adicionar à família"
  E uma nota diz que convidar adultos é com um administrador (decidido em 2026-12-07, PQ-024)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Formulário de adicionar membro | — | — | and, ios, web | and, ios, web |
| C02 Botão principal para adulto | — | — | and, ios, web | and, ios, web |
| C03 Botão principal para dependente | — | — | and, ios, web | and, ios, web |
| C04 Aviso ao marcar "É dependente" (proposto, decidido em 2026-12-07, PQ-051) | — | — | and, ios, web | and, ios, web |
| C05 Nome obrigatório | — | ios, web | — | and, ios, web |
| C06 Membro adiciona só dependente (revisto em 2026-12-13, DIV-015) | ios | — | — | and, ios, web |

### RF-IDF-CONVITE-002 — Compartilhar convite pela folha nativa

**Como** administrador, **quero** enviar o convite pelo app que eu escolher no menu de compartilhamento do celular, **para** usar o canal que a pessoa já usa (WhatsApp, SMS, e-mail ou outro).

- Origem: pedido (iterações 1 e 3), protótipo `Compartilhar.dc.html`. Regras: `RN-IDF-CONVITE-004` a `RN-IDF-CONVITE-006`. Fluxo: `FL-IDF-CONVITE-01`.

```gherkin
Cenário: Abrir a folha de compartilhamento
  Dado que o administrador preencheu o nome "Pedro" sem marcar "É dependente"
  Quando ele toca em "Compartilhar convite"
  Então o app cria o convite e o membro pendente "Pedro"
  E abre a folha de compartilhamento nativa do Android ou do iOS
  E a folha recebe uma mensagem com o nome de quem convida, o nome da família e o link {domínio do ambiente}/invite/{token} (ambiente em que o convite foi criado)

Cenário: O app não escolhe canal
  Dado que a folha de compartilhamento está aberta
  Então os destinos disponíveis são os apps instalados no dispositivo, listados pelo sistema
  E o app não envia e-mail, SMS ou mensagem por conta própria

Cenário: Falha ao criar o convite
  Dado que não há conexão
  Quando o administrador toca em "Compartilhar convite"
  Então o app informa que não foi possível criar o convite e mantém o formulário preenchido
  E nenhum membro pendente é criado
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Abrir a folha de compartilhamento | id-fam, ios | — | — | and, ios | — |
| C02 O app não escolhe canal | ios | — | — | and, ios | — |
| C03 Falha ao criar o convite | — | and | — | — | estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |

### RF-IDF-CONVITE-003 — Membro pendente após compartilhar

**Como** administrador, **quero** ver quem eu convidei e ainda não entrou, **para** acompanhar e reenviar se preciso.

- Origem: protótipo `Familia.dc.html`. Regras: `RN-IDF-CONVITE-004`, `RN-IDF-MEMBRO-002`.

```gherkin
Cenário: Membro pendente aparece na lista
  Dado que o administrador tocou em "Compartilhar convite" para "Pedro"
  Quando ele volta à tela Família
  Então "Pedro" aparece com o selo "Pendente" e a descrição "Convite compartilhado · aguardando"
  E o convite pode ser compartilhado de novo (RF-IDF-CONVITE-006)

Cenário: Folha de compartilhamento fechada sem enviar
  Dado que o administrador abriu a folha de compartilhamento
  Quando ele a fecha sem escolher um destino
  Então "Pedro" continua na lista como "Pendente"
  E o convite pode ser compartilhado de novo (RF-IDF-CONVITE-006)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Membro pendente aparece na lista | id-fam | web | and, ios, web | and, ios, web |
| C02 Folha de compartilhamento fechada sem enviar | ios | — | — | and, ios, web |

### RF-IDF-CONVITE-004 — Abertura do link (decidido em 2026-12-07, PQ-021)

**Como** convidado, **quero** que o link abra o app se eu já o tiver, ou me leve a instalá-lo ou a usar a versão web, **para** chegar ao convite sem me perder.

- Origem: protótipo (fluxo "toca no link → app (ou loja)"); comportamento sem app é (decidido em 2026-12-07, PQ-021); revisão r01 (2026-12-08): o requisito vale para qualquer ambiente.
- `{domínio do ambiente}` é `my-family-pal.com` em `prod` e `dev.my-family-pal.com` em `dev` (`RN-IDF-CONVITE-006`, `07-devops/ambientes`). Cada ambiente tem o próprio app (identificador próprio, `com.myfamilypal.app` e `com.myfamilypal.app.dev`, e associação de domínio própria, ADR-0023; ver `03-arquitetura/02-por-componente/app-android` e `app-ios`), então um link nunca abre o app de outro ambiente. Regras: `RN-IDF-CONVITE-006`, `RN-IDF-CONVITE-018`. Fluxo: `FL-IDF-CONVITE-02`.

```gherkin
Cenário: App instalado
  Dado que o convidado tem o app instalado no Android ou no iOS
  Quando ele toca no link {domínio do ambiente}/invite/{token}
  Então o app abre direto na tela de aceite do convite (RF-IDF-CONVITE-009)

Cenário: App não instalado em celular
  Dado que o convidado não tem o app instalado
  Quando ele toca no link
  Então o navegador abre a página do convite em {domínio do ambiente}/invite/{token}
  E a página mostra o convite, o botão da loja da plataforma (Google Play ou App Store) e "Continuar no navegador"

Cenário: Convite preservado após instalar (decidido em 2026-12-07, PQ-021)
  Dado que o convidado instalou o app a partir da página do convite
  Quando ele abre o app pela primeira vez
  Então, se a plataforma permitir recuperar o convite, o app mostra a tela de aceite em vez da introdução
  E, se não permitir, a introdução orienta a abrir o link de novo

Esquema do Cenário: O link funciona em qualquer ambiente
  Dado que o convite foi criado no ambiente <ambiente>
  Quando o convidado abre o link <link>
  Então o link abre o app (ou a página do convite) do mesmo ambiente
  E o convite é aceito no ambiente em que foi criado

  Exemplos:
    | ambiente | link                                        |
    | prod     | https://my-family-pal.com/invite/{token}     |
    | dev      | https://dev.my-family-pal.com/invite/{token} |

Cenário: App de outro ambiente instalado
  Dado que o convidado tem instalado só o app de um ambiente diferente do convite (ex.: app de produção e link de dev)
  Quando ele toca no link
  Então o link não abre o app do outro ambiente
  E o navegador mostra a página do convite do ambiente do link

Cenário: Continuar no navegador ou link aberto no computador
  Dado que o convidado escolheu "Continuar no navegador" ou abriu o link em um computador
  Então ele vê a tela de aceite no web-app e pode aceitar com a conta Google
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 App instalado | id-fam, ios | and | — | and | no iOS, volta ao E2E quando o app de dev receber o link do convite (conta paga da Apple) |
| C02 App não instalado em celular | — | — | land | land | — |
| C03 Convite preservado após instalar (decidido em 2026-12-07, PQ-021) | — | and | — | — | depende de instalar o app, fora do E2E; estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |
| C04 O link funciona em qualquer ambiente | and, ios | — | — | and, land | no iOS, volta ao E2E quando o app de dev receber o link do convite (conta paga da Apple) |
| C05 App de outro ambiente instalado | and, ios | — | — | — | — |
| C06 Continuar no navegador ou link aberto no computador | — | — | — | land | — |

### RF-IDF-CONVITE-005 — Validade e uso único do convite (decidido em 2026-12-07, PQ-020)

**Como** administrador, **quero** que o link expire e só possa ser usado uma vez, **para** que um link encaminhado ou esquecido não dê acesso à família.

- Regras: `RN-IDF-CONVITE-007`, `RN-IDF-CONVITE-008`.

```gherkin
Cenário: Validade exibida ao compartilhar
  Dado que o administrador criou um convite
  Então o resumo do convite mostra "vale por 7 dias"

Cenário: Convite expira
  Dado que um convite foi criado há mais de 7 dias e não foi aceito
  Quando alguém abre o link
  Então vê o estado "convite indisponível" (RF-IDF-CONVITE-011)
  E o membro continua "Pendente" na tela Família com a indicação "Convite expirado"

Cenário: Uso único
  Dado que o convite já foi aceito por uma conta Google
  Quando outra pessoa abre o mesmo link
  Então vê o estado "convite indisponível"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Validade exibida ao compartilhar | id-fam | — | — | — | — |
| C02 Convite expira | id-fam | — | — | — | estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |
| C03 Uso único | id-fam | — | — | — | — |

### RF-IDF-CONVITE-006 — Compartilhar de novo um convite pendente

**Como** administrador, **quero** reenviar o convite de um membro pendente, **para** o caso de a pessoa não ter recebido ou de eu ter fechado a folha sem enviar.

- Regras: `RN-IDF-CONVITE-009`, `RN-IDF-CONVITE-010`. Fluxo: `FL-IDF-CONVITE-04`.

```gherkin
Cenário: Reenviar convite válido
  Dado que "Pedro" está "Pendente" com convite válido
  Quando o administrador abre "Pedro" e toca em "Compartilhar convite"
  Então a folha nativa abre com o mesmo link
  E a validade do convite não muda
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Reenviar convite válido | ios | web | — | and, ios, web |

### RF-IDF-CONVITE-007 — Cancelar convite pendente

**Como** administrador, **quero** cancelar um convite, **para** desfazer um convite enviado por engano.

- Regras: `RN-IDF-CONVITE-011`. Fluxo: `FL-IDF-CONVITE-04`.

```gherkin
Cenário: Cancelar convite
  Dado que "Pedro" está "Pendente"
  Quando o administrador escolhe "Cancelar convite" e confirma
  Então o link deixa de funcionar
  E "Pedro" sai da lista de membros

Cenário: Link cancelado aberto depois
  Dado que o convite de "Pedro" foi cancelado
  Quando alguém abre o link
  Então vê o estado "convite indisponível"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Cancelar convite | id-fam | web | and, ios, web | and, ios, web | — |
| C02 Link cancelado aberto depois | — | and, web | and, ios, web | and, web | no iOS, volta ao E2E quando o app de dev receber o link do convite (conta paga da Apple) |

### RF-IDF-CONVITE-008 — Gerar novo convite após expirar

**Como** administrador, **quero** gerar um novo link para um membro pendente cujo convite expirou, **para** não precisar cadastrá-lo de novo.

- Regras: `RN-IDF-CONVITE-009`, `RN-IDF-CONVITE-012`. Fluxo: `FL-IDF-CONVITE-04`.

```gherkin
Cenário: Gerar novo convite
  Dado que "Pedro" está "Pendente" com convite expirado
  Quando o administrador toca em "Gerar novo convite"
  Então um novo link é criado com nova validade
  E a folha de compartilhamento nativa é aberta com o novo link
  E o link anterior continua indisponível
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Gerar novo convite | id-fam | web | and, ios, web | — |

## Aceite

### RF-IDF-CONVITE-009 — Tela de aceite: convite válido

**Como** convidado, **quero** ver quem me convidou e como vou aparecer, **para** confiar no convite antes de entrar.

- Origem: protótipo `AceitarConvite.dc.html` (estado "Convite válido"). Regras: `RN-IDF-CONVITE-015`. Fluxo: `FL-IDF-CONVITE-03`.

```gherkin
Cenário: Convite válido
  Dado que o convidado abriu um link de convite válido
  Então ele vê "Convite de {nome de quem convidou}" e "Entre na família de {nome de quem convidou}"
  E vê "Você aparecerá como {nome digitado no convite}" (decidido em 2026-12-07, PQ-020)
  E vê o botão "Entrar com Google e aceitar"
  E vê que, ao continuar, concorda com os Termos de Uso e a Política de Privacidade
  E não vê nenhum outro dado da família (membros, cardápio, saúde)

Cenário: Sem recusa explícita (decidido em 2026-12-08, PQ-034)
  Dado que o convidado está na tela de aceite
  Então não há botão "Recusar"; ele pode apenas fechar a tela
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Convite válido | — | land, web | and, ios, land, web | and, land, web | no iOS, volta ao E2E quando o app de dev receber o link do convite (conta paga da Apple) |
| C02 Sem recusa explícita (decidido em 2026-12-08, PQ-034) | — | — | and, ios, land, web | and, land, web | no iOS, volta ao E2E quando o app de dev receber o link do convite (conta paga da Apple) |

### RF-IDF-CONVITE-010 — Aceitar convite

**Como** convidado, **quero** aceitar o convite entrando com a minha conta Google, **para** cair direto no Início da família.

- Origem: protótipo. Regras: `RN-IDF-CONVITE-013`, `RN-IDF-FAMILIA-003`. Fluxo: `FL-IDF-CONVITE-03`.

```gherkin
Cenário: Aceite com login
  Dado que o convidado está na tela de aceite de um convite válido e não tem sessão
  Quando ele toca em "Entrar com Google e aceitar" e conclui o login
  Então ele passa a ser membro "Ativo" da família, com papel Membro e o nome do convite
  E o convite passa a "usado"
  E o app mostra o Início da família
  E, na tela Família de quem convidou, ele aparece como "Ativo"

Cenário: Aceite com sessão já aberta e sem família
  Dado que o convidado já está conectado no app e não participa de família
  Quando ele abre o link
  Então o botão é "Aceitar convite" e não pede novo login
  E, ao tocar, o aceite é concluído como no cenário anterior

Cenário: Convite expira entre a abertura e o aceite
  Dado que o convidado abriu um convite válido
  E o convite expirou ou foi cancelado antes de ele concluir o login
  Quando o login termina
  Então o app mostra o estado "convite indisponível" e ele não entra na família
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Aceite com login | id-fam | and, ios, web | — | web | nos celulares, a tela de convite sem sessão só tem o botão do Google; a conta de teste não passa por ele |
| C02 Aceite com sessão já aberta e sem família | — | ios, web | — | and, web | no iOS, volta ao E2E quando o app de dev receber o link do convite (conta paga da Apple) |
| C03 Convite expira entre a abertura e o aceite | id-fam | and, web | — | — | estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |

### RF-IDF-CONVITE-011 — Convite indisponível

**Como** convidado, **quero** saber quando um convite não vale mais e o que fazer, **para** pedir um novo.

- Origem: protótipo (estado `indisponivel` das telas `AceitarConvite` e `ConviteWeb`). Regras: `RN-IDF-CONVITE-015`, `RN-IDF-CONVITE-017`. Texto sem nome de pessoa (decidido em 2026-12-08, PQ-137). Na página web do convite (`ConviteWeb`), o botão é "Conhecer o My Family Pal", como no protótipo aprovado (decidido em 2026-12-12).

```gherkin
Cenário: Convite expirado, usado, cancelado ou inexistente
  Dado que o link aberto corresponde a um convite expirado, já usado, cancelado ou a um token inexistente
  Então o convidado vê "Este convite não está mais disponível"
  E vê "Ele expirou ou já foi usado. Peça a quem enviou o link para compartilhar um novo convite."
  E vê o botão "Ir para o início do app", quando o link abre no app
  E vê o botão "Conhecer o My Family Pal", quando o link abre no navegador, na página do convite
  E a mensagem é a mesma para todos esses casos, sem nome de pessoa nem de família

Cenário: Token inexistente não revela nada
  Dado que o token não corresponde a nenhum convite
  Então a mensagem não mostra nome de pessoa nem de família
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Convite expirado, usado, cancelado ou inexistente | — | land, web | and, ios, land, web | and, land, web | no iOS, volta ao E2E quando o app de dev receber o link do convite (conta paga da Apple) |
| C02 Token inexistente não revela nada | and, ios | land, web | and, ios, land, web | and, land, web | no iOS, volta ao E2E quando o app de dev receber o link do convite (conta paga da Apple) |

### RF-IDF-CONVITE-012 — Convidado já é membro desta família

**Como** membro que abriu um link da própria família, **quero** ser levado ao app, **para** não ficar preso em um aceite que não se aplica.

- Regras: `RN-IDF-CONVITE-013`.

```gherkin
Cenário: Conta já pertence à família do convite
  Dado que o usuário conectado já é membro ativo da família do convite
  Quando ele abre o link
  Então vê "Você já faz parte desta família" e o botão "Ir para o início"
  E o convite não é consumido
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conta já pertence à família do convite | id-fam | web | and, ios, web | and, ios, web |

### RF-IDF-CONVITE-013 — Convidado já é membro de outra família (decidido em 2026-12-07, PQ-023)

**Como** convidado que já participa de outra família, **quero** entender por que não posso entrar direto e o que fazer, **para** decidir se troco de família.

- Regras: `RN-IDF-FAMILIA-003`, `RN-IDF-FAMILIA-009`. Fluxo: `FL-IDF-CONVITE-03` (A3).

```gherkin
Cenário: Conta participa de outra família
  Dado que a conta Google do convidado é membro ativo de outra família
  Quando ele conclui o login pela tela de aceite (ou abre o link já conectado)
  Então vê "Você já participa da família {nome da família atual}. Para entrar nesta, é preciso sair da atual."
  E vê as opções "Sair da família atual e aceitar" e "Manter minha família"

Cenário: Trocar de família
  Dado que o convidado escolheu "Sair da família atual e aceitar"
  E a saída é permitida pelas regras de RF-IDF-FAMILIA-008
  Quando ele confirma na confirmação reforçada, que lista o que muda
  Então ele sai da família atual e entra na família do convite como membro "Ativo"

Cenário: Saída bloqueada
  Dado que o convidado é o único administrador da família atual e há outros adultos ativos
  Então a opção de sair explica que ele precisa promover outro administrador antes
  E o convite continua válido até expirar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Conta participa de outra família | — | ios, web | — | and, web | no iOS, volta ao E2E quando o app de dev receber o link do convite (conta paga da Apple) |
| C02 Trocar de família | id-fam | ios | — | and, web | no iOS, volta ao E2E quando o app de dev receber o link do convite (conta paga da Apple) |
| C03 Saída bloqueada | id-fam | ios | — | and, web | no iOS, volta ao E2E quando o app de dev receber o link do convite (conta paga da Apple) |

### RF-IDF-CONVITE-014 — Convite de vínculo de conta Google a perfil de dependente

**Como** responsável, **quero** enviar um convite para a conta Google do dependente, **para** que ele entre com a própria conta enquanto eu continuo gerenciando o perfil.

- Origem: protótipo `Dependente.dc.html` ("Compartilhar convite de vínculo"). Regras: `RN-IDF-CONVITE-016`, `RN-IDF-MEMBRO-005`. Fluxo: `FL-IDF-CONVITE-05`.

```gherkin
Cenário: Criar convite de vínculo
  Dado que o responsável está no perfil do dependente "Lia" sem conta vinculada
  Quando ele toca em "Compartilhar convite de vínculo"
  Então o app cria um convite de vínculo e abre a folha de compartilhamento nativa
  E o perfil mostra "Vínculo pendente"

Cenário: Aceitar convite de vínculo
  Dado que alguém abriu um convite de vínculo válido para "Lia"
  Então a tela de aceite mostra "Vincular sua conta Google ao perfil de Lia na família de {nome do responsável}"
  Quando a pessoa entra com uma conta Google que não participa de nenhuma família
  Então a conta fica vinculada ao perfil de "Lia"
  E "Lia" continua com o selo "Dependente" e gerenciada pelo responsável
  E o app mostra o Início com as permissões de dependente (RF-IDF-MEMBRO-005)

Cenário: Conta já participa de família
  Dado que a conta Google usada no aceite de vínculo já participa de uma família
  Então o vínculo não é feito
  E a tela explica que essa conta já está em uma família e que é preciso usar outra conta ou pedir ajuda ao responsável
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Criar convite de vínculo | id-fam, ios | and | — | and, ios | — |
| C02 Aceitar convite de vínculo | id-fam | ios | — | and | no iOS, volta ao E2E quando o app de dev receber o link do convite (conta paga da Apple) |
| C03 Conta já participa de família | — | ios | — | and | no iOS, volta ao E2E quando o app de dev receber o link do convite (conta paga da Apple) |

### RF-IDF-CONVITE-015 — Compartilhar convite no web-app (decidido em 2026-12-08, PQ-035)

**Como** administrador usando o web-app, **quero** compartilhar o convite mesmo no computador, **para** não depender do celular.

- Regras: `RN-IDF-CONVITE-005`.

```gherkin
Cenário: Navegador com compartilhamento do sistema
  Dado que o navegador oferece o compartilhamento do sistema
  Quando o administrador toca em "Compartilhar convite"
  Então abre o compartilhamento do sistema com a mesma mensagem e link

Cenário: Navegador sem compartilhamento do sistema
  Dado que o navegador não oferece o compartilhamento do sistema
  Quando o administrador toca em "Compartilhar convite"
  Então o app mostra o link com o botão "Copiar link"

Cenário: Feedback visual ao copiar o link
  Dado que o app mostra o link com "Copiar link"
  Quando o administrador toca em "Copiar link"
  Então o link vai para a área de transferência
  E o botão troca, por 2 segundos, o ícone para um "✓" e o rótulo para "Link copiado"
  E aparece um Snackbar "Link copiado. Cole na conversa com {nome}."
  E leitores de tela anunciam "Link copiado"
  E depois de 2 segundos o botão volta a "Copiar link" e pode ser usado de novo

Cenário: Falha ao copiar
  Dado que o navegador bloqueou o acesso à área de transferência
  Quando o administrador toca em "Copiar link"
  Então o app seleciona o texto do link e mostra "Não foi possível copiar. Selecione o link e copie manualmente."
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Navegador com compartilhamento do sistema | — | web | — | — | folha do sistema fora do Playwright |
| C02 Navegador sem compartilhamento do sistema | — | web | — | web | — |
| C03 Feedback visual ao copiar o link | — | web | — | web | — |
| C04 Falha ao copiar | — | web | — | — | — |

