---
id: HU-IDF-AUTH
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
atualizado: 2026-12-24
---

# historias-de-usuario — autenticacao-google

### RF-IDF-AUTH-001 — Splash padrão do sistema operacional

**Como** visitante ou usuário, **quero** ver a abertura padrão do meu sistema ao abrir o app, **para** ter uma entrada rápida e familiar.

- Origem: pedido (iteração 3). Regras: `RN-IDF-AUTH-009`. Fluxos: `FL-IDF-AUTH-01`, `FL-IDF-AUTH-02`.
- Componentes: app-android, app-ios.

```gherkin
Cenário: Abertura do app no Android ou iOS
  Dado que o app está fechado
  Quando o usuário abre o app
  Então é exibida a splash screen padrão da plataforma, com o ícone do app
  E não há tela de abertura própria desenhada pelo app

Cenário: Fim da splash sem sessão
  Dado que não há sessão válida no dispositivo
  Quando a splash termina
  Então o app mostra a tela de introdução (RF-IDF-AUTH-002)

Cenário: Fim da splash com sessão
  Dado que há sessão válida no dispositivo
  Quando a splash termina
  Então o app mostra o destino definido em RF-IDF-AUTH-005, sem passar pela introdução
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Abertura do app no Android ou iOS | and, ios | — | — | — | splash do sistema, fora das capturas de componente; some antes de a jornada inspecionar a tela |
| C02 Fim da splash sem sessão | — | and | — | and, ios | — |
| C03 Fim da splash com sessão | — | and | — | and, ios | — |

### RF-IDF-AUTH-002 — Tela de introdução

**Como** visitante, **quero** uma tela de introdução simples, com um único jeito de entrar, **para** começar sem precisar decidir nada.

- Origem: pedido (iteração 3), protótipo `05-design/telas/3-aprovado/identidade-e-familia/Login/Login.dc.html`. Regras: `RN-IDF-AUTH-001`, `RN-IDF-AUTH-008`. Fluxo: `FL-IDF-AUTH-01`.
- Componentes: app-android, app-ios, web-app.

```gherkin
Cenário: Conteúdo da introdução
  Dado que o visitante está na tela de introdução
  Então ele vê o logotipo e o nome My Family Pal
  E vê um único botão de ação, "Continuar com Google"
  E vê uma orientação curta para quem recebeu um convite entrar pelo link recebido
  E vê que, ao continuar, concorda com os Termos de Uso e a Política de Privacidade, com links para ambos
  E a tela não traz textos de apresentação do produto além desses (o texto exato é do design)

Cenário: Não há outros meios de entrada
  Dado que o visitante está na tela de introdução
  Então não há campos de e-mail e senha, nem botões de outros provedores, nem opção de cadastro separada
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conteúdo da introdução | — | and | and, ios | and, ios |
| C02 Não há outros meios de entrada | — | and | and, ios | — |

### RF-IDF-AUTH-003 — Entrar com conta Google

**Como** visitante, **quero** entrar com a minha conta Google, **para** não criar outra senha.

- Origem: pedido (iterações 1 e 3). Regras: `RN-IDF-AUTH-001`, `RN-IDF-AUTH-002`. Fluxos: `FL-IDF-AUTH-01`, `FL-IDF-AUTH-03`.
- Componentes: app-android, app-ios, web-app, servico-identidade-familia.

