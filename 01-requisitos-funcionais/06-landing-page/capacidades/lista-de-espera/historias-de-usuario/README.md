---
id: HU-LND-ESPERA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera]
afeta: [landing-page]
atualizado: 2026-12-08
---

# historias-de-usuario — lista-de-espera

Hipótese: todos os requisitos dependem da PQ-009 e da PQ-232. Arquitetura proposta (sem decisão): [ADR-0037](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md) e contratos em [`catalogo-lista-de-espera.md`](../../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md). Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (estado "lista de espera"). Fluxo: `05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/` (caminho alternativo).

### RF-LND-ESPERA-001 — Modo lista de espera no lugar dos selos das lojas [sugestão LND-P-01]

**Como** equipe do produto, **quero** publicar a landing antes do app estar nas lojas, mostrando uma inscrição no lugar dos selos, **para** reunir famílias interessadas desde já.

- Origem: [sugestão LND-P-01] (PQ-009, `VIS-PQ-22`). Regras: `RN-LND-ESPERA-001`, `RN-LND-ESPERA-002`. Fluxo: `FL-LND-ESPERA-01`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (hero e chamada final no estado "lista de espera").
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Hero no modo lista de espera
  Dado que a landing está no modo lista de espera
  Então o hero mostra "Seja avisado quando o app for lançado" com o campo de e-mail e o botão "Quero ser avisado"
  E os selos das lojas não aparecem em nenhuma página
  E "Usar no navegador" não aparece

Cenário: Entrar continua disponível
  Dado que a landing está no modo lista de espera
  Então o link "Entrar" do cabeçalho continua levando a /app/, para quem já foi convidado a testar

Cenário: Troca de modo sem mudar o conteúdo
  Dado que a equipe muda a landing do modo lista de espera para o modo lançamento
  Então só as chamadas para obter o app mudam
  E as demais seções continuam iguais
```

### RF-LND-ESPERA-002 — Inscrever o e-mail [sugestão LND-P-01]

**Como** visitante interessado, **quero** deixar só o meu e-mail, **para** ser avisado do lançamento sem preencher cadastro.

- Origem: [sugestão LND-P-01]. Regras: `RN-LND-ESPERA-003`, `RN-LND-ESPERA-005`, `RN-LND-ESPERA-009`. Fluxo: `FL-LND-ESPERA-01`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (estados "lista de espera", "inscrição enviada" e "erro").
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Inscrição enviada
  Dado que a landing está no modo lista de espera
  Quando o visitante digita "ana@example.com" e toca em "Quero ser avisado"
  Então a landing mostra "Enviamos um link de confirmação para ana@example.com"
  E o idioma da página é guardado junto com o e-mail para o aviso

Cenário: E-mail inválido
  Quando o visitante digita "ana@" e toca em "Quero ser avisado"
  Então o campo mostra "Digite um e-mail válido"
  E nada é enviado

Cenário: E-mail já inscrito
  Dado que "ana@example.com" já está na lista
  Quando ele é inscrito de novo
  Então a landing mostra a mesma mensagem de inscrição enviada
  E a landing não revela que o e-mail já estava na lista

Cenário: Falha ao enviar
  Dado que o serviço da lista de espera não responde
  Quando o visitante toca em "Quero ser avisado"
  Então a landing mostra "Não foi possível fazer a inscrição agora. Tente de novo em alguns minutos."
  E o e-mail digitado continua no campo

Cenário: Funciona sem consentimento de cookies
  Dado que o visitante recusou os cookies de medição
  Então a inscrição funciona normalmente
```

### RF-LND-ESPERA-003 — Informar o uso do e-mail e registrar o consentimento [sugestão LND-P-01]

**Como** visitante, **quero** saber para que o meu e-mail será usado antes de enviá-lo, **para** decidir com informação.