```gherkin
Cenário: Login bem-sucedido
  Dado que o visitante está na tela de introdução
  Quando ele toca em "Continuar com Google"
  E escolhe uma conta Google e autoriza o acesso (em uma aba do navegador do sistema ou na tela do Google; decidido em 2026-12-07, PQ-060)
  Então o app cria a sessão do usuário
  E leva o usuário ao destino definido em RF-IDF-AUTH-005

Cenário: Mesma conta em outro dispositivo
  Dado que o usuário já entrou com a conta Google "ana@exemplo.com" no celular
  Quando ele entra com a mesma conta em outro dispositivo ou no web-app
  Então ele é reconhecido como o mesmo usuário e vê a mesma família e os mesmos dados
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Login bem-sucedido | — | — | — | — | tela do Google fora do E2E (ADR-0066); estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |
| C02 Mesma conta em outro dispositivo | id-fam | — | — | — | estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |

### RF-IDF-AUTH-004 — Criação da conta no primeiro acesso

**Como** visitante que entra pela primeira vez, **quero** que minha conta seja criada com os dados da conta Google, **para** não preencher cadastro.

- Origem: pedido (iteração 1). Regras: `RN-IDF-AUTH-003`, `RN-IDF-AUTH-004`.

```gherkin
Cenário: Primeiro login de uma conta Google
  Dado que a conta Google nunca entrou no My Family Pal
  Quando o login com Google é concluído
  Então é criada uma conta de usuário com o nome, o e-mail e a foto da conta Google
  E nenhum formulário adicional de cadastro é exibido
  E nenhuma família é criada automaticamente
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Primeiro login de uma conta Google | id-fam | — | — | — | estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |

### RF-IDF-AUTH-005 — Destino após o login (decidido em 2026-12-07, PQ-022)

**Como** usuário que acabou de entrar, **quero** ir direto para o lugar certo, **para** não me perder logo no início.

- Origem: pedido (iteração 3: "ao autenticar, o usuário entrará na área principal do app"); caso sem família é (decidido em 2026-12-07, PQ-022). Regras: `RN-IDF-AUTH-004`, `RN-IDF-AUTH-005`.

```gherkin
Cenário: Usuário que já participa de uma família
  Dado que o usuário é membro ativo de uma família
  Quando o login é concluído
  Então o app mostra a área principal (Início) dessa família

Cenário: Login iniciado pelo aceite de convite
  Dado que o usuário iniciou o login pelo botão "Entrar com Google e aceitar" de um convite válido
  Quando o login é concluído
  Então o aceite é processado conforme RF-IDF-CONVITE-010
  E o app mostra o Início da família do convite

Cenário: Usuário sem família e sem convite
  Dado que o usuário não participa de nenhuma família
  E o login não foi iniciado por um convite
  Quando o login é concluído
  Então o app mostra a tela "Criar sua família" (RF-IDF-FAMILIA-001)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Usuário que já participa de uma família | and, ios, id-fam | web | — | and, ios, web | — |
| C02 Login iniciado pelo aceite de convite | — | and, ios, web | — | web | nos celulares, a tela de convite sem sessão só tem o botão do Google; a conta de teste não passa por ele |
| C03 Usuário sem família e sem convite | and, ios | web | and, ios, web | and, ios, web | — |

### RF-IDF-AUTH-006 — Sessão mantida entre aberturas

**Como** usuário, **quero** continuar conectado ao reabrir o app, **para** não precisar entrar toda vez.

- Origem: protótipo (fluxo "Splash → Início"); cenário web acrescentado em 2026-12-14 (PQ-062, DEC-300, aprovado pelo Guilherme na thread). Regras: `RN-IDF-AUTH-006`. Fluxo: `FL-IDF-AUTH-02`.
- No web-app, "reabrir o app" é qualquer carga completa da página: abrir um link, uma aba nova ou recarregar.

```gherkin
Cenário: Reabrir o app com sessão válida
  Dado que o usuário entrou anteriormente e não saiu da conta
  E a sessão continua válida
  Quando ele reabre o app
  Então ele vai da splash direto para o destino de RF-IDF-AUTH-005, sem passar pela introdução

Cenário: Sessão expirada ou revogada
  Dado que a sessão do usuário expirou ou foi revogada
  Quando ele reabre o app ou faz uma ação
  Então o app mostra a tela de introdução
  E, após novo login, volta ao Início da família

Cenário: Abrir um endereço do web-app com sessão válida
  Dado que o usuário entrou no web-app e não saiu da conta
  E a sessão continua válida
  Quando ele abre direto um endereço de {domínio do ambiente}/app (link, aba nova ou recarga)
  Então ele vê a tela desse endereço, sem passar pelo login
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Reabrir o app com sessão válida | and, web, id-fam | — | — | and, ios, web | — |
| C02 Sessão expirada ou revogada | and, ios, web, id-fam | — | — | — | estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |
| C03 Abrir um endereço do web-app com sessão válida | web | — | — | web | — |