- Origem: [sugestão LND-P-01]; `RNF-PRIV-004`, `RNF-PRIV-016`. Regras: `RN-LND-ESPERA-004`, `RN-LND-ESPERA-006`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (texto junto ao campo).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Texto junto ao campo
  Dado que o campo de e-mail está visível
  Então junto a ele aparece "Usaremos seu e-mail só para avisar do lançamento. Você pode sair da lista quando quiser."
  E aparece o link para a seção da Política de privacidade sobre a lista de espera

Cenário: Público adulto
  Então o texto diz que a inscrição é para pessoas adultas
  E o formulário não pede nome, idade, dados da família ou dos filhos

Cenário: Registro do consentimento
  Quando a inscrição é confirmada (RF-LND-ESPERA-004)
  Então ficam registrados a data, o idioma e a versão do texto exibido
```

### RF-LND-ESPERA-004 — Confirmar o e-mail [sugestão LND-P-01]

**Como** equipe do produto, **quero** que a inscrição só valha depois da confirmação pelo próprio dono do e-mail, **para** não enviar avisos a quem não pediu.

- Origem: [sugestão LND-P-01]. Regras: `RN-LND-ESPERA-005`. Fluxo: `FL-LND-ESPERA-01`.
- Tela: página de resultado da confirmação (estado a definir pelo design, a partir de `LandingInicio`).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Confirmar pelo link
  Dado que "ana@example.com" recebeu o e-mail de confirmação no idioma da página em que se inscreveu
  Quando ela abre o link de confirmação dentro do prazo
  Então a landing mostra "Pronto! Vamos avisar você quando o app for lançado."
  E a inscrição passa a "confirmada"

Cenário: Link vencido
  Dado que o link de confirmação passou do prazo
  Quando ela o abre
  Então a landing mostra que o link venceu e oferece inscrever de novo
  E a inscrição não confirmada é descartada

Cenário: Sem confirmação
  Dado que a pessoa nunca abriu o link
  Então ela não recebe o aviso de lançamento
```

### RF-LND-ESPERA-005 — Sair da lista [sugestão LND-P-01]

**Como** pessoa na lista, **quero** sair com um toque, **para** não receber o aviso e ter o meu e-mail apagado.

- Origem: [sugestão LND-P-01]; `RNF-PRIV-006`. Regras: `RN-LND-ESPERA-007`. Fluxo: `FL-LND-ESPERA-02`.
- Tela: página de resultado da saída (estado a definir pelo design).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Sair pelo link
  Dado que todo e-mail enviado pela lista tem o link "Sair da lista"
  Quando a pessoa toca no link
  Então a landing mostra "Você saiu da lista e seu e-mail foi apagado."
  E o e-mail é excluído da lista sem pedir login nem confirmação adicional

Cenário: Link usado de novo
  Dado que a pessoa já saiu da lista
  Quando ela abre o link de saída de novo
  Então a landing mostra a mesma mensagem, sem erro
```

### RF-LND-ESPERA-006 — Aviso de lançamento e fim do modo lista de espera [sugestão LND-P-01]

**Como** pessoa na lista, **quero** receber um aviso quando o app estiver disponível, **para** começar a usar assim que possível.

- Origem: [sugestão LND-P-01]; `RNF-PRIV-007`. Regras: `RN-LND-ESPERA-006`, `RN-LND-ESPERA-008`. Fluxo: `FL-LND-ESPERA-03`.
- Tela: nenhuma na landing (e-mail).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Aviso de lançamento
  Dado que o app foi publicado nas lojas e a landing passou ao modo lançamento
  Quando a equipe dispara o aviso
  Então cada inscrição confirmada recebe um único e-mail no idioma em que se inscreveu
  E o e-mail tem os links das lojas, o de "Usar no navegador" e o de "Sair da lista"

Cenário: Lista apagada depois do aviso
  Dado que o aviso de lançamento foi enviado
  Quando passa o prazo de retenção definido na PQ-232
  Então os e-mails da lista são apagados

Cenário: Inscrição depois do lançamento
  Dado que a landing está no modo lançamento
  Então a inscrição por e-mail não aparece mais
```