### RF-IDF-AUTH-007 — Login cancelado ou com falha

**Como** visitante, **quero** saber o que aconteceu quando o login não dá certo, **para** tentar de novo.

- Origem: protótipo. Fluxo: `FL-IDF-AUTH-01` (A1, E1, E2).

```gherkin
Cenário: Usuário cancela a tela do Google
  Dado que o visitante tocou em "Continuar com Google"
  Quando ele fecha ou cancela a tela do Google
  Então ele volta à tela de introdução sem mensagem de erro
  E nenhuma conta é criada

Cenário: Falha de rede ou do provedor
  Dado que o visitante tocou em "Continuar com Google"
  Quando o login falha por falta de conexão ou erro do provedor
  Então o app mostra uma mensagem curta explicando que não foi possível entrar e a opção de tentar de novo
  E nenhuma conta parcial é criada
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Usuário cancela a tela do Google | — | — | — | — | tela do Google fora do E2E (ADR-0066); estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |
| C02 Falha de rede ou do provedor | — | and | — | — | estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |

### RF-IDF-AUTH-008 — Sair da conta

**Como** usuário, **quero** sair da minha conta no dispositivo, **para** proteger meus dados ou trocar de conta.

- Origem: necessário para troca de conta e dispositivos compartilhados. Regras: `RN-IDF-AUTH-007`. Fluxo: `FL-IDF-AUTH-04`.

```gherkin
Cenário: Sair da conta
  Dado que o usuário está conectado
  Quando ele escolhe "Sair da conta" no seu perfil e confirma
  Então a sessão do dispositivo é encerrada
  E o app mostra a tela de introdução
  E nenhum dado da família continua visível no dispositivo

Cenário: Sair da conta não é sair da família
  Dado que o usuário saiu da conta
  Quando ele entra de novo com a mesma conta Google
  Então ele continua membro da mesma família, com o mesmo papel
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Sair da conta | — | web | and, ios, web | and, ios, web |
| C02 Sair da conta não é sair da família | — | and, web | — | and, ios, web |

### RF-IDF-AUTH-009 — Login no web-app

**Como** usuário, **quero** entrar no web-app em `{domínio do ambiente}/app` com a mesma conta Google, **para** usar o app no computador.

- Origem: segunda iteração (web-app com funcionalidades semelhantes); revisão r01 (2026-12-08): o requisito vale para qualquer ambiente. Regras: `RN-IDF-AUTH-002`.
- `{domínio do ambiente}` é o domínio do ambiente em que o web-app está publicado: `my-family-pal.com` em `prod` e `dev.my-family-pal.com` em `dev` (mapa de domínio e ambientes em `07-devops/ambientes`). O comportamento é o mesmo em todos os ambientes; no `dev`, só contas Google convidadas conseguem entrar (allowlist do ambiente).
- Componentes: web-app.

```gherkin
Esquema do Cenário: Acesso ao web-app sem sessão em qualquer ambiente
  Dado que o visitante abre <endereço> sem sessão
  Então ele vê a mesma introdução do app (sem splash) com "Continuar com Google"
  E, ao entrar, a sessão é criada no próprio ambiente (<ambiente>), sem redirecionar para outro domínio

  Exemplos:
    | ambiente | endereço                          |
    | prod     | https://my-family-pal.com/app     |
    | dev      | https://dev.my-family-pal.com/app |

Cenário: Conta não convidada no ambiente dev
  Dado que o ambiente é dev
  E a conta Google do visitante não está na lista de contas convidadas do ambiente
  Quando ele tenta entrar com Google
  Então o acesso é negado com uma mensagem de ambiente restrito, sem criar conta

Cenário: Mesma regra de destino
  Dado que o visitante entrou com Google no web-app
  Então o destino segue RF-IDF-AUTH-005
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Acesso ao web-app sem sessão em qualquer ambiente | — | web | web | web |
| C02 Conta não convidada no ambiente dev | — | web | — | — |
| C03 Mesma regra de destino | — | web | — | web |

### RF-IDF-AUTH-010 — Excluir conta

**Como** usuário, **quero** excluir minha conta pelo meu perfil, **para** exercer meu direito de apagar meus dados.

- Origem: (decidido em 2026-12-07, PQ-030 e PQ-204; PQ-215 adiada). Regras: `RN-IDF-AUTH-010`, `RN-IDF-SENHA-014`. Comando: `CMD-DeleteUserAccount`. Status: proposto.
- Componentes: app-android, app-ios, web-app, servico-identidade-familia.

```gherkin
Cenário: Itens no perfil
  Dado que o usuário abre o próprio perfil
  Então vê "Sair da família", "Sair da conta" e "Excluir conta"

Cenário: Excluir conta
  Dado que o usuário é adulto ativo e escolheu "Excluir conta"
  Quando ele se reautentica e confirma na confirmação reforçada
  Então a conta e os dados dele dentro da família são excluídos
  E o destino do conteúdo compartilhado que ele criou (ex.: receitas) segue a decisão da PQ-215 (adiada)
  E o app mostra a tela de introdução

Cenário: Único administrador ou único adulto ativo
  Dado que o usuário é o único administrador ou o único adulto ativo da família
  Quando ele escolhe "Excluir conta"
  Então a confirmação reforçada diz que a família deixa de existir
  E lista quem perde o acesso (outros adultos) e o que é excluído (perfis de dependentes, convites e dados da família)
  Quando ele confirma
  Então a conta e a família são excluídas

Cenário: Dependente com conta vinculada
  Dado que o usuário é dependente com conta vinculada
  Então a opção "Excluir conta" não aparece

Cenário: Conta com senha
  Dado que a conta tem senha e o último login foi há mais de 5 minutos
  Quando o usuário confirma na confirmação reforçada
  Então o app pede a senha atual, com "Esqueci minha senha" à mão
  Quando ele informa a senha certa e confirma
  Então a conta é excluída na hora, sem repetir os passos

Cenário: Senha atual errada na exclusão
  Dado que o app pediu a senha atual para excluir a conta
  Quando a senha está errada
  Então o app mostra "Senha atual incorreta." e a conta não é excluída
  E as falhas contam para o bloqueio de RF-IDF-SENHA-006, que mostra "Muitas tentativas. Espere alguns minutos e tente de novo."

Cenário: Conta com senha e com Google
  Dado que a conta entra com a senha e com o Google
  Quando o app pede a confirmação de que é o usuário
  Então ele escolhe entre a senha atual e "Confirmar com o Google"

Cenário: Google recusado ou de outra conta
  Dado que o usuário escolheu entrar de novo com o Google para excluir a conta
  Quando o login é recusado ou é de outra conta
  Então a sessão atual continua e nenhuma conta é excluída
  E o perfil mostra "Não deu para confirmar que é você, e a conta não foi excluída. Use a mesma conta deste perfil."
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Itens no perfil | — | and, web | and, ios, web | and, ios, web |
| C02 Excluir conta | id-fam | web | and, ios, web | and, ios, web |
| C03 Único administrador ou único adulto ativo | id-fam | and, web | — | and, ios, web |
| C04 Dependente com conta vinculada | id-fam | and, web | — | — |
| C05 Conta com senha | id-fam | and, ios, web | and, ios, web | and, ios, web |
| C06 Senha atual errada na exclusão | id-fam | and, ios, web | and, ios, web | — |
| C07 Conta com senha e com Google | — | and, ios, web | and, ios, web | — |
| C08 Google recusado ou de outra conta | — | and, ios, web | and, ios, web | — |

### RF-IDF-AUTH-011 — Aceitar Termos de Uso e Política de Privacidade no primeiro acesso

**Como** produto, **quero** que o usuário aceite os Termos de Uso e a Política de Privacidade no primeiro acesso, **para** ter o consentimento registrado antes de tratar dados.

- Origem: (decidido em 2026-12-07, PQ-051). Regras: `RN-IDF-AUTH-011`, `RN-IDF-AUTH-008`. Status: proposto. **Os textos dos termos e da política estão a definir.**
- Componentes: app-android, app-ios, web-app, servico-identidade-familia.

```gherkin
Cenário: Primeiro acesso
  Dado que o visitante entrou com Google pela primeira vez
  Quando o app mostra os Termos de Uso e a Política de Privacidade, com links para ambos
  E ele aceita
  Então a versão aceita e a data são registradas e a conta é criada

Cenário: Não aceita
  Dado que o visitante não aceita os termos
  Então a conta não é criada e ele volta à introdução

Cenário: Nova versão dos termos
  Dado que existe uma versão mais nova dos termos
  Quando o usuário abre o app
  Então ele precisa aceitar a nova versão para continuar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Primeiro acesso | id-fam | web | and, ios, web | and, ios, web | — |
| C02 Não aceita | — | web | — | and, ios, web | — |
| C03 Nova versão dos termos | id-fam | and, web | — | — | exige publicar outra versão dos termos, fora do E2E; estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |

### RF-IDF-AUTH-012 — Conta bloqueada

**Como** pessoa com a conta bloqueada, **quero** entender que o acesso está bloqueado e a quem recorrer, **para** não achar que o app quebrou nem ficar tentando entrar sem saber por quê.

- Origem: (decidido em 2026-12-13, BKO-P-23; PQ-309); `RN-BKO-ACAO-003`. Regras: `RN-IDF-AUTH-013`, `RN-IDF-AUTH-014`, `RN-IDF-AUTH-015`. Fluxo: `FL-IDF-AUTH-06`.
- Componentes: app-android, app-ios, web-app.

```gherkin
Cenário: Bloqueio durante o uso
  Dado que o usuário está usando o app
  E a conta dele foi bloqueada no backoffice
  Quando o app recebe de qualquer serviço a recusa por conta bloqueada
  Então a tela "Sua conta está bloqueada" ocupa o lugar do app inteiro, sem navegação
  E nenhum dado da família continua visível nem guardado no dispositivo

Cenário: Entrar com a conta bloqueada
  Dado que a conta do visitante está bloqueada
  Quando ele conclui o login, com Google ou com e-mail e senha corretos
  Então o app mostra a tela "Sua conta está bloqueada", e não uma falha de login
  E nenhuma sessão é criada

Cenário: Família bloqueada
  Dado que a família do usuário foi bloqueada, e não só a conta dele
  Quando o app recebe a recusa por conta bloqueada
  Então ele vê a mesma tela, com o mesmo texto
  E a tela não diz se o bloqueio é da conta ou da família, nem o motivo

Cenário: Falar com o suporte
  Dado que o usuário está na tela "Sua conta está bloqueada"
  Então ele vê o endereço support@my-family-pal.com e pode copiá-lo
  Quando ele escolhe "Escrever para o suporte"
  Então o app de e-mail abre com esse endereço como destinatário

Cenário: Voltar para o login
  Dado que o usuário está na tela "Sua conta está bloqueada"
  Quando ele escolhe "Voltar para o login"
  Então o app mostra a tela de introdução
  E ele pode entrar com outra conta

Cenário: Depois do desbloqueio
  Dado que a conta do usuário foi desbloqueada
  Quando ele entra de novo
  Então o app o leva ao destino definido em RF-IDF-AUTH-005, com os mesmos dados e o mesmo papel de antes

Cenário: Outras recusas não mostram esta tela
  Dado que o usuário está usando o app com a conta ativa
  Quando um serviço recusa uma ação por falta de permissão
  Então o app mostra a mensagem dessa ação, e o usuário continua onde estava
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Bloqueio durante o uso | and, ios, web | and, ios, web | and, ios, web | — | bloquear exige um operador do backoffice, fora do alcance das jornadas dos apps |
| C02 Entrar com a conta bloqueada | and, ios, web | and, ios, web | — | — | idem C01 |
| C03 Família bloqueada | and, ios, web | — | — | — | o código da recusa é o mesmo (`RN-BKO-ACAO-003`) e a tela é a de C01 |
| C04 Falar com o suporte | — | and, ios, web | and, ios, web | — | idem C01 |
| C05 Voltar para o login | — | and, ios, web | — | — | idem C01 |
| C06 Depois do desbloqueio | and, ios, web | — | — | — | idem C01 |
| C07 Outras recusas não mostram esta tela | and, ios, web | — | — | — | idem C01 |
